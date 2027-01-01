/** The old customs house: seventeen windows wide, granite in deep courses below, brick above between white frames, pediments by turns round and pointed, a cornice on curved brackets, a long balcony on carved heads under the arms of the king. */
import { small } from '../../core/small'
import { dragged, pediment } from '../cibeles/masonry'
import { grown, lid, slab } from '../espana/mould'
import { fan } from '../equitativa/plan'
import { DARK, moulding, pane } from '../oriente/opera/plan'
import type { Paint, Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { ADUANA } from './places'
import { along, balustrade, BLACK, block, BLOCKS, both, BRICK, carve, coursed, curl, DECK, eared, fine, GRANITE, GREEN, grille, holed, IRON, JOINT, ledge, LIME, mast, PANEL, plain, quad, RED, reveal, round, square, window, type Gap, type Hole } from './plan'

const { on, wall } = inside(ADUANA.axes, ADUANA.foot), HALF = 37.69
/** The middles of its windows; gates and low doors among them, by their place in the row. */
export const BAYS = Array.from({ length: 17 }, (_, i) => (i - 8) * 4.27), GATES = [4, 8, 12], DOORS = [7, 9]
/** The bars in its foot; the windows of its floors from below; its gates and doors: half as wide, where the arch springs, how high. */
export const GRATE: Hole = [0.7, -0.15, 0.5], LOWER: Hole = [0.68, 1.15, 3.85], LITTLE: Hole = [0.62, 5.3, 6.3], FIRST: Hole = [0.64, 8.5, 11.2], SECOND: Hole = [0.59, 14.5, 17.1], ATTIC: Hole = [0.5, 19.45, 20.65], ARCH = { half: 1.28, spring: 4.35 } as const, DOOR = { half: 0.95, top: 3.65 } as const
/** Its foot; the ledge over the ground floor; where the brick begins; the white band over it; the cornice; the parapet. */
export const PLINTH = 1, STRING = [6.85, 7.3] as const, SILL = 8.15, BELT = [18.2, 19.3] as const, CORNICE = [20.85, 21.5] as const, TOP = 22.4, DOWN = -2.7, EDGE = 35.65
/** The balcony over the middle: half as long, how far out, its floor and its rail; what carries it. */
export const ARM = { half: 7.9, out: 1.25, floor: 7.5, rail: 8.45, heads: [-6.4, -2.1, 2.1, 6.4] } as const
/** How the pavement climbs before it, from its western to its eastern end. */
const SLOPE: Spot[] = [[-37.69, -2.08], [-18.8, -1.21], [0, -0.71], [18.8, -0.38], [37.69, 0]]
export const street = (u: number) => { const i = Math.min(Math.max(SLOPE.findIndex(([x]) => x >= u), 1), SLOPE.length - 1), [[a, p], [b, q]] = [SLOPE[i - 1], SLOPE[i]]; return p + ((q - p) * (u - a)) / (b - a) }

/** Two leaves of green wood with panels from the street up to a beam, over it a fan of bars, in the round. */
function gate(s: Shape, c: number) {
  const { half, spring } = ARCH, low = street(c) - 0.1, n = fine(14), w = -0.62, bow = (r: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * r, spring + Math.sin(a) * r] })
  // The sides of the opening, the smooth stones of its arch, and the joints that spread from it.
  for (const e of [0, 1]) { const u = c + (e ? half : -half), f = (v: number, d: number) => [u, v, d] as const; s.flat(e ? [f(DOWN, w), f(DOWN, 0.1), f(spring, 0.1), f(spring, w)] : [f(DOWN, 0.1), f(DOWN, w), f(spring, w), f(spring, 0.1)], GRANITE) }
  dragged(s, bow(half), [[0, w], [0, 0.11], [0.62, 0.11], [0.62, 0]], GRANITE, true); both((e) => block(s, c + e * half, c + e * (half + 0.62), DOWN, spring, 0.11, GRANITE, 'kb')); fan(s, c, half + 0.02, (x) => spring + Math.sqrt(Math.max(half * half - x * x, 0)), spring + half + 0.55, 9, 0.114)
  quad(s, c - half, c + half, low - 0.3, spring + half, w, GREEN); block(s, c - half, c + half, low - 0.5, low + 0.16, 0.05, GRANITE, 'k', w)
  both((e) => { const at = (x: number) => c + e * x; for (const [a, b] of [[0.3, 1.15], [1.35, 2.5], [2.7, 3.9]]) { const k = (spring - 0.35 - low - 0.1) / 4, [v0, v1] = [low + a * k, low + b * k]; block(s, at(0.14), at(half - 0.14), v0, v1, w + 0.07, PANEL, 'k', w); block(s, at(0.3), at(half - 0.3), v0 + 0.16, v1 - 0.16, w + 0.12, GREEN, 'k', w + 0.07) } block(s, at(0.03), at(0.09), low, spring - 0.2, w + 0.1, PANEL, 'k', w) })
  s.box(c - half, spring - 0.25, w, c + half, spring + 0.02, w + 0.16, PANEL, 'klr'); pane(s, [c - half * 0.98, c + half * 0.98, spring, spring + half * 0.97], w - 0.03, DARK)
  for (const r of small ? [half * 0.96, half * 0.4] : [half * 0.96, half * 0.68, half * 0.36]) dragged(s, bow(r), [[-0.02, w + 0.05], [-0.02, w + 0.1], [0.02, w + 0.1], [0.02, w + 0.05]], IRON, false)
  for (let i = 1; i < fine(10); i++) { const a = (i / fine(10)) * Math.PI; s.bar([c + Math.cos(a) * half * 0.36, spring + Math.sin(a) * half * 0.36, w + 0.08], [c + Math.cos(a) * half, spring + Math.sin(a) * half, w + 0.08], 0.025, 0.025, IRON, [0, 0, 1]) }
}
/** One of the two low doors beside the middle gate. */
function door(s: Shape, c: number) {
  const { half, top } = DOOR, low = street(c) - 0.1; reveal(s, [c - half, c + half, DOWN, top], 0.06, 0.5, GRANITE); quad(s, c - half, c + half, DOWN, top, -0.44, GREEN); block(s, c - half, c + half, low - 0.4, low + 0.16, 0.05, GRANITE, 'k', -0.44)
  both((e) => { for (const [v0, v1] of [[low + 0.35, low + 1.2], [low + 1.35, top - 0.2]]) block(s, c + e * 0.1, c + e * (half - 0.12), v0, v1, -0.36, PANEL, 'k', -0.44) })
}
/** The curved brackets under the cornice, two and two, seen from the side: from the wall round and back to it. */
const BENT: Spot[] = small ? [[0, 20.85], [0, 19.35], [0.34, 19.45], [0.3, 20], [0.95, 20.6], [0.95, 20.85]] : [[0, 20.85], [0, 19.3], [0.2, 19.3], [0.33, 19.42], [0.34, 19.6], [0.25, 19.85], [0.27, 20.08], [0.45, 20.3], [0.78, 20.38], [0.95, 20.52], [0.98, 20.85]]
function brackets(s: Shape, c: number) { both((e) => { slab(s, BENT, c + e * 0.42 - 0.17, c + e * 0.42 + 0.17, LIME, true); block(s, c + e * 0.42 - 0.22, c + e * 0.42 + 0.22, 19.2, 19.32, 0.24, LIME) }); if (!small) block(s, c - 0.14, c + 0.14, 20.5, 20.85, 0.6, LIME) }

