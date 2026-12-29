/** The front on the plaza: doors in grey granite, over them five tall windows with their balconies between flat fluted pillars, a poet over each, the names of five more on the frieze, and a gable with a lyre. The wing to the left goes on with it, a step behind, over a terrace. */
import { small } from '../../core/small'
import { dragged } from '../cibeles/masonry'
import { quad, teeth } from '../cortes/plan'
import { DARK, IRON } from '../encarnacion/plan'
import { eye, own, railing } from '../espana/houses/plan'
import { lid, run } from '../espana/mould'
import { glazed, grille, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { gabled, slope } from '../villa/far'
import { arm } from '../villa/plan'
import { BASE, bay, BEAM, both, carve, channelled, CREAM, door, EAVES, FLOOR, fluted, FRIEZE, GRANITE, GREY, head, holes, hood, LEDGE, LETTERS, on, ORDER, perch, PLASTER, ROLL, SMOOTH, STONE, upper, wall, ZINC, type Bay } from './plan'
import { banner, bill } from './posters'

export type Ground = (u: number, w: number) => number
/** Half of the front; the middle of it, which stands out; where its corners begin to. How far each does. */
export const HALF = 11.6, MIDDLE = 5.65, CORNER = 10.15, OUT = { middle: 0.3, side: 0.08, corner: 0.26 } as const
/** The bays by their middles with the names over them; the wing's, from the right. */
export const BAYS: [number, string, Bay][] = [
  [-7.74, 'LOPE·DE·RVEDA', { half: 0.6, poet: 'retrato_a', seed: 0.41 }], [-3.4, 'LOPE·DE·VEGA', { shut: true, poet: 'retrato_c', seed: 0.62 }], [0, 'CALDERON·D·LA·BARCA', { shut: true, poet: 'retrato_b', seed: 0.27 }],
  [3.4, 'TIRSO·DE·MOLINA', { shut: true, poet: 'retrato_a', seed: 0.83 }], [7.74, 'RVIZ·DE·ALARCON', { half: 0.6, poet: 'retrato_c', seed: 0.55 }],
]
export const WING: [number, string, Bay][] = [
  [-13.6, 'BENAVENTE', { round: true, poet: 'retrato_b', seed: 0.71 }], [-17.6, 'ZORRILLA', { shut: true, poet: 'retrato_a', seed: 0.2 }], [-21.6, 'ARNICHES', { round: true, shut: true, poet: 'retrato_c', seed: 0.35 }],
  [-25.6, 'VALLE·INCLAN', { shut: true, poet: 'retrato_b', seed: 0.5 }], [-29.6, 'GARCIA·LORCA', { round: true, poet: 'retrato_a', seed: 0.9 }],
]
/** The doors: middle, half as wide; those of the wing, and its way in behind glass. */
export const DOORS = [[-7.95, 0.9], [-3.47, 0.87], [0, 1.11], [3.47, 0.87], [7.95, 0.9]] as const, SIDE = [-30.4, -25.3, -21.3, -17.8], ENTRY = [-15.3, -12.7, 3.1] as const
/** The tip of the gable. Where lanterns hang on iron arms, how high. */
export const TIP = 16.32, LANTERNS = [-28.3, -23.3, -19.6, -15.95, -6.62, -2, 2, 6.62], HUNG = 4.95, REACH = 0.85
/** The banners: from, to, which play. The cases beside the doors. */
export const BANNERS = [[-6.48, -4.84, 0], [4.84, 6.48, 1], [-16.35, -14.85, 2], [-28.35, -26.85, 3]] as const, CASES = [[-6.77, -6, 3], [-2.34, -1.5, 2], [1.5, 2.34, 0], [6, 6.77, 1], [-16.45, -15.6, 1], [-12.5, -11.75, 0]] as const
/** The wall of the wing over the terrace, how high the posts there stand. */
export const BACK = -1.3, POSTS = [-33.5, -31.6, -27.6, -23.6, -19.5, -15.5, -11.95]

/** How high the band of cream stone goes at the foot of the plaster; how deep walls go into the ground. */
const BAND = 6.5, UNDER = -1.2
const box = (c: number, half: number, v0: number, v1: number) => [c - half, c + half, v0, v1]
/** The ground floor from one end to the other. */
function below(s: Shape, ground: Ground) {
  on(s, 0, 0); const left = -33.8, doors = [...SIDE.map((c) => box(c, 0.9, 0, 3.02)), [ENTRY[0], ENTRY[1], 0, ENTRY[2]], ...DOORS.map(([c, h]) => box(c, h, 0, 3.02))], lights = [...SIDE.map((c) => box(c, 0.5, 3.74, 4.42)), box(-7.83, 0.61, 3.7, 4.49), box(-3.47, 0.53, 3.72, 4.48), box(3.47, 0.53, 3.72, 4.48), box(7.83, 0.61, 3.7, 4.49)]
  const foot = Math.min(ground(left, 0.5), ground(HALF, 0.5)) - BASE - 0.7; plain(s, left, HALF, foot, LEDGE, [...doors, ...lights], GRANITE)
  const l = wall(s, [-33.7, BACK], [left, 0]); quad(s, 0, l, foot, LEDGE, 0, GRANITE); on(s, 0, 0)
  let u = left; for (const [a, b] of [...doors.map(([a, b]) => [a - 0.17, b + 0.17]), [HALF, HALF]]) { s.box(u, foot, 0, a, 0.88, 0.06, SMOOTH, 'kb'); u = b }
  for (const c of SIDE) door(s, c, 0.9); for (const [c, h] of DOORS) door(s, c, h); for (const [i, h] of lights.entries()) upper(s, h, own(551, i))
  hood(s, -9.31, -6.58, [-7.95]); hood(s, -4.86, 4.86, [-3.47, 0, 3.47]); hood(s, 6.58, 9.31, [7.95]); both((e) => { for (const [a, b] of [[4.98, 5.68], [9.75, 11.52]]) channelled(s, Math.min(e * a, e * b), Math.max(e * a, e * b), 0.95, 5.12) }); channelled(s, -33.78, -32.6, 0.95, 5.12)
  // The way in: glass far back between two leaves of it, a step.
  const way = [ENTRY[0], ENTRY[1], 0.02, ENTRY[2]]; reveal(s, way, 0, 1.1, SMOOTH); glazed(s, way, -1.05, 0.93, 4, [0.72], 0.05, IRON); s.box(ENTRY[0], -0.4, -1.1, ENTRY[1], 0.02, 0.06, SMOOTH, 'kb')
  // Over the middle door an oval window like a fan, and the stone with the name.
  eye(s, 0, 4.13, 0.02, 0.66, 0.15, 0.1, SMOOTH, DARK, 0.76); for (let i = 1; i < (small ? 4 : 8); i++) { const a = (i / (small ? 4 : 8)) * Math.PI * 2; s.bar([Math.cos(a) * 0.12, 4.08 + Math.sin(a) * 0.1, 0.06], [Math.cos(a) * 0.66, 4.13 + Math.sin(a) * 0.5, 0.06], 0.035, 0.03, CREAM) } s.lathe([[0.15, 0], [0.1, 0.03], [0, 0.04]].map(([r, y]) => [r, 4.08 + y] as const), 8, CREAM, 0, 0.07, 1, [1, 1])
  s.box(-0.98, 4.74, 0, 0.98, 5.17, 0.12, SMOOTH, 'k'); write(s, 'TEATRO ESPAÑOL', 0, 4.9, 0.12, 0.14, 0.022, LETTERS); s.box(-24.05, 3.45, 0, -22.55, 4.2, 0.05, IRON, 'k'); write(s, 'TEATRO', -23.3, 3.88, 0.05, 0.18, 0.03, CREAM); write(s, 'ESPAÑOL', -23.3, 3.6, 0.05, 0.18, 0.03, CREAM)
  for (const [a, b, which] of CASES) bill(s, a, b, 0.9, 2.98, which); for (const x of LANTERNS) arm(s, x, HUNG, 0, REACH)
  run(s, [[-33.7, BACK], [left, 0], [HALF, 0]], [[0, LEDGE], [0.1, LEDGE + 0.02], [0.14, LEDGE + 0.1], [0.27, LEDGE + 0.14], [0.32, LEDGE + 0.28], [0.32, FLOOR - 0.03], [-0.2, FLOOR + 0.01]], SMOOTH, false)
}

/** What lies under the beam and on it: its form along a line, teeth in every stretch, the names in the middle of the bays, wreaths. */
function beam(s: Shape, line: Spot[], bays: [number, string, Bay][], plane: (u: number) => number) {
  run(s, line, ORDER, STONE, false); for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (Math.abs(a[1] - b[1]) < 0.01) teeth(s, a[0] + 0.02, b[0] - 0.02, 13.42, 13.55, a[1] + 0.1, a[1] + 0.25, 0.18, STONE) }
  for (const [c, name] of bays) write(s, name, c, FRIEZE[0] + 0.16, plane(c) + 0.05, name.length > 16 ? 0.165 : 0.19, 0.032, LETTERS, 0.008, false, 0.3)
}
function above(s: Shape) {
  on(s, 0, 0); plain(s, -HALF, HALF, FLOOR - 0.1, BEAM, BAYS.flatMap(([c, , { half }]) => holes(c, half)), PLASTER); const { middle, side, corner } = OUT
  // Cream stone up to the foot of the pillars, left out before the windows.
  let u = -HALF; for (const [c] of [...BAYS, [HALF + 1.06]] as [number][]) { s.box(u, FLOOR - 0.1, 0, c - 1.06, BAND, 0.05, STONE, 'kb'); u = c + 1.06 }
  for (const [c, , how] of BAYS) { bay(s, c, how); perch(s, c, Math.abs(c) < 1 ? 1.26 : 1.18) }
  // The pillars: single ones in the middle, then double ones and those of the corners, each with half of another behind.
  both((e) => {
    const put = (a: number, b: number, out: number) => fluted(s, Math.min(e * a, e * b), Math.max(e * a, e * b), out); put(1.41, 2.14, middle - 0.02); put(5.55, 6, 0.12); put(4.6, 5.58, middle - 0.02); put(9.78, 10.3, 0.1); put(10.23, 11.42, corner - 0.02)
    head(s, e * 1.775, middle - 0.02); head(s, e * 5.52, 0.1); head(s, e * 5.09, middle - 0.02); head(s, e * 10.24, 0.08); head(s, e * 10.83, corner - 0.02); for (const [x, w] of [[1.775, middle], [5.09, middle], [10.83, corner]]) carve(s, 'laureola', e * x, 13.1, w + 0.06)
  })
  const line: Spot[] = [[-HALF, BACK], [-HALF, corner], [-CORNER, corner], [-CORNER, side], [-MIDDLE, side], [-MIDDLE, middle], [MIDDLE, middle], [MIDDLE, side], [CORNER, side], [CORNER, corner], [HALF, corner]]
  beam(s, line, BAYS, (c) => (Math.abs(c) < MIDDLE ? middle : side)); lid(s, [...line.slice(1), [HALF, 0], [-HALF, 0]], BEAM - 0.02, STONE, true); run(s, line.slice(0, 5), ROLL, STONE, false); run(s, line.slice(7), ROLL, STONE, false)
  // The right end of it, and the left one over the terrace.
  s.flat([[HALF, UNDER, 0], [HALF, UNDER, -8], [HALF, EAVES, -8], [HALF, EAVES, 0]], GREY); const l = wall(s, [-HALF, BACK], [-HALF, 0]); quad(s, 0, l, FLOOR - 0.1, BEAM, 0, STONE)
}

