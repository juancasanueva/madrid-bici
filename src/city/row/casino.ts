/** The Casino de Madrid: a cream front in courses, five wide windows under red awnings, a long balcony, five tall arches before an open gallery with children of stone over them, a storey of broad windows, a balustrade with lamps; the bay with the gate and the tower is built in tower.ts. */
import { small } from '../../core/small'
import type { Opening } from '../almudena/body'
import { dragged, oval } from '../cibeles/masonry'
import { grown, lid } from '../espana/mould'
import { risen } from '../manuel/plan'
import { lantern } from '../mayor/arcades'
import { DARK, glazed, moulding, ledge as lights } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { CASINO } from './places'
import { along, AWNING, balustrade, BLACK, block, both, carve, coursed, COURSES, CREAM, curl, DECK, DRAPED, fine, GLOBE, holed, IRON, ledge, MARBLE, plain, quad, reveal, round, SASH, SHADED, SLIT, square, teeth, vine, type Hole } from './plan'

export const BASE = CASINO.foot, { on, wall } = inside(CASINO.axes, BASE)
/** The middles of its five wide bays, the piers between them; where the bay with the gate ends. */
export const BAYS = Array.from({ length: 5 }, (_, i) => 4.58 + (i - 2) * 3.96), PIERS = Array.from({ length: 6 }, (_, i) => 4.58 + (i - 2.5) * 3.96), LEFT = -5.85, RIGHT = 15, DOWN = -0.8
/** Its foot of white stone; the slab of the long balcony, its rail, how far out; where the arches spring, half as wide, how deep the gallery is; the ledge over them; the beam, the frieze and the cornice; the balustrade, its pedestals, the lamps on them. */
export const PLINTH = 2.55, SLAB = [7.6, 8.2] as const, RAIL = 9.1, OUT = 1.45, ARCH = { half: 1.55, spring: 13.45 } as const, DEPTH = 3.3, STRING = [17.35, 17.72] as const, BEAM = 20.35, CORNICE = [21.05, 21.9] as const, TOP = 24, POST = 25.6, LAMP = 27.1
const GRATE: Hole = [1, 0.68, 2.05], UPPER: Hole = [1.28, 17.9, 19.95]
/** The windows on the street: half as wide, sill, where their low arch begins, how much it rises; the awning over them. */
export const SHOP = { half: 1.27, sill: 3.6, from: 6, rise: 0.5 } as const, SHADE = { half: 1.42, top: 6.85, low: 5.72, out: 1.05 } as const

