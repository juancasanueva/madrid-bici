/** What stands on the terrace of the Círculo de Bellas Artes: the floors drawn back from both streets, a round wall with columns on the side street, the pier that carries the woman with the spear, the hall in the south; the roofs, and the walls it shares with its neighbours. */
import { small } from '../../core/small'
import { block, carve, fine, glazed, moulding, own, reveal, run, teeth, type Hole } from '../canalejas/plan'
import { lid } from '../espana/mould'
import { from } from '../laredo/places'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import type { Round } from '../wound'
import { ALCALA, CUT, DRUM, HALL, RIERA, STEP } from './places'
import { ASHLAR, BAND, COLUMN, CREAM, DOWN, FLOOR, FRAME, light, MIDDLE, onMap, SHADED, SQUARE, TALL, TERRACE, TOP, wall, across, ZINC } from './plan'

const [L, R] = STEP.u, [BACK, FACE] = STEP.w, FOOT = TERRACE[0]
/** The round wall, as wide as what stands on the map; the long side over the side street, from the south; the back of it all. */
export const BOW: Round = (() => { const [x, z] = onMap(RIERA, DRUM.u, DRUM.w); return { x, z, r: 5.5, turn: RIERA.turn } })(), SIDE = from(onMap(ALCALA, L, BACK), onMap(ALCALA, L, FACE)), WEST = from(onMap(ALCALA, R, FACE), onMap(ALCALA, R, BACK)), SOUTH = from(onMap(ALCALA, R, BACK), onMap(ALCALA, L, BACK))
/** Where the round wall stands on that side, and the pier of the figure. */
const HUB = across(DRUM.u, DRUM.w), C = HUB[1] - BACK
export const PIER = { u: [20.5, 22.8], out: 1 } as const
/** The tall windows and their columns, the square ones over them, on the front and on the side. */
export const GLASS: { at: Spot; columns: readonly number[] }[] = [{ at: [8.4, 20], columns: [9.5, 11.35, 13.25, 15.3, 17.2, 19.05] }], ROW: Spot[] = [[8.4, 9.05], [9.75, 10.9], [11.65, 12.9], [13.6, 14.75], [15.6, 16.85], [17.6, 18.75], [19.25, 19.9]]
const ASIDE = [{ at: [14.5, 20] as Spot, columns: [16.3, 18.15] }, { at: [23.9, 27.7] as Spot, columns: [25.15, 26.45] }], ABOVE: Spot[] = [[14.6, 16.7], [17.5, 19.7], [24, 25.5], [26.3, 27.6]]