/** What lies behind one bay, from the street to the cornice. */
function bay(s: Shape, i: number) {
  const c = BAYS[i], gated = GATES.includes(i), door_ = DOORS.includes(i), middle = i === 8
  if (gated) gate(s, c); else if (door_) door(s, c); else {
    for (const [hole, w, gap] of [[GRATE, 0.1, 0.13], [LOWER, 0.02, 0.15]] as [Hole, number, number][]) { const h = holed(c, hole); reveal(s, h, 0.08, 0.38, GRANITE); if (hole === GRATE) quad(s, h[0], h[1], h[2], h[3], -0.3, BLACK); else window(s, c, hole, GRANITE, RED, 0.3, [0.3, 0.68]); grille(s, h[0], h[1], h[2], h[3] - 0.03, w, gap); if (!small) along(h[2], h[3], 0.34, (v) => s.box(h[0], v - 0.012, w - 0.02, h[1], v + 0.012, w + 0.02, IRON, 'klr')) }
    window(s, c, LITTLE, GRANITE, RED, 0.28, [])
  }
  // The great windows: a frame with ears, a frieze, a pediment; over the middle one the arms of the king.
  window(s, c, FIRST, LIME, RED, 0.28); eared(s, c, FIRST, SILL, 0.48, 0.14, LIME)
  if (middle) { block(s, c - 1.5, c + 1.5, 11.68, 11.95, 0.5, LIME); ledge(s, c - 1.6, c + 1.6, [11.95, 12.2], LIME, { out: 0.66 }); carve(s, 'royal', c, 12.2, 0.16, 0.98) } else { block(s, c - 1.1, c + 1.1, 11.68, 11.97, 0.12, LIME); pediment(s, c, 11.95, 1.55, 0.98, 0.46, LIME, i % 2 === 0) }
  window(s, c, SECOND, LIME, RED, 0.28); eared(s, c, SECOND, SECOND[1] - 0.06, 0.42, 0.11, LIME, 0.1); ledge(s, c - 1.13, c + 1.13, [14.1, 14.44], LIME, { out: 0.2 })
  window(s, c, ATTIC, LIME, RED, 0.26, []); both((e) => block(s, c + e * ATTIC[0], c + e * (ATTIC[0] + 0.16), ATTIC[1], ATTIC[2] + 0.1, 0.05, LIME))
}
/** The balcony: a slab of granite on four carved heads, turned posts round it, a pole for the flag. */
export const MAST: Spot = [0, ARM.out + 0.5], POLE = 11.6
function balcony(s: Shape) {
  const { half, out, floor, rail, heads } = ARM; s.box(-half, floor - 0.22, 0, half, floor, out, GRANITE, 'k').box(-half + 0.1, floor - 0.4, 0, half - 0.1, floor - 0.22, out - 0.12, GRANITE, 'k')
  for (const u of heads) { carve(s, 'satyr', u, 5.3, 0.1, 1.02); block(s, u - 0.56, u + 0.56, 7, 7.12, 0.98, GRANITE) }
  balustrade(s, -half + 0.36, half - 0.36, floor, out - 0.22, rail - floor, GRANITE, [-half + 0.34, -3.9, -1.2, 1.2, 3.9, half - 0.34]); both((e) => s.box(e * half - (e > 0 ? 0.36 : 0), rail - 0.17, 0, e * half + (e > 0 ? 0 : 0.36), rail, out - 0.4, GRANITE, 'k').box(e * half - (e > 0 ? 0.36 : 0), floor, 0, e * half + (e > 0 ? 0 : 0.36), rail - 0.17, out - 0.4, GRANITE, 'kt'))
  mast(s, MAST[0], [floor + 0.5, out - 0.3], [POLE, MAST[1]], LIME)
}

