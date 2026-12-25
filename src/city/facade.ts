import * as THREE from 'three/webgpu'
import { Herd, reader, type Kind, type View } from '../core/herd'
import type { Light } from '../look/lit'
import { bend, S } from '../look/surfaces'
import {
  Fn, If, abs, attribute, cameraPosition, clamp, cos, dot, finding, flat, float, floor, fract, fwidth, max, min, mix, mod, normalize, positionPrevious, positionWorld, saturate, select, pow, sin, smoothstep, step,
  storage, texture, uint, varying, vec2, vec3, vec4, normalGeometry, positionGeometry, sign, type Node,
} from '../look/tsl'
import { BLOCK, H, W, WALL, type City } from './data'
import { dice, noise, stones } from './ground'
import { CELL, layout, type Layout } from './layout'
import { C, P, pieces } from './modules'
import { signSheet } from './signs'

const linear = (hex: number) => new THREE.Color().setHex(hex)

/** What the shaders know about each house: wall, trim, paint and slat colours. */
function styleTable(made: Layout) {
  const data = new Float32Array(made.styles.length * 16)
  made.styles.forEach((st, i) => {
    const wall = linear(st.wall).multiplyScalar(0.8), trim = linear(st.trim).multiplyScalar(0.82), frame = linear(st.frame), slats = linear(st.slats)
    data.set([wall.r, wall.g, wall.b, st.layer, trim.r, trim.g, trim.b, st.manner === 'modern' ? 1 : 0, frame.r, frame.g, frame.b, st.seed, slats.r, slats.g, slats.b, st.manner === 'stone' ? 1 : 0], i * 16)
  })
  return storage(new THREE.StorageBufferAttribute(data, 4), 'vec4', made.styles.length * 4).toReadOnly()
}