const tall = ([a, b]: Spot): Hole => [a, b, ...TALL], square = ([a, b]: Spot): Hole => [a, b, ...SQUARE]
/** Panes between columns, a dark band across them, in a wall so far back. */
function screen(s: Shape, [a, b]: Spot, columns: readonly number[], w: number, r = 0.2) {
  reveal(s, tall([a, b]), w, 0.62, CREAM); const edges = [a, ...columns, b]; for (let i = 0; i + 1 < edges.length; i++) { const p = edges[i], q = edges[i + 1]; glazed(s, [p, q, TALL[0], TALL[1]], w - 0.6, own(), q - p > 1.3 ? 2 : 1, small ? [] : [0.72], 0.06, FRAME) } s.box(a, BAND[0], w - 0.62, b, BAND[1], w - 0.5, FRAME, 'klr')
  for (const c of columns) s.lathe([[r * 1.35, TALL[0]], [r * 1.35, TALL[0] + 0.12], [r, TALL[0] + 0.24], [r * 0.9, TALL[1] - 0.45], [r * 1.05, TALL[1] - 0.4], [r * 0.9, TALL[1] - 0.34], [r * 1.35, TALL[1] - 0.14]], fine(10), COLUMN, c, w - 0.28).box(c - r * 1.4, TALL[1] - 0.14, w - 0.28 - r * 1.4, c + r * 1.4, TALL[1], w - 0.28 + r * 1.4, COLUMN, 't')
}
const ledge: readonly Spot[] = [[0, MIDDLE[0] - 0.22], [0.08, MIDDLE[0] - 0.2], [0.08, MIDDLE[0]], [0.2, MIDDLE[0] + 0.04], [0.2, MIDDLE[0] + 0.2], [0.36, MIDDLE[0] + 0.24], [0.42, MIDDLE[1]], [0, MIDDLE[1] + 0.03]]
/** The front of the floors drawn back, in the frame of the Calle de Alcalá. */
export function front(s: Shape) {
  const w = FACE; wall(s, L, R, FOOT, TOP, [...GLASS.map(({ at }) => tall(at)), ...ROW.map(square)], CREAM, w); for (const { at, columns } of GLASS) screen(s, at, columns, w); for (const h of ROW.map(square)) light(s, h, { w, deep: 0.4, cols: h[1] - h[0] > 1 ? 2 : 1 })
  const line: Spot[] = [[L, HUB[1] + 5.5], [L, w], [R, w]]; run(s, line, ledge, CREAM, false); teeth(s, L, R, MIDDLE[0] + 0.05, MIDDLE[0] + 0.19, w + 0.2, w + 0.32, 0.26, CREAM)
  // The top of the wall all the way round, with its inner side; the floor of the highest terrace.
  const n = small ? 8 : 18, arc = Array.from({ length: n + 1 }, (_, i): Spot => { const t = (i / n) * Math.PI; return [i % n ? HUB[0] - Math.sin(t) * 5.5 : L, HUB[1] - Math.cos(t) * 5.5] }), all: Spot[] = [[L, BACK], ...arc, [L, w], [R, w], [R, BACK]]; run(s, all, [[0, TOP - 0.24], [0.09, TOP - 0.2], [0.09, TOP], [-0.3, TOP], [-0.3, TOP - 1]], CREAM); lid(s, [[L + 0.1, BACK + 0.1], ...arc.map(([u, w]): Spot => [Math.min(u, L) + 0.1, HUB[1] + (w - HUB[1]) * 0.98]), [L + 0.1, w - 0.1], [R - 0.1, w - 0.1], [R - 0.1, BACK + 0.1]], TOP - 0.96, FLOOR)
}
/** The side over the side street; the round wall is drawn apart. */
export function side(s: Shape) {
  const long = SIDE.long; wall(s, 0, C - 5.35, FOOT, TOP, [], CREAM); wall(s, C + 5.35, long, FOOT, TOP, [...ASIDE.map(({ at }) => tall(at)), ...ABOVE.map(square)], CREAM); for (const { at, columns } of ASIDE) screen(s, at, columns, 0); for (const h of ABOVE.map(square)) light(s, h, { deep: 0.4 })
  teeth(s, C + 5.6, long, MIDDLE[0] + 0.05, MIDDLE[0] + 0.19, 0.2, 0.32, 0.26, CREAM); const [a, b] = PIER.u; s.box(a, FOOT, -0.2, b, TOP + 0.35, PIER.out, CREAM, 'b').box(a - 0.06, TOP + 0.35, -0.26, b + 0.06, TOP + 0.5, PIER.out + 0.06, CREAM, '')
}
export function bow(s: Shape) {
  const half = (Math.PI / 2 + 0.05) * BOW.r, at: Spot = [-7.55, 7.55], columns = [-5.7, -3.8, -1.9, 0, 1.9, 3.8, 5.7], windows = [-6, -3, 0, 3, 6].map((c): Hole => [c - 1, c + 1, ...SQUARE]); wall(s, -half, half, FOOT, TOP, [tall(at), ...windows], CREAM); screen(s, at, columns, 0, 0.25); for (const h of windows) light(s, h, { deep: 0.4, cols: 3 })
  moulding(s, -half, half, ledge, CREAM, 0, 0, ''); teeth(s, -half, half, MIDDLE[0] + 0.05, MIDDLE[0] + 0.19, 0.2, 0.32, 0.26, CREAM); moulding(s, -half, half, [[0, TALL[0] - 0.4], [0.14, TALL[0] - 0.36], [0.18, TALL[0] - 0.06], [0, TALL[0]]], CREAM, 0, 0, '')
}
/** The sides one sees from the roofs only. */
export function behind(s: Shape) { const holes = [13, 17.5, 22, 26].flatMap((c): Hole[] => [[c - 0.8, c + 0.8, 44.2, 46.2]]); wall(s, 0, WEST.long, FOOT, TOP, holes); for (const h of holes) light(s, h) }
export function south(s: Shape) { const holes = [3, 8.3, 13.6].map((c): Hole => [c - 1, c + 1, 44.2, 46.2]); wall(s, 0, SOUTH.long, FOOT, TOP, holes); for (const h of holes) light(s, h) }
/** The hall in the south and the lower floors in the west, in the frame of the front. */
export function hall(s: Shape) {
  for (const [[a, b], [k, f], top] of [[HALL.u, HALL.w, HALL.top], [[R, 28.6], [BACK, -14.6], 42]] as const) { const line: Spot[] = [[a, k], [a, f], [b, f], [b, k]]; s.box(a, FOOT, k, b, top, f, CREAM, 'tb'); run(s, line, [[0, top - 1.9], [0.16, top - 1.85], [0.2, top - 1.6], [0, top - 1.56]], CREAM); run(s, line, [[0, top - 0.5], [0.3, top - 0.4], [0.36, top], [-0.3, top], [-0.3, top - 0.8]], CREAM); lid(s, line, top - 0.76, FLOOR) }
}
const CLOTH = paint([0.66, 0.64, 0.6], 'cloth', { rough: 0.85 })
/** The woman with the spear on her pier, and what the highest terrace is furnished with: a roof of cloth, umbrellas. On the map. */
export function roof(s: Shape) {
  const [x, z] = onMap(SIDE, (PIER.u[0] + PIER.u[1]) / 2, 0.38); s.stand(x, 0, z, RIERA.turn - 0.42); carve(s, 'atenea', 0, TOP + 0.5, 0, 2.85); s.stand(ALCALA.from[0], 0, ALCALA.from[1], ALCALA.turn); const v = TOP - 0.96
  for (const u of [9.5, 13, 16.5]) for (const w of [-8, -12]) s.box(u - 0.05, v, w - 0.05, u + 0.05, v + 2.75, w + 0.05, FRAME, 'tb'); for (const u of [9.5, 13]) { const m = u + 1.75; s.flat([[u, v + 2.75, -8], [m, v + 2.6, -8], [m, v + 2.6, -12], [u, v + 2.75, -12]], CLOTH, true).flat([[m, v + 2.6, -8], [u + 3.5, v + 2.75, -8], [u + 3.5, v + 2.75, -12], [m, v + 2.6, -12]], CLOTH, true) }
  for (const [u, w] of [[8.5, -16], [12, -17], [15.5, -16], [4.2, -21.5], [3.8, -25.5]] as const) { const n = 8, top = v + 2.9; s.lathe([[0.03, v], [0.03, top]], 5, ZINC, u, w); for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map((k): P3 => { const t = (k / n) * Math.PI * 2; return [u + Math.cos(t) * 1.5, top - 0.55, w + Math.sin(t) * 1.5] }); s.flat([[u, top, w], q, p], CLOTH, true) } }
}
/** The walls shared with the neighbours, one after the other, and the notch in the line of the side street. */
export const SHARED = [[5, 6], [6, 7], [7, 8], [8, 0], [1, 2], [2, 3]].map(([a, b]) => from(CUT[a], CUT[b]))
export const blank = (s: Shape, long: number) => { block(s, 0, long, DOWN, TERRACE[1], 0, long < 3 ? ASHLAR : SHADED, 'ktb', -0.3); block(s, 0, long, TERRACE[1] - 0.3, TERRACE[1], 0.06, CREAM, 'kb', -0.3); s.flat([[long, 30.6, -0.3], [0, 30.6, -0.3], [0, TERRACE[1], -0.3], [long, TERRACE[1], -0.3]], SHADED) }
/** The floor of the terrace, on the map. */
export function terrace(s: Shape) { s.stand(0, 0, 0); lid(s, [onMap(RIERA, 0, -0.5), onMap(RIERA, 35.3, -0.5), onMap(ALCALA, 0.62, -5.6), onMap(ALCALA, 0.62, -1.85), onMap(ALCALA, 29.1, -1.85), CUT[6], CUT[7], CUT[8], CUT[0], CUT[1], CUT[2]], TERRACE[0] + 0.1, FLOOR) }