/** The gable: a field with the lyre in a frame of rolls and teeth, a roof behind it, a pole for a flag. */
function gable(s: Shape) {
  on(s, 0, 0); const w = OUT.middle, from = 13.93, half = 6.15, tip = TIP - 0.24; s.flat([[-half, from, w], [half, from, w], [0, tip, w]], STONE); carve(s, 'lira', 0, from + 0.03, w)
  dragged(s, [[-half - 0.1, from - 0.02], [0, tip], [half + 0.1, from - 0.02]], [[-0.36, w], [-0.36, w + 0.08], [-0.3, w + 0.12], [-0.14, w + 0.12], [-0.13, w + 0.42], [-0.02, w + 0.47], [0, w + 0.54], [0.1, w + 0.58], [0.14, w + 0.68], [0.21, w + 0.7], [0.23, -0.6]], STONE)
  const n = small ? 0 : 32, long = Math.hypot(half, tip - from), up: P3 = [0, 1, 0]; for (let i = 1; i < n; i++) both((e) => { const t = i / n, d = 0.24, x = e * (half * (1 - t) - (d * (tip - from)) / long), y = from + (tip - from) * t - (d * half) / long; if (y > from + 0.05) s.bar([x, y, w + 0.1], [x, y, w + 0.25], 0.1, 0.12, STONE, up, true) })
  gabled(s, [-half, -8, half, -0.5], from + 0.02, tip + 0.12, 'w', false, 0, GREY); s.bar([0, tip, -0.8], [0, 20.4, -0.8], 0.07, 0.07, IRON); s.lathe([[0.09, 20.36], [0.13, 20.46], [0.09, 20.56], [0, 20.6]], 8, IRON, 0, -0.8)
  // To both sides of it an edge of zinc behind the cornice, tiles further up.
  both((e) => { const [a, b] = e > 0 ? [half - 0.4, HALF] : [-HALF, 0.4 - half]; edge(s, a, b, -0.1, -8, 15.3) })
}
/** The roof behind a cornice between u0 and u1: a steep strip of zinc, then tiles that climb to `high` at w1; its two sides. */
function edge(s: Shape, u0: number, u1: number, w0: number, w1: number, high: number) {
  const a = EAVES + 0.02, b = a + 0.62, m = w0 - 0.7; quadrant(s, [u0, a, w0], [u1, a, w0], [u1, b, m], [u0, b, m]); if (!small) for (let u = u0 + 0.6; u < u1 - 0.2; u += 0.62) s.bar([u, a, w0 + 0.01], [u, b, m + 0.01], 0.04, 0.03, ZINC)
  slope(s, [u0, b, m], [u1, b, m], [u1, high, w1], [u0, high, w1]); for (const u of [u0, u1]) s.flat([[u, 13.9, w0], [u, a, w0], [u, b, m], [u, high, w1], [u, 13.9, w1]], GREY, true)
}
const quadrant = (s: Shape, ...p: [P3, P3, P3, P3]) => s.flat(p, ZINC)