/** Its front on the street, the wall by itself. */
function front(s: Shape) {
  on(s, 0, 0); const gaps: Gap[] = BAYS.flatMap((c, i): Gap[] => (GATES.includes(i) ? [round(c, ARCH.half + 0.58, ARCH.spring, ARCH.half + 0.58, true)] : DOORS.includes(i) ? [square(c, DOOR.half, -9, DOOR.top)] : [square(c, LOWER[0], LOWER[1], LOWER[2]), square(c, LITTLE[0], LITTLE[1], LITTLE[2])]))
  const below = BAYS.flatMap((c, i) => (GATES.includes(i) ? [[c - ARCH.half - 0.02, c + ARCH.half + 0.02, DOWN, ARCH.spring + ARCH.half + 0.02]] : DOORS.includes(i) ? [[c - DOOR.half, c + DOOR.half, DOWN, DOOR.top]] : [holed(c, GRATE), holed(c, LOWER), holed(c, LITTLE)]))
  plain(s, -HALF, HALF, DOWN, STRING[0] + 0.02, below, JOINT); coursed(s, -HALF, HALF, PLINTH, STRING[0], gaps, 0.08, 0.49, GRANITE)
  // Its foot, smooth and a little before the courses.
  const foot = [-HALF, ...BAYS.flatMap((c, i) => { const h = GATES.includes(i) ? ARCH.half + 0.4 : DOORS.includes(i) ? DOOR.half : GRATE[0]; return [c - h, c + h] }), HALF]; for (let i = 0; i < foot.length; i += 2) s.box(foot[i], DOWN, 0, foot[i + 1], PLINTH - 0.1, 0.1, BLOCKS, 'kbt').box(foot[i], PLINTH - 0.1, 0, foot[i + 1], PLINTH, 0.13, GRANITE, 'k')
  BAYS.forEach((c, i) => { if (!GATES.includes(i) && !DOORS.includes(i)) s.box(c - GRATE[0], GRATE[2], 0, c + GRATE[0], PLINTH, 0.1, BLOCKS, 'klr').box(c - GRATE[0], DOWN, 0, c + GRATE[0], GRATE[1], 0.1, BLOCKS, 'klrb') })
  ledge(s, -HALF, HALF, STRING, GRANITE, { out: 0.38 }); plain(s, -HALF, HALF, STRING[1], SILL + 0.06, [], BLOCKS, 0.06); block(s, -HALF, HALF, SILL, SILL + 0.1, 0.1, GRANITE)
  plain(s, -EDGE, EDGE, SILL, CORNICE[0] + 0.1, BAYS.flatMap((c) => [holed(c, FIRST), holed(c, SECOND), holed(c, ATTIC)]), BRICK); both((e) => block(s, e * EDGE, e * HALF, SILL, CORNICE[0] + 0.1, 0.08, BLOCKS, 'kb'))
  BAYS.forEach((_, i) => bay(s, i)); for (const i of [4, 12]) carve(s, 'mask', BAYS[i], 6.32, 0.3, 1.15), curl(s, BAYS[i], 6.86, 1.15, 0.28, 0.5, 0, GRANITE)
  moulding(s, -HALF, HALF, small ? [[0, 18.2], [0.2, 18.5], [0.2, 18.62], [0.05, 18.7], [0.05, 19.2], [0, 19.2]] : [[0, 18.2], [0.1, 18.2], [0.12, 18.34], [0.22, 18.42], [0.24, 18.56], [0.05, 18.62], [0.05, 19.06], [0.1, 19.08], [0.1, 19.2], [0, 19.2]], LIME)
  for (let i = 0; i <= 17; i++) brackets(s, (i - 8.5) * 4.27); for (const c of BAYS) if (!small) both((e) => block(s, c + e * 0.72 - 0.1, c + e * 0.72 + 0.1, 20.72, 20.9, 0.6, LIME))
  // The cornice, the gutter on it, the low wall of brick set back behind it between white posts.
  ledge(s, -HALF, HALF, CORNICE, LIME, { out: 1.3 }); const back = -0.35; plain(s, -HALF, HALF, 21.5, TOP - 0.14, [], BRICK, back); s.box(-HALF, TOP - 0.14, back - 0.4, HALF, TOP, back + 0.07, LIME); for (let i = 0; i <= 17; i++) for (const e of [-1, 1]) { const u = (i - 8.5) * 4.27 + e * 0.9; if (Math.abs(u) < HALF - 0.3) s.box(u - 0.28, 21.5, back, u + 0.28, TOP + 0.05, back + 0.1, LIME, 'kb') }
  balcony(s)
}
/** One of its flanks, where a lower house leaves it free: brick, stone at the corner. */
function flank(s: Shape, a: Spot, b: Spot, e: number) { const l = wall(s, a, b), what: Paint = BRICK; plain(s, 0, l, DOWN, TOP - 0.1, [], what); block(s, e > 0 ? 0 : l, e > 0 ? 1.1 : l - 1.1, SILL, CORNICE[1], 0.03, BLOCKS); s.box(0, TOP - 0.14, -0.3, l, TOP, 0.05, LIME) }

export function aduana(s: Shape) { const [a, b, c, d] = ADUANA.cut; front(s); flank(s, b, c, 1); flank(s, d, a, -1); on(s, 0, 0); lid(s, grown([a, b, c, d], -0.05), 21.45, DECK) }
