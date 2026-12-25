import * as THREE from 'three/webgpu'
import { Herd, reader, type Kind, type View } from '../core/herd'
import type { Light } from '../look/lit'
import { bend, roomSeen, S } from '../look/surfaces'
import {
  Fn, If, abs, attribute, cameraPosition, clamp, cos, dot, finding, flat, float, floor, fract, fwidth, max, min, mix, mod, normalize, positionPrevious, positionWorld, saturate, select, pow, sin, smoothstep, step,
  storage, texture, uint, varying, vec2, vec3, vec4, normalGeometry, positionGeometry, sign, type Node,
} from '../look/tsl'
import { BLOCK, H, W, WALL, type City } from './data'
import { dice, noise, stones } from './ground'
import { CELL, HOMES, layout, type Layout } from './layout'
import { C, P, pieces } from './modules'
import { SIGN, signSheet } from './signs'

/** How far the small things are drawn. */
const UNTIL: Record<number, number[]> = { [C.belt]: [45, 160, 0], [C.crown]: [45, 130, 5000], [C.plants]: [30, 95, 0], [C.toldo]: [60, 260, 0], [C.cool]: [40, 150, 0], [C.pipe]: [45, 170, 0] }
const linear = (hex: number) => new THREE.Color().setHex(hex)
/** Paint as it is in the open: a little deeper in colour than on the card. */
const warmed = (hex: number, share: number) => { const c = linear(hex), m = (c.r + c.g + c.b) / 3; return c.setRGB(m + (c.r - m) * 1.18, m + (c.g - m) * 1.18, m + (c.b - m) * 1.18).multiplyScalar(share) }

/** What the shaders know about each house: wall, trim, paint and slat colours; and after them how long the letters of each sign are. */
function styleTable(made: Layout, letters: Float32Array) {
  const data = new Float32Array(made.styles.length * 16 + letters.length * 4)
  letters.forEach((long, i) => { data[made.styles.length * 16 + i * 4] = long })
  made.styles.forEach((st, i) => {
    const wall = warmed(st.wall, 0.7), trim = warmed(st.trim, 0.7), frame = linear(st.frame), slats = linear(st.slats)
    data.set([wall.r, wall.g, wall.b, st.layer, trim.r, trim.g, trim.b, st.manner === 'modern' ? 1 : 0, frame.r, frame.g, frame.b, st.seed, slats.r, slats.g, slats.b, st.manner === 'stone' ? 1 : 0], i * 16)
  })
  return storage(new THREE.StorageBufferAttribute(data, 4), 'vec4', data.length / 4).toReadOnly()
}