/** The wing over its terrace. */
function wing(s: Shape) {
  on(s, 0, 0); lid(s, [[-33.8, 0], [-HALF, 0], [-HALF, BACK], [-33.7, BACK]], FLOOR + 0.005, SMOOTH); const w = -0.3
  for (const u of POSTS) s.box(u - 0.22, FLOOR, w - 0.2, u + 0.22, 6.5, w + 0.2, SMOOTH, 'b').box(u - 0.28, 6.5, w - 0.26, u + 0.28, 6.64, w + 0.26, SMOOTH)
  for (let i = 0; i + 1 < POSTS.length; i++) grille(s, POSTS[i] + 0.22, POSTS[i + 1] - 0.22, FLOOR + 0.02, 6.5, w, 0.125); railing(s, [[-33.5, w - 0.2], [-33.5, BACK]], FLOOR + 0.02, 0.92)
  on(s, 0, BACK); plain(s, -33.7, -HALF, FLOOR - 0.1, BEAM, WING.flatMap(([c]) => holes(c)), PLASTER); let u = -33.7; for (const [c] of [...WING].reverse()) { s.box(u, FLOOR - 0.1, 0, c - 1.06, BAND, 0.05, STONE, 'kb'); u = c + 1.06 } s.box(u, FLOOR - 0.1, 0, -HALF, BAND, 0.05, STONE, 'kb')
  for (const [c, , how] of WING) bay(s, c, how); fluted(s, -33.55, -32.42, 0.12); head(s, -32.98, 0.1); for (const [a, b, which] of BANNERS) if (a < -HALF) banner(s, a, b, 6, 10.55, 0.42, which)
  on(s, 0, 0); const line: Spot[] = [[-33.2, -9], [-33.85, BACK + 0.12], [-HALF, BACK + 0.12]]; beam(s, line, WING, () => BACK + 0.12); run(s, line, ROLL, STONE, false); lid(s, [[-33.85, BACK + 0.12], [-HALF, BACK + 0.12], [-HALF, BACK], [-33.7, BACK]], BEAM - 0.02, STONE, true); edge(s, -33.6, -HALF, BACK - 0.1, -5.6, 16); slope(s, [-HALF, 14.5, -9], [-33.2, 14.5, -9], [-33.6, 16, -5.6], [-HALF, 16, -5.6])
}
export function front(s: Shape, ground: Ground) { below(s, ground); above(s); gable(s); wing(s); on(s, 0, 0); for (const [a, b, which] of BANNERS) if (a > -HALF) banner(s, a, b, 5.95, 10.8, 0.5, which) }
