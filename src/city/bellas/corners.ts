/** What stands between the rows of columns of the Círculo de Bellas Artes: plain piers at the ends of its front, on them little lodges with columns and blocks with a carved panel; the bay of the stairs and the south wing on the side street; its plain front further down. */

import { block, carve, curl, fine, moulding, quad, shelf, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { lid, run } from '../espana/mould'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { ALCALA, REAR, RIERA } from './places'
import { across, ASHLAR, BEAM, BLOCKS, cap, COLUMN, CORNICE, CREAM, DOWN, EAST, EAVES, FLOOR, GRANITE, HEADS, inset, LEDGE, light, LOWER, LOWS, NORTH, pierce, RAILED, SHADED, SLAB, SMOOTH, TERRACE, wall } from './plan'

const CORNER = RIERA.long, END = 35.1
/** The bands round the piers under the lodges, out from the wall and up. */
const BANDS: readonly (readonly Spot[])[] = [[[0, 24.9], [0.08, 24.92], [0.08, 25.1], [0.16, 25.16], [0.2, 25.34], [0, 25.4]], [[0, 26.05], [0.1, 26.08], [0.14, 26.3], [0.3, 26.4], [0.34, 26.62], [0, 26.66]]]
/** A lodge on a pier: an open room behind small columns, a balcony before it. `far`: of the south side of the room, in the frame of the front. */
function room(s: Shape, a: number, b: number) {
  const [v0, v1] = [CORNICE, 29.95], w = -1.6; lid(s, [[a, 0], [b, 0], [b, w], [a, w]], v0 + 0.03, FLOOR); lid(s, [[a, 0], [b, 0], [b, w], [a, w]], v1, SHADED, true); const h: Hole = [(a + b) / 2 - 0.6, (a + b) / 2 + 0.6, v0 + 0.03, 29.4]; wall(s, a, b, v0, v1, [h], CREAM, w); light(s, h, { w, deep: 0.25 })
}
const posts = (s: Shape, list: readonly Spot[]) => { for (const [u, w] of list) s.box(u - 0.2, 27.72, w - 0.2, u + 0.2, 27.84, w + 0.2, CREAM, 'b').lathe([[0.19, 27.84], [0.2, 27.9], [0.15, 27.98], [0.15, 28.5], [0.13, 29.6], [0.18, 29.64], [0.14, 29.7], [0.21, 29.82]], fine(12), COLUMN, u, w).box(u - 0.23, 29.82, w - 0.23, u + 0.23, 29.97, w + 0.23, CREAM, 't') }
/** What goes round such a lodge on a line of the plan: the balcony, the beam, the cornice, a rail with balusters. */
function round(s: Shape, line: Spot[]) {
  run(s, line, [[0, 26.1], [0.3, 26.16], [0.36, 26.34], [0.36, 26.42], [0.3, 26.46], [0.3, 27.58], [0.38, 27.62], [0.38, 27.76], [-0.3, 27.76], [-0.3, 27.1]], CREAM, false); run(s, line, [[-0.32, 29.95], [0, 29.95], [0, 30.28], [0.1, 30.34], [0.36, 30.42], [0.44, 30.7], [0.04, 30.74], [0.04, RAILED - 0.14], [0.1, RAILED - 0.1], [0.1, RAILED + 0.04], [-0.2, RAILED + 0.04], [-0.2, 30.7]], CREAM, false)
}
/** Its ends: the balcony, the cornice, the rail. */
const ENDS = [[-0.3, 0.3, 26.18, 27.74], [0, 0.36, 30.4, 30.72], [-0.2, 0.05, 30.3, RAILED + 0.02]] as const
/** Both piers on the Calle de Alcalá with their lodges and blocks, in the frame of that front. */
export function piers(s: Shape) {
  const c = across(CORNER - 1.9), a = across(END), long = ALCALA.long, { from, to } = NORTH; wall(s, 0, from, SLAB[1] - 0.05, CORNICE, [], ASHLAR); wall(s, to, long, SLAB[1] - 0.05, CORNICE, [], ASHLAR)
  for (const form of BANDS) { run(s, [a, [0, 0], [from, 0]], form, CREAM, false); run(s, [[to, 0], [long, 0]], form, CREAM, false) }
  // The lodge at the corner is open to both streets.
  cap(s, [3.35, 0], [1, 0], [0, 1], ENDS, CREAM); cap(s, [to + 0.05, 0], [-1, 0], [0, 1], ENDS, CREAM); cap(s, [long, 0], [1, 0], [0, 1], ENDS, CREAM); s.flat([[3.42, CORNICE, 0], [3.42, CORNICE, -0.55], [3.42, 30.7, -0.55], [3.42, 30.7, 0]], CREAM).flat([[to - 0.02, CORNICE, -0.55], [to - 0.02, CORNICE, 0], [to - 0.02, 30.7, 0], [to - 0.02, 30.7, -0.55]], CREAM)
  room(s, across(CORNER - 1.6)[0] + 0.01, 3.1); s.flat([[3.1, CORNICE, -1.6], [3.1, CORNICE, 0], [3.1, 30, 0], [3.1, 30, -1.6]], CREAM); round(s, [[c[0], c[1]], [0, 0], [3.35, 0]]); wall(s, 3.1, 3.42, CORNICE, 30.7, []); posts(s, [[0.3, -0.3], [0.78, -0.3], [2.78, -0.3], [0.3, -0.8]])
  room(s, 26, 28.8); round(s, [[to + 0.05, 0], [long, 0]]); wall(s, to - 0.02, long, CORNICE, 30, [[26, 28.8, CORNICE, 29.95]]); posts(s, [[26.25, -0.25], [26.72, -0.25], [28.55, -0.25]]); s.flat([[26, CORNICE, 0], [26, CORNICE, -1.6], [26, 30, -1.6], [26, 30, 0]], CREAM).flat([[28.8, CORNICE, -1.6], [28.8, CORNICE, 0], [28.8, 30, 0], [28.8, 30, -1.6]], CREAM)
  for (const u of [1.72, 27.45]) { inset(s, u, 0.9, 26.66, 27.5, 0.3); inset(s, u, 0.95, 30.84, RAILED - 0.2, 0.04) }
  // The floors over them, the blocks with their panels.
  lid(s, [[c[0], c[1]], [0, 0], [3.6, 0], [3.6, -2], [0.6, -2]], 30.8, FLOOR); lid(s, [[to, 0], [long, 0], [long, -2], [to, -2]], 30.8, FLOOR); for (const [p, q, back, name] of [[0.6, 3.15, -5.9, 'concierto'], [26, 28.6, -4.6, 'escultura']] as const) {
    const w = -1.3, m = (p + q) / 2, h: Hole = [m - 0.5, m + 0.5, 31.75, 33]; wall(s, p, q, 30.8, HEADS, [h], ASHLAR, w); light(s, h, { w, deep: 0.4, cols: 1, rows: [] }); s.box(p, 30.8, back, q, HEADS, w, ASHLAR, 'fb'); run(s, [[p, back], [p, w], [q, w], [q, back]], [[0, HEADS - 0.05], [0.1, HEADS - 0.02], [0.1, HEADS + 0.16], [-0.3, HEADS + 0.18], [-0.3, HEADS]], CREAM, false)
    block(s, m - 1.14, m + 1.14, 34, 36.72, w + 0.1, CREAM, 'k', w); quad(s, m - 1.04, m + 1.04, 34.1, 36.62, w + 0.104, SHADED); carve(s, name, m, 34.16, w + 0.06, 1.22)
  }
}
/** The pier at the corner on the side street, and the bay of the stairs beside it. */
export function stairs(s: Shape) {
  const h: Hole = [38.9, 39.95, 16.5, 18.8]; wall(s, END, CORNER, SLAB[1] - 0.05, CORNICE, [h], ASHLAR); light(s, h, { deep: 0.4, cols: 1 }); wall(s, END, 39.56, CORNICE, EAVES[1], [], ASHLAR); wall(s, 39.56, 40.75, 29.95, EAVES[1], [], CREAM); wall(s, 40.72, CORNER, CORNICE, 30, [], CREAM)
  cap(s, [CORNER - 1.9, 0], [-1, 0], [0, 1], ENDS, CREAM)
  // A hood on scrolls over the window.
  shelf(s, 37.9, 40.9, [22.05, 22.5], 0.95, CREAM); block(s, 38.1, 40.7, 21.75, 22.05, 0.6, CREAM, 'k'); for (const u of [38.5, 40.3]) curl(s, u, 21.75, 1.15, 0.55, 0.42, 0, CREAM); block(s, 38.8, 40, 20.7, 21.75, 0.16, CREAM, 'k'); carve(s, 'swag', 39.4, 21.25, 0.16, 0.6)
  const [p, q] = [EAST.to, END], W = 0.3, low: Hole[] = [[29.2, 30.25, 16.5, 21.8], [31.8, 33.9, 16.6, 19.8], [29.2, 30.1, 24, 24.8]]; wall(s, p, q, LEDGE[1], CORNICE, low, ASHLAR, W); for (const k of low) light(s, k, { w: W, deep: 0.45, cols: k[1] - k[0] > 2 ? 3 : 1, rows: k[3] - k[2] > 3 ? [0.33, 0.66] : [] }); s.flat([[p, LEDGE[1], -1], [p, LEDGE[1], W], [p, CORNICE, W], [p, CORNICE, -1]], ASHLAR).flat([[q, LEDGE[1], W], [q, LEDGE[1], 0], [q, CORNICE, 0], [q, CORNICE, W]], ASHLAR)
  for (const [v0, v1, out] of [[22.9, 23.25, 0.2], [25, 25.4, 0.22], [26, 26.25, 0.16], [26.75, 27.3, 0.55]] as const) moulding(s, p, q, [[W, v0], [W + out * 0.6, v0 + 0.05], [W + out, v1 - 0.1], [W + out, v1], [-0.7, v1 + 0.01]], CREAM)
  // Over it two rows of three narrow lights, then the pierced wall.
  const w = EAST.back, lights = (v0: number, v1: number): Hole[] => [[31.55, 32, v0, v1], [32.35, 34, v0, v1], [34.35, 34.8, v0, v1]], upper = [...lights(27.6, 29.4), ...lights(31.5, 33.4)]; wall(s, p, 35.3, CORNICE, TERRACE[0], upper, CREAM, w); for (const k of upper) light(s, k, { w, deep: 0.4, cols: 1, rows: [] }); moulding(s, p, 35.3, [[w, EAVES[0] - 0.1], [w + 0.2, EAVES[0]], [w + 0.24, EAVES[1]], [w, EAVES[1] + 0.02]], CREAM, 0, 0, '')
  moulding(s, p, 35.3, [[w, TERRACE[0] - 0.2], [w + 0.1, TERRACE[0] - 0.16], [w + 0.26, TERRACE[0]], [w + 0.3, TERRACE[0] + 0.14], [w - 0.4, TERRACE[0] + 0.15]], CREAM, 0, 0, ''); cap(s, [35.3, w], [1, 0], [0, 1], [[0, 0.28, TERRACE[0] - 0.12, TERRACE[0] + 0.14], [0, 0.22, EAVES[0], EAVES[1]]], CREAM); pierce(s, p, 35.3, [TERRACE[0] + 0.14, TERRACE[1]], w - 0.02); s.flat([[35.3, EAVES[1], w], [35.3, EAVES[1], w - 0.6], [35.3, TERRACE[0] + 0.16, w - 0.6], [35.3, TERRACE[0] + 0.16, w]], CREAM); s.flat([[END, EAVES[1], 0], [39.25, EAVES[1], 0], [39.25, EAVES[1], -0.7], [END, EAVES[1], -0.7]], FLOOR)
}
/** The wing at the south end: taller than the rest of the side street, one window over the other. */
export const WING = { u: [0, 4.2], back: -7.5, top: 43.4 } as const
export function wing(s: Shape) {
  const [a, b] = WING.u, holes: Hole[] = [[1.1, 3.1, 16, 23.3], [1.2, 3, LOWER[0], 29.4], [1.2, 3, 31.6, 34.6], [1.2, 3, 36.6, 38.6]]; wall(s, a, b, SLAB[1] - 0.05, WING.top, holes, CREAM); for (const h of holes) light(s, h, { deep: 0.45, rows: h[3] - h[2] > 4 ? [0.2, 0.6] : [0.7] }); s.box(a, CORNICE, WING.back, b, WING.top, 0, CREAM, 'fb')
  for (const [v0, v1, out] of [[SLAB[0], SLAB[1], 0.3], [BLOCKS, BEAM, 0.3], [BEAM, CORNICE, 0.7], [EAVES[0], EAVES[1], 0.4], [35.2, 35.7, 0.25], [39.6, 39.9, 0.2], [41.6, 42.2, 0.5]] as const) run(s, v0 > 32 ? [[a, WING.back], [a, 0], [b, 0], [b, WING.back]] : [[a, -0.5], [a, 0], [b, 0], [b, -0.5]], [[0, v0], [out * 0.5, v0 + 0.06], [out * 0.7, (v0 + v1) / 2], [out, v1 - 0.12], [out, v1], [0, v1 + 0.01]], CREAM, false)
  s.box(a + 0.25, WING.top, WING.back + 0.25, b - 0.25, WING.top + 0.02, -0.25, FLOOR, 'klrfb')
}
/** The plain front down the side street, behind a notch in its line. */
export function rear(s: Shape) {
  const long = REAR.long, axes = [2.1, 5.55, 9, 12.45, 15.9], rows = [LOWS, [16.4, 19.6], [20.9, 23.9], LOWER, [31.6, 33.5]] as const, doors = axes.map((c, i): Hole => [c - 1, c + 1, DOWN, i === 2 ? 9.3 : 9.8]), holes = axes.flatMap((c) => rows.map(([v0, v1]): Hole => [c - 0.75, c + 0.75, v0, v1])); wall(s, 0, long, DOWN, LEDGE[1], doors, GRANITE); wall(s, 0, long, LEDGE[1], TERRACE[0], holes, CREAM)
  for (const h of doors) light(s, [h[0], h[1], 6.9, h[3]], { deep: 0.35, rows: [0.7], side: SMOOTH }); for (const h of doors) s.box(h[0], DOWN, -0.4, h[1], 6.9, -0.06, GRANITE, 'kb'); for (const h of holes) light(s, h, { deep: 0.35 }); for (const [v0, v1, out] of [[LEDGE[0], LEDGE[1], 0.3], [SLAB[0], SLAB[1] + 0.1, 0.35], [BLOCKS, BLOCKS + 0.3, 0.2], [BEAM, CORNICE, 0.6], [EAVES[0], EAVES[1], 0.4], [TERRACE[0], TERRACE[0] + 0.3, 0.3]] as const) moulding(s, 0, long, [[0, v0], [out * 0.5, v0 + 0.06], [out, v1 - 0.12], [out, v1], [0, v1 + 0.01]], CREAM)
  for (const c of axes) for (const v of [20.5, 24.3]) dragged(s, [[c - 0.95, v - 0.3], [c - 0.95, v], [c + 0.95, v], [c + 0.95, v - 0.3]], [[0, 0], [0, 0.07], [0.12, 0.1], [0.14, 0]], CREAM); s.box(0, TERRACE[0] + 0.3, -0.3, long, TERRACE[1], 0, CREAM, 'lrb')
}
