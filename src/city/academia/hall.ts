/** The end of the Academia on the Calle de Moreto, where its great hall lies: tall bays in the brick, one over the other a barred window between flat pillars, a ledge with shells, tablets of white marble under a row of shields, a great window under a low arch; the arms of Spain in the middle one. */
import { small } from '../../core/small'
import { along, coin, quad } from '../cortes/plan'
import { fine, orb } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { glazed, moulding, reveal } from '../oriente/opera/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { HOUSES } from './places'
import { block, boss, BRICK, carve, COURSE, DEEP, field, GLAZE, GRANITE, IRON, jambs, MARBLE, OCHRE, on, PLINTH, RED, SASH, SHADED, SMOOTH, STONE, TILES, TOP, wall } from './plan'
import { crown, studs } from './walls'

const [NEAR, IN, OUT, FAR] = HOUSES.hall.ring as Spot[]
/** Half as wide as a bay, how deep it lies; the parts of it from below: barred window, beam, ledge, tablets, shields, the great window up to where its arch springs and to its crown; the brick round that arch. */
export const BAY = { half: 1.42, deep: 0.3, sill: 1.35, bars: 5.15, beam: 6.05, ledge: 6.45, tablets: 9.7, shields: 10.95, spring: 13.55, crown: 14.3, field: 0.42, top: 15.1 } as const
/** The middle of the bays: along the Calle de Moreto from the middle of that wall, and on the two short sides from their corner on that street. */
export const THREE = [-3.35, 0, 3.35], ONE = 4.05

