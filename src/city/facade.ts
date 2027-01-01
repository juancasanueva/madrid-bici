import * as THREE from 'three/webgpu'
import { flood } from '../light/flood'
import { evening } from '../light/hour'
import { stow } from '../core/lean'
import { Herd, reader, settled, type Kind, type View } from '../core/herd'
import type { Light } from '../look/lit'
import { mossy, roundTiles, TILE } from '../look/tiles'
import { bend, S } from '../look/surfaces'
import { clad, hall, is, lettered, office, pane, seenRoom, Signs, slatted, spot, wall, WALLS, Walls, type Dress } from './fronts'
import {
  Fn, If, abs, atan, attribute, cameraPosition, cos, dot, finding, flat, float, floor, fract, fwidth, max, min, mix, mod, normalize, positionPrevious, positionWorld, saturate, select, pow, sin, smoothstep, step,
  storage, uint, varying, vec2, vec3, vec4, normalGeometry, positionGeometry, sign, type Node,
} from '../look/tsl'
import { BLOCK, H, W, WALL, type City } from './data'
import { TILES } from './cornices'
import { BRASS } from './doors'
import { EXTRA, ORDERS, planOf, roofSigns } from './great'
import { dice, noise, stones } from './ground'
import { EDGE, GROUND, TIMES } from './habits'
import { RAIL } from './ironwork'
import { CELL, FINISH, LAST, layout, NOTE, WAYS, type Layout } from './layout'
import { FLOOR } from './mayor/places'
import { C, P, pieces } from './modules'
import { buildRoofSigns } from './roofsigns'
import { SHOP, shopRow } from './shops'
import { CARDS } from './signs'
import { DEEP, SPRING } from './stonework'
import { AJAR } from './shades'
import { slits } from './walls'

/** How far the small things are drawn. */
const UNTIL: Record<number, number[]> = { [C.belt]: [45, 160, 0], [C.crown]: [45, 130, 5000], [C.corbels]: [42, 120, 5000], [C.mould]: [42, 120, 5000], [C.rafters]: [42, 120, 5000], [C.tiles]: [36, 130, 1500], [C.dormer]: [50, 160, 2500], [C.plants]: [30, 95, 0], [C.toldo]: [60, 260, 0], [C.drape]: [50, 230, 0], [C.cool]: [40, 150, 0], [C.pipe]: [45, 170, 0], [C.fins]: [45, 200, 900], [C.coping]: [45, 150, 5000], [C.pane]: [40, 140, 0], [C.board]: [30, 110, 1600], [C.roller]: [40, 160, 0], [C.blade]: [35, 190, 0], [C.lamp]: [30, 90, 0], [C.note]: [30, 85, 0], [C.cable]: [35, 110, 0], [C.canopy]: [35, 260, 0],
  [C.orielfoot]: [38, 120, 1200], [C.orielcap]: [38, 120, 2000], [C.pilaster]: [34, 110, 5000], [C.pier]: [34, 110, 5000], [C.column]: [42, 140, 5000], [C.cornice]: [34, 90, 2500], [C.string]: [30, 80, 900], [C.eaves]: [36, 110, 2500], [C.balus]: [30, 80, 1200], [C.tribune]: [34, 100, 900], [C.mansard]: [45, 140, 5000],
  [C.garland]: [30, 90, 0], [C.shield]: [38, 130, 0], [C.urn]: [30, 100, 1200], [C.pinnacle]: [40, 120, 3000], [C.tfoot]: [40, 130, 2500], [C.tring]: [45, 140, 5000], [C.dome]: [60, 200, 5000], [C.spire]: [60, 200, 5000], [C.tflat]: [50, 160, 5000] }
/** Whose shadow is cast by the coarsest copy. */
const COARSE = new Set<number>([C.cornice, C.string, C.eaves, C.balus, C.oriel, C.bay])
/** Cast none: too flat to be missed, or their shade is worked out by the shader. */
const NONE = new Set<number>([C.blank, C.belt, C.pane, C.note, C.cable, C.lamp, C.noble, C.arched, C.triple, C.gallery, C.band])
/** Pieces drawn by the shader for shops and small things, the rest is the house itself. */
const STREET = new Set<number>([C.shop, C.entry, C.arcade, C.plants, C.toldo, C.drape, C.cool, C.board, C.roller, C.blade, C.lamp, C.note, C.cable, C.canopy])
/** What each shader can paint: the shorter the list, the faster it runs. */
const USED = {
  house: [P.wall, P.glass, P.trim, P.frame, P.blind, P.metal, P.iron, P.tinted, P.louvre, P.door, P.base, P.zinc, P.slab, P.slate, P.lead, P.flute, P.lace, P.tile],
  street: [P.wall, P.shop, P.clad, P.sign, P.frame, P.base, P.trim, P.iron, P.metal, P.roller, P.blade, P.note, P.canvas, P.wire, P.bulb, P.leaf, P.pot, P.awning, P.vent],
  far: [P.wall, P.glass, P.trim, P.frame, P.blind, P.metal, P.iron, P.tinted, P.louvre, P.door, P.sign, P.shop, P.clad],
  clear: [P.clear],
}
const linear = (hex: number) => new THREE.Color().setHex(hex)
/** Paint as it is in the open: a little deeper in colour than on the card. */
const warmed = (hex: number, share: number) => { const c = linear(hex), m = (c.r + c.g + c.b) / 3; return c.setRGB(m + (c.r - m) * 1.18, m + (c.g - m) * 1.18, m + (c.b - m) * 1.18).multiplyScalar(share) }

/** What the shaders know about each house: wall, trim, paint and slat colours; and after the houses the shops. */
function styleTable(made: Layout) {
  const data = new Float32Array(made.styles.length * 16 + Math.max(made.signs.length, 1) * SHOP * 4)
  made.signs.forEach((s, i) => data.set(shopRow(s), made.styles.length * 16 + i * SHOP * 4))
  made.styles.forEach((st, i) => {
    const later = st.way !== 'none', wall = later ? linear(st.wall).multiplyScalar(0.86) : warmed(st.wall, 0.7), trim = later ? linear(st.trim).multiplyScalar(0.8) : warmed(st.trim, 0.7), frame = linear(st.frame), slats = linear(st.slats)
    data.set([wall.r, wall.g, wall.b, st.layer, trim.r, trim.g, trim.b, WAYS.indexOf(st.way), frame.r, frame.g, frame.b, st.seed, slats.r, slats.g, slats.b, st.manner === 'stone' ? 1 + ORDERS.indexOf(st.order) : st.manner === 'mayor' ? -(st.shone ?? 1) : 0], i * 16)
  })
  return storage(new THREE.StorageBufferAttribute(data, 4), 'vec4', data.length / 4).toReadOnly()
}