/** A lantern of iron on an arm that stands out from a pier. */
export const SCONCE = { v: 4.25, w: 0.5 } as const
export function sconce(s: Shape, u: number, v: number = SCONCE.v, w: number = SCONCE.w, from = 0.07) { s.box(u - 0.07, v - 0.95, from, u + 0.07, v - 0.3, from + 0.05, IRON, 'k').tube([[u, v - 0.9, from + 0.04], [u, v - 0.98, (from + w) / 2], [u, v - 0.78, w], [u, v - 0.52, w]], 0.025, IRON, 4); lantern(s, u, v, w, 0, 1.15) }
/** Red cloth over a window: from a bow on the wall down to a straight edge with a strip that hangs from it. */
function awning(s: Shape, c: number) {
  const { half, top, low, out } = SHADE, n = fine(14), rows = small ? [0, 0.6, 1] : [0, 0.3, 0.55, 0.8, 1], at = (i: number, t: number) => { const x = -half + (2 * half * i) / n, y = low + 0.12 + (top - low - 0.12) * Math.sqrt(Math.max(1 - (x / half) ** 2, 0)) ** 0.9; return [c + x, y + (low - y) * (1 - Math.sqrt(1 - t * t)), 0.08 + (out - 0.08) * t] as const }
  for (let i = 0; i < n; i++) { for (let k = 0; k + 1 < rows.length; k++) s.flat([at(i, rows[k + 1]), at(i + 1, rows[k + 1]), at(i + 1, rows[k]), at(i, rows[k])], AWNING, true); const [a, b] = [at(i, 1), at(i + 1, 1)]; s.flat([[a[0], low - 0.2, out], [b[0], low - 0.2, out], b, a], AWNING, true) }
  both((e) => s.bar([c + e * half, low, 0.1], [c + e * half, low, out], 0.02, 0.02, IRON))
}
/** One of the bays on the street: bars over the cellar, turned posts under a wide window, its low arch, the awning. */
function shop(s: Shape, i: number) {
  const c = BAYS[i], { half, sill, from, rise } = SHOP, bow = (k: number): Spot[] => Array.from({ length: fine(12) + 1 }, (_, j): Spot => { const a = Math.PI * (1 - j / fine(12)); return [c + Math.cos(a) * (half + k), from + Math.sin(a) * (rise + k)] })
  const h = holed(c, GRATE); reveal(s, h, 0.14, 0.4, MARBLE); quad(s, h[0], h[1], h[2], h[3], -0.26, BLACK); s.box(h[0], h[2], 0.02, h[1], h[2] + 0.06, 0.06, IRON, 'klr').box(h[0], h[3] - 0.06, 0.02, h[1], h[3], 0.06, IRON, 'klr')
  // Crossing bars with a knot where they meet.
  const m = small ? 3 : 6, w = (2 * GRATE[0]) / m, v = (h[2] + h[3]) / 2, k = (h[3] - h[2]) / 2; for (let j = 0; j < m; j++) { const u = h[0] + (j + 0.5) * w; s.bar([u - w / 2, v - k, 0.04], [u + w / 2, v + k, 0.04], 0.03, 0.02, IRON, [0, 0, 1]).bar([u - w / 2, v + k, 0.04], [u + w / 2, v - k, 0.04], 0.03, 0.02, IRON, [0, 0, 1]).lathe([[0, v - 0.07], [0.07, v], [0, v + 0.07]], 4, IRON, u, 0.05); s.box(h[0] + j * w - 0.012, h[2], 0.03, h[0] + j * w + 0.012, h[3], 0.05, IRON, 'tbk') } s.box(h[1] - 0.02, h[2], 0.03, h[1] - 0.001, h[3], 0.05, IRON, 'tbk')
  const o: Opening = { c, half, low: () => PLINTH + 0.15, high: (x) => from + rise * Math.sqrt(Math.max(1 - (x / half) ** 2, 0)) }, [a, b] = [i ? PIERS[i] : LEFT, i < 4 ? PIERS[i + 1] : RIGHT]
  risen(s, a, b, PLINTH, () => SLAB[0] + 0.1, 0, SLIT, o, 0.55, CREAM, 2); const hole = [c - half, c + half, sill, from]; glazed(s, hole, -0.5, DRAPED[(i * 2 + 1) % 5], 2, [0.78], 0.07, SASH); oval(s, c, from, half * 0.98, rise * 0.96, -0.48, DARK); s.box(c - half, from - 0.05, -0.5, c + half, from + 0.06, -0.4, SASH, 'klr')
  dragged(s, [[c - half, sill], [c - half, from], ...bow(0).slice(1, -1), [c + half, from], [c + half, sill]], small ? [[0, 0], [0, 0.1], [0.2, 0.1], [0.2, 0]] : [[0, 0], [0, 0.1], [0.1, 0.1], [0.12, 0.13], [0.2, 0.13], [0.22, 0]], CREAM, false)
  s.box(c - half, PLINTH, -0.5, c + half, sill - 0.9, 0.1, CREAM, 'kb').box(c - half, sill - 0.9, -0.5, c + half, sill - 0.05, -0.28, SHADED, 'ktb').box(c - half - 0.04, sill - 0.05, -0.5, c + half + 0.04, sill + 0.05, 0.16, CREAM, 'k'); along(c - half, c + half, 0.24, (u) => s.lathe([[0.07, 0], [0.045, 0.1], [0.095, 0.34], [0.05, 0.7], [0.07, 1]].map(([r, t]) => [r, sill - 0.9 + t * 0.85] as const), small ? 4 : 6, CREAM, u, -0.05))
  awning(s, c); curl(s, c, SLAB[0], 0.98, 0.5, 0.3, 0, CREAM)
}
/** A column of the gallery: its foot, a smooth shaft, a head of leaves, the block from which the arches spring. */
function pillar(s: Shape, u: number) {
  const w = -0.45, r = 0.37, v = SLAB[1], head = ARCH.spring - 0.16; s.box(u - 0.5, v, w - 0.5, u + 0.5, v + 0.34, w + 0.5, CREAM, 'b').lathe([[0.49, v + 0.34], [0.5, v + 0.44], [0.43, v + 0.52], [0.45, v + 0.6], [r, v + 0.68], [r, v + 2], [r * 0.95, v + 3.4], [r * 0.86, head - 0.92]], fine(16), CREAM, u, w)
  if (small) s.lathe([[r * 0.86, head - 0.92], [0.5, head]], 6, CREAM, u, w); else carve(s, 'corinth', u, head - 0.94, w, 0.83); s.box(u - 0.49, head, w - 0.47, u + 0.49, ARCH.spring + 0.02, w + 0.49, CREAM)
}
/** The open gallery behind five arches: its back wall with glass doors, lanterns in the arches, winged children that lean on every arch. */
function gallery(s: Shape) {
  const { half, spring } = ARCH, back = -DEPTH, v = SLAB[1], roof = 16.2, from = s.corners
  PIERS.slice(1, -1).forEach((u) => pillar(s, u)); for (const [a, b] of [[LEFT, PIERS[0] + 0.43], [PIERS[5] - 0.43, RIGHT]]) { s.box(a, v, -0.9, b, spring, 0, COURSES, 'tb').box(a - 0.04, spring - 0.3, -0.9, b + 0.04, spring, 0.08, CREAM, 'k'); if (!small) s.box(a - 0.02, spring - 0.95, 0, b + 0.02, spring - 0.88, 0.05, CREAM, 'k') }
  BAYS.forEach((c, i) => {
    const o: Opening = { c, half, low: () => -Infinity, high: (x) => spring + Math.sqrt(Math.max(half * half - x * x, 0)) }, [a, b] = [i ? PIERS[i] : LEFT, i < 4 ? PIERS[i + 1] : RIGHT], n = fine(18), bow = (k: number): Spot[] => Array.from({ length: n + 1 }, (_, j): Spot => { const q = Math.PI * (1 - j / n); return [c + Math.cos(q) * k, spring + Math.sin(q) * k] })
    risen(s, a, b, spring, () => STRING[0] + 0.05, 0, CREAM, o, 0.9, CREAM, 2); dragged(s, bow(half), small ? [[0, 0], [0, 0.08], [0.3, 0.1], [0.3, 0]] : [[0, 0], [0, 0.06], [0.1, 0.06], [0.11, 0.09], [0.24, 0.09], [0.26, 0.14], [0.33, 0.14], [0.34, 0]], CREAM, true)
    carve(s, 'genius_a', c - 0.66, spring + half + 0.16, 0.34, 0.9); carve(s, 'genius_b', c + 0.66, spring + half + 0.16, 0.34, 0.9); carve(s, 'mask', c, spring + half + 0.35, 0.12, 0.95); vine(s, c, spring, half, 0.1, CREAM); curl(s, c, spring + half + 0.02, 0.5, 0.3, 0.36, 0, CREAM)
    // What lies behind it: a door under a round window in the three middle bays, a lower one under a carved field in the outer two.
    const wide = i % 4 ? 1.12 : 0.92, high = i % 4 ? 12.5 : 11.3, door = [c - wide, c + wide, v, high], seed = DRAPED[i]
    if (i % 4) { risen(s, a, b, v, () => roof, back, CREAM, { c, half: wide, low: () => v, high: (x) => high + Math.sqrt(Math.max(wide * wide - x * x, 0)) }, 0.3, CREAM, 2); oval(s, c, high, wide, wide, back - 0.28, seed); s.box(c - wide, high - 0.08, back - 0.3, c + wide, high + 0.12, back - 0.12, SASH, 'klr') } else { plain(s, a, b, v, roof, [door], CREAM, back); reveal(s, door, back, 0.3, CREAM); carve(s, 'cartouche', c, high + 0.9, back + 0.06, 0.95) }
    glazed(s, door, back - 0.28, seed, 2, [0.3, 0.76], 0.07, SASH); if (!small) for (const e of [-1, 1]) block(s, c + e * (wide + 0.22), c + e * wide, v, high, back + 0.07, CREAM, 'k', back)
    lantern(s, c, spring - 0.75, -0.45, half + 0.75, 1.55)
  })
  for (const u of PIERS.slice(1, -1)) { s.box(u - 0.3, v, back, u + 0.3, 15.4, back + 0.1, CREAM, 'kb'); sconce(s, u, 11.4, back + 0.52, back + 0.1); carve(s, 'drop', u, spring + 1.62, 0.02, 0.86) }
  // Its ends, its ceiling, the floor; all of it lit by lamps that stand on the balcony.
  s.flat([[LEFT, v, back], [LEFT, v, -0.9], [LEFT, roof, -0.9], [LEFT, roof, back]], CREAM).flat([[RIGHT - 0.05, v, -0.9], [RIGHT - 0.05, v, back], [RIGHT - 0.05, roof, back], [RIGHT - 0.05, roof, -0.9]], CREAM).flat([[LEFT, roof, back], [RIGHT, roof, back], [RIGHT, roof, -0.5], [LEFT, roof, -0.5]], CREAM).flat([[LEFT, v, 0], [RIGHT, v, 0], [RIGHT, v, back], [LEFT, v, back]], MARBLE)
  lights(s, from, BASE, v)
}
/** The long balcony under them on carved brackets. */
function balcony(s: Shape) {
  const [v0, v1] = SLAB, a = LEFT - 0.1; moulding(s, a, RIGHT, small ? [[0, v0], [OUT - 0.2, v0 + 0.1], [OUT, v1 - 0.25], [OUT, v1], [0, v1]] : [[0, v0], [OUT - 0.34, v0], [OUT - 0.3, v0 + 0.14], [OUT - 0.14, v0 + 0.2], [OUT - 0.1, v0 + 0.33], [OUT, v0 + 0.38], [OUT, v1], [0, v1]], CREAM)
  for (const u of PIERS) { both((e) => carve(s, 'ancon', Math.min(u + e * 0.26, RIGHT - 0.28), v0 + 0.02, 0.05, 0.62)); block(s, u - 0.55, Math.min(u + 0.55, RIGHT), v0 - 0.02, v0 + 0.1, 0.95, CREAM) }
  balustrade(s, a + 0.34, RIGHT - 0.02, v1, OUT - 0.24, RAIL - v1, CREAM, [a + 0.32, ...PIERS.slice(1, -1), RIGHT - 0.32], 0.3, 0.27); s.box(RIGHT - 0.3, v1, 0, RIGHT, RAIL, OUT - 0.44, CREAM, 'k')
}
/** The storey over the arches: windows of four lights between flat pillars. */
function storey(s: Shape) {
  plain(s, LEFT, RIGHT, STRING[0], BEAM + 0.05, BAYS.map((c) => holed(c, UPPER)), COURSES); moulding(s, LEFT, RIGHT, small ? [[0, 17.35], [0.3, 17.6], [0.3, 17.72], [0, 17.76]] : [[0, 17.35], [0.1, 17.35], [0.12, 17.45], [0.26, 17.54], [0.3, 17.7], [0, 17.76]], CREAM)
  for (const [i, c] of BAYS.entries()) { const h = holed(c, UPPER); reveal(s, h, 0, 0.34, CREAM); glazed(s, h, -0.34, DRAPED[(i * 3 + 2) % 6], 4, [], 0.07, SASH); ledge(s, c - 1.36, c + 1.36, [17.74, 17.9], CREAM, { out: 0.16 }) }
  for (const u of PIERS) both((e) => { const p = Math.min(Math.max(u + e * 0.33, LEFT + 0.24), RIGHT - 0.24); block(s, p - 0.24, p + 0.24, STRING[1], STRING[1] + 0.3, 0.16, CREAM, 'kb'); block(s, p - 0.19, p + 0.19, STRING[1] + 0.3, BEAM - 0.3, 0.1, CREAM, 'ktb'); block(s, p - 0.23, p + 0.23, BEAM - 0.3, BEAM, 0.15, CREAM) })
}
/** Beam, frieze and cornice from one end to the other, standing out as far as what carries them. */
export function crown(s: Shape, u0: number, u1: number, w = 0, l = 0, r = 0) {
  const [c0, c1] = CORNICE, out = 1.05; moulding(s, u0, u1, (small ? [[0, BEAM], [0.1, BEAM], [0.06, 20.7], [0.06, c0], [0.5, c0 + 0.3], [out, c1 - 0.2], [out, c1], [-0.3, c1 + 0.03]] : [[0, BEAM], [0.08, BEAM], [0.08, 20.48], [0.12, 20.5], [0.12, 20.62], [0.18, 20.68], [0.04, 20.7], [0.04, c0], [0.14, c0 + 0.03], [0.14, c0 + 0.2], [0.3, c0 + 0.24], [0.32, c0 + 0.32], [out - 0.16, c0 + 0.38], [out - 0.14, c0 + 0.58], [out - 0.02, c0 + 0.66], [out, c1 - 0.02], [-0.3, c1 + 0.03]]).map(([o, v]) => [o + w, v] as const), CREAM, l, r)
  teeth(s, u0, u1, c0 + 0.03, c0 + 0.2, w + 0.13, w + 0.26, 0.24, CREAM)
}
/** Lamps on the roof: a stem of iron, four arms, four globes of glass. */
export function candelabrum(s: Shape, u: number, w: number, v: number) {
  s.lathe([[0.16, v], [0.1, v + 0.1], [0.05, v + 0.2], [0.05, v + 0.62], [0.11, v + 0.7], [0.05, v + 0.8], [0.04, v + 1.15], [0.09, v + 1.25], [0, v + 1.5]], fine(8), IRON, u, w)
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4, [x, z] = [Math.cos(a), Math.sin(a)], p = (d: number, y: number) => [u + x * d, v + y, w + z * d] as const; s.tube(small ? [p(0.03, 0.5), p(0.42, 0.95)] : [p(0.03, 0.5), p(0.2, 0.46), p(0.36, 0.62), p(0.42, 0.86)], 0.024, IRON, 4).lathe(Array.from({ length: 5 }, (_, k) => { const q = -Math.PI / 2 + (k / 4) * Math.PI; return [Math.max(Math.cos(q) * 0.13, 0), v + 0.98 + Math.sin(q) * 0.13] as const }), fine(8), GLOBE, u + x * 0.42, w + z * 0.42) }
}
/** The balustrade on the cornice, its tall pedestals with scrolls at their sides, a lamp on each. */
function parapet(s: Shape) {
  const w = -0.15, from = s.corners; s.box(LEFT, 21.9, w - 0.25, RIGHT, 22.75, w + 0.2, CREAM, 'kb'); balustrade(s, PIERS[0] - 0.36, PIERS[5] + 0.36, 22.75, w, TOP - 22.75, CREAM, PIERS, 0.36, 0.29)
  for (const u of PIERS) { s.box(u - 0.5, 21.9, w - 0.3, u + 0.5, 22.75, w + 0.34, CREAM, 'b').box(u - 0.42, TOP, w - 0.26, u + 0.42, TOP + 0.14, w + 0.28, CREAM).box(u - 0.24, TOP + 0.14, w - 0.2, u + 0.24, POST - 0.2, w + 0.2, CREAM, 'tb').box(u - 0.34, POST - 0.2, w - 0.26, u + 0.34, POST, w + 0.28, CREAM); both((e) => curl(s, u + e * 0.3, POST - 0.3, 1.1, 0.2, 0.14, w + 0.04, CREAM)); carve(s, 'drop', u, POST - 0.28, w + 0.2, 0.6); candelabrum(s, u, w, POST) }
  lights(s, from, BASE, 21.9)
}
/** The front to the right of the bay with the gate, and the roof. */
export function casino(s: Shape) {
  on(s, 0, 0); const holes = BAYS.map((c) => holed(c, GRATE)); plain(s, LEFT, RIGHT, DOWN, PLINTH - 0.1, holes, MARBLE, 0.14); s.box(LEFT, PLINTH - 0.1, 0, RIGHT, PLINTH + 0.04, 0.2, MARBLE, 'k')
  BAYS.forEach((_, i) => shop(s, i)); coursed(s, LEFT, RIGHT, PLINTH + 0.05, SLAB[0], BAYS.map((c) => (v: number) => (v < SHOP.sill + 0.05 ? square(c, SHOP.half + 0.04, 0, 9)(v) : round(c, SHOP.half + 0.2, SHOP.from, SHOP.rise + 0.2)(v))), 0.07, 0.46, CREAM, 0.05); for (const u of PIERS.slice(1, -1)) sconce(s, u)
  balcony(s); gallery(s); const from = s.corners; storey(s); crown(s, LEFT, RIGHT); for (const c of BAYS) carve(s, 'scrolls', c, 20.87, 0.05, 0.8); for (const u of PIERS) both((e) => curl(s, Math.min(Math.max(u + e * 0.33, LEFT + 0.2), RIGHT - 0.2), 21.36, 0.66, 0.5, 0.26, 0.04, CREAM)); lights(s, from, BASE, STRING[1]); parapet(s)
  // Its flanks, where a lower house leaves them free; the floor of the terrace on top.
  const [a, b, c, d] = CASINO.cut; for (const [p, q] of [[b, c], [d, a]]) { const l = wall(s, p, q); plain(s, 0, l, DOWN, CORNICE[1], [], COURSES) } on(s, 0, 0); lid(s, grown([a, b, c, d], -0.04), 21.88, DECK)
}