/** How high the low arch stands so far from its middle. */
const bow = (x: number) => { const { half, spring, crown } = BAY, h = crown - spring, r = (half * half + h * h) / (2 * h); return spring - (r - h) + Math.sqrt(Math.max(r * r - x * x, 0)) }
function bay(s: Shape, c: number, seed: number, arms: boolean) {
  const { half, deep, sill, bars, ledge, tablets, shields, top } = BAY, n = fine(10), x = (i: number) => -half + (2 * half * i) / n, a = c - half, b = c + half
  // The bay from the ledge up: its sides, the wall at its back, the wall over the arch.
  jambs(s, [a, b, ledge, bow(half)], 0, deep, BRICK); const over = (from: number, to: number, w: number, what: Paint, low: (x: number) => number, high: (x: number) => number) => { for (let i = 0; i < n; i++) { const [p, q] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n]; s.flat([[c + p, low(p), w], [c + q, low(q), w], [c + q, high(q), w], [c + p, high(p), w]], what) } }
  over(-half, half, 0, BRICK, bow, () => top); for (let i = 0; i < n; i++) { const [p, q] = [x(i), x(i + 1)]; s.flat([[c + p, bow(p), -deep], [c + q, bow(q), -deep], [c + q, bow(q), 0], [c + p, bow(p), 0]], RED) }
  // A rim of brick on edge along the arch.
  for (let i = 0; i < n; i++) { const k = 1.17, [p, q] = [x(i), x(i + 1)], f = (t: number, o: number): P3 => [c + t * (o ? k : 1), bow(t) + o, 0.05]; s.flat([f(p, 0), f(q, 0), f(q, 0.3), f(p, 0.3)], RED); if (!small) s.flat([f(p, 0.3), f(q, 0.3), [c + q * k, bow(q) + 0.3, 0], [c + p * k, bow(p) + 0.3, 0]], RED) }
  quad(s, a, b, ledge, tablets, -deep, MARBLE); block(s, a, b, tablets, shields, -deep + 0.06, STONE, 'klr', -deep); moulding(s, a, b, [[-deep, tablets - 0.06], [-deep + 0.12, tablets], [-deep + 0.12, tablets + 0.1], [-deep + 0.06, tablets + 0.14]], STONE, 0, 0, ''); moulding(s, a, b, [[-deep, shields - 0.12], [-deep + 0.14, shields - 0.08], [-deep + 0.16, shields + 0.02], [-deep, shields + 0.05]], STONE, 0, 0, '')
  moulding(s, a, b, [[-deep, ledge], [-deep + 0.14, ledge + 0.02], [-deep + 0.14, ledge + 0.42], [-deep, ledge + 0.5]], STONE, 0, 0, '')
  for (const t of [-0.9, 0, 0.9]) { const v = (tablets + shields) / 2 + 0.02, w = -deep + 0.06; quad(s, c + t - 0.4, c + t + 0.4, v - 0.4, v + 0.4, w + 0.012, SMOOTH); boss(s, c + t, v, w, [[0.31, 0], [0.31, 0.05], [0.25, 0.07], [0.22, 0.05], [0.15, 0.08], [0, 0.1]], STONE) }
  // Names on the tablets, three rows of them to each: too small to read, lines cut into the marble.
  if (!small) for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const u = c - 0.93 + i * 0.93, v = 7.35 + j * 0.45, wide = 0.2 + 0.1 * Math.abs(Math.sin(seed * 7 + i * 5 + j * 3)); block(s, u - wide, u + wide, v, v + 0.07, -deep + 0.004, SHADED, 'ktblr', -deep) }
  if (arms) { over(-half, half, -deep + 0.02, STONE, () => shields, bow); carve(s, 'royal', c, 12.55, -deep + 0.04, 1.32) }
  else {
    // The great window: a lattice of iron before dark glass.
    over(-half, half, -deep - 0.12, GLAZE, () => shields, bow); for (let i = 1; i < 6; i++) { const u = -half + (i * half) / 3; s.box(c + u - 0.022, shields, -deep - 0.12, c + u + 0.022, bow(u), -deep - 0.06, IRON, 'ktb') } for (const v of [11.6, 12.3, 13, 13.6]) s.box(a, v, -deep - 0.12, b, v + 0.04, -deep - 0.07, IRON, 'klr'); block(s, a, b, shields, shields + 0.09, -deep - 0.02, IRON, 'klr', -deep - 0.12)
  }
  // Below: the barred window between flat pillars.
  const hole = [a + 0.12, b - 0.12, sill, bars]; reveal(s, hole, 0, 0.42, SHADED); glazed(s, hole, -0.42, 0.7, 3, [0.68], 0.06, SASH); const step = small ? 0.3 : 0.15; for (let u = hole[0] + step / 2; u < hole[1]; u += step) s.box(u - 0.012, sill, -0.1, u + 0.012, bars, -0.075, IRON, 'ktb'); for (const v of [sill + 0.1, 3.9, 4.05, bars - 0.45, bars - 0.1]) s.box(hole[0], v, -0.11, hole[1], v + 0.035, -0.065, IRON, 'klr')
  if (!small) for (let u = hole[0] + 0.1; u < hole[1]; u += 0.3) orb(s, u, bars - 0.36, -0.09, 0.1, IRON)
}
/** What goes along under the bays of a wall: pillars beside their windows, the beam, the wide ledge with a shell over every pillar. */
function shop(s: Shape, bays: number[]) {
  const { half, sill, bars, beam, ledge } = BAY, ends = [bays[0] - half - 0.62, bays[bays.length - 1] + half + 0.62], posts = [ends[0] + 0.32, ...bays.slice(1).map((c, i) => (c + bays[i]) / 2), ends[1] - 0.32]
  for (const u of posts) { const h = u === posts[0] || u === posts[posts.length - 1] ? 0.3 : 0.27; block(s, u - h, u + h, DEEP, sill - 0.05, 0.24, GRANITE); block(s, u - h, u + h, sill - 0.05, bars, 0.16); block(s, u - h - 0.04, u + h + 0.04, sill - 0.05, sill + 0.16, 0.21); block(s, u - h - 0.04, u + h + 0.04, bars - 0.14, bars, 0.22); if (!small) for (const d of [-0.11, 0.11]) coin(s, u + d, bars - 0.32, 0.17, 0.075, SHADED) }
  moulding(s, ends[0], ends[1], [[0, bars], [0.18, bars], [0.18, 5.34], [0.21, 5.35], [0.21, 5.52], [0.27, 5.57], [0.17, 5.6], [0.17, 5.9], [0.24, 5.95], [0.3, beam], [0.56, 6.12], [0.58, 6.3], [0.66, 6.4], [0, ledge]], STONE, 0.6, 0.6)
  for (const u of posts) { const h = 0.44; slab(s, [[u - h, 6.4], [u + h, 6.4], ...Array.from({ length: fine(10) + 1 }, (_, i): Spot => { const a = (Math.PI * i) / fine(10); return [u + Math.cos(a) * h * 0.96, 6.62 + Math.sin(a) * 0.62] })], 0.14, 0.56, STONE); boss(s, u, 6.72, 0.56, [[0.34, 0], [0.34, 0.04], [0.27, 0.06], [0.1, 0.02], [0, 0.06]], SMOOTH); if (!small) for (let k = 0; k < 7; k++) { const a = (Math.PI * (k + 0.5)) / 7; s.bar([u + Math.cos(a) * 0.09, 6.64 + Math.sin(a) * 0.09, 0.6], [u + Math.cos(a) * 0.3, 6.64 + Math.sin(a) * 0.38, 0.59], 0.06, 0.04, STONE, [0, 0, 1]) } }
}
/** A wall of it: brick with the bays cut out, the white top floor at its ends, there a round shield. */
function front(s: Shape, a: Spot, b: Spot, bays: number[], seed: number, mid = -1) {
  const l = wall(s, a, b), { half, sill, bars, ledge, field: rim, top } = BAY, [p, q] = [bays[0] - half - rim, bays[bays.length - 1] + half + rim], holes = bays.flatMap((c) => [[c - half + 0.12, c + half - 0.12, sill, bars], [c - half, c + half, ledge, bow(half)]])
  holed(s, 0, l, DEEP, PLINTH, [], GRANITE); holed(s, 0, l, PLINTH, COURSE[2], holes, STONE); holed(s, 0, l, COURSE[2], TILES[0], holes, BRICK)
  // Beside the arches the brick goes on up to under the cornice, at the ends the band of tiles and the white floor begin.
  for (const [u0, u1] of [[0, p], [q, l]]) { quad(s, u0, u1, TILES[0], TILES[1], 0.02, OCHRE); quad(s, u0, u1, TILES[1], TOP, 0, STONE); along(u0, u1, 0.46, (u) => coin(s, u, (TILES[0] + TILES[1]) / 2, 0.03, 0.175, GLAZE, small ? 6 : 10)); if (u1 - u0 > 1.7) field(s, (u0 + u1) / 2, 0); moulding(s, u0, u1, [[0, 12.2], [0.05, 12.21], [0.05, 12.25], [0, 12.26]], STONE, 0, 0, ''); moulding(s, u0, u1, [[0, TILES[1]], [0.1, 12.71], [0.12, 12.95], [0.02, 13.02], [0, 13.05]], STONE, u0 ? 0 : 1, u1 < l ? 0 : 1) }
  quad(s, p, q, top, TOP, 0, STONE); bays.forEach((c, i) => { const [f, t] = [i ? (bays[i - 1] + c) / 2 : p, i + 1 < bays.length ? (bays[i + 1] + c) / 2 : q]; quad(s, f, c - half, TILES[0], top, 0, BRICK); quad(s, c + half, t, TILES[0], top, 0, BRICK); bay(s, c, seed + i, i === mid); if (i) block(s, f - 0.24, f + 0.24, 12.2, TILES[1], 0.09) })
  // At the ends the foot goes round the corner as on the rest of the house.
  const e = [bays[0] - half - 0.62, bays[bays.length - 1] + half + 0.62]; for (const [u0, u1] of [[0, e[0]], [e[1], l]]) { const [x, y] = [u0 ? 0 : 1, u1 < l ? 0 : 1]; moulding(s, u0, u1, [[0.1, DEEP], [0.1, PLINTH - 0.07], [0.03, PLINTH]], GRANITE, x, y); moulding(s, u0, u1, [[0.03, PLINTH], [0.12, 1.02], [0.12, 1.2], [0, COURSE[0]]], STONE, x, y); moulding(s, u0, u1, [[0, COURSE[1]], [0.07, 2.15], [0.14, 2.35], [0.14, 2.41], [0, COURSE[2]]], STONE, x, y) }
  shop(s, bays); studs(s, 0, l)
}
export function hall(s: Shape) {
  const len = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1]), long = len(FAR, NEAR)
  front(s, FAR, NEAR, THREE.map((c) => long / 2 + c), 1, 1); front(s, NEAR, IN, [ONE], 5); front(s, OUT, FAR, [len(OUT, FAR) - ONE], 7); on(s, 0, 0); crown(s, line)
}
/** Its outline: along the short side, the Calle de Moreto, the other short side. */
export const line: Spot[] = [OUT, FAR, NEAR, IN]