export function buildFacades(city: City, light: Light) {
  const made = layout(city)
  const signs = new Signs(made.plates)
  const table = styleTable(made)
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
      const closed = step(7.5, mod(g3.z, 16)), gone = select(only.equal(2), float(1).sub(closed), select(only.equal(3), closed, select(only.equal(6), float(1).sub(mod(g3.z, 2)), select(only.equal(7), float(1).sub(floor(mod(g3.z, 4).div(2))), 0))))
      const p = vec3(
        // What runs along two fronts is cut slantwise where they meet.
        positionGeometry.x.mul(g1.z).mul(0.5).add(positionGeometry.y.mul(g1.x).mul(0.5)).add(positionGeometry.z).add(select(only.equal(5), out.x.add(out.z.mul(g2.z)).mul(select(positionGeometry.y.greaterThan(0), g2.x, g2.y.negate())), 0)),
        high.x.mul(g1.w).add(high.y.mul(g1.y)).add(high.z.mul(g2.x)).add(high.w).sub(drop),
        out.x.add(out.y.mul(g2.y)).add(out.z.mul(g2.z)),
      ).mul(float(1).sub(gone))
      // The foot of a house goes into the ground, as streets slope.
      return p.sub(vec3(0, step(p.y, 0.002).mul(g3.w), 0))
    })()
    const c = cos(g0.w), s = sin(g0.w)
    const turned = (v: Node) => vec3(v.x.mul(c).sub(v.z.mul(s)), v.y, v.x.mul(s).add(v.z.mul(c)))
    const m = new THREE.MeshStandardNodeMaterial()
    m.positionNode = Fn(() => {
      const p = turned(local).add(g0.xyz).toVar()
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
      // Railings are black, on some houses a green nearly as dark.
      const iron = mix(vec3(0.016, 0.017, 0.018), vec3(0.012, 0.028, 0.02), step(0.78, fract(style.seed.mul(53.3))))
      const colour = vec3(0.5).toVar(), rough = float(0.85).toVar(), slope = vec2(0).toVar(), crease = float(1).toVar(), glow = vec3(0).toVar(), metal = float(0).toVar()
      const code = part.toVar(), sunk = max(inCell.z.negate(), 0).toVar()
      const kind = cell3.y, kinds = (...n: number[]) => is(kind, ...n)
      const half = cell.z.mul(0.5), tall = cell.w
      const low = step(0.1, cell3.w).toVar(), up = mix(float(9), inCell.y, low).toVar()
      const isShop = select(kinds(C.shop, C.entry), 1, 0).toVar(), later = step(0.5, style.trim.w).toVar()
      const shops = kinds(C.shop, C.entry, C.arcade, C.board), told = (bit: number) => (part_ === 'house' || part_ === 'far' ? step(bit - 0.5, mod(cell3.z, bit * 2)).mul(part_ === 'far' ? select(shops, 0, 1) : 1) : float(0))
      const last = part_ === 'house' ? told(LAST).toVar() : select(part_ === 'far' ? shops : cell3.z.greaterThan(15.5).or(kinds(C.arcade)), 0, step(3.5, mod(cell3.z, 8))).toVar()
      // Great houses: whether this is one, a base of large blocks, a cornice above, pillars at both sides.
      const square = step(style.slats.w, -0.1).toVar(), great = step(1.5, style.slats.w).toVar(), rust = max(told(EXTRA.rust), low.mul(great)), under_ = told(EXTRA.under), pillars = told(EXTRA.pillars)
      // What stands on the roof lies behind the plane of the wall and is no hole.
      sunk.mulAssign(step(kind, C.balus - 0.5))
      const round = step(C.tfoot - 0.5, kind)
      if (part_ === 'house' || part_ === 'far') If(round.greaterThan(0.5), () => {
        // The eight sides of a turret, each worked out as if it were a wall of its own.
        const side = floor(atan(inCell.x, inCell.z).div(Math.PI / 4).add(0.5)), a = side.mul(Math.PI / 4), ca = cos(a), sa = sin(a)
        const u = inCell.x.mul(ca).sub(inCell.z.mul(sa)), before = inCell.x.mul(sa).add(inCell.z.mul(ca))
        middle.x.assign(u); at.x.assign(u.add(side.mul(5.3)).add(cell3.x))
        eye.assign(vec3(eye.x.mul(ca).sub(eye.z.mul(sa)), eye.y, eye.x.mul(sa).add(eye.z.mul(ca))))
        sunk.assign(select(kinds(C.tstone, C.drum), max(cell.x.mul(0.5 * 0.924).mul(select(kinds(C.drum), 0.94, 1)).sub(before), 0).min(DEEP), 0))
      })
      // What the shop behind this is like: letters and room, front, board, ink, the rest.
      const stall = part_ === 'house' || part_ === 'clear' ? null : (() => {
        const has = kinds(C.shop, C.entry, C.board, C.roller, C.blade, C.lamp, C.canopy), first = select(has, floor(cell3.z.div(16)), float(0)).mul(SHOP).add(made.styles.length * 4 + 0.5)
        const get = (k: number) => table.element(uint(first.add(k))).toVar()
        const [a, b, c, d, e] = [0, 1, 2, 3, 4].map(get)
        return { line: a.x, long: a.y, kind: a.z, room: a.w, paint: b.rgb, front: b.w, board: c.rgb, size: c.w, ink: d.rgb, glow: d.w, high: e.x, word: floor(e.y), wordLong: fract(e.y).mul(32), seed: e.z, drawing: e.w }
      })()
      const taste = stall ? stall.seed : float(0), front_ = stall ? select(stall.front.lessThan(0.5), style.frame.rgb, stall.paint) : style.frame.rgb
      // Panes and boards of a shop lie before the wall it was built into.
      const cast = float(1).toVar(), ray = vec3(dot(sun.xz, axis), sun.y, dot(sun.xz, outward)).toVar()

      if (far) {
        // Looks through the opening on to what lies behind it, so that windows keep their depth however far they are.
        const slant = eye.xy.div(max(eye.z.abs(), eye.length().mul(0.13))).toVar(), y = middle.y.toVar(), x = middle.x.toVar()
        const across = select(kinds(C.ribbon, C.curtain, C.attic), 1, 0).toVar(), reach = half.add(across.mul(9))
        const inside = step(abs(x), reach).mul(step(0, y)).mul(step(y, tall)).mul(step(0.5, kind)).toVar()
        // Round heads, and the three little arches of a gallery.
        const arch = (u: Node, wide: Node, k: number) => { const v = max(y.sub(tall.mul(k)), 0).div(tall.mul(1 - k)); return vec2(u.div(wide), v).length().sub(1) }
        const heads = select(kinds(C.arched, C.tstone, C.drum), arch(x, half, SPRING), select(kinds(C.gallery), arch(fract(x.div(cell.z).add(0.5).mul(3)).sub(0.5).mul(cell.z.div(3)), cell.z.div(6).sub(0.09), 0.76), -1)).toVar()
        inside.mulAssign(step(heads, 0))
        // Bays of iron and glass: panels below, panes, a deep beam above.
        const glazed = select(kinds(C.tglass), 1, select(kinds(C.oriel, C.bay), step(0.05, inCell.z), 0)).toVar()
        inside.mulAssign(float(1).sub(glazed))
        const deep = select(kinds(C.closed), 0.1, max(cell2.y, select(round.greaterThan(0.5), DEEP, 0))), b = middle.add(slant.mul(deep)).toVar()
        const seen = inside.mul(step(abs(b.x), reach)).mul(step(0, b.y)).mul(step(b.y, tall)).toVar()
        const paned = float(1).sub(select(kinds(C.door, C.forged, C.shop, C.entry, C.arcade), 1, 0)), thin = step(blur, 0.14)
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
            }).Else(() => { code.assign(select(kinds(C.door, C.forged), select(kinds(C.door), P.door, P.iron), select(isShop.mul(step(b.y, mix(0.09, 0.57, step(7.5, mod(cell3.z, 16))))).greaterThan(0.5), P.clad, select(isShop.mul(step(abs(abs(b.x).sub(half.mul(0.5))), half.mul(0.5).sub(0.05))).lessThan(0.5).and(isShop.greaterThan(0.5)), P.frame, P.shop)))) })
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
        If(great.greaterThan(0.5).or(kinds(C.bay)), () => {
          const stone = (on: Node) => code.assign(select(on.greaterThan(0.5), P.trim, code))
          If(glazed.greaterThan(0.5), () => {
            const v = inCell.y, top_ = cell.y.sub(0.46), pane_ = step(0.86, v).mul(step(v, top_)), bar = max(step(abs(fract(x.div(0.62)).sub(0.5)), 0.07), step(abs(v.sub(cell.y.sub(0.98))), 0.04)).mul(thin)
            code.assign(select(pane_.mul(float(1).sub(bar)).greaterThan(0.5), P.glass, P.frame)); sunk.assign(0)
          }).ElseIf(kinds(C.triple), () => {
            // Slender columns between the lights, a panel under them.
            stone(inside.mul(step(abs(abs(x).sub(half.div(3))), 0.1)))
            const panel = max(abs(x).sub(half.mul(0.9)), abs(y.add(cell2.x.mul(0.5)).add(0.06)).sub(cell2.x.mul(0.5).sub(0.18)))
            stone(step(panel, 0).mul(step(-0.06, panel)).mul(thin))
          }).ElseIf(kinds(C.band), () => { stone(max(step(tall.add(0.08), y).mul(step(y, tall.add(0.26))), step(-0.14, y).mul(step(y, 0)))) })
            .ElseIf(kinds(C.noble), () => {
              // The gable: a beam and what rises over it.
              const v = y.sub(tall), w = half.add(0.42), over = v.sub(0.5)
              stone(step(0.34, v).mul(step(v, 0.5)).mul(step(abs(x), w))); stone(step(0, over).mul(step(abs(over.sub(float(0.4).mul(float(1).sub(abs(x).div(w))))), 0.07)).mul(step(abs(x), w)))
            }).ElseIf(kinds(C.arched, C.tstone, C.drum, C.gallery), () => { stone(step(0, heads).mul(step(heads, select(kinds(C.gallery), 0.2, 0.24))).mul(step(tall.mul(select(kinds(C.gallery), 0.76, SPRING)), y))) })
        })
        const edge = max(abs(x).sub(half), max(y.sub(tall), y.negate()))
        const ring = step(0, edge).mul(step(edge, mix(0.17, 0.05, later))).mul(step(0.5, kind)).mul(max(float(1).sub(later), select(kinds(C.panel), 1, 0))).mul(paned).mul(float(1).sub(across)).mul(select(kinds(C.oriel, C.bay, C.tglass, C.gallery, C.band, C.arched, C.tstone, C.drum), 0, 1))
        code.assign(select(ring.greaterThan(0.5), select(later.greaterThan(0.5), P.metal, P.trim), code))
        const slatsHere = max(select(kinds(C.shutter), 1, 0).mul(step(half, abs(x))).mul(step(abs(x), half.mul(1.52))), select(kinds(C.shut), 1, 0).mul(step(abs(x), half))).mul(step(0, y)).mul(step(y, tall))
        code.assign(select(slatsHere.greaterThan(0.5), P.louvre, code))
        const isWide = select(kinds(C.wide, C.ringrow, C.terrace), 1, 0), laced = select(kinds(C.ringed, C.ringrow), 0, 1), full = select(kinds(C.terrace), 1, 0)
        const rail = step(0.05, cell2.z).mul(float(1).sub(isShop)).mul(select(kinds(C.glassy), 0, 1))
        const railed = rail.mul(step(y, 1.02)).mul(step(-0.2, y)).mul(max(step(abs(x), half.add(0.28)), isWide))
        const solid = max(max(step(0.97, y), max(step(y, 0.02), step(abs(y.sub(0.15)), 0.075).mul(step(fract(x.mul(9.1)), 0.6)).mul(laced))), full.mul(step(7.5, mod(cell3.z, 16))))
        const cover = railed.mul(max(mix(step(0.68, fract(x.mul(6.5))), step(0.7, dice(floor(vec2(x.mul(20), y.mul(20))))), step(0.05, blur)), solid))
        code.assign(select(cover.greaterThan(0.5), select(y.lessThan(0.02).or(full.mul(solid).greaterThan(0.5)), P.slab, P.iron), code))
        If(cover.greaterThan(0.5), () => { sunk.assign(0) })
        code.assign(select(select(kinds(C.grille), 1, 0).mul(inside).mul(step(0.86, fract(abs(x).div(half).mul(4)))).greaterThan(0.5), P.iron, code))
        If(kinds(C.board), () => { code.assign(part); sunk.assign(0) })
      }

      type Part = [number[], () => void]
      /** The front of a shop, whatever it is made of; the wall of the house where it has none. */
      const dressed = () => { const c = clad(look, walls, signs, stall!.front, front_, stall!.seed, at, up, blur); colour.assign(c.colour); slope.assign(c.slope); rough.assign(c.rough) }
      const wallHere: Part = [[P.wall], () => {
        const w = wall(look, walls, style, at, up, blur, cell.y)
        colour.assign(w.colour); slope.assign(w.slope); rough.assign(w.rough)
        const side = abs(middle.x), under = middle.y.negate(), opening = step(0.5, kind).mul(step(sunk, 0.02)).toVar(), flush = step(sunk, 0.02)
        // What the number of an ordinary old house decides, see habits.ts: its ground floor, and how its front ends.
        const old = step(abs(style.slats.w), 0.5).mul(float(1).sub(later)).toVar(), bricks = step(5.5, style.wall.w), throw_ = fract(style.seed.mul(TIMES.ground)), stony = old.mul(step(throw_, mix(GROUND.granite, GROUND.brick, bricks))).toVar()
        const scored = old.mul(float(1).sub(stony)).mul(step(throw_, GROUND.scored)).mul(float(1).sub(bricks)), granite = stony.mul(low).toVar()
        // Corner stones, long and short in turn, where the house ends, or a smooth strip from the ground floor up.
        const mark = fract(style.seed.mul(TIMES.edge)), strip = old.mul(step(EDGE.stones, mark))
        const end = float(1).sub(isShop).mul(step(EDGE.none, mark)).mul(step(style.wall.w, 6.5)).mul(float(1).sub(later)).mul(float(1).sub(low.mul(max(stony, strip))))
        const ends = mod(cell3.z, 4), atEnd = max(step(0.5, mod(ends, 2)).mul(step(0, middle.x)), step(1.5, ends).mul(step(middle.x, 0))).mul(end).mul(float(1).sub(rust))
        const course = floor(positionWorld.y.div(0.44)), toEnd = cell.x.mul(0.5).sub(side)
        const corner = atEnd.mul(step(toEnd, mix(mix(0.36, 0.56, mod(course, 2)), 0.4, strip))).mul(flush).toVar()
        If(corner.greaterThan(0.5), () => {
          const joint = smoothstep(0.02, 0.008, min(fract(positionWorld.y.div(0.44)), float(1).sub(fract(positionWorld.y.div(0.44)))).mul(0.44)).mul(float(1).sub(strip))
          colour.assign(style.trim.rgb.mul(mix(look.grain(S.limestone, at.div(1.7)), vec3(1), strip)).mul(mix(dice(vec2(course, style.seed.mul(300))).mul(0.16).add(0.86), noise(at.mul(vec2(1.9, 0.6))).mul(0.14).add(0.84), strip)).mul(float(1).sub(joint.mul(0.5))))
          // The strip stands out by a finger; a hollow runs along its inner edge.
          const hollow = strip.mul(smoothstep(0.035, 0.02, abs(toEnd.sub(0.34)))).mul(saturate(float(0.04).div(blur.add(0.01)).sub(0.3)))
          colour.mulAssign(float(1).sub(hollow.mul(0.32)))
        })
        // Old houses have a moulded band under every floor, or none; brick ones of the sixties show the edge of the slab.
        const storeyed = float(1).sub(low).mul(flush).mul(select(kinds(C.blank, C.curtain, C.ribbon, C.panel), step(style.trim.w, 0.5).mul(0.0), 1)).mul(step(0.45, fract(style.seed.mul(11.3)))).mul(step(style.trim.w, 1.5)).mul(float(1).sub(great))
        const lip = cell.y.sub(inCell.y), band = storeyed.mul(step(lip, mix(0.2, 0.26, later))).toVar()
        If(band.greaterThan(0.5), () => {
          colour.assign(style.trim.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(1.3)), 0.6)).mul(smoothstep(0.2, 0.12, lip).mul(0.25).add(0.72)))
          slope.assign(vec2(0, smoothstep(0.02, 0.06, lip).sub(smoothstep(0.12, 0.2, lip)).mul(0.5).mul(float(1).sub(later))))
        })
        crease.mulAssign(float(1).sub(storeyed.mul(step(mix(0.2, 0.26, later), lip)).mul(smoothstep(0.42, 0.2, lip)).mul(0.35)))
        // The base of a great house: blocks with deep joints, of pale stone even under walls of brick.
        // Many ordinary houses stand on granite: deep grooves from end to end, between them hardly a joint to be seen.
        if (part_ !== 'clear') If(max(rust, granite).mul(flush).greaterThan(0.5), () => {
          // Counted from the first floor down and up, so that courses run on over the sloping street.
          const high_ = mix(cell.y.div(floor(cell.y.div(0.47).add(0.5))), 0.47, low), long_ = mix(1.18, 1.42, granite), q = vec2(at.x.div(long_), inCell.y.sub(cell.y.mul(low)).div(high_)), row_ = floor(q.y), u = fract(q.x.add(mod(row_, 2).mul(0.5))), v = fract(q.y)
          const toSide = min(u, float(1).sub(u)).mul(long_), toBed = min(v, float(1).sub(v)).mul(high_), seam = saturate(float(0.045).div(blur.add(0.004)).sub(0.3)), joint = max(smoothstep(mix(0.045, 0.028, granite), mix(0.012, 0.016, granite), toBed), smoothstep(mix(0.04, 0.007, granite), mix(0.01, 0.002, granite), toSide).mul(mix(1, 0.4, granite))).mul(seam)
          const block_ = dice(vec2(floor(q.x.add(mod(row_, 2).mul(0.5))), row_.add(style.seed.mul(90))))
          If(granite.greaterThan(0.5), () => {
            colour.assign(mix(vec3(1), look.grain(S.granite, at.div(0.8)), 0.55).mul(mix(vec3(0.33, 0.305, 0.27), vec3(0.3, 0.295, 0.285), fract(style.seed.mul(43)))).mul(block_.mul(0.2).add(0.88)).mul(noise(at.mul(vec2(0.7, 0.3))).mul(0.24).add(0.86)).mul(float(1).sub(joint.mul(0.68)))); rough.assign(0.8)
          }).Else(() => {
            colour.assign(select(is(style.wall.w, FINISH.plaster, FINISH.brick), style.trim.rgb.mul(0.92), style.wall.rgb).mul(mix(vec3(1), look.grain(S.limestone, at.div(2.6)), 0.6)).mul(block_.mul(0.16).add(0.88)).mul(float(1).sub(joint.mul(0.5))))
          })
          slope.assign(vec2(0, smoothstep(0.07, 0.03, toBed).mul(sign(v.sub(0.5))).mul(mix(0.55, 0.8, granite)).mul(seam)))
        })
        // Plaster scored to look like stone, from the street to the eaves: lines as fine as a pencil's, that take the light more than they are dark.
        const row_ = mix(cell.y.div(floor(cell.y.div(0.46).add(0.5))), 0.46, low), ashlar = scored.mul(float(1).sub(corner)).mul(flush)
        const line = stones(vec2(at.x, inCell.y.sub(cell.y.mul(low)).div(row_).mul(0.46)), 0.92, 0.46, 0.0035).joint.mul(ashlar)
        colour.mulAssign(float(1).sub(line.mul(0.26)))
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
        if (stall) If(isShop.mul(step(0.5, stall.front)).mul(step(middle.y, tall.add(0.07).add(stall.high))).greaterThan(0.5), dressed)
        // Soot gathers beside and below the openings, and it is dim right under the eaves.
        const e = max(side.sub(half), max(middle.y.sub(tall), under))
        crease.mulAssign(mix(1, smoothstep(0, 0.22, abs(e)).mul(0.25).add(0.75), opening)).mulAssign(mix(1, smoothstep(-0.1, 1.5, lip).mul(0.5).add(0.5), last.mul(flush).mul(mix(1, 0.3, later))))
      }]
      const parts: Part[] = [wallHere,
        [[P.trim, P.slab], () => {
          // Upper sides are black with years of dust and rain.
          const top_ = smoothstep(0.4, 0.8, face.y), runs = walls.tint(WALLS.grime, at.div(vec2(3.1, 2.3))).rgb
          // On ordinary old houses it is plaster under many coats of paint, not bare stone.
          const painted = step(abs(style.slats.w), 0.5).mul(float(1).sub(later)).toVar()
          colour.assign(style.trim.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(1.3)), mix(0.7, 0.24, painted))).mul(noise(at.mul(vec2(1.7, 0.5))).mul(0.2).add(0.82)))
          colour.mulAssign(mix(vec3(1), vec3(0.45, 0.42, 0.37), max(top_.mul(0.8), runs.b.mul(0.55).add(runs.g.mul(0.5)).min(0.8).mul(mix(1, 0.55, painted)))))
          slope.assign(look.rough(S.concrete, at.div(1.3)).xy.mul(mix(0.4, 0.16, painted)))
          rough.assign(0.82)
        }],
        [[P.base], () => { colour.assign(look.grain(S.granite, at.div(0.9)).mul(vec3(0.34, 0.33, 0.31))); rough.assign(0.6) }],
        [[P.frame], () => { colour.assign(front_.mul(noise(at.mul(9)).mul(0.16).add(0.86))); rough.assign(mix(0.46, 0.34, later)) }],
        [[P.glass], () => {
          const works = select(kinds(C.curtain, C.ribbon), 1, 0).toVar(), q = middle.toVar(), mine = own.toVar(), wide = cell.z.toVar()
          // In walls of glass every pane has a room of its own.
          If(works.greaterThan(0.5), () => { const n = select(kinds(C.curtain), 2, 3), k = floor(middle.x.div(cell.x).add(0.5).mul(n)); mine.assign(fract(own.add(k.mul(0.381)))); wide.assign(cell.x.div(n)); q.x.assign(middle.x.sub(k.add(0.5).div(n).sub(0.5).mul(cell.x))) })
          If(works.greaterThan(0.5), () => { const g = office(q, mine, eye, tall, floor(positionWorld.y.div(cell.y))); colour.assign(g.colour); glow.assign(g.glow) })
            .ElseIf(kinds(C.lobby, C.forged), () => { colour.assign(vec3(0.012)); glow.assign(hall(walls, vec2(middle.x, middle.y), eye, style.seed)) })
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
        [[P.iron], () => { colour.assign(iron); rough.assign(0.48) }],
        [[P.lace], () => {
          // Cast iron, one of four patterns a house; between its lines one looks into the shade behind.
          const kind_ = floor(fract(style.seed.mul(TIMES.lace)).mul(4)), step_ = 0.15, u = fract(at.x.div(step_)).sub(0.5).mul(step_), v = middle.y.sub((RAIL.foot + RAIL.band) / 2), soft = blur.mul(0.7).add(0.001), wave = sin(at.x.div(step_).mul(Math.PI * 2)).mul(0.046)
          const rings = min(abs(vec2(u, v).length().sub(0.05)), min(abs(vec2(abs(u).sub(step_ / 2), v).length().sub(0.026)), vec2(u, v).length().sub(0.004))), waves = min(abs(v.sub(wave)), abs(v.add(wave)))
          const net = min(abs(abs(u).div(0.075).add(abs(v).div(0.075)).sub(1)).mul(0.053), abs(vec2(u, v).length().sub(0.022))), curls = min(abs(vec2(u, v.add(0.028)).length().sub(0.044)), min(abs(vec2(abs(u).sub(0.055), v.sub(0.04)).length().sub(0.024)), abs(u)))
          const line = smoothstep(soft, soft.negate(), select(kind_.lessThan(0.5), rings, select(kind_.lessThan(1.5), waves, select(kind_.lessThan(2.5), net, curls))).sub(0.0075)), far_ = smoothstep(0.02, 0.05, blur)
          colour.assign(mix(style.wall.rgb.mul(0.09).add(0.006), iron, mix(line, 0.55, far_))); rough.assign(0.5)
          slope.assign(vec2(0, 0))
        }],
        [[P.tile], () => {
          // On a dormer the rows run down to its sides. The clay of each house has a tone of its own.
          const aside = step(abs(dot(face.xz, outward)), abs(dot(face.xz, axis))), wide_ = cell.x.div(TILES)
          const row = roundTiles(mix(middle.x.add(cell.x.mul(0.5)), inCell.z, aside), mix(inCell.z.negate(), abs(middle.x).negate(), aside), mix(wide_, float(TILE.wide), aside))
          const upward = smoothstep(0.3, 0.7, face.y), tone = fract(style.seed.mul(31.3)), clay = mix(vec3(0.3, 0.155, 0.095), vec3(0.4, 0.27, 0.19), tone).mul(noise(at.mul(1.7)).mul(0.5).add(0.72))
          // Farther off the row of their feet is painted on one edge.
          const u = fract(middle.x.div(wide_)).sub(0.5).mul(2), feet = mix(vec3(1), vec3(mix(0.28, 1, step(abs(u), 0.62))), smoothstep(0.008, 0.02, blur).mul(step(abs(face.y), 0.4)).mul(saturate(float(1.2).sub(blur.mul(5)))))
          colour.assign(clay.mul(mix(feet, row.colour, upward))); colour.assign(mix(colour, vec3(0.1, 0.09, 0.055), mossy(at).mul(0.35))); slope.assign(vec2(row.slope.mul(upward), 0)); rough.assign(0.86)
        }],
        [[P.metal], () => { colour.assign(mix(style.frame.rgb, style.trim.rgb.mul(0.8), select(kinds(C.fins, C.coping), 1, 0)).mul(noise(at.mul(vec2(3, 0.7))).mul(0.16).add(0.88))); rough.assign(0.38) }],
        [[P.louvre], () => {
          const sl = slatted(style.slats.rgb, middle.y, 0.055, blur)
          // A leaf has a frame round its slats and a rail across: folded back beside the opening, to, or ajar.
          const back = select(kinds(C.shutter), 1, 0), ajar = select(kinds(C.shut), 1, 0).mul(step(-0.02, inCell.z)), wide_ = half.mul(select(back.greaterThan(0.5), 0.26, select(ajar.greaterThan(0.5), (1 - AJAR.to) / 2, 0.5)))
          const u = abs(abs(middle.x).sub(select(back.greaterThan(0.5), half.mul(1.26).add(0.03), select(ajar.greaterThan(0.5), half.sub(wide_), wide_)))), v = min(min(middle.y.sub(0.03), tall.sub(middle.y).sub(0.02)), abs(middle.y.sub(tall.mul(0.42))).add(0.045))
          const wood = max(step(wide_.sub(0.055), u), step(v, 0.085)).mul(select(kinds(C.shutter, C.shut), 1, 0)), seam_ = step(abs(middle.x), 0.008).mul(select(kinds(C.shut), 1, 0))
          colour.assign(mix(sl.colour, style.slats.rgb.mul(0.94), wood).mul(noise(at.mul(5)).mul(0.2).add(0.85)).mul(float(1).sub(seam_.mul(0.8)))); slope.assign(sl.slope.mul(float(1).sub(wood))); rough.assign(0.6)
        }],
        [[P.blind], () => {
          const sl = slatted(mix(style.slats.rgb, vec3(0.62, 0.58, 0.5), step(0.6, fract(style.seed.mul(13)))).mul(fract(own.mul(77)).mul(0.24).add(0.8)), middle.y, 0.045, blur)
          colour.assign(sl.colour.mul(noise(at.mul(vec2(3, 0.8))).mul(0.3).add(0.76))); slope.assign(sl.slope); rough.assign(0.62)
          // Round the Plaza Mayor two white leaves of wood: a frame round each field of slats, a gap where they meet.
          const leaf = max(step(half.mul(0.5).sub(0.055), abs(abs(middle.x).sub(half.mul(0.5)))), max(step(tall.mul(0.5).sub(0.08), abs(middle.y.sub(tall.mul(0.5)))), step(abs(middle.y.sub(tall.mul(0.44))), 0.045))).mul(square)
          colour.assign(mix(colour, style.slats.rgb.mul(0.88), leaf).mul(float(1).sub(step(abs(middle.x), 0.009).mul(square).mul(0.75)))); slope.mulAssign(float(1).sub(leaf))
        }],
        [[P.door], () => {
          // Varnished, or painted nearly black, green or red; what one takes hold of is of brass. Under the eaves it is bare and dark.
          const leaves = select(kinds(C.door), 1, 0), n = fract(style.seed.mul(TIMES.paint)).toVar(), painted = step(0.42, n).mul(leaves), wood = mix(mix(mix(vec3(0.085, 0.046, 0.026), mix(vec3(0.095, 0.05, 0.026), vec3(0.03, 0.055, 0.04), step(0.6, style.seed)), great), vec3(0.135, 0.071, 0.024), leaves), mix(vec3(0.017, 0.016, 0.016), mix(vec3(0.014, 0.04, 0.026), vec3(0.075, 0.014, 0.012), step(0.9, n)), step(0.68, n)), painted)
          colour.assign(wood.mul(mix(walls.grain(WALLS.wood, at.yx.div(1.4)), vec3(1), painted.mul(0.8))).mul(noise(at.mul(vec2(26, 1.4))).mul(0.2).add(0.9)))
          // Dust and scuffs where feet and rain reach.
          colour.assign(mix(colour, vec3(0.16, 0.14, 0.12), smoothstep(0.7, 0, middle.y).mul(noise(at.mul(vec2(5, 3)))).mul(leaves.mul(0.3)))); rough.assign(0.36)
          const brass = step(BRASS - 0.002, inCell.z.add(cell2.y)).mul(leaves)
          colour.assign(mix(colour, vec3(0.62, 0.42, 0.16), brass)); metal.assign(brass); rough.assign(mix(rough, 0.28, brass))
        }],
        ...(stall ? [[[P.clad], () => {
          If(stall.front.lessThan(0.5), () => { colour.assign(style.trim.rgb.mul(noise(at.mul(vec2(3, 1))).mul(0.2).add(0.8))); rough.assign(0.6) }).Else(dressed)
          // Dust on ledges.
          colour.assign(mix(colour, vec3(0.2, 0.185, 0.165), smoothstep(0.5, 0.9, face.y).mul(0.5)))
        }], [[P.sign], () => {
          const flank = step(abs(dot(face.xz, outward)), 0.5), q = vec2(middle.x, middle.y.sub(tall.mul(0.5)))
          const b = lettered(look, walls, signs, stall, q, vec2(half, tall.mul(0.5)), at, eye, ray, blur, part_ === 'street')
          colour.assign(mix(b.colour, stall.board.mul(0.7), flank)); rough.assign(mix(b.rough, 0.45, flank)); slope.assign(b.slope.mul(float(1).sub(flank))); metal.assign(b.metal.mul(float(1).sub(flank)))
          glow.assign(b.glow.mul(float(1).sub(flank))); cast.assign(mix(b.cast, 1, flank)); crease.assign(mix(b.crease, 1, flank))
        }], [[P.blade], () => {
          // Read from along the street: the drawing of the trade on a disc or a box, or a word that climbs up the wall.
          const way = sign(dot(face.xz, axis)), tallOne = step(0.5, cell2.y), disc = step(7.5, mod(cell3.z, 16)), reach = cell2.z
          const q = vec2(inCell.z.sub(select(disc.greaterThan(0.5), 0.45, reach.add(0.14).mul(0.5))).mul(way).negate(), middle.y.sub(tall.mul(0.5))).toVar(), soft = max(blur, 0.0015)
          const wide = reach.sub(0.14).mul(0.5), edge = select(disc.greaterThan(0.5), float(0.31).sub(q.length()), min(wide.sub(abs(q.x)), tall.mul(0.5).sub(abs(q.y))))
          const size = min(wide.mul(1.1), tall.sub(0.35).div(stall.wordLong)), box = float(0.44)
          const d = select(tallOne.greaterThan(0.5), signs.away(stall.word, vec2(q.y, q.x.negate()), size, blur), float(0.5).sub(signs.mark(stall.drawing, 0, vec2(q.x, q.y.negate()).div(box).add(0.5), blur.div(box))).mul(2 * 24 / 256).mul(box))
          const on = max(smoothstep(soft.mul(0.6), soft.mul(-0.6), d), smoothstep(0.006, 0.002, abs(edge.sub(0.03))).mul(saturate(float(0.012).div(soft)))).mul(step(0, edge))
          const face_ = mix(stall.board, stall.ink, on), lit = step(0.5, stall.glow)
          colour.assign(face_.mul(mix(noise(at.mul(5)).mul(0.14).add(0.88), 0.6, lit))); rough.assign(0.3)
          glow.assign(face_.mul(lit).mul(1.5).mul(smoothstep(-0.05, 0.1, edge).mul(0.4).add(0.6)))
        }], [[P.note], () => {
          const q = vec2(middle.x.div(cell.z).add(0.5), float(1).sub(middle.y.div(tall))).toVar(), n = cell3.z, fine = blur.div(cell.z), edge = min(half.sub(abs(middle.x)), min(middle.y, tall.sub(middle.y)))
          If(n.greaterThan(NOTE.street - 0.5), () => {
            // Blue enamel with a white line.
            const ink = max(smoothstep(0.35, 0.65, signs.plate(n.sub(NOTE.street), q, fine)), smoothstep(0.004, 0.002, abs(edge.sub(0.014))))
            colour.assign(mix(vec3(0.018, 0.05, 0.2), vec3(0.78, 0.78, 0.75), ink)); rough.assign(0.16)
          }).ElseIf(n.greaterThan(NOTE.number - 0.5), () => {
            // A tile with the number of the house, one to three figures.
            const m = floor(n.sub(NOTE.number).add(0.5)), count = select(m.greaterThan(99.5), 3, select(m.greaterThan(9.5), 2, 1)), u = q.x.sub(0.5).mul(1.75).add(count.mul(0.5)), k = floor(u)
            const figure = floor(m.div(pow(float(10), count.sub(1).sub(k))).add(1e-3)).mod(10), inside = step(0, u).mul(step(u, count))
            const ink = smoothstep(0.47, 0.53, signs.mark(figure, 1, vec2(fract(u).sub(0.5).mul(0.62).add(0.5), q.y.sub(0.5).mul(1.12).add(0.5)), fine)).mul(inside)
            colour.assign(mix(vec3(0.72, 0.71, 0.66), vec3(0.02, 0.05, 0.19), max(ink, smoothstep(0.004, 0.002, abs(edge.sub(0.01)))))); rough.assign(0.14)
          }).Else(() => { colour.assign(signs.card(n, q, fine).mul(0.8)); rough.assign(0.4); glow.assign(colour.mul(select(is(n, CARDS.cash), 0.5, 0))) })
        }], [[P.canvas], () => {
          // Cloth in the colour of the shop, plain or striped, bleached where the sun lies on it.
          const u = middle.x.add(half), stripe = step(0.5, fract(u.div(cell.z.div(floor(cell.z.div(0.44)).add(0.5))))).mul(step(0.45, fract(stall.seed.mul(19.9)))), cloth = select(stall.paint.g.greaterThan(0.35), vec3(0.32, 0.07, 0.035), stall.paint.mul(1.25).add(0.012))
          colour.assign(mix(cloth, vec3(0.58, 0.55, 0.48), stripe).mul(noise(at.mul(vec2(3, 0.9))).mul(0.24).add(0.8))); rough.assign(0.9)
          slope.assign(vec2(sin(u.mul(9).add(stall.seed.mul(40))).mul(0.05), 0))
          glow.assign(colour.mul(smoothstep(0, -0.5, face.y)).mul(light.bake.sunlit(positionWorld.add(vec3(0, 0.4, 0)), 0.5)).mul(vec3(1.1, 0.95, 0.7)))
        }], [[P.roller], () => {
          // The iron shutter, painted over by night.
          const rib = fract(middle.y.div(0.085)), seen = saturate(float(0.05).div(blur.add(1e-4)).sub(0.4)), t = fract(stall.seed.mul(91)), wide = float(2.1)
          const n = floor(fract(stall.seed.mul(43).add(floor(at.x.div(wide)).mul(0.37))).mul(16)), q = vec2(fract(at.x.div(wide)), float(1.5).sub(up).div(wide).add(0.5))
          const tag = signs.mark(n, 2, q, blur.div(wide)).mul(step(0, q.y)).mul(step(q.y, 1)).mul(step(0.3, t))
          const spray = mix(vec3(0.02, 0.02, 0.025), mix(vec3(0.05, 0.16, 0.34), mix(vec3(0.42, 0.06, 0.1), vec3(0.6, 0.6, 0.62), step(0.75, fract(t.mul(57)))), step(0.5, fract(t.mul(57)))), step(0.35, fract(t.mul(23))))
          const run = walls.tint(WALLS.grime, at.div(vec2(3.1, 2.7))).rgb
          colour.assign(mix(mix(vec3(0.3, 0.305, 0.3), stall.paint.mul(0.8).add(0.03), step(0.6, fract(t.mul(5.3)))), spray, tag).mul(mix(0.8, mix(0.5, 1.05, smoothstep(0, 0.4, rib).mul(smoothstep(1, 0.8, rib).mul(0.3).add(0.7))), seen)).mul(float(1).sub(run.b.mul(0.3).add(run.g.mul(0.4)))))
          slope.assign(vec2(0, rib.sub(0.5).mul(-0.9).mul(seen))); rough.assign(0.48)
        }], [[P.wire], () => { colour.assign(vec3(0.02)); rough.assign(0.6) }], [[P.bulb], () => { colour.assign(vec3(0.6)); glow.assign(vec3(3.2, 2.5, 1.6)) }],
        [[P.shop], () => {
          // Behind the glass a photographed room, one for each shop.
          const way = normalize(eye), old = step(7.5, mod(cell3.z, 16)).mul(isShop), porch = select(kinds(C.entry), 1, 0).mul(step(0.5, sunk))
          // A pane that stands back looks into the same room from the same place.
          const q = middle.sub(way.xy.div(way.z.abs().max(0.1)).mul(max(sunk.sub(0.24), 0)))
          const room = seenRoom(look, stall.room, vec2(q.x.sub(cell2.z), q.y), way, 4.3, cell.w.add(0.45), 8.4, blur)
          colour.assign(vec3(0.012))
          glow.assign(room.mul(vec3(1.12, 0.96, 0.78)).mul(mix(0.45, 0.85, fract(taste.mul(31.7)))))
          // Banks work under rows of lamps.
          If(floor(stall.line.div(12)).equal(6).and(isShop.greaterThan(0.5)), () => { glow.assign(office(vec2(q.x.sub(cell2.z), q.y), float(0.6), eye, float(2.9), float(1)).glow.mul(1.15)) })
          rough.assign(0.05); slope.assign(vec2(sin(at.y.mul(1.3).add(own.mul(40))), sin(at.x.mul(1.1).add(own.mul(20)))).mul(0.003))
          // What is stuck to the inside of the pane: hours by the door, prices in a row, a bill or two; the name in white.
          const food = step(stall.line, 23.5), left = half.negate(), pick = fract(own.mul(77.7)), sill = mix(0.2, 0.72, old), n = float(0).toVar(), on = vec2(9).toVar(), size = float(0.2).toVar()
          If(porch.greaterThan(0.5), () => { n.assign(select(middle.y.lessThan(1.32), CARDS.pay, select(pick.greaterThan(0.6), CARDS.open, CARDS.hours))); size.assign(select(middle.y.lessThan(1.32), 0.12, 0.2)); on.assign(middle.sub(vec2(left.add(0.36), select(middle.y.lessThan(1.32), 1.2, 1.5)))) })
            .ElseIf(food.greaterThan(0.5).and(pick.greaterThan(0.35)), () => { n.assign(select(pick.greaterThan(0.7), CARDS.menu, CARDS.prices)); size.assign(0.3); on.assign(middle.sub(vec2(half.sub(0.32), 1.45))) })
            .ElseIf(food.lessThan(0.5).and(pick.greaterThan(0.45)).and(middle.y.lessThan(sill.add(0.2))), () => { n.assign(CARDS.tag); size.assign(0.085); on.assign(vec2(fract(middle.x.div(0.47).add(own)).sub(0.5).mul(0.47), middle.y.sub(sill.add(0.1)))) })
            .ElseIf(pick.greaterThan(0.75), () => { n.assign(select(pick.greaterThan(0.93), CARDS.let, select(pick.greaterThan(0.84), CARDS.concert, CARDS.sale))); size.assign(0.42); on.assign(middle.sub(vec2(left.add(0.5), sill.add(0.42)))) })
          const bill = step(abs(on.x), size.mul(0.5)).mul(step(abs(on.y), size.mul(0.5))).mul(isShop).toVar()
          If(bill.greaterThan(0.5), () => { colour.assign(signs.card(n, vec2(on.x, on.y.negate()).div(size).add(0.5), blur.div(size)).mul(0.62)); glow.mulAssign(0); rough.assign(0.06) })
          const small = min(0.13, half.mul(1.5).div(stall.long)), name = smoothstep(max(blur, 0.0015).mul(0.6), max(blur, 0.0015).mul(-0.6), signs.away(stall.line, middle.sub(vec2(select(kinds(C.entry), 0.58, 0), 1.62)), small, blur)).mul(step(0.5, fract(stall.seed.mul(5.9)))).mul(select(kinds(C.shop), step(0.5, mod(cell3.z, 2)), step(2.5, mod(cell3.z, 4)))).mul(isShop).mul(float(1).sub(porch))
          colour.assign(mix(colour, vec3(0.72, 0.7, 0.66), name)); glow.mulAssign(float(1).sub(name))
          // Under the arcades of the square: plaster, a front of painted wood with a door in its middle, a lantern before it.
          If(kinds(C.arcade), () => {
            const front = half.sub(0.12), x = abs(middle.x), y = middle.y, door = x.lessThan(front.mul(0.3)), top_ = float(2.42)
            const field = select(door, x, abs(x.sub(front.mul(0.65)))), wide = select(door, front.mul(0.3), front.mul(0.35)).sub(0.06), sill_ = select(door, 0.32, 0.74)
            const glass = step(field, wide).mul(step(0.018, select(door, x, field))).mul(step(sill_, y)).mul(step(y, top_)).mul(step(0.02, abs(y.sub(2.02)))).toVar()
            const wood = step(x, front).mul(step(y, 2.78)), panel = smoothstep(0.012, 0.004, abs(max(field.sub(wide.sub(0.07)), abs(y.sub(sill_.mul(0.5))).sub(sill_.mul(0.5).sub(0.1))))).mul(step(y, sill_))
            const paint = select(pick.lessThan(0.3), vec3(0.03, 0.075, 0.05), select(pick.lessThan(0.6), vec3(0.14, 0.03, 0.022), select(pick.lessThan(0.8), vec3(0.1, 0.055, 0.03), vec3(0.035, 0.05, 0.085))))
            const lantern = middle.sub(vec2(0, 3.0)).length(), lamp = float(0.5).div(lantern.mul(lantern).mul(1.6).add(0.55)).mul(vec3(1, 0.74, 0.44))
            const inside = seenRoom(look, floor(fract(own.mul(61.3)).mul(3.99)), vec2(middle.x, y), way, 3.2, 3.2, 6, blur)
            colour.assign(mix(mix(vec3(0.5, 0.44, 0.33).mul(noise(at.mul(1.7)).mul(0.25).add(0.8)), paint.mul(float(1).sub(panel.mul(0.55))), wood), vec3(0.012), glass))
            rough.assign(mix(mix(0.9, 0.45, wood), 0.06, glass)); slope.mulAssign(glass)
            glow.assign(mix(colour.mul(lamp), inside.mul(vec3(1.05, 0.86, 0.62)).mul(0.5), glass))
          })
        }]] as Part[] : []),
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
          If(kinds(C.drape), () => {
            // Slats of wood on cords, green, or bleached like straw.
            const slat = slatted(mix(vec3(0.022, 0.085, 0.045), vec3(0.3, 0.21, 0.11), step(0.68, fract(style.seed.mul(61.3)))), middle.y, 0.026, blur), cord = step(abs(fract(middle.x.div(0.42)).sub(0.5)), 0.014)
            colour.assign(mix(slat.colour.mul(noise(at.mul(vec2(2, 5))).mul(0.45).add(0.75)), vec3(0.4, 0.37, 0.3), cord.mul(0.28))); slope.assign(slat.slope)
          })
          // Seen from below the sun comes through.
          glow.assign(colour.mul(smoothstep(0, -0.5, face.y)).mul(light.bake.sunlit(positionWorld.add(vec3(0, 0.4, 0)), 0.5)).mul(vec3(1.1, 0.95, 0.7)))
        }],
        [[P.vent], () => {
          const q = vec2(middle.x.sub(cell.x.mul(0.5)).add(0.09), middle.y.sub(cell.w).add(0.35)), d = q.length()
          const fan = smoothstep(0.235, 0.225, d).mul(smoothstep(0.7, 0.9, abs(face.y).oneMinus())), rings = step(0.5, fract(d.div(0.022)))
          colour.assign(mix(vec3(0.5, 0.49, 0.45).mul(noise(at.mul(vec2(5, 1.2))).mul(0.35).add(0.68)), mix(vec3(0.02), vec3(0.2), rings.mul(saturate(float(0.012).div(blur.add(1e-4)))).mul(0.8)), fan)); rough.assign(0.55)
        }],
        [[P.zinc], () => { colour.assign(mix(vec3(0.2, 0.205, 0.21), style.wall.rgb.mul(0.8), step(0.5, fract(style.seed.mul(83)))).mul(noise(at.mul(vec2(4, 1.1))).mul(0.4).add(0.66))); rough.assign(0.5) }],
        [[P.slate], () => {
          // Rows of slates, each a little different, that shine where they are wet with sky.
          const q = vec2(at.x.div(0.27), positionWorld.y.div(0.17)), row_ = floor(q.y), u = q.x.add(mod(row_, 2).mul(0.5)), v = fract(q.y), seam = saturate(float(0.05).div(blur.add(1e-3)).sub(0.3))
          const joint = max(smoothstep(0.16, 0.02, v), smoothstep(0.06, 0.02, min(fract(u), float(1).sub(fract(u))))).mul(seam)
          colour.assign(mix(vec3(0.062, 0.07, 0.084), vec3(0.09, 0.092, 0.098), noise(at.mul(0.6))).mul(mix(0.95, dice(vec2(floor(u), row_)).mul(0.5).add(0.7), seam)).mul(float(1).sub(joint.mul(0.6)))); rough.assign(0.44)
        }],
        [[P.lead], () => { colour.assign(vec3(0.17, 0.18, 0.19).mul(noise(at.mul(vec2(5, 1.3))).mul(0.4).add(0.72))); rough.assign(0.5) }],
        [[P.flute], () => {
          // Twenty hollows round the shaft of a column.
          const a = atan(inCell.x, inCell.z.sub(0.3)).mul(20), seam = saturate(float(0.03).div(blur.add(1e-3)).sub(0.2)), hollow = cos(a).mul(0.5).add(0.5)
          colour.assign(style.trim.rgb.mul(mix(vec3(1), look.grain(S.limestone, at.div(1.3)), 0.6)).mul(noise(at.mul(vec2(1.7, 0.5))).mul(0.16).add(0.84)).mul(mix(0.88, hollow.mul(0.34).add(0.7), seam)))
          slope.assign(vec2(sin(a).mul(0.6).mul(seam), 0)); rough.assign(0.8)
        }],
        [[P.clear], () => { colour.assign(vec3(0.1, 0.13, 0.12)); rough.assign(0.05) }],
      ]
      const used = USED[part_].map((k) => parts.find(([n]) => n.includes(k))!).filter(Boolean)
      let chain: any = null
      for (const [n, work] of new Set(used)) chain = chain ? chain.ElseIf(is(code, ...n), work) : If(is(code, ...n), work)
      if (part_ !== 'clear') chain.Else(() => { colour.assign(vec3(0.05, 0.045, 0.04)); rough.assign(0.9) })

      // The hole itself is dim: light comes in from the front only.
      crease.mulAssign(mix(1, float(1).div(sunk.mul(mix(2.1, 0.75, step(1, cell2.y))).add(1)), step(0.01, sunk)))
      // Where the sun comes in through the opening, worked out: far off no shadow is sharp enough for that.
      const facing = max(ray.z, 0.03), soft = max(blur, 0.012)
      const hit = middle.add(ray.xy.mul(sunk).div(facing)), free = select(kinds(C.ribbon, C.attic, C.board, C.blade, C.note, C.canopy), 9, 0)
      const through = smoothstep(soft.negate(), soft, min(half.add(free).sub(abs(hit.x)), min(tall.sub(hit.y), hit.y.add(0.3))))
      const open = mix(1, through, step(0.02, sunk)).toVar()
      // Balconies and eaves throw theirs down the wall; near the rider the sharp shadows do that.
      const away = smoothstep(38, 60, toEye.length()), reach = max(cell2.z.mul(select(kinds(C.wide, C.french, C.eared, C.simple, C.shutter, C.shut, C.ringed, C.ringrow, C.terrace), 1, 0)), 0)
      const over_ = mix(mix(select(reach.greaterThan(0.05), cell2.x.sub(0.1), 90), select(later.greaterThan(0.5), 90, -0.2), last), -0.1, under_), out_ = mix(mix(reach, mix(0.6, 0.36, great), last), 0.95, under_)
      const down = cell.y.add(over_).sub(inCell.y).div(max(ray.y, 0.05)), wide_ = select(kinds(C.wide, C.ringrow, C.terrace), 9, half.add(0.28)).add(max(last, under_).mul(9))
      const shade = step(0, down).mul(smoothstep(soft.negate(), soft, out_.sub(facing.mul(down).add(sunk.negate())))).mul(step(abs(middle.x.add(ray.x.mul(down))), wide_)).mul(float(1).sub(low)).mul(away)
      open.mulAssign(float(1).sub(shade).mul(cast))
      // So do the pillars between the bays of an office house.
      if (part_ === 'house' || part_ === 'far') open.mulAssign(float(1).sub(pillars.mul(away).mul(step(cell.x.mul(0.5).sub(0.34), sign(ray.x).mul(middle.x).add(abs(ray.x).mul(float(0.24).add(sunk)).div(facing))))))
      // The fronts of the Plaza Mayor are lit up after sunset.
      if (part_ === 'house' || part_ === 'far') If(square.greaterThan(0.5).and(rough.greaterThan(0.08)), () => { glow.addAssign(colour.mul(flood(max(positionWorld.y.sub(FLOOR), 0), at.x)).mul(style.slats.w.mul(-0.26)).mul(crease)) })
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
    until: UNTIL[k] ?? [38, 125, 5000], shadow: NONE.has(k) ? -1 : COARSE.has(k) ? 2 : 1,
  }))
  const herd = new Herd(kinds, made.cells, made.kinds, CELL / 4, (r) => {
    const a = r(0), b = r(1)
    return vec4(a.x, a.y.add(b.y.mul(0.5)), a.z, max(b.x, b.y).mul(0.75).add(1))
  }, (view) => {
    const house = material(view, 'house'), street = material(view, 'street'), far = material(view, 'far'), clear = material(view, 'clear')
    return shapes.map((_, k) => (k === C.pane ? [clear] : STREET.has(k) ? [street, street, far] : k === C.gate || UNTIL[k] ? [house] : [house, house, far]))
  }, undefined, (i) => { const at = i * CELL, { cells } = made, high = cells[at + 5]; return [cells[at], cells[at + 1] + high * 0.5, cells[at + 2], Math.max(cells[at + 4], high) * 0.75 + 1] })
  herd.group.name = 'facades'
  // From here on only the graphics card reads them, and there are half a million.
  stow(herd.data)
  made.cells = new Float32Array(0); made.kinds = new Uint32Array(0)

  // Courtyards and what rises over the neighbours: plain faces, windows painted on.
  const others = plainWalls(city, made)
  const block = flat(attribute('block', 'float'))
  const metre = attribute('metre', 'vec4')
  const styleAt = (k: number) => flat(table.element(uint(attribute('block', 'float')).mul(4).add(k)))
  void block
  const sw = styleAt(0), trim = styleAt(1), sf = styleAt(2), based = flat(step(0.05, fract(attribute('block', 'float'))))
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
    // What closes a slit in the base of a great house is of the stone of that base.
    w.colour.assign(mix(w.colour, trim.rgb.mul(0.8), based))
    const colour = mix(mix(w.colour.mul(0.95), w.colour.mul(1.12).add(0.03), max(sill, edge.mul(0.8))), window, hole)
    const inside = hole.mul(pane).mul(float(1).sub(blind)).toVar()
    // In the evening somebody is at home behind some of them.
    const home = step(0.56, fract(own.mul(31.3))).mul(evening), lamp = mix(vec3(1, 0.62, 0.3), vec3(0.95, 0.8, 0.58), step(0.6, fract(own.mul(57.1)))).mul(fract(own.mul(91.7)).mul(0.5).add(0.25))
    return { colour, rough: mix(0.88, 0.15, inside), slope: w.slope.mul(float(1).sub(hole)), glow: lamp.mul(home).mul(inside.add(blind.mul(pane).mul(0.06))).mul(shade) }
  })
  const plain = light.dress(settled(new THREE.MeshStandardNodeMaterial()), { albedo: g.colour, rough: g.rough, normal: bend(normalize((THREE as any).TSL.normalWorldGeometry), g.slope), glow: g.glow })
  for (const geometry of others) {
    const mesh = new THREE.Mesh(geometry, plain)
    // Without this they stand in full sun wherever they are: a bright slit between two houses, white gables in dark streets.
    mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    herd.group.add(mesh)
  }
  herd.group.add(buildRoofSigns(roofSigns(city, made.styles), light, signs))
  return { herd, group: herd.group, made, ready: Promise.all([walls.ready, signs.ready]) }
}