export function buildFacades(city: City, light: Light) {
  const made = layout(city)
  const table = styleTable(made)
  const look = light.look
  const signs = signSheet()

  /** Wall of a house: plaster, brick or dressed stone, with the marks of rain. */
  const wall = (style: { wall: Node; seed: Node }, at: Node, up: Node, blur: Node) => {
    const layer = style.wall.w
    const colour = vec3(0).toVar(), slope = vec2(0).toVar(), rough = float(0.88).toVar()
    If(layer.greaterThan(7.5), () => {
      const st = stones(at, 1.15, 0.46, 0.006)
      const v = dice(st.cell.add(style.seed.mul(91)))
      const g = look.grain(S.limestone, at.div(2.7).add(v.mul(4)))
      colour.assign(style.wall.rgb.mul(mix(vec3(1), g, 0.6)).mul(v.mul(0.16).add(0.9)).mul(float(1).sub(st.joint.mul(0.42))))
      slope.assign(look.rough(S.concrete, at.div(1.9)).xy.mul(0.35))
    }).ElseIf(layer.greaterThan(5.5), () => {
      const p = at.div(1.25)
      colour.assign(style.wall.rgb.mul(look.grain(S.brick, p)).mul(noise(at.mul(0.4)).mul(0.3).add(0.82)))
      slope.assign(look.rough(S.brick, p).xy.mul(0.8))
    }).ElseIf(layer.greaterThan(4.5), () => {
      colour.assign(style.wall.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(3.1)), 0.9)))
      slope.assign(look.rough(S.concrete, at.div(3.1)).xy.mul(0.4))
    }).Else(() => {
      colour.assign(style.wall.rgb.mul(mix(vec3(1), look.grain(S.plaster, at.div(2.4)), 0.8)))
      slope.assign(look.rough(S.plaster, at.div(2.4)).xy.mul(0.55))
    })
    // Rain and soot: broad blotches, and streaks that run down.
    const blotch = noise(at.mul(vec2(0.23, 0.31)).add(style.seed.mul(57)))
    const streak = noise(at.mul(vec2(2.6, 0.13)).add(style.seed.mul(31)))
    colour.mulAssign(blotch.mul(0.24).add(0.84)).mulAssign(float(1).sub(smoothstep(0.55, 0.95, streak).mul(0.17)))
    colour.assign(mix(colour, colour.mul(vec3(0.62, 0.58, 0.54)), smoothstep(1.7, 0.1, up).mul(0.55)))
    void blur
    return { colour, slope, rough }
  }

  /** A window pane: the room behind with its curtains, and the street in the glass. */
  const pane = (at: Node, own: Node, eye: Node, wide: Node, tall: Node) => {
    // at: metres from the middle of the opening and from its sill; eye: view direction in the wall's own axes.
    const slant = clamp(eye.xy.div(max(abs(eye.z), 0.15)), -3, 3)
    const cloth = at.add(slant.mul(0.12))
    const u = abs(cloth.x).div(wide.mul(0.5))
    const drawn = fract(own.mul(17.3)), kind = fract(own.mul(41.7))
    const folds = sin(cloth.x.mul(34).add(sin(cloth.x.mul(11)).mul(2))).mul(0.12).add(0.86)
    const curtain = smoothstep(drawn.mul(0.9), drawn.mul(0.9).add(0.04), u).mul(step(0.3, kind))
    const sheer = step(0.72, kind).mul(0.75)
    const deep = at.add(slant.mul(2.2))
    const room = mix(vec3(0.035, 0.032, 0.03), vec3(0.11, 0.095, 0.075), smoothstep(0.2, 2.8, deep.y)).mul(fract(own.mul(7.7)).mul(1.2).add(0.4))
    const lamp = step(0.88, fract(own.mul(23.9))).mul(smoothstep(0.55, 0.05, deep.sub(vec2(0, tall.mul(0.95))).length()))
    const linen = mix(vec3(0.62, 0.59, 0.53), vec3(0.72, 0.66, 0.55), fract(own.mul(3.3))).mul(folds)
    return { colour: mix(room, linen, max(curtain, sheer)), glow: vec3(1.4, 0.95, 0.5).mul(lamp).mul(float(1).sub(curtain)) }
  }

  const slatted = (paint: Node, y: Node, step_: number, blur: Node) => {
    const s = fract(y.div(step_))
    const seen = saturate(float(step_ * 0.45).div(blur.add(1e-4)).sub(0.4))
    return { colour: paint.mul(mix(0.78, mix(0.42, 1.08, smoothstep(0.0, 0.55, s)), seen)), slope: vec2(0, s.sub(0.5).mul(-0.9).mul(seen)) }
  }

  /** near: every piece has its own faces. far: one flat piece a cell, windows and all painted on. */
  const material = (view: View, far: boolean) => {
    const read = reader(view)
    const g0 = read(0), g1 = read(1), g2 = read(2), g3 = read(3)
    const high = attribute('high', 'vec4'), out = attribute('out', 'vec4')
    const local = Fn(() => {
      const shade = floor(out.w.div(100).add(0.001))
      const drop = max(fract(g2.w.mul(13.7)).mul(1.9).sub(0.9), 0.04).mul(shade).mul(g1.w)
      return vec3(
        positionGeometry.x.mul(g1.z).mul(0.5).add(positionGeometry.y.mul(g1.x).mul(0.5)).add(positionGeometry.z),
        high.x.mul(g1.w).add(high.y.mul(g1.y)).add(high.z.mul(g2.x)).add(high.w).sub(drop),
        out.x.add(out.y.mul(g2.y)).add(out.z.mul(g2.z)),
      )
    })()
    const c = cos(g0.w), s = sin(g0.w)
    const turned = (v: Node) => vec3(v.x.mul(c).sub(v.z.mul(s)), v.y, v.x.mul(s).add(v.z.mul(c)))
    const m = new THREE.MeshStandardNodeMaterial()
    m.positionNode = Fn(() => {
      // The foot of a house goes into the ground, as streets slope.
      const p = turned(local.sub(vec3(0, step(local.y, 0.002).mul(g3.w), 0))).add(g0.xyz).toVar()
      positionPrevious.assign(p)
      return p
    })()
    const inCell = varying(local)
    const face = normalize(varying(turned(normalGeometry)))
    const part = flat(mod(out.w, 100))
    const axis = flat(vec2(c, s))
    const cell = flat(g1), cell2 = flat(g2), cell3 = flat(g3)
    const row = uint(cell3.x).mul(4)
    const style = { wall: flat(table.element(uint(g3.x).mul(4))), trim: flat(table.element(uint(g3.x).mul(4).add(1))), frame: flat(table.element(uint(g3.x).mul(4).add(2))), slats: flat(table.element(uint(g3.x).mul(4).add(3))), seed: float(0) as Node }
    style.seed = style.frame.w
    void row

    const f = finding(() => {
      const along = dot(positionWorld.xz, axis)
      // On faces that look sideways the texture runs into the wall.
      const at = vec2(along.add(inCell.z), positionWorld.y).toVar()
      const blur = max(fwidth(positionWorld.y), fwidth(along)).toVar()
      const middle = vec2(inCell.x, inCell.y.sub(cell2.x)).toVar()
      const own = cell2.w
      const toEye = positionWorld.sub(cameraPosition)
      const eye = vec3(dot(toEye.xz, axis), toEye.y, dot(toEye.xz, vec2(axis.y.negate(), axis.x))).toVar()
      const colour = vec3(0.5).toVar(), rough = float(0.85).toVar(), slope = vec2(0).toVar(), crease = float(1).toVar(), glow = vec3(0).toVar()
      const code = part.toVar()
      const kind = cell3.y
      const half = cell.z.mul(0.5)
      const up = select(kind.greaterThan(C.shop - 0.5).and(kind.lessThan(C.arcade + 0.5)), inCell.y, float(3))
      const hidden = float(1).toVar()

      if (far) {
        const x = abs(middle.x), y = middle.y
        const inside = step(x, half).mul(step(0, y)).mul(step(y, cell.w)).mul(step(0.5, kind))
        const isShop = step(C.shop - 0.5, kind).mul(step(kind, C.shop + 0.5))
        const isDoor = step(C.door - 0.5, kind).mul(step(kind, C.door + 0.5))
        const isArcade = step(C.arcade - 0.5, kind).mul(step(kind, C.arcade + 0.5))
        const isModern = step(C.modern - 0.5, kind).mul(step(kind, C.modern + 0.5))
        const paned = float(1).sub(max(isDoor, max(isShop, isArcade)))
        const bars = max(step(half.sub(0.08), x), max(step(x, mix(0.06, 0.03, isModern)), step(abs(y.sub(cell.w.mul(0.74))), 0.04).mul(float(1).sub(isModern))))
        const drop = max(fract(own.mul(13.7)).mul(1.9).sub(0.9), 0.04).mul(cell.w).mul(paned)
        code.assign(select(inside.greaterThan(0.5), select(paned.greaterThan(0.5), select(y.greaterThan(cell.w.sub(drop)), P.blind, select(bars.greaterThan(0.5), P.frame, P.glass)), select(isDoor.greaterThan(0.5), P.door, P.shop)), P.wall))
        const edge = max(x.sub(half), max(y.sub(cell.w), y.negate()))
        const ring = step(0, edge).mul(step(edge, 0.17)).mul(step(0.5, kind)).mul(float(1).sub(isModern)).mul(paned)
        code.assign(select(ring.greaterThan(0.5), P.trim, code))
        // In the shade of the lintel.
        hidden.assign(mix(1, smoothstep(0, cell2.y.mul(1.4), cell.w.sub(y)).mul(0.65).add(0.35), inside))
        const slatsHere = step(C.shutter - 0.5, kind).mul(step(kind, C.shutter + 0.5)).mul(step(half, x)).mul(step(x, half.mul(1.52))).mul(step(0, y)).mul(step(y, cell.w))
        code.assign(select(slatsHere.greaterThan(0.5), P.louvre, code))
        const board = isShop.mul(step(x, half.add(0.12))).mul(step(cell.w.add(0.04), y)).mul(step(y, cell.w.add(0.62)))
        code.assign(select(board.greaterThan(0.5), P.sign, code))
        const isWide = step(C.wide - 0.5, kind).mul(step(kind, C.wide + 0.5))
        const railed = step(0.05, cell2.z).mul(step(y, 1.05)).mul(step(-0.15, y)).mul(max(step(x, half.add(0.28)), isWide))
        const bar = step(0.62, fract(middle.x.mul(7.5)))
        const solid = max(step(1.0, y), step(y, 0.02))
        const mean = saturate(blur.mul(12))
        const cover = railed.mul(max(mix(bar, 0.32, mean), solid))
        code.assign(select(cover.greaterThan(0.5), P.iron, code))
        hidden.mulAssign(float(1).sub(railed.mul(mean).mul(0.3)))
        // The slab's shadow on the wall below.
        hidden.mulAssign(float(1).sub(step(0.05, cell2.z).mul(smoothstep(-0.75, -0.15, y)).mul(step(y, -0.1)).mul(max(step(x, half.add(0.28)), isWide)).mul(0.35)))
      }
      const is = (...n: number[]) => n.map((k) => abs(code.sub(k)).lessThan(0.5)).reduce((a, b) => a.or(b))
      If(is(P.wall), () => {
        const w = wall(style, at, up, blur)
        colour.assign(w.colour); slope.assign(w.slope); rough.assign(w.rough)
        // Granite foot of the house.
        const foot = step(up, 0.95).mul(step(C.shop - 0.5, kind).mul(step(kind, C.door + 0.5)))
        colour.assign(mix(colour, look.grain(S.granite, at.div(0.9)).mul(vec3(0.3, 0.29, 0.275)), foot))
        // Soot gathers beside and below the openings.
        const e = max(abs(middle.x).sub(half), max(middle.y.sub(cell.w), middle.y.negate()))
        crease.assign(mix(1, smoothstep(0, 0.22, abs(e)).mul(0.25).add(0.75), step(0.5, kind)))
      }).ElseIf(is(P.trim, P.slab), () => {
        colour.assign(style.trim.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(1.3)), 0.7)).mul(noise(at.mul(vec2(1.7, 0.5))).mul(0.2).add(0.82)))
        slope.assign(look.rough(S.concrete, at.div(1.3)).xy.mul(0.4))
        rough.assign(0.82)
      }).ElseIf(is(P.base), () => {
        colour.assign(look.grain(S.granite, at.div(0.9)).mul(vec3(0.34, 0.33, 0.31)))
        rough.assign(0.6)
      }).ElseIf(is(P.frame), () => {
        colour.assign(style.frame.rgb.mul(noise(at.mul(9)).mul(0.12).add(0.9)))
        rough.assign(0.5)
      }).ElseIf(is(P.glass), () => {
        const g = pane(middle, own, eye, cell.z, cell.w)
        colour.assign(g.colour.mul(0.55)); glow.assign(g.glow)
        rough.assign(0.07)
        // Old panes are never quite flat.
        const leaf = sign(middle.x)
        slope.assign(vec2(sin(at.y.mul(2.3).add(own.mul(40))).mul(0.006).add(leaf.mul(fract(own.mul(9)).sub(0.5)).mul(0.05)), sin(at.x.mul(3.1).add(own.mul(20))).mul(0.006)))
      }).ElseIf(is(P.iron), () => {
        colour.assign(vec3(0.016, 0.017, 0.018)); rough.assign(0.48)
      }).ElseIf(is(P.louvre), () => {
        const sl = slatted(style.slats.rgb, middle.y, 0.055, blur)
        colour.assign(sl.colour.mul(noise(at.mul(5)).mul(0.2).add(0.85))); slope.assign(sl.slope); rough.assign(0.6)
      }).ElseIf(is(P.blind), () => {
        const sl = slatted(mix(style.slats.rgb, vec3(0.62, 0.58, 0.5), step(0.6, fract(style.seed.mul(13)))), middle.y, 0.045, blur)
        colour.assign(sl.colour); slope.assign(sl.slope); rough.assign(0.62)
      }).ElseIf(is(P.door), () => {
        const wood = mix(vec3(0.095, 0.05, 0.026), vec3(0.03, 0.055, 0.04), step(0.6, style.seed))
        colour.assign(wood.mul(noise(at.mul(vec2(26, 1.4))).mul(0.5).add(0.7))); rough.assign(0.38)
      }).ElseIf(is(P.sign), () => {
        const id = cell3.z
        const size = vec2(cell.z.add(0.24), 0.58)
        const q = vec2(middle.x.div(size.y.mul(8)).add(0.5), middle.y.sub(cell.w).sub(0.04).div(size.y)).toVar()
        const ink = texture(signs, vec2(mod(id, 4).add(clamp(q.x, 0.002, 0.998)).div(4), floor(id.div(4)).add(float(1).sub(clamp(q.y, 0.03, 0.97))).div(32))).level(clamp(blur.mul(110).log2(), 0, 5))
        colour.assign(ink.rgb.mul(0.92)); rough.assign(0.45)
        glow.assign(ink.rgb.mul(0.07))
      }).ElseIf(is(P.shop), () => {
        // The shop as a box looked into: floor, shelves, lamps.
        const dir = normalize(eye).toVar()
        const wide = cell.z.mul(0.5), tall = cell.w.add(0.2), deep = float(4.5)
        const tx = select(dir.x.greaterThan(0), wide.sub(middle.x), wide.negate().sub(middle.x)).div(select(abs(dir.x).lessThan(2e-3), select(dir.x.greaterThan(0), 2e-3, -2e-3), dir.x))
        const ty = select(dir.y.greaterThan(0), tall.sub(middle.y), middle.y.negate()).div(select(abs(dir.y).lessThan(2e-3), select(dir.y.greaterThan(0), 2e-3, -2e-3), dir.y))
        const tz = deep.div(max(dir.z.negate(), 0.02))
        const t = min(tx, min(ty, tz))
        const q = vec3(middle, 0).add(dir.mul(t)).toVar()
        const back = step(tz, t.add(1e-3)), side = step(tx, t.add(1e-3)).mul(float(1).sub(back)), roof = step(ty, t.add(1e-3)).mul(step(0, dir.y)).mul(float(1).sub(max(back, side)))
        const shelfAt = select(back.greaterThan(0.5), q.x, q.z)
        // Boxes, bottles and books of all heights, rounded by the light.
        const trade = floor(cell3.z.div(12)).toVar(), sells = (...k: number[]) => k.map((n) => step(abs(trade.sub(n)), 0.5)).reduce((p, n) => p.add(n))
        const books = sells(3), wear = sells(2), chemist = sells(4), taps = sells(0, 1), office = sells(6, 7), rest = float(1).sub(books.add(wear).add(chemist).add(taps).add(office))
        const each = mix(0.09, 0.26, fract(own.mul(11.3))).mul(books.add(rest)).add(wear.mul(0.075)).add(chemist.mul(0.12)).add(taps.mul(0.1)).add(office.mul(1.7)).toVar()
        const storey = wear.mul(1.35).add(office.mul(3)).add(chemist.mul(0.3)).add(taps.mul(0.46)).add(books.mul(0.34)).add(rest.mul(0.5)).toVar()
        const bay = vec2(floor(shelfAt.div(each)), floor(q.y.div(storey)))
        const v = dice(bay.add(floor(own.mul(400)))), inBay = fract(shelfAt.div(each)), over = fract(q.y.div(storey))
        // One range of colours a shop, now and then something bright.
        const vivid = mix(0.1, 0.34, step(0.86, fract(v.mul(37.1)))).mul(float(1).sub(wear.mul(0.35))).add(chemist.mul(0.05))
        const hue = cos(vec3(0, 2.1, 4.2).add(v.mul(wear.mul(1.6).add(1.4))).add(cell3.z.mul(1.7))).mul(vivid).add(0.42).add(chemist.mul(0.22))
        const tops = fract(v.mul(19.7)).mul(0.5).add(0.42)
        const filled = mix(mix(0.16, 1, step(over, tops)), step(0.16, over).mul(step(over, 0.86)), wear)
        const ware = mix(vec3(0.28, 0.2, 0.13), hue.mul(v.mul(0.8).add(0.25)), step(0.08, over)).mul(mix(1, filled, step(0.08, over))).mul(sin(inBay.mul(3.1416)).mul(0.75).add(0.3)).mul(step(q.y, 2.3))
        // Bars keep their bottles behind a counter, offices hang pictures.
        const counter = step(q.y, 1.08).mul(taps), picture = step(abs(inBay.sub(0.5)), 0.27).mul(step(1.15, q.y)).mul(step(q.y, 2.05)).mul(office)
        const goods = mix(mix(ware, vec3(0.2, 0.11, 0.06).mul(mix(0.75, 1, step(0.08, fract(shelfAt.div(0.62))))), counter), vec3(0), office).add(hue.mul(picture).mul(0.9))
        const plainWall = mix(mix(vec3(0.55, 0.49, 0.4), vec3(0.35, 0.33, 0.31), fract(own.mul(5.1))), vec3(0.72, 0.72, 0.7), chemist.add(wear.mul(0.6)))
        const floorTone = mix(vec3(0.24, 0.2, 0.16), vec3(0.45, 0.44, 0.42), chemist.add(wear))
        const lamps = roof.mul(smoothstep(0.32, 0.22, vec2(fract(q.x.div(1.4)).sub(0.5), fract(q.z.div(1.4)).sub(0.5)).length()))
        const covered = mix(step(0.02, dot(goods, vec3(1))), step(0.05, dot(goods, vec3(1))).mul(step(0.16, over)).mul(step(over, 0.86)), wear)
        const inner = mix(mix(floorTone, plainWall, max(max(side, back), roof)), goods, max(side, back).mul(covered).mul(0.85))
        const lit = float(0.95).sub(q.z.negate().div(deep).mul(0.45)).mul(fract(own.mul(3.7)).mul(0.6).add(0.35))
        const cave = step(C.arcade - 0.5, kind)
        colour.assign(vec3(0.02))
        glow.assign(inner.mul(vec3(1.0, 0.86, 0.68)).mul(lit).mul(0.62).add(lamps.mul(vec3(3.2, 2.6, 1.8))).mul(mix(1, 0.4, cave)))
        rough.assign(mix(0.05, 0.9, cave))
      }).Else(() => {
        colour.assign(vec3(0.05, 0.045, 0.04)); rough.assign(0.9)
      })
      crease.mulAssign(hidden)
      // The hole itself is dim: light comes in from the front only.
      if (!far) {
        const sunk = inCell.z.negate()
        crease.mulAssign(mix(1, float(1).div(sunk.mul(2.1).add(1)), step(0.01, sunk)))
      }
      return { colour, rough, slope, crease, glow }
    })
    const sun = float(1)
    void sun
    const shine = select(abs(part.sub(P.glass)).lessThan(0.5), 0.07, 0.04)
    return light.dress(m, { albedo: f.colour, rough: f.rough, normal: bend(face, f.slope), face, crease: f.crease, glow: f.glow, shine })
  }

  const shapes = pieces()
  const kinds: Kind[] = shapes.map(([name, forms], k) => ({
    name, shapes: forms,
    until: k === C.belt ? [45, 160, 0] : k === C.crown ? [45, 130, 5000] : [38, 125, 5000], shadow: k === C.blank ? -1 : k === C.belt ? -1 : 1,
  }))
  const herd = new Herd(kinds, made.cells, made.kinds, CELL / 4, (r) => {
    const a = r(0), b = r(1)
    return vec4(a.x, a.y.add(b.y.mul(0.5)), a.z, max(b.x, b.y).mul(0.75).add(1))
  }, (view) => {
    const near = material(view, false), far = material(view, true)
    return shapes.map((_, k) => (k === C.crown || k === C.belt || k === C.gate ? [near] : [near, near, far]))
  })
  herd.group.name = 'facades'

  // Courtyards and what rises over the neighbours: plain faces, windows painted on.
  const others = plainWalls(city, made)
  const block = flat(attribute('block', 'float'))
  const metre = attribute('metre', 'vec4')
  const styleAt = (k: number) => flat(table.element(uint(attribute('block', 'float')).mul(4).add(k)))
  void block
  const sw = styleAt(0), sf = styleAt(2)
  const g = finding(() => {
    const at = vec2(metre.x, positionWorld.y)
    const w = wall({ wall: sw, seed: sf.w }, at, float(3), float(0))
    const n = max(floor(metre.z.div(2.9)), 1)
    const cellW = metre.z.div(n)
    const q = vec2(fract(metre.x.div(cellW)).sub(0.5).mul(cellW), mod(metre.w.sub(metre.y), 3.4))
    const big = step(2.2, metre.z).mul(step(2.7, metre.w))
    // Every window its own: how far the blind is down, curtains, a light frame with a bar in the middle, a sill below.
    const own = dice(vec2(floor(metre.x.div(cellW)), floor(metre.w.sub(metre.y).div(3.4))).add(floor(sf.w.mul(900))))
    const soft = max(fwidth(q.x), fwidth(metre.y)).mul(0.7).add(0.004).toVar()
    const box = (x: Node, y: Node, w: number, low: number, high: number) => smoothstep(soft, soft.negate(), abs(x).sub(w)).mul(smoothstep(soft.negate(), soft, y.sub(low))).mul(smoothstep(soft, soft.negate(), y.sub(high)))
    const up = float(3.25).sub(q.y).toVar()
    const hole = box(q.x, up, 0.55, 0.9, 2.35).mul(big).toVar()
    const pane = box(abs(q.x).sub(0.255), up, 0.215, 0.98, 2.28).mul(big)
    const sill = box(q.x, up, 0.68, 0.79, 0.9).mul(big), edge = box(q.x, up, 0.67, 0.9, 2.49).mul(big).mul(float(1).sub(hole))
    const drop = mix(2.35, 0.95, own.mul(own)), blind = smoothstep(soft.negate(), soft, up.sub(drop)).mul(step(0.35, own)).mul(hole)
    // Glass gives back the sky, more of it seen from the side; the head of the window shades what lies behind.
    const eye = normalize(cameraPosition.sub(positionWorld)), face = normalize((THREE as any).TSL.normalWorldGeometry)
    const sheen = pow(float(1).sub(saturate(dot(eye, face))), 3).mul(0.5).add(0.05)
    const drapes = step(0.32, abs(q.x)).mul(step(0.45, fract(own.mul(7.3)))).mul(0.2)
    const glass = mix(vec3(0.03, 0.033, 0.037).add(drapes.mul(vec3(1, 0.97, 0.9))), vec3(0.38, 0.48, 0.62), sheen)
    const slats = mix(vec3(0.2, 0.17, 0.13), vec3(0.34, 0.35, 0.33), step(0.5, fract(sf.w.mul(13.7)))).mul(mix(0.82, 1, smoothstep(0.2, 0.6, fract(up.mul(18)))))
    const frame = mix(vec3(0.5, 0.49, 0.46), vec3(0.13, 0.08, 0.05), step(0.6, fract(sf.w.mul(5.3))))
    const shade = smoothstep(2.4, 2.05, up).mul(0.5).add(0.5)
    const window = mix(mix(frame, glass, pane), slats, blind).mul(shade)
    const colour = mix(mix(w.colour.mul(0.95), w.colour.mul(1.12).add(0.03), max(sill, edge.mul(0.8))), window, hole)
    const inside = hole.mul(pane).mul(float(1).sub(blind)).toVar()
    return { colour, rough: mix(0.88, 0.15, inside), slope: w.slope.mul(float(1).sub(hole)) }
  })
  const plain = light.dress(new THREE.MeshStandardNodeMaterial(), { albedo: g.colour, rough: g.rough, normal: bend(normalize((THREE as any).TSL.normalWorldGeometry), g.slope) })
  for (const geometry of others) {
    const mesh = new THREE.Mesh(geometry, plain)
    mesh.matrixAutoUpdate = false
    herd.group.add(mesh)
  }
  return { herd, group: herd.group, made }
}

