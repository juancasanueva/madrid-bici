import * as THREE from 'three/webgpu'
import { Herd, reader, type Kind, type View } from '../core/herd'
import type { Light } from '../look/lit'
import { bend, roomSeen, S } from '../look/surfaces'
import { is, office, pane, slatted, spot, wall, WALLS, Walls, type Dress } from './fronts'
import {
  Fn, If, abs, attribute, cameraPosition, clamp, cos, dot, finding, flat, float, floor, fract, fwidth, max, min, mix, mod, normalize, positionPrevious, positionWorld, saturate, select, pow, sin, smoothstep, step,
  storage, texture, uint, varying, vec2, vec3, vec4, normalGeometry, positionGeometry, sign, type Node,
} from '../look/tsl'
import { BLOCK, H, W, WALL, type City } from './data'
import { dice, noise, stones } from './ground'
import { CELL, FINISH, layout, WAYS, type Layout } from './layout'
import { C, P, pieces } from './modules'
import { SIGN, signSheet } from './signs'

/** How far the small things are drawn. */
const UNTIL: Record<number, number[]> = { [C.belt]: [45, 160, 0], [C.crown]: [45, 130, 5000], [C.plants]: [30, 95, 0], [C.toldo]: [60, 260, 0], [C.cool]: [40, 150, 0], [C.pipe]: [45, 170, 0], [C.fins]: [45, 200, 900], [C.coping]: [45, 150, 5000], [C.pane]: [40, 140, 0] }
/** Pieces drawn by the shader for shops and small things, the rest is the house itself. */
const STREET = new Set<number>([C.shop, C.arcade, C.plants, C.toldo, C.cool])
/** What each shader can paint: the shorter the list, the faster it runs. */
const USED = {
  house: [P.wall, P.glass, P.trim, P.frame, P.blind, P.metal, P.iron, P.tinted, P.louvre, P.door, P.base, P.zinc],
  street: [P.wall, P.shop, P.sign, P.frame, P.base, P.trim, P.iron, P.leaf, P.pot, P.awning, P.vent],
  far: [P.wall, P.glass, P.trim, P.frame, P.blind, P.metal, P.iron, P.tinted, P.louvre, P.door, P.sign, P.shop],
  clear: [P.clear],
}
const linear = (hex: number) => new THREE.Color().setHex(hex)
/** Paint as it is in the open: a little deeper in colour than on the card. */
const warmed = (hex: number, share: number) => { const c = linear(hex), m = (c.r + c.g + c.b) / 3; return c.setRGB(m + (c.r - m) * 1.18, m + (c.g - m) * 1.18, m + (c.b - m) * 1.18).multiplyScalar(share) }

/** What the shaders know about each house: wall, trim, paint and slat colours; and after them how long the letters of each sign are. */
function styleTable(made: Layout, letters: Float32Array) {
  const data = new Float32Array(made.styles.length * 16 + letters.length * 4)
  letters.forEach((long, i) => { data[made.styles.length * 16 + i * 4] = long })
  made.styles.forEach((st, i) => {
    const later = st.way !== 'none', wall = later ? linear(st.wall).multiplyScalar(0.86) : warmed(st.wall, 0.7), trim = later ? linear(st.trim).multiplyScalar(0.8) : warmed(st.trim, 0.7), frame = linear(st.frame), slats = linear(st.slats)
    data.set([wall.r, wall.g, wall.b, st.layer, trim.r, trim.g, trim.b, WAYS.indexOf(st.way), frame.r, frame.g, frame.b, st.seed, slats.r, slats.g, slats.b, st.manner === 'stone' ? 1 : 0], i * 16)
  })
  return storage(new THREE.StorageBufferAttribute(data, 4), 'vec4', data.length / 4).toReadOnly()
}