/**
 * The quads that make up a wall without windows, metres over its foot: bottom, top and whether it is of the stone of the base.
 * They reach a little into the ground and under the roof, but never over each other, or they would flicker.
 */
export function strips(from: number, to: number, high: number): [number, number, boolean][] {
  const bottom = from - (from === 0 ? 3 : 0.4), top = to + 0.35
  if (high <= 0) return [[bottom, top, false]]
  return to - high > 0.1 ? [[bottom, high, true], [high, top, false]] : [[bottom, top, true]]
}

/** Metres along a square of the map whose plain walls are drawn at once. */
const YARDS = 150
function plainWalls(city: City, made: Layout) {
  const { blocks } = city, more = slits(city.walls, blocks), walls = new Float32Array(city.walls.length + more.length)
  walls.set(city.walls); walls.set(more, city.walls.length)
  /** How high the stone base of a great house reaches, metres over its foot. */
  const stone = (b: number) => { const t = blocks.subarray(b * BLOCK.width, (b + 1) * BLOCK.width), { order } = made.styles[b]; return order === 'none' ? 0 : t[BLOCK.low] + planOf(order, t[BLOCK.floors] - 1).base * t[BLOCK.up] }
  /** By place: a wall and its piece. */
  const bins = new Map<number, [number, number, number, boolean][]>()
  for (let i = 0; i < walls.length; i += WALL.width) {
    const jog = Math.hypot(walls[i + WALL.x1] - walls[i + WALL.x0], walls[i + WALL.z1] - walls[i + WALL.z0]) < 0.36
    if ((walls[i + WALL.kind] === 0 && !jog) || made.clothed.has(i)) continue
    const key = Math.floor((walls[i + 1] + W / 2) / YARDS) + Math.ceil(W / YARDS + 1) * Math.floor((walls[i + 2] + H / 2) / YARDS)
    if (!bins.has(key)) bins.set(key, [])
    const [b, , , , , from, to] = walls.subarray(i, i + 7), high = from < 0.5 && (jog || i >= city.walls.length) ? Math.min(stone(b), to) : 0
    for (const piece of strips(from, to, high)) bins.get(key)!.push([i, ...piece])
  }
  return [...bins.values()].map((list) => {
    const n = list.length
    const pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), met = new Float32Array(n * 16), blk = new Float32Array(n * 4), idx = new Uint32Array(n * 6)
    list.forEach(([i, from, to, based], k) => {
      const [b, x0, z0, x1, z1] = walls.subarray(i, i + 5)
      const foot = blocks[b * BLOCK.width + BLOCK.foot]
      const long = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / long, nz = -(x1 - x0) / long
      const y0 = foot + from, y1 = foot + to, high = y1 - y0
      // Seen from outside the wall's end is on the left.
      pos.set([x1, y0, z1, x0, y0, z0, x0, y1, z0, x1, y1, z1], k * 12)
      for (let v = 0; v < 4; v++) nor.set([nx, 0, nz], k * 12 + v * 3)
      met.set([0, 0, long, high, long, 0, long, high, long, high, long, high, 0, high, long, high], k * 16)
      blk.fill(b + (based ? 0.1 : 0), k * 4, k * 4 + 4)
      idx.set([0, 1, 2, 0, 2, 3].map((v) => v + k * 4), k * 6)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
    g.setAttribute('metre', new THREE.BufferAttribute(met, 4))
    g.setAttribute('block', new THREE.BufferAttribute(blk, 1))
    g.setIndex(new THREE.BufferAttribute(idx, 1))
    // Asked for where houses hide what lies behind them.
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  })
}