function plainWalls(city: City, made: Layout) {
  const { walls, blocks } = city
  const bins = new Map<number, number[]>()
  for (let i = 0; i < walls.length; i += WALL.width) {
    const jog = Math.hypot(walls[i + WALL.x1] - walls[i + WALL.x0], walls[i + WALL.z1] - walls[i + WALL.z0]) < 0.36
    if ((walls[i + WALL.kind] === 0 && !jog) || made.clothed.has(i)) continue
    const key = Math.floor((walls[i + 1] + W / 2) / 300) + Math.ceil(W / 300 + 1) * Math.floor((walls[i + 2] + H / 2) / 300)
    if (!bins.has(key)) bins.set(key, [])
    bins.get(key)!.push(i)
  }
  return [...bins.values()].map((list) => {
    const n = list.length
    const pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), met = new Float32Array(n * 16), blk = new Float32Array(n * 4), idx = new Uint32Array(n * 6)
    list.forEach((i, k) => {
      const [b, x0, z0, x1, z1, from, to] = walls.subarray(i, i + 7)
      const foot = blocks[b * BLOCK.width + BLOCK.foot]
      const long = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / long, nz = -(x1 - x0) / long
      const y0 = foot + from - (from === 0 ? 3 : 0.4), y1 = foot + to + 0.35, high = y1 - y0
      // Seen from outside the wall's end is on the left.
      pos.set([x1, y0, z1, x0, y0, z0, x0, y1, z0, x1, y1, z1], k * 12)
      for (let v = 0; v < 4; v++) nor.set([nx, 0, nz], k * 12 + v * 3)
      met.set([0, 0, long, high, long, 0, long, high, long, high, long, high, 0, high, long, high], k * 16)
      blk.fill(b, k * 4, k * 4 + 4)
      idx.set([0, 1, 2, 0, 2, 3].map((v) => v + k * 4), k * 6)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
    g.setAttribute('metre', new THREE.BufferAttribute(met, 4))
    g.setAttribute('block', new THREE.BufferAttribute(blk, 1))
    g.setIndex(new THREE.BufferAttribute(idx, 1))
    g.computeBoundingSphere()
    return g
  })
}