export function buildFacades(city: City, light: Light) {
  const made = layout(city)
  const { map: signs, letters } = signSheet()
  const table = styleTable(made, letters)
  const look = light.look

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
      // Old coats show through, and near the ground some plaster has come off.
      const coat = smoothstep(0.5, 0.56, noise(at.mul(0.62).add(style.seed.mul(77))).mul(0.7).add(noise(at.mul(3.7)).mul(0.3)))
      colour.mulAssign(mix(vec3(1), vec3(0.93, 0.925, 0.9), coat))
      const worn = fract(style.seed.mul(23.7)), off = smoothstep(0.03, 0.045, noise(at.mul(1.9).add(9)).mul(0.62).add(noise(at.mul(7.3)).mul(0.38)).sub(mix(0.99, 0.7, worn)).sub(up.mul(0.05))).toVar()
      colour.assign(mix(colour, look.grain(S.concrete, at.div(1.1)).mul(vec3(0.3, 0.265, 0.225)), off))
    })
    // Rain and soot: broad blotches, and streaks that run down.
    const blotch = noise(at.mul(vec2(0.23, 0.31)).add(style.seed.mul(57)))
    const streak = noise(at.mul(vec2(2.6, 0.13)).add(style.seed.mul(31))).mul(0.65).add(noise(at.mul(vec2(9.1, 0.35))).mul(0.35))
    colour.mulAssign(blotch.mul(0.24).add(0.84)).mulAssign(float(1).sub(smoothstep(0.52, 0.86, streak).mul(0.26)))
    colour.assign(mix(colour, colour.mul(vec3(0.62, 0.58, 0.54)), smoothstep(1.7, 0.1, up).mul(0.55)))
    void blur
    return { colour, slope, rough }
  }

  /** A window pane: the room behind, its curtains and the day's light falling in. */
  const pane = (at: Node, own: Node, eye: Node, wide: Node, tall: Node, blur: Node) => {
    // at: metres from the middle of the opening and from its sill; eye: view direction in the wall's own axes.
    const slant = clamp(eye.xy.div(max(abs(eye.z), 0.15)), -3, 3)
    const cloth = at.add(slant.mul(0.12))
    const u = abs(cloth.x).div(wide.mul(0.5))
    const drawn = fract(own.mul(17.3)), kind = fract(own.mul(41.7))
    const folds = sin(cloth.x.mul(34).add(sin(cloth.x.mul(11)).mul(2))).mul(0.14).add(sin(cloth.x.mul(71).add(own.mul(30))).mul(0.07)).add(0.82)
    // Heavy curtains to the sides, or thin white ones all over, as most in Madrid.
    const curtain = smoothstep(drawn.mul(0.5).add(0.35), drawn.mul(0.5).add(0.39), u).mul(step(kind, 0.38))
    const sheer = step(0.38, kind).mul(step(kind, 0.72)).mul(smoothstep(0.02, 0.05, abs(cloth.x))).mul(mix(0.78, 0.94, fract(own.mul(5.7))))
    const lit = step(0.8, fract(own.mul(23.9)))
    const layer = floor(fract(own.mul(61.3)).mul(3.99)).add(HOMES)
    const room = roomSeen(look, layer, vec2(at.x.add(fract(own.mul(9.1)).sub(0.5).mul(1.4)), at.y.add(0.35)), normalize(eye), 2.2, 2.9, 4.2, blur)
    const inside = room.mul(mix(vec3(0.085, 0.08, 0.075), vec3(1.05, 0.8, 0.5), lit))
    const linen = mix(vec3(0.42, 0.41, 0.39), mix(vec3(0.4, 0.3, 0.22), vec3(0.3, 0.12, 0.09), step(0.7, fract(own.mul(3.3)))), step(kind, 0.38)).mul(folds)
    const cover = max(curtain, sheer)
    // Cloth takes the light of the street; the room gives what it has.
    return { colour: linen.mul(cover), glow: inside.mul(float(1).sub(cover)).add(linen.mul(cover).mul(lit).mul(vec3(0.7, 0.5, 0.28))) }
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
    const style = { wall: flat(table.element(uint(g3.x).mul(4))), trim: flat(table.element(uint(g3.x).mul(4).add(1))), frame: flat(table.element(uint(g3.x).mul(4).add(2))), slats: flat(table.element(uint(g3.x).mul(4).add(3))), seed: float(0) as Node }
    style.seed = style.frame.w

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
      const low = step(0.1, cell3.w).toVar(), up = mix(float(9), inCell.y, low).toVar()
      const isShop = step(C.shop - 0.5, kind).mul(step(kind, C.shop + 0.5)).toVar()
      // Shops keep the number of their sign and of the room behind in one number.
      const sign_ = select(isShop.greaterThan(0.5), mod(cell3.z, 128), float(0)).toVar(), taste = fract(sign_.mul(0.377).add(style.seed.mul(7.9))).toVar()
      const paintOf = (n: Node) => mix(mix(mix(vec3(0.022, 0.05, 0.036), vec3(0.11, 0.022, 0.02), step(0.22, n)), mix(vec3(0.018, 0.018, 0.02), vec3(0.02, 0.035, 0.065), step(0.6, n)), step(0.4, n)), mix(vec3(0.42, 0.38, 0.3), vec3(0.16, 0.08, 0.036), step(0.88, n)), step(0.74, n))
      const front_ = paintOf(taste).toVar(), wooden = isShop.mul(step(0.5, fract(taste.mul(13.1)))).toVar()
      const hidden = float(1).toVar()

      if (far) {
        const x = abs(middle.x), y = middle.y
        const inside = step(x, half).mul(step(0, y)).mul(step(y, cell.w)).mul(step(0.5, kind))
        const isDoor = step(C.door - 0.5, kind).mul(step(kind, C.door + 0.5))
        const isArcade = step(C.arcade - 0.5, kind).mul(step(kind, C.arcade + 0.5))
        const isModern = step(C.modern - 0.5, kind).mul(step(kind, C.modern + 0.5))
        const isGrille = step(C.grille - 0.5, kind).mul(step(kind, C.grille + 0.5))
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
        const rail = step(0.05, cell2.z).mul(float(1).sub(isShop))
        const railed = rail.mul(step(y, 1.05)).mul(step(-0.15, y)).mul(max(step(x, half.add(0.28)), isWide))
        const bar = step(0.62, fract(middle.x.mul(7.5)))
        const solid = max(step(1.0, y), step(y, 0.02))
        const mean = saturate(blur.mul(12))
        const cover = railed.mul(max(mix(bar, 0.32, mean), solid))
        code.assign(select(cover.greaterThan(0.5), P.iron, code))
        code.assign(select(isGrille.mul(inside).mul(step(0.86, fract(x.div(half).mul(4)))).greaterThan(0.5), P.iron, code))
        hidden.mulAssign(float(1).sub(railed.mul(mean).mul(0.3)))
        // The slab's shadow on the wall below.
        hidden.mulAssign(float(1).sub(rail.mul(smoothstep(-0.75, -0.15, y)).mul(step(y, -0.1)).mul(max(step(x, half.add(0.28)), isWide)).mul(0.35)))
      }
      const is = (...n: number[]) => n.map((k) => abs(code.sub(k)).lessThan(0.5)).reduce((a, b) => a.or(b))
      If(is(P.wall), () => {
        const w = wall(style, at, up, blur)
        colour.assign(w.colour); slope.assign(w.slope); rough.assign(w.rough)
        const side = abs(middle.x), under = middle.y.negate(), opening = step(0.5, kind)
        // Corner stones, long and short in turn, where the house ends.
        const end = float(1).sub(isShop).mul(step(0.3, fract(style.seed.mul(37.3)))).mul(step(style.wall.w, 6.5)).mul(float(1).sub(style.trim.w))
        const atEnd = max(step(0.5, mod(cell3.z, 2)).mul(step(0, middle.x)), step(1.5, cell3.z).mul(step(middle.x, 0))).mul(end)
        const course = floor(positionWorld.y.div(0.44)), toEnd = cell.x.mul(0.5).sub(side)
        const corner = atEnd.mul(step(toEnd, mix(0.36, 0.56, mod(course, 2))))
        If(corner.greaterThan(0.5), () => {
          const joint = smoothstep(0.02, 0.008, min(fract(positionWorld.y.div(0.44)), float(1).sub(fract(positionWorld.y.div(0.44)))).mul(0.44))
          colour.assign(style.trim.rgb.mul(look.grain(S.limestone, at.div(1.7))).mul(dice(vec2(course, style.seed.mul(300))).mul(0.16).add(0.86)).mul(float(1).sub(joint.mul(0.5))))
        })
        // The lowest storey scored to look like stone.
        const scored = low.mul(step(style.wall.w, 5.5)).mul(step(0.45, fract(style.seed.mul(71.7)))).mul(float(1).sub(corner))
        const groove = stones(vec2(at.x, up), 0.95, 0.5, 0.014).joint.mul(scored)
        colour.mulAssign(float(1).sub(groove.mul(0.45)))
        // Rain carries dirt down from sills and slabs.
        const drip = smoothstep(0.42, 0.8, noise(vec2(at.x.mul(8.3), at.y.mul(0.32)))).mul(smoothstep(1.7, 0.05, under)).mul(step(0, under)).mul(smoothstep(half.add(0.34), half.add(0.12), side)).mul(opening)
        const beside = smoothstep(0.42, 0.75, noise(vec2(at.x.mul(6.1).add(5), at.y.mul(0.2)))).mul(smoothstep(half.add(0.5), half.add(0.1), side)).mul(step(half, side)).mul(smoothstep(1.4, -0.2, middle.y)).mul(opening)
        colour.mulAssign(mix(vec3(1), vec3(0.52, 0.48, 0.43), drip.mul(0.75).add(beside.mul(0.3)).min(0.85)))
        // Granite foot of the house, its top edge worn.
        const foot = step(up, float(0.92).add(floor(at.x.div(1.2)).mul(12.7).sin().mul(0.0)))
        const slabs = stones(vec2(at.x, up), 1.2, 0.92, 0.006)
        colour.assign(mix(colour, look.grain(S.granite, at.div(0.9)).mul(vec3(0.3, 0.29, 0.275)).mul(float(1).sub(slabs.joint.mul(0.6))).mul(dice(slabs.cell).mul(0.2).add(0.85)).mul(smoothstep(-0.1, 0.5, up).mul(0.4).add(0.6)), foot))
        // Old shops stand in a front of painted wood that takes up the whole bay.
        const panel = wooden.mul(step(middle.y, cell.w.add(0.7))).mul(step(0.24, up))
        If(panel.greaterThan(0.5), () => {
          const px = side.sub(half), board = smoothstep(0.012, 0.03, min(abs(px.sub(0.09)), min(abs(middle.y.sub(0.75)), abs(middle.y.sub(cell.w.sub(0.25))))))
          colour.assign(front_.mul(board.mul(0.45).add(0.55)).mul(noise(at.mul(vec2(19, 1.3))).mul(0.24).add(0.88)))
          rough.assign(0.42); slope.assign(vec2(0))
        })
        // Soot gathers beside and below the openings.
        const e = max(side.sub(half), max(middle.y.sub(cell.w), under))
        crease.assign(mix(1, smoothstep(0, 0.22, abs(e)).mul(0.25).add(0.75), opening))
      }).ElseIf(is(P.trim, P.slab), () => {
        // Upper sides are black with years of dust and rain.
        const top_ = smoothstep(0.4, 0.8, face.y), runs = smoothstep(0.5, 0.85, noise(at.mul(vec2(7.3, 0.4))))
        colour.assign(style.trim.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(1.3)), 0.7)).mul(noise(at.mul(vec2(1.7, 0.5))).mul(0.2).add(0.82)))
        colour.mulAssign(mix(vec3(1), vec3(0.5, 0.47, 0.42), max(top_.mul(0.8), runs.mul(0.42))))
        slope.assign(look.rough(S.concrete, at.div(1.3)).xy.mul(0.4))
        rough.assign(0.82)
      }).ElseIf(is(P.base), () => {
        colour.assign(look.grain(S.granite, at.div(0.9)).mul(vec3(0.34, 0.33, 0.31)))
        rough.assign(0.6)
      }).ElseIf(is(P.frame), () => {
        colour.assign(mix(style.frame.rgb, front_, isShop).mul(noise(at.mul(9)).mul(0.16).add(0.86)))
        rough.assign(0.46)
      }).ElseIf(is(P.glass), () => {
        const g = pane(middle, own, eye, cell.z, cell.w, blur)
        colour.assign(g.colour); glow.assign(g.glow)
        rough.assign(0.05)
        // Old panes are never quite flat.
        const leaf = sign(middle.x)
        slope.assign(vec2(sin(at.y.mul(2.3).add(own.mul(40))).mul(0.006).add(leaf.mul(fract(own.mul(9)).sub(0.5)).mul(0.07)), sin(at.x.mul(3.1).add(own.mul(20))).mul(0.006)))
      }).ElseIf(is(P.iron), () => {
        colour.assign(vec3(0.016, 0.017, 0.018)); rough.assign(0.48)
      }).ElseIf(is(P.louvre), () => {
        const sl = slatted(style.slats.rgb, middle.y, 0.055, blur)
        colour.assign(sl.colour.mul(noise(at.mul(5)).mul(0.2).add(0.85))); slope.assign(sl.slope); rough.assign(0.6)
      }).ElseIf(is(P.blind), () => {
        const sl = slatted(mix(style.slats.rgb, vec3(0.62, 0.58, 0.5), step(0.6, fract(style.seed.mul(13)))), middle.y, 0.045, blur)
        colour.assign(sl.colour.mul(noise(at.mul(vec2(3, 0.8))).mul(0.3).add(0.76))); slope.assign(sl.slope); rough.assign(0.62)
      }).ElseIf(is(P.door), () => {
        const wood = mix(vec3(0.095, 0.05, 0.026), vec3(0.03, 0.055, 0.04), step(0.6, style.seed))
        colour.assign(wood.mul(noise(at.mul(vec2(26, 1.4))).mul(0.5).add(0.7))); rough.assign(0.38)
      }).ElseIf(is(P.sign), () => {
        const id = sign_
        // Long names shrink until they fit the board, with a little room at both ends.
        const share = min(1, cell.z.add(0.04).div(max(table.element(uint(id.add(0.5)).add(made.styles.length * 4)).x, 0.1))).toVar()
        const q = vec2(middle.x.div(SIGN.wide), middle.y.sub(cell.w).sub(0.04).div(SIGN.tall).sub(0.5)).div(share).add(0.5).toVar()
        const ink = texture(signs, vec2(mod(id, 4).add(clamp(q.x, 0.002, 0.998)).div(4), floor(id.div(4)).add(float(1).sub(clamp(q.y, 0.03, 0.97))).div(32))).level(clamp(blur.mul(110).div(share).log2(), 0, 5))
        colour.assign(ink.rgb.mul(0.92)); rough.assign(0.45)
        glow.assign(ink.rgb.mul(ink.rgb).mul(vec3(1, 0.86, 0.66)).mul(mix(0.12, 0.6, step(0.55, fract(taste.mul(29))))))
      }).ElseIf(is(P.shop), () => {
        // Behind the glass a photographed room, one for each pair of bays; in the arcades of the square the walk under them.
        const cave = step(C.arcade - 0.5, kind)
        const way = normalize(eye)
        const room = roomSeen(look, mix(floor(cell3.z.div(128)), 19, cave), vec2(middle.x.sub(cell2.z), middle.y), way, 4.3, cell.w.add(0.45), 8.4, blur)
        const lamp = mix(0.4, 0.76, fract(taste.mul(31.7)))
        colour.assign(vec3(0.012))
        glow.assign(room.mul(vec3(1.12, 0.96, 0.78)).mul(lamp).mul(mix(1, 0.16, cave)))
        rough.assign(mix(0.05, 0.9, cave))
        // Bills and stickers on the inside of the pane.
        const spot = middle.sub(vec2(0, 0.35)).div(vec2(0.31, 0.43)), which = floor(spot), number = dice(which.add(floor(own.mul(300)))), on = fract(spot).sub(0.5).add(vec2(number, fract(number.mul(9))).sub(0.5).mul(0.3))
        const bill = step(0.968, number).mul(step(abs(on.x), 0.3)).mul(step(abs(on.y), 0.32)).mul(step(0, which.y)).mul(step(which.y, 3.5)).mul(float(1).sub(cave))
        const print = step(0.5, fract(on.y.mul(9))).mul(step(abs(on.x), 0.22)).mul(step(on.y, 0.12))
        colour.assign(mix(colour, mix(vec3(0.62, 0.6, 0.55), mix(vec3(0.6, 0.42, 0.1), vec3(0.45, 0.06, 0.05), step(0.993, number)), step(0.984, number)).mul(float(1).sub(print.mul(0.6))), bill)); glow.mulAssign(float(1).sub(bill)); rough.assign(mix(rough, 0.6, bill))
        // Some have their iron shutter down, painted over by night.
        const shut = step(0.9, fract(taste.mul(17.9))).mul(step(fract(sign_.div(12).floor().mul(0.21)), 0.8)).mul(isShop)
        If(shut.greaterThan(0.5), () => {
          const rib = fract(middle.y.div(0.075)), seen = saturate(float(0.05).div(blur.add(1e-4)).sub(0.4))
          const q = middle.add(own.mul(50)), swirl = noise(q.mul(1.7)).mul(0.6).add(noise(q.mul(3.1).add(7)).mul(0.4))
          const paint = smoothstep(0.05, 0.03, abs(swirl.sub(0.5))).mul(smoothstep(2.1, 1.5, middle.y)).mul(step(0.3, fract(taste.mul(91))))
          const spray = mix(vec3(0.02, 0.02, 0.025), mix(vec3(0.05, 0.16, 0.34), vec3(0.42, 0.06, 0.1), step(0.5, fract(taste.mul(57)))), step(0.4, fract(taste.mul(43))))
          colour.assign(mix(mix(vec3(0.3, 0.3, 0.29), front_.add(0.05), step(0.6, fract(taste.mul(5.3)))), spray, paint).mul(mix(0.8, mix(0.55, 1.05, smoothstep(0, 0.5, rib)), seen)).mul(noise(at.mul(vec2(2, 0.7))).mul(0.3).add(0.75)))
          slope.assign(vec2(0, rib.sub(0.5).mul(-0.8).mul(seen))); rough.assign(0.5); glow.assign(vec3(0))
        })
      }).ElseIf(is(P.leaf), () => {
        const v = dice(floor(at.mul(17)).add(own.mul(70))), bloom = step(0.78, v).mul(step(0.35, own))
        colour.assign(mix(mix(vec3(0.03, 0.075, 0.02), vec3(0.1, 0.17, 0.05), fract(v.mul(7))), mix(vec3(0.55, 0.05, 0.05), vec3(0.6, 0.2, 0.3), step(0.6, fract(own.mul(9)))), bloom)); rough.assign(0.6)
        glow.assign(colour.mul(colour).mul(light.bake.sunlit(positionWorld, 1)).mul(1.2))
      }).ElseIf(is(P.pot), () => {
        colour.assign(mix(vec3(0.32, 0.13, 0.07), vec3(0.45, 0.43, 0.4), step(0.66, own)).mul(noise(at.mul(11)).mul(0.3).add(0.75))); rough.assign(0.85)
      }).ElseIf(is(P.awning), () => {
        // One cloth a house: green, sand, brick red, or striped.
        const n = fract(style.seed.mul(47.1)), cloth = mix(mix(vec3(0.035, 0.12, 0.06), vec3(0.42, 0.33, 0.2), step(0.45, n)), vec3(0.32, 0.07, 0.035), step(0.75, n))
        const stripe = step(0.5, fract(middle.x.div(0.32))).mul(step(0.5, fract(style.seed.mul(19.9))))
        colour.assign(mix(cloth, vec3(0.55, 0.52, 0.45), stripe.mul(0.85)).mul(noise(at.mul(vec2(3, 0.9))).mul(0.3).add(0.72))); rough.assign(0.9)
        // Seen from below the sun comes through.
        glow.assign(colour.mul(smoothstep(0, -0.5, face.y)).mul(light.bake.sunlit(positionWorld.add(vec3(0, 0.4, 0)), 0.5)).mul(vec3(1.1, 0.95, 0.7)))
      }).ElseIf(is(P.vent), () => {
        const q = vec2(middle.x.sub(cell.x.mul(0.5)).add(0.09), middle.y.sub(cell.w).add(0.35)), d = q.length()
        const fan = smoothstep(0.235, 0.225, d).mul(smoothstep(0.7, 0.9, abs(face.y).oneMinus())), rings = step(0.5, fract(d.div(0.022)))
        colour.assign(mix(vec3(0.5, 0.49, 0.45).mul(noise(at.mul(vec2(5, 1.2))).mul(0.35).add(0.68)), mix(vec3(0.02), vec3(0.2), rings.mul(saturate(float(0.012).div(blur.add(1e-4)))).mul(0.8)), fan)); rough.assign(0.55)
      }).ElseIf(is(P.zinc), () => {
        colour.assign(mix(vec3(0.2, 0.205, 0.21), style.wall.rgb.mul(0.8), step(0.5, fract(style.seed.mul(83)))).mul(noise(at.mul(vec2(4, 1.1))).mul(0.4).add(0.66))); rough.assign(0.5)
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
    return light.dress(m, { albedo: f.colour, rough: f.rough, normal: bend(face, f.slope), face, crease: f.crease, glow: f.glow, shine, glass: true })
  }

  const shapes = pieces()
  const kinds: Kind[] = shapes.map(([name, forms], k) => ({
    name, shapes: forms,
    until: UNTIL[k] ?? [38, 125, 5000], shadow: k === C.blank || k === C.belt ? -1 : 1,
  }))
  const herd = new Herd(kinds, made.cells, made.kinds, CELL / 4, (r) => {
    const a = r(0), b = r(1)
    return vec4(a.x, a.y.add(b.y.mul(0.5)), a.z, max(b.x, b.y).mul(0.75).add(1))
  }, (view) => {
    const near = material(view, false), far = material(view, true)
    return shapes.map((_, k) => (k === C.gate || (k !== C.shop && UNTIL[k]) ? [near] : [near, near, far]))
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
    // Without this they stand in full sun wherever they are: a bright slit between two houses, white gables in dark streets.
    mesh.receiveShadow = true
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
