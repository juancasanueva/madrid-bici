/** What stands about the palace: a long wing on either side with four rows of windows, the links between them and it, the gatehouse at the corner of the side street, the low house along the northern edge, what closes its court at the back. */
import { small } from '../../core/small'
import { grown, lid, run } from '../espana/mould'
import { quoins } from '../jose/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { HOUSES } from './places'
import { BEAM, both, curl, DECK, dentils, DOWN, FOOTING, girdle, GRANITE, grille, hood, LEDGE, leafPost, on, parapet, plain, quad, STUCCO, TILE, TOP, wall, WHITE, window, type Hole } from './plan'

/** The three windows of the front of either wing, and where that stands. */
export const WINGS = { south: { at: [33.15, 36.9, 40.65], w: 13.3 }, north: { at: [-40.65, -36.9, -33.15], w: 12.42 } } as const
/** Its rows of windows: behind bars, low ones over them, the tall ones of the main floor, small ones under the cornice. */
const CAGED: Hole = [0.65, 2.25, 4.4], LOW: Hole = [0.72, 5.15, 6.6], TALL: Hole = [0.64, 9.38, 11.3], SMALL: Hole = [0.52, 12.85, 13.9], ROWS = [CAGED, LOW, TALL, SMALL]
const FOOT = 1.72, FLOOR = 9.35
const holes = (us: readonly number[], rows: readonly Hole[]) => us.flatMap((c) => rows.map(([h, a, b]) => [c - h, c + h, a, b]))

/** A window with a ledge under it on two small brackets, bars before it, a ledge over it. */
function caged(s: Shape, c: number, row = CAGED, fine = true) {
  const [h, a, b] = row; window(s, c, row, 0.2, 0.07); s.box(c - h - 0.32, a - 0.14, 0, c + h + 0.32, a, 0.24, WHITE, 'k'); hood(s, c, h + 0.34, [b + 0.24, b + 0.42], 0.24); if (!fine) return
  both((e) => curl(s, c + e * (h + 0.1), a - 0.14, 0.34, 0.2, 0.16, 0, WHITE)); grille(s, c - h + 0.02, c + h - 0.02, a + 0.02, b - 0.03, 0.12, 0.13); if (!small) for (const v of [(a + b) / 2, a + 0.3]) both((e) => s.box(c + e * (h - 0.02) - 0.014, v - 0.014, 0, c + e * (h - 0.02) + 0.014, v + 0.014, 0.12, GRANITE, 'kf'))
}
/** A wall of a wing from its left end to its right one, windows at these places along it; posts: flat pillars between them upstairs; from: how high a lower house hides it; fine: with all that stands out from it. */
function face(s: Shape, a: Spot, b: Spot, us: readonly number[], posts: readonly number[], { from = 0, fine = true, open = true }: { from?: number; fine?: boolean; open?: boolean } = {}) {
  const l = wall(s, a, b), rows = ROWS.filter(([, v]) => v > from); plain(s, 0, l, DOWN, BEAM + 0.05, holes(us, rows), STUCCO)
  for (const c of us) for (const row of rows) {
    if (row === CAGED) caged(s, c, row, fine); else if (row !== TALL) window(s, c, row, 0.13, 0.05, [])
    else { window(s, c, row, 0.22, 0.07); hood(s, c, 1.16, [11.72, 11.98], 0.32, fine ? 0.5 : 0); if (fine) quad(s, c - 0.84, c + 0.84, 8.4, 9.12, 0.095, WHITE) }
    if (row === LOW) s.box(c - row[0] - 0.2, row[1] - 0.1, 0, c + row[0] + 0.2, row[1], 0.1, WHITE, 'k')
  }
  for (const p of posts) leafPost(s, Math.min(Math.max(p, 0.32), l - 0.32), 8.2, FLOOR, 0.28, 0.1)
  if (fine) dentils(s, 0, l); parapet(s, 0, l, posts, 0, open)
}
/** As many places along a wall, each in the middle of its share; and the ends of the shares. */
const shares = (l: number, n: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n), ends = (l: number, n: number) => Array.from({ length: n + 1 }, (_, i) => (i * l) / n)
const long = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1]), share = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** The white foot of the main floor. */
const BAND = [[0, 8.2], [0.07, 8.2], [0.07, 9.2], [0.13, 9.24], [0.13, FLOOR], [0, FLOOR + 0.02]] as const