export function buildFacades(city: City, light: Light) {
  const made = layout(city)
  const { map: signs, letters } = signSheet()
  const table = styleTable(made, letters)
  const look = light.look

  const walls = new Walls()
  const sun = light.bake.sun

  /**
   * house: every piece has its own faces. street: shops and what hangs on the fronts. far: one flat piece a cell, windows
   * and all painted on. clear: panes one looks through.
   */
  const material = (view: View, part_: 'house' | 'street' | 'far' | 'clear') => {
    const far = part_ === 'far'
    const read = reader(view)
    const g0 = read(0), g1 = read(1), g2 = read(2), g3 = read(3)
    const high = attribute('high', 'vec4'), out = attribute('out', 'vec4')
    const local = Fn(() => {
      const only = floor(out.w.div(100).add(0.001)), share = max(fract(g2.w.mul(13.7)).mul(1.9).sub(0.9), 0.04)
      const drop = share.mul(select(only.equal(1), g1.w, select(only.equal(4), 2.05, 0)))
      const closed = step(7.5, mod(g3.z, 16)), gone = select(only.equal(2), float(1).sub(closed), select(only.equal(3), closed, 0))
      return vec3(
        positionGeometry.x.mul(g1.z).mul(0.5).add(positionGeometry.y.mul(g1.x).mul(0.5)).add(positionGeometry.z),
        high.x.mul(g1.w).add(high.y.mul(g1.y)).add(high.z.mul(g2.x)).add(high.w).sub(drop),
        out.x.add(out.y.mul(g2.y)).add(out.z.mul(g2.z)),
      ).mul(float(1).sub(gone))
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
    // Looked up here and not at the corners: only sixteen values travel from there.
    const row = (k: number) => table.element(uint(cell3.x.add(0.5)).mul(4).add(k)).toVar()
    // Out of the house, level and square to the front.
    const outward = vec2(axis.y.negate(), axis.x)

    const f = spot(() => {
      const style: Dress = { wall: row(0), trim: row(1), frame: row(2), slats: row(3), seed: null }
      style.seed = style.frame.w
      const along = dot(positionWorld.xz, axis)
      // On faces that look sideways, up or down the texture runs into the wall.
      const flatly = step(0.7, abs(face.y))
      const at = vec2(along.add(inCell.z.mul(float(1).sub(flatly))), positionWorld.y.add(inCell.z.mul(flatly))).toVar()
      const blur = max(fwidth(positionWorld.y), fwidth(along)).toVar()
      const middle = vec2(inCell.x, inCell.y.sub(cell2.x)).toVar()
      const own = cell2.w
      const toEye = positionWorld.sub(cameraPosition)
      const eye = vec3(dot(toEye.xz, axis), toEye.y, dot(toEye.xz, outward)).toVar()
      const colour = vec3(0.5).toVar(), rough = float(0.85).toVar(), slope = vec2(0).toVar(), crease = float(1).toVar(), glow = vec3(0).toVar(), metal = float(0).toVar()
      const code = part.toVar(), sunk = max(inCell.z.negate(), 0).toVar()
      const kind = cell3.y, kinds = (...n: number[]) => is(kind, ...n)
      const half = cell.z.mul(0.5), tall = cell.w
      const low = step(0.1, cell3.w).toVar(), up = mix(float(9), inCell.y, low).toVar()
      const isShop = select(kinds(C.shop), 1, 0).toVar(), later = step(0.5, style.trim.w).toVar()
      const last = select(kinds(C.shop, C.arcade), 0, step(3.5, mod(cell3.z, 8))).toVar()
      // Shops keep the number of their sign and of the room behind in one number.
      const sign_ = select(isShop.greaterThan(0.5), mod(cell3.z, 128), float(0)).toVar(), taste = fract(sign_.mul(0.377).add(style.seed.mul(7.9))).toVar()
      const paintOf = (n: Node) => mix(mix(mix(vec3(0.022, 0.05, 0.036), vec3(0.11, 0.022, 0.02), step(0.22, n)), mix(vec3(0.018, 0.018, 0.02), vec3(0.02, 0.035, 0.065), step(0.6, n)), step(0.4, n)), mix(vec3(0.42, 0.38, 0.3), vec3(0.16, 0.08, 0.036), step(0.88, n)), step(0.74, n))
      const front_ = paintOf(taste).toVar(), wooden = isShop.mul(step(0.5, fract(taste.mul(13.1)))).toVar()

      if (far) {
        // Looks through the opening on to what lies behind it, so that windows keep their depth however far they are.
        const slant = eye.xy.div(max(eye.z.abs(), eye.length().mul(0.13))).toVar(), y = middle.y.toVar(), x = middle.x.toVar()
        const across = select(kinds(C.ribbon, C.curtain, C.attic), 1, 0).toVar(), reach = half.add(across.mul(9))
        const inside = step(abs(x), reach).mul(step(0, y)).mul(step(y, tall)).mul(step(0.5, kind)).toVar()
        const deep = select(kinds(C.closed), 0.1, cell2.y), b = middle.add(slant.mul(deep)).toVar()
        const seen = inside.mul(step(abs(b.x), reach)).mul(step(0, b.y)).mul(step(b.y, tall)).toVar()
        const paned = float(1).sub(select(kinds(C.door, C.shop, C.arcade), 1, 0)), thin = step(blur, 0.14)
        const share = max(fract(own.mul(13.7)).mul(1.9).sub(0.9), 0.04)
        If(inside.greaterThan(0.5), () => {
          // The sides of the hole, or its back.
          sunk.assign(select(seen.greaterThan(0.5), deep, deep.mul(0.5)))
          code.assign(select(paned.greaterThan(0.5), P.wall, P.trim))
          If(seen.greaterThan(0.5), () => {
            middle.assign(b); at.addAssign(b.sub(vec2(x, y)))
            If(kinds(C.loggia, C.attic), () => {
              const door = step(half.negate().add(0.3), b.x).mul(step(b.x, half.sub(0.95))).mul(step(b.y, 2.15)), bar = max(step(half.sub(1.0), b.x), step(b.x, half.negate().add(0.36))).mul(thin)
              code.assign(select(door.greaterThan(0.5), select(b.y.greaterThan(float(2.15).sub(share.mul(2.05))), P.blind, select(bar.greaterThan(0.5), P.frame, P.glass)), P.wall))
            }).ElseIf(kinds(C.closed), () => {
              const bar = max(step(half.mul(0.5).sub(abs(fract(b.x.div(half).mul(2)).sub(0.5)).mul(half)), 0.04), step(abs(b.y.sub(tall.sub(0.58))), 0.04)).mul(thin)
              code.assign(select(b.y.lessThan(0.98), P.wall, select(bar.greaterThan(0.5), P.frame, P.glass)))
            }).ElseIf(paned.greaterThan(0.5), () => {
              const bars = max(step(half.sub(0.07), abs(b.x)).mul(float(1).sub(across)), max(step(abs(fract(b.x.div(cell.x).mul(3).add(0.5)).sub(0.5)), 0.03).mul(across), max(step(abs(b.x), 0.05).mul(float(1).sub(across)).mul(select(kinds(C.panel), 0, 1)), step(abs(b.y.sub(tall.mul(0.74))), 0.04).mul(float(1).sub(later))))).mul(thin)
              code.assign(select(b.y.greaterThan(tall.sub(share.mul(tall))), P.blind, select(bars.greaterThan(0.5), P.frame, P.glass)))
            }).Else(() => { code.assign(select(kinds(C.door), P.door, P.shop)) })
          })
          // What stands in the plane of the wall itself hides all that.
          const solid = step(7.5, mod(cell3.z, 16)), cutIn = select(kinds(C.loggia, C.attic), 1, 0)
          const bar = step(0.68, fract(x.mul(6.5))), rail = cutIn.mul(step(y, 1.02)).mul(max(solid, max(step(0.97, y), mix(bar, step(0.7, dice(floor(vec2(x.mul(20), y.mul(20))))), step(0.05, blur)))))
          If(rail.greaterThan(0.5), () => { code.assign(select(solid.greaterThan(0.5), P.wall, P.metal)); sunk.assign(0); middle.assign(vec2(x, y)) })
        })
        If(kinds(C.curtain), () => {
          const bar = max(step(abs(abs(x).sub(half)), 0.04), step(abs(x), 0.04)).mul(thin)
          code.assign(select(bar.greaterThan(0.5), P.frame, select(inside.greaterThan(0.5), P.glass, P.tinted))); sunk.assign(0)
        })
        const edge = max(abs(x).sub(half), max(y.sub(tall), y.negate()))
        const ring = step(0, edge).mul(step(edge, mix(0.17, 0.05, later))).mul(step(0.5, kind)).mul(max(float(1).sub(later), select(kinds(C.panel), 1, 0))).mul(paned).mul(float(1).sub(across))
        code.assign(select(ring.greaterThan(0.5), select(later.greaterThan(0.5), P.metal, P.trim), code))
        const slatsHere = select(kinds(C.shutter), 1, 0).mul(step(half, abs(x))).mul(step(abs(x), half.mul(1.52))).mul(step(0, y)).mul(step(y, tall))
        code.assign(select(slatsHere.greaterThan(0.5), P.louvre, code))
        const board = isShop.mul(step(abs(x), half.add(0.12))).mul(step(tall.add(0.04), y)).mul(step(y, tall.add(0.62)))
        code.assign(select(board.greaterThan(0.5), P.sign, code))
        const isWide = select(kinds(C.wide, C.terrace), 1, 0), full = select(kinds(C.terrace), 1, 0)
        const rail = step(0.05, cell2.z).mul(float(1).sub(isShop)).mul(select(kinds(C.glassy), 0, 1))
        const railed = rail.mul(step(y, 1.02)).mul(step(-0.2, y)).mul(max(step(abs(x), half.add(0.28)), isWide))
        const solid = max(max(step(0.97, y), step(y, 0.02)), full.mul(step(7.5, mod(cell3.z, 16))))
        const cover = railed.mul(max(mix(step(0.68, fract(x.mul(6.5))), step(0.7, dice(floor(vec2(x.mul(20), y.mul(20))))), step(0.05, blur)), solid))
        code.assign(select(cover.greaterThan(0.5), select(y.lessThan(0.02).or(full.mul(solid).greaterThan(0.5)), P.slab, P.iron), code))
        If(cover.greaterThan(0.5), () => { sunk.assign(0) })
        code.assign(select(select(kinds(C.grille), 1, 0).mul(inside).mul(step(0.86, fract(abs(x).div(half).mul(4)))).greaterThan(0.5), P.iron, code))
      }

      type Part = [number[], () => void]
      const wallHere: Part = [[P.wall], () => {
        const w = wall(look, walls, style, at, up, blur, cell.y)
        colour.assign(w.colour); slope.assign(w.slope); rough.assign(w.rough)
        const side = abs(middle.x), under = middle.y.negate(), opening = step(0.5, kind).mul(step(sunk, 0.02)).toVar(), flush = step(sunk, 0.02)
        // Corner stones, long and short in turn, where the house ends.
        const end = float(1).sub(isShop).mul(step(0.3, fract(style.seed.mul(37.3)))).mul(step(style.wall.w, 6.5)).mul(float(1).sub(later))
        const ends = mod(cell3.z, 4), atEnd = max(step(0.5, mod(ends, 2)).mul(step(0, middle.x)), step(1.5, ends).mul(step(middle.x, 0))).mul(end)
        const course = floor(positionWorld.y.div(0.44)), toEnd = cell.x.mul(0.5).sub(side)
        const corner = atEnd.mul(step(toEnd, mix(0.36, 0.56, mod(course, 2)))).mul(flush).toVar()
        If(corner.greaterThan(0.5), () => {
          const joint = smoothstep(0.02, 0.008, min(fract(positionWorld.y.div(0.44)), float(1).sub(fract(positionWorld.y.div(0.44)))).mul(0.44))
          colour.assign(style.trim.rgb.mul(look.grain(S.limestone, at.div(1.7))).mul(dice(vec2(course, style.seed.mul(300))).mul(0.16).add(0.86)).mul(float(1).sub(joint.mul(0.5))))
        })
        // Old houses have a moulded band under every floor, or none; brick ones of the sixties show the edge of the slab.
        const storeyed = float(1).sub(low).mul(flush).mul(select(kinds(C.blank, C.curtain, C.ribbon, C.panel), step(style.trim.w, 0.5).mul(0.0), 1)).mul(step(0.45, fract(style.seed.mul(11.3)))).mul(step(style.trim.w, 1.5))
        const lip = cell.y.sub(inCell.y), band = storeyed.mul(step(lip, mix(0.2, 0.26, later))).toVar()
        If(band.greaterThan(0.5), () => {
          colour.assign(style.trim.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(1.3)), 0.6)).mul(smoothstep(0.2, 0.12, lip).mul(0.25).add(0.72)))
          slope.assign(vec2(0, smoothstep(0.02, 0.06, lip).sub(smoothstep(0.12, 0.2, lip)).mul(0.5).mul(float(1).sub(later))))
        })
        crease.mulAssign(float(1).sub(storeyed.mul(step(mix(0.2, 0.26, later), lip)).mul(smoothstep(0.42, 0.2, lip)).mul(0.35)))
        // The lowest storey scored to look like stone.
        const scored = low.mul(step(style.wall.w, 5.5)).mul(step(0.45, fract(style.seed.mul(71.7)))).mul(float(1).sub(corner))
        const groove = stones(vec2(at.x, up), 0.95, 0.5, 0.014).joint.mul(scored)
        colour.mulAssign(float(1).sub(groove.mul(0.45)))
        // Bricks set upright over the windows.
        If(is(style.wall.w, FINISH.later).and(opening.greaterThan(0.5)).and(middle.y.greaterThan(tall)).and(middle.y.lessThan(tall.add(0.24))).and(side.lessThan(half.add(0.12))), () => {
          colour.assign(style.wall.rgb.mul(walls.grain(WALLS.brick, vec2(middle.y.sub(tall).mul(0.98).add(0.018), at.x).div(1.72))).mul(0.9)); slope.assign(vec2(0))
        })
        // Rain carries dirt down from sills and slabs.
        const runs = walls.tint(WALLS.grime, vec2(at.x.div(2.3), middle.y.div(3.7).add(0.98)).add(vec2(style.seed.mul(5), 0))).rg
        const drip = runs.r.add(runs.g.mul(0.7)).add(0.12).mul(smoothstep(1.7, 0.05, under)).mul(step(0, under)).mul(smoothstep(half.add(0.3), half.add(0.05), side)).mul(opening)
        const beside = smoothstep(0.42, 0.75, noise(vec2(at.x.mul(6.1).add(5), at.y.mul(0.2)))).mul(smoothstep(half.add(0.5), half.add(0.1), side)).mul(step(half, side)).mul(smoothstep(1.4, -0.2, middle.y)).mul(opening)
        // And from the eaves, past the top floor.
        const eaves = last.mul(smoothstep(2.4, 0, lip)).mul(runs.g.add(runs.r.mul(0.6)).add(0.1)).mul(flush)
        colour.mulAssign(mix(vec3(1), vec3(0.45, 0.41, 0.37), drip.mul(1.1).add(beside.mul(0.3)).add(eaves.mul(0.8)).min(0.8)))
        // Granite foot of the house, its top edge worn.
        const foot = step(up, 0.92).mul(flush)
        If(foot.greaterThan(0.5), () => {
          const slabs = stones(vec2(at.x, up), 1.2, 0.92, 0.006)
          colour.assign(look.grain(S.granite, at.div(0.9)).mul(mix(vec3(0.3, 0.29, 0.275), vec3(0.09, 0.088, 0.086), later.mul(step(0.5, fract(style.seed.mul(43)))))).mul(float(1).sub(slabs.joint.mul(0.6))).mul(dice(slabs.cell).mul(0.2).add(0.85)).mul(smoothstep(-0.1, 0.5, up).mul(0.4).add(0.6)))
          rough.assign(mix(0.8, 0.35, later)); slope.assign(vec2(0))
        })
        // Old shops stand in a front of painted wood that takes up the whole bay.
        const panel = wooden.mul(step(middle.y, tall.add(0.7))).mul(step(0.24, up))
        If(panel.greaterThan(0.5), () => {
          const px = side.sub(half), board = smoothstep(0.012, 0.03, min(abs(px.sub(0.09)), min(abs(middle.y.sub(0.75)), abs(middle.y.sub(tall.sub(0.25))))))
          colour.assign(front_.mul(board.mul(0.45).add(0.55)).mul(noise(at.mul(vec2(19, 1.3))).mul(0.24).add(0.88)))
          rough.assign(0.42); slope.assign(vec2(0))
        })
        // Soot gathers beside and below the openings, and it is dim right under the eaves.
        const e = max(side.sub(half), max(middle.y.sub(tall), under))
        crease.mulAssign(mix(1, smoothstep(0, 0.22, abs(e)).mul(0.25).add(0.75), opening)).mulAssign(mix(1, smoothstep(-0.1, 1.5, lip).mul(0.5).add(0.5), last.mul(flush).mul(mix(1, 0.3, later))))
      }]
      const parts: Part[] = [wallHere,
        [[P.trim, P.slab], () => {
          // Upper sides are black with years of dust and rain.
          const top_ = smoothstep(0.4, 0.8, face.y), runs = walls.tint(WALLS.grime, at.div(vec2(3.1, 2.3))).rgb
          colour.assign(style.trim.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(1.3)), 0.7)).mul(noise(at.mul(vec2(1.7, 0.5))).mul(0.2).add(0.82)))
          colour.mulAssign(mix(vec3(1), vec3(0.45, 0.42, 0.37), max(top_.mul(0.8), runs.b.mul(0.55).add(runs.g.mul(0.5)).min(0.8))))
          slope.assign(look.rough(S.concrete, at.div(1.3)).xy.mul(0.4))
          rough.assign(0.82)
        }],
        [[P.base], () => { colour.assign(look.grain(S.granite, at.div(0.9)).mul(vec3(0.34, 0.33, 0.31))); rough.assign(0.6) }],
        [[P.frame], () => { colour.assign(mix(style.frame.rgb, front_, isShop).mul(noise(at.mul(9)).mul(0.16).add(0.86))); rough.assign(mix(0.46, 0.34, later)) }],
        [[P.glass], () => {
          const works = select(kinds(C.curtain, C.ribbon), 1, 0).toVar(), q = middle.toVar(), mine = own.toVar(), wide = cell.z.toVar()
          // In walls of glass every pane has a room of its own.
          If(works.greaterThan(0.5), () => { const n = select(kinds(C.curtain), 2, 3), k = floor(middle.x.div(cell.x).add(0.5).mul(n)); mine.assign(fract(own.add(k.mul(0.381)))); wide.assign(cell.x.div(n)); q.x.assign(middle.x.sub(k.add(0.5).div(n).sub(0.5).mul(cell.x))) })
          If(works.greaterThan(0.5), () => { const g = office(q, mine, eye, tall, floor(positionWorld.y.div(cell.y))); colour.assign(g.colour); glow.assign(g.glow) })
            .Else(() => { const g = pane(look, q, mine, eye, wide, blur); colour.assign(g.colour); glow.assign(g.glow) })
          rough.assign(0.05)
          // Old panes are never quite flat; new ones are, but each hangs its own way and bulges a little.
          const leaf = sign(middle.x)
          const wavy = vec2(sin(at.y.mul(2.3).add(own.mul(40))).mul(0.006).add(leaf.mul(fract(own.mul(9)).sub(0.5)).mul(0.07)), sin(at.x.mul(3.1).add(own.mul(20))).mul(0.006))
          const hung = vec2(fract(mine.mul(9.3)).sub(0.5), fract(mine.mul(31.7)).sub(0.5)).mul(0.034).add(q.sub(vec2(0, tall.mul(0.5))).mul(vec2(0.012, 0.008)))
          slope.assign(mix(wavy, hung, later))
        }],
        [[P.tinted], () => {
          // Enamelled on the back: the colour lies behind a mirror.
          const n = floor(middle.x.div(cell.x).add(0.5).mul(2)), mine = fract(own.add(n.mul(0.381)).add(step(0, middle.y).mul(0.17)))
          colour.assign(select(kinds(C.curtain), style.wall.rgb.mul(0.8), vec3(0.42, 0.47, 0.46)).mul(mine.mul(0.14).add(0.93))); rough.assign(0.07)
          slope.assign(vec2(fract(mine.mul(9.3)).sub(0.5), fract(mine.mul(31.7)).sub(0.5)).mul(0.03))
        }],
        [[P.iron], () => { colour.assign(vec3(0.016, 0.017, 0.018)); rough.assign(0.48) }],
        [[P.metal], () => { colour.assign(mix(style.frame.rgb, style.trim.rgb.mul(0.8), select(kinds(C.fins, C.coping), 1, 0)).mul(noise(at.mul(vec2(3, 0.7))).mul(0.16).add(0.88))); rough.assign(0.38) }],
        [[P.louvre], () => {
          const sl = slatted(style.slats.rgb, middle.y, 0.055, blur)
          colour.assign(sl.colour.mul(noise(at.mul(5)).mul(0.2).add(0.85))); slope.assign(sl.slope); rough.assign(0.6)
        }],
        [[P.blind], () => {
          const sl = slatted(mix(style.slats.rgb, vec3(0.62, 0.58, 0.5), step(0.6, fract(style.seed.mul(13)))).mul(fract(own.mul(77)).mul(0.24).add(0.8)), middle.y, 0.045, blur)
          colour.assign(sl.colour.mul(noise(at.mul(vec2(3, 0.8))).mul(0.3).add(0.76))); slope.assign(sl.slope); rough.assign(0.62)
        }],
        [[P.door], () => {
          const wood = mix(vec3(0.095, 0.05, 0.026), vec3(0.03, 0.055, 0.04), step(0.6, style.seed))
          colour.assign(wood.mul(walls.grain(WALLS.wood, at.yx.div(1.4))).mul(noise(at.mul(vec2(26, 1.4))).mul(0.2).add(0.9))); rough.assign(0.36)
        }],
        [[P.sign], () => {
          const id = sign_
          // Long names shrink until they fit the board, with a little room at both ends.
          const share = min(1, cell.z.add(0.04).div(max(table.element(uint(id.add(0.5)).add(made.styles.length * 4)).x, 0.1))).toVar()
          const q = vec2(middle.x.div(SIGN.wide), middle.y.sub(cell.w).sub(0.04).div(SIGN.tall).sub(0.5)).div(share).add(0.5).toVar()
          const ink = texture(signs, vec2(mod(id, 4).add(clamp(q.x, 0.002, 0.998)).div(4), floor(id.div(4)).add(float(1).sub(clamp(q.y, 0.03, 0.97))).div(32))).level(clamp(blur.mul(110).div(share).log2(), 0, 5))
          colour.assign(ink.rgb.mul(0.92)); rough.assign(0.45)
          glow.assign(ink.rgb.mul(ink.rgb).mul(vec3(1, 0.86, 0.66)).mul(mix(0.12, 0.6, step(0.55, fract(taste.mul(29))))))
        }],
        [[P.shop], () => {
          // Behind the glass a photographed room, one for each pair of bays; in the arcades of the square the walk under them.
          const cave = step(C.arcade - 0.5, kind)
          const way = normalize(eye)
          const room = roomSeen(look, mix(floor(cell3.z.div(128)), 19, cave), vec2(middle.x.sub(cell2.z), middle.y), way, 4.3, cell.w.add(0.45), 8.4, blur)
          const lamp = mix(0.4, 0.76, fract(taste.mul(31.7)))
          colour.assign(vec3(0.012))
          glow.assign(room.mul(vec3(1.12, 0.96, 0.78)).mul(lamp).mul(mix(1, 0.16, cave)))
          rough.assign(mix(0.05, 0.9, cave))
          // Bills and stickers on the inside of the pane.
          const spot_ = middle.sub(vec2(0, 0.35)).div(vec2(0.31, 0.43)), which = floor(spot_), number = dice(which.add(floor(own.mul(300)))), on = fract(spot_).sub(0.5).add(vec2(number, fract(number.mul(9))).sub(0.5).mul(0.3))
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
        }],
        [[P.leaf], () => {
          const v = dice(floor(at.mul(17)).add(own.mul(70))), bloom = step(0.78, v).mul(step(0.35, own))
          colour.assign(mix(mix(vec3(0.03, 0.075, 0.02), vec3(0.1, 0.17, 0.05), fract(v.mul(7))), mix(vec3(0.55, 0.05, 0.05), vec3(0.6, 0.2, 0.3), step(0.6, fract(own.mul(9)))), bloom)); rough.assign(0.6)
          glow.assign(colour.mul(colour).mul(light.bake.sunlit(positionWorld, 1)).mul(1.2))
        }],
        [[P.pot], () => { colour.assign(mix(vec3(0.32, 0.13, 0.07), vec3(0.45, 0.43, 0.4), step(0.66, own)).mul(noise(at.mul(11)).mul(0.3).add(0.75))); rough.assign(0.85) }],
        [[P.awning], () => {
          // One cloth a house: green, sand, brick red, or striped.
          const n = fract(style.seed.mul(47.1)), cloth = mix(mix(vec3(0.035, 0.12, 0.06), vec3(0.42, 0.33, 0.2), step(0.45, n)), vec3(0.32, 0.07, 0.035), step(0.75, n))
          const stripe = step(0.5, fract(middle.x.div(0.32))).mul(step(0.5, fract(style.seed.mul(19.9))))
          colour.assign(mix(cloth, vec3(0.55, 0.52, 0.45), stripe.mul(0.85)).mul(noise(at.mul(vec2(3, 0.9))).mul(0.3).add(0.72))); rough.assign(0.9)
          // Seen from below the sun comes through.
          glow.assign(colour.mul(smoothstep(0, -0.5, face.y)).mul(light.bake.sunlit(positionWorld.add(vec3(0, 0.4, 0)), 0.5)).mul(vec3(1.1, 0.95, 0.7)))
        }],
        [[P.vent], () => {
          const q = vec2(middle.x.sub(cell.x.mul(0.5)).add(0.09), middle.y.sub(cell.w).add(0.35)), d = q.length()
          const fan = smoothstep(0.235, 0.225, d).mul(smoothstep(0.7, 0.9, abs(face.y).oneMinus())), rings = step(0.5, fract(d.div(0.022)))
          colour.assign(mix(vec3(0.5, 0.49, 0.45).mul(noise(at.mul(vec2(5, 1.2))).mul(0.35).add(0.68)), mix(vec3(0.02), vec3(0.2), rings.mul(saturate(float(0.012).div(blur.add(1e-4)))).mul(0.8)), fan)); rough.assign(0.55)
        }],
        [[P.zinc], () => { colour.assign(mix(vec3(0.2, 0.205, 0.21), style.wall.rgb.mul(0.8), step(0.5, fract(style.seed.mul(83)))).mul(noise(at.mul(vec2(4, 1.1))).mul(0.4).add(0.66))); rough.assign(0.5) }],
        [[P.clear], () => { colour.assign(vec3(0.1, 0.13, 0.12)); rough.assign(0.05) }],
      ]
      const used = USED[part_].map((k) => parts.find(([n]) => n.includes(k))!)
      let chain: any = null
      for (const [n, work] of new Set(used)) chain = chain ? chain.ElseIf(is(code, ...n), work) : If(is(code, ...n), work)
      if (part_ !== 'clear') chain.Else(() => { colour.assign(vec3(0.05, 0.045, 0.04)); rough.assign(0.9) })

      // The hole itself is dim: light comes in from the front only.
      crease.mulAssign(mix(1, float(1).div(sunk.mul(mix(2.1, 0.75, step(1, cell2.y))).add(1)), step(0.01, sunk)))
      // Where the sun comes in through the opening, worked out: far off no shadow is sharp enough for that.
      const ray = vec3(dot(sun.xz, axis), sun.y, dot(sun.xz, outward)).toVar(), facing = max(ray.z, 0.03), soft = max(blur, 0.012)
      const hit = middle.add(ray.xy.mul(sunk).div(facing)), free = select(kinds(C.ribbon, C.attic), 9, 0)
      const through = smoothstep(soft.negate(), soft, min(half.add(free).sub(abs(hit.x)), min(tall.sub(hit.y), hit.y.add(0.3))))
      const open = mix(1, through, step(0.02, sunk)).toVar()
      // Balconies and eaves throw theirs down the wall; near the rider the sharp shadows do that.
      const away = smoothstep(38, 60, toEye.length()), reach = max(cell2.z.mul(select(kinds(C.wide, C.french, C.simple, C.shutter, C.terrace), 1, 0)), 0)
      const over_ = mix(select(reach.greaterThan(0.05), cell2.x.sub(0.1), 90), select(later.greaterThan(0.5), 90, -0.2), last), out_ = mix(reach, 0.6, last)
      const down = cell.y.add(over_).sub(inCell.y).div(max(ray.y, 0.05)), wide_ = select(kinds(C.wide, C.terrace), 9, half.add(0.28)).add(last.mul(9))
      const shade = step(0, down).mul(smoothstep(soft.negate(), soft, out_.sub(facing.mul(down).add(sunk.negate())))).mul(step(abs(middle.x.add(ray.x.mul(down))), wide_)).mul(float(1).sub(low)).mul(away)
      open.mulAssign(float(1).sub(shade))
      const shine = select(rough.lessThan(0.08), select(kinds(C.curtain).or(kinds(C.ribbon)), 0.13, 0.07), 0.04)
      return { colour, rough, slope, crease, metal, glow, open, sunk, shine }
    })
    // A hole takes its light from before the wall, not from the inside of the house.
    const before_ = positionWorld.add(vec3(outward.x, 0, outward.y).mul(f.sunk))
    light.dress(m, { albedo: f.colour, rough: f.rough, metal: f.metal, normal: bend(face, f.slope), face, crease: f.crease, glow: f.glow, shine: f.shine, glass: true, at: before_ })
    m.receivedShadowNode = Fn(([near]: any) => min(near, light.bake.shaded(before_.add(face.mul(0.7)))).mul(f.open)) as any
    if (part_ === 'clear') {
      m.transparent = true
      m.depthWrite = false
      m.side = THREE.DoubleSide
      const look_ = abs(dot(face, normalize(cameraPosition.sub(positionWorld))))
      m.opacityNode = mix(0.75, 0.2, pow(look_, 0.7))
    }
    return m
  }

  const shapes = pieces()
  const kinds: Kind[] = shapes.map(([name, forms], k) => ({
    name, shapes: forms,
    until: UNTIL[k] ?? [38, 125, 5000], shadow: k === C.blank || k === C.belt || k === C.pane ? -1 : 1,
  }))
  const herd = new Herd(kinds, made.cells, made.kinds, CELL / 4, (r) => {
    const a = r(0), b = r(1)
    return vec4(a.x, a.y.add(b.y.mul(0.5)), a.z, max(b.x, b.y).mul(0.75).add(1))
  }, (view) => {
    const house = material(view, 'house'), street = material(view, 'street'), far = material(view, 'far'), clear = material(view, 'clear')
    return shapes.map((_, k) => (k === C.pane ? [clear] : STREET.has(k) ? [street, street, far] : k === C.gate || UNTIL[k] ? [house] : [house, house, far]))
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
    const w = wall(look, walls, { wall: sw, seed: sf.w } as Dress, at, float(3), fwidth(metre.y))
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
  return { herd, group: herd.group, made, ready: walls.ready }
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