/** What covers a wing: a floor behind the balustrade, a low roof of tiles on it. */
function cover(s: Shape, ring: Spot[]) { on(s, 0, 0); lid(s, grown(ring, -0.3), 15.73, DECK); const line = grown(ring, -1.6); run(s, line, [[0, 15.74], [-3.4, 16.9]], TILE); lid(s, grown(line, -3.35), 16.88, TILE) }
function south(s: Shape) {
  const ring = HOUSES.south.ring as Spot[], [A, B, C, D, E, F] = ring, link = (13.3 + 11.9) / (13.3 + 52)
  face(s, A, B, WINGS.south.at.map((c) => c - A[0]), ends(long(A, B), 3)); face(s, B, C, [long(B, C) / 2], [], { from: 5 }); face(s, C, D, [long(C, D) / 2], ends(long(C, D), 1), { from: 5 })
  const l = long(D, E), n = 16; face(s, D, E, shares(l, n), ends(l, n)); face(s, E, F, shares(long(E, F), 3), [], { fine: false, open: false })
  // To the garden it is as fine as in front, up to the link; behind that only the court sees it.
  const K = share(A, F, link); face(s, F, K, shares(long(F, K), 9).slice(0, 7), [], { fine: false, open: false }); face(s, K, A, shares(long(K, A), 6), ends(long(K, A), 6))
  girdle(s, ring, [[FOOTING(FOOT), GRANITE], [LEDGE, WHITE], [BAND, WHITE], [TOP, WHITE]]); cover(s, ring)
}
function north(s: Shape) {
  const ring = HOUSES.north.ring as Spot[], [A, B, C, D] = ring, K = share(B, C, (12.5 + 12.6) / (12.5 + 43.5))
  face(s, A, B, WINGS.north.at.map((c) => c - A[0]), ends(long(A, B), 3)); face(s, B, K, shares(long(B, K), 6), ends(long(B, K), 6)); face(s, K, C, shares(long(K, C), 7).slice(2), [], { fine: false, open: false }); face(s, C, D, shares(long(C, D), 3), [], { fine: false, open: false })
  // Here the neighbour's house stands against it.
  face(s, D, A, [], [], { fine: false, open: false }); girdle(s, ring, [[FOOTING(FOOT), GRANITE], [LEDGE, WHITE], [BAND, WHITE], [TOP, WHITE]]); cover(s, ring)
}

type Form = readonly (readonly [number, number])[]
/** The white beam and the parapet of a low house, up to v, its floor below that. */
const beam = (v: number, high: number): Form => [[0, v - high], [0.06, v - high], [0.06, v - high * 0.72], [0.1, v - high * 0.7], [0.1, v - high * 0.5], [0.24, v - high * 0.42], [0.3, v - high * 0.3], [0.08, v - high * 0.27], [0.08, v - 0.1], [0.14, v - 0.08], [0.14, v], [-0.22, v], [-0.22, v - 0.3]]
function low(s: Shape, ring: Spot[], eaves: number, high: number, foot: number, walls: [number, readonly number[], readonly Hole[]][], tiles = false) {
  for (const [i, us, rows] of walls) { const a = ring[i], b = ring[(i + 1) % ring.length], l = wall(s, a, b); plain(s, 0, l, DOWN, eaves - high + 0.02, holes(us.map((t) => t * l), rows), STUCCO); for (const t of us) for (const row of rows) if (row[1] < 3.4) caged(s, t * l, row); else { window(s, t * l, row, 0.16, 0.06, []); s.box(t * l - row[0] - 0.24, row[1] - 0.1, 0, t * l + row[0] + 0.24, row[1], 0.13, WHITE, 'k') } }
  girdle(s, ring, [[FOOTING(foot), GRANITE], [beam(eaves, high), WHITE]]); lid(s, grown(ring, -0.1), eaves - 0.22, DECK); if (tiles) run(s, grown(ring, -0.5), [[0, eaves - 0.2], [-2.4, eaves + 0.7]], TILE)
}
/** One storey at the corner, the edge towards the garden rounded, the other one of blocks of granite. */
function gatehouse(s: Shape) {
  const [A, B, , C, D, E] = HOUSES.gatehouse.ring as Spot[], n = small ? 4 : 9, P: Spot = [42.76, 21.35], a: Spot = [B[0] + 0.02, B[1] - 0.6]
  const bend = Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n, q = (1 - t) ** 2, r = 2 * t * (1 - t), m = t * t; return [a[0] * q + P[0] * r + C[0] * m, a[1] * q + P[1] * r + C[1] * m] }), ring = [A, ...bend, D, E]
  low(s, ring, 4.9, 1.15, 1.1, [[0, [0.72], [[0.6, 1.5, 3.2]]], [n + 1, [0.5], [[0.8, 1.35, 3.1]]], [n + 2, [0.3, 0.7], [[0.6, 1.5, 3.2]]], [n + 3, [], []]]); on(s, 0, 0); run(s, bend, [[0, DOWN], [0, 3.8]], STUCCO, false)
  let l = wall(s, C, D); quoins(s, l + 0.04, -1, DOWN, 3.75, GRANITE, [0.62, 1], 0.1); l = wall(s, D, E); quoins(s, -0.04, 1, DOWN, 3.75, GRANITE, [1, 0.62], 0.1)
}
export function wings(s: Shape) {
  south(s); north(s); gatehouse(s)
  const two: Hole[] = [[0.6, 2.2, 4.5], [0.6, 7.9, 9.9]], UP: Hole = [0.5, 5.05, 6.2]
  low(s, HOUSES.low.ring as Spot[], 7.2, 0.75, 1.2, [[0, [0.27, 0.73], [[0.55, 1.75, 3.7], UP]], [1, shares(1, 9), [[0.55, 1.75, 3.7], UP]], [2, [], []], [3, [], []]], true)
  for (const name of ['southlink', 'northlink'] as const) low(s, HOUSES[name].ring as Spot[], 11.4, 1, 1.5, [[0, [0.27, 0.73], two], [1, [], []], [2, [0.27, 0.73], two], [3, [], []]])
  low(s, HOUSES.back.ring as Spot[], 14, 1, 1.5, [[0, shares(1, 9), [...two, [0.6, 10.7, 12.4]]], [1, [], []], [2, [], []], [3, [], []]]); low(s, HOUSES.yard.ring as Spot[], 4.4, 0.6, 0.8, [0, 1, 2, 3, 4, 5].map((i) => [i, [], []]))
  s.stand(0, 0, 0)
}
