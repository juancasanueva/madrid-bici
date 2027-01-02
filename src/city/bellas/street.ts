/** The Círculo de Bellas Artes in the street: granite, a porch cut out of the corner behind one stout column, a café under a long awning, the doors on the side street; the low floor over it, the balcony that goes round the corner. */
import { small } from '../../core/small'
import { block, both, coin, curl, fine, glazed, moulding, own, reveal, type Hole } from '../canalejas/plan'
import { run } from '../espana/mould'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { strokes, write } from '../strokes'
import type { Spot } from '../thing'
import { ALCALA, RIERA } from './places'
import { about, across, CREAM, DOWN, EAST, FRAME, GRANITE, GREYSHAFT, inset, LEDGE, light, LOWS, NORTH, onMap, RAIL, SHADED, SLAB, SMOOTH, wall } from './plan'

/** How far the porch goes in from the corner on both sides, where its lintel lies; the great windows of the café; its awning, over the pavement at the edge, over the sea at the wall. */
export const PORCH = 2.75, LINTEL = 10.55, CAFE = [5.9, 10.2, 14.6, 19, 23.3] as const, AWNING = { u: [4, 26.1], out: 3.1, high: 2.5, wall: 11.25 } as const, DOOR = [20.1, 27.7] as const
const CLOTH = paint([0.4, 0.395, 0.375], 'cloth', { rough: 0.9 }), HEM = paint([0.3, 0.295, 0.28], 'cloth', { rough: 0.9 }), LETTERS = paint([0.66, 0.6, 0.48], 'plain', { rough: 0.5, metal: 0.2 }), RED = paint([0.3, 0.02, 0.025], 'plain', { rough: 0.5 })
/** The low windows on the Calle de Alcalá, those on the side street. */
export const NORTHERN: Hole[] = [[1.4, 2.6, ...LOWS], [4.4, 7.2, ...LOWS], [8.8, 11.6, ...LOWS], [13.2, 16, ...LOWS], [17.6, 20.4, ...LOWS], [21.9, 24.7, ...LOWS], [26.6, 27.9, ...LOWS]], EASTERN: Hole[] = [[1.3, 3, ...LOWS], ...EAST.bays.map((c): Hole => [c - 1.3, c + 1.3, 12.1, 14.6]), [29.3, 30.4, 12.2, 14.6], [31.9, 34.1, 12.2, 14.6], [38.7, 39.9, ...LOWS]]

/** The ground floor on the Calle de Alcalá and its awning. */
export function alcala(s: Shape, low: (u: number) => number) {
  const long = ALCALA.long, panes = CAFE.map((c): Hole => [c - 1.72, c + 1.72, DOWN, LINTEL]), last: Hole = [26.75, 28.35, DOWN, 9.9]; wall(s, PORCH, long, DOWN, LEDGE[0], [...panes, last], GRANITE); wall(s, 0, PORCH, LINTEL, LEDGE[0], [], GRANITE)
  panes.forEach((h, i) => { const foot = low((h[0] + h[1]) / 2), d = i === 2 ? 0.05 : 0.62; reveal(s, [h[0], h[1], foot, h[3]], 0, 0.5, SMOOTH); s.box(h[0], DOWN, -0.6, h[1], foot + d, -0.3, GRANITE, 'kb'); glazed(s, [h[0], h[1], foot + d, LINTEL], -0.48, own(), i === 2 ? 4 : 3, small ? [0.7] : [0.62, 0.68], 0.075, FRAME); s.box(h[0], DOWN, -0.5, h[1], foot + 0.02, 0, GRANITE, 'kb') })
  reveal(s, last, 0, 0.4, SMOOTH); glazed(s, [last[0], last[1], low(27.5) + 0.1, last[3]], -0.4, own(), 2, [0.24, 0.76], 0.09, FRAME); s.box(last[0], DOWN, -0.42, last[1], low(27.5) + 0.12, 0.05, GRANITE, 'kb'); for (const [a, b] of [[PORCH, 4.18], [25.02, last[0]], [last[1], long]] as const) block(s, a, b, DOWN, low(a) + 0.9, 0.08, SMOOTH, 'kb')
  // The awning: cloth between arms of iron, its hem with the name of what is under it.
  const { u: [a, b], out, high, wall: top } = AWNING, n = 10, at = (i: number) => a + ((b - a) * i) / n, edge = (u: number) => low(u) + high; for (let i = 0; i < n; i++) {
    const [p, q] = [at(i), at(i + 1)], m = (p + q) / 2, sag = 0.06; for (const [x, y, d, e] of [[p, m, 0, -sag], [m, q, -sag, 0]] as const) s.flat([[x, edge(x) + d, out], [y, edge(y) + e, out], [y, top + e, 0.12], [x, top + d, 0.12]], CLOTH, true); s.flat([[p, edge(p) - 0.42, out + 0.01], [q, edge(q) - 0.42, out + 0.01], [q, edge(q), out], [p, edge(p), out]], HEM, true)
  }
  for (let i = 0; i <= n; i += 2) { const u = at(i); s.bar([u, edge(u) - 0.05, out - 0.03], [u, top - 0.1, 0.1], 0.05, 0.06, FRAME).bar([u, edge(u) - 0.1, out - 0.06], [u, edge(u) + 0.15, 0.05], 0.04, 0.05, FRAME) } s.bar([a, edge(a) - 0.02, out - 0.03], [b, edge(b) - 0.02, out - 0.03], 0.06, 0.06, FRAME)
  for (const [u, text] of [[7, 'CAFÉ'], [15, 'TERTULIA'], [23, 'CAFÉ']] as const) write(s, text, u, edge(u) - 0.33, out + 0.02, 0.24, 0.04, LETTERS, 0.008)
}
/** The corner: a square porch, its column with two scrolls on a block, in the frame of the front on the Calle de Alcalá. */
export function porch(s: Shape, low: number) {
  const P = PORCH, n = fine(18), c = 0.66, [r, h] = [0.44, low + 3.4]; for (const [a, b] of [[[0, -P], [P, -P]], [[P, -P], [P, 0]]] as const) { const line: Spot[] = [a as Spot, b as Spot]; run(s, line.map(([u, w]): Spot => [u, w]), [[0, DOWN], [0, LINTEL]], GRANITE, false) }
  s.flat([[0, LINTEL, -P], [P, LINTEL, -P], [P, LINTEL, 0], [0, LINTEL, 0]], SMOOTH); for (const line of [[[0.02, -0.5], [P, -0.5]], [[0.5, -P], [0.5, -0.5]]] as const) s.flat([[line[0][0], LINTEL, line[0][1]], [line[1][0], LINTEL, line[1][1]], [line[1][0], LEDGE[0], line[1][1]], [line[0][0], LEDGE[0], line[0][1]]], SMOOTH, true)
  // Low walls between the jambs and the block at the corner, on which the column stands.
  s.box(1.3, DOWN, -0.5, P, low + 1.35, -0.04, GRANITE, 'blr').box(0.04, DOWN, -P, 0.5, low + 1.35, -1.3, GRANITE, 'bkf').box(0, DOWN, -1.32, 1.32, low + 1.62, 0, GRANITE, 'b').box(0.1, low + 1.62, -1.22, 1.22, low + 1.88, -0.1, GREYSHAFT, 'b').lathe([[r * 1.14, low + 1.88], [r * 1.1, low + 1.98], [r, low + 2.06], [r * 0.94, h]], n, GREYSHAFT, c, -c)
  // Its head: a cushion with two scrolls on every side, a slab, blocks that bear the lintel.
  s.box(c - 0.5, h, -c - 0.5, c + 0.5, h + 0.46, -c + 0.5, GREYSHAFT, '').box(c - 0.6, h + 0.44, -c - 0.6, c + 0.6, h + 0.56, -c + 0.6, GREYSHAFT, '').box(0.04, h + 0.56, -1.28, 1.28, LINTEL + 0.02, -0.04, GRANITE, 't'); const [x, z] = onMap(ALCALA, c, -c)
  for (let k = 0; k < 4; k++) { s.stand(x, 0, z, ALCALA.turn + (k * Math.PI) / 2); both((e) => { for (const [r, d, what] of [[0.25, 0.57, GREYSHAFT], [0.185, 0.575, SHADED], [0.135, 0.6, GREYSHAFT], [0.06, 0.63, SHADED]] as const) { const at = [e * 0.4, h + 0.2] as const; s.tube([[...at, 0.45], [...at, d]], r, what, fine(14)); coin(s, ...at, d, r, what, fine(14)) } }); block(s, -0.2, 0.2, h + 0.3, h + 0.42, 0.56, GREYSHAFT, 'k', 0.45) } s.stand(ALCALA.from[0], 0, ALCALA.from[1], ALCALA.turn)
  // Behind it the windows of the café.
  glazed(s, [0.55, P - 0.1, low + 0.05, 9.6], -P + 0.03, own(), 2, [0.7], 0.08, FRAME)
}
/** The ground floor on the side street: the doors of the house under a flat roof, other windows. */
export function riera(s: Shape, low: (u: number) => number) {
  const long = RIERA.long, [p, q] = DOOR, windows: Hole[] = [[1.1, 3.1, DOWN, 10], [5.3, 7.9, DOWN, 10.1], [10, 12.6, DOWN, 10.1], [14.7, 17.3, DOWN, 10.1], [29.3, 30.4, DOWN, 9.8], [31.9, 34.1, DOWN, 9.8], [36.3, 37.5, DOWN, 9.8]], doors: Hole = [p, q, DOWN, 9.95]; wall(s, 0, long - PORCH, DOWN, LEDGE[0], [...windows, doors], GRANITE); wall(s, long - PORCH, long, LINTEL, LEDGE[0], [], GRANITE)
  windows.forEach((h, i) => { const foot = low((h[0] + h[1]) / 2) + (i < 4 && i ? 0.5 : 1); reveal(s, [h[0], h[1], foot, h[3]], 0, 0.45, SMOOTH); s.box(h[0], DOWN, -0.5, h[1], foot, -0.2, GRANITE, 'kb'); glazed(s, [h[0], h[1], foot, h[3]], -0.43, own(), h[1] - h[0] > 2 ? 3 : 1, [0.72], 0.07, FRAME) })
  // Three pairs of doors in a deep recess, two square piers before them, the flat roof with its name on the edge.
  const foot = low((p + q) / 2) + 0.06, W = -1.5; reveal(s, [p, q, DOWN, 9.95], 0, -W, SMOOTH); s.box(p, DOWN, W, q, foot, 0.25, GRANITE, 'kb'); glazed(s, [p, q, foot, 9.95], W + 0.02, own(), 6, [0.68], 0.1, FRAME); for (const u of [p + 2.5, q - 2.5]) s.box(u - 0.32, DOWN, -0.75, u + 0.32, 9.95, -0.08, GRANITE, 'tb')
  const out = 2.3; s.box(p - 0.7, 8.55, -0.1, q + 0.7, 8.62, out - 0.1, SHADED, 'k').box(p - 0.75, 8.62, -0.1, q + 0.75, 9.1, out, FRAME, 'k'); write(s, 'BELLAS ARTES', (p + q) / 2, 8.72, out + 0.012, 0.28, 0.045, LETTERS, 0.01); for (const u of [p, q]) s.bar([u, 9.1, out - 0.2], [u, 11.2, 0.02], 0.05, 0.05, FRAME); s.box(5, 10.15, 0, 17.6, 10.9, 0.14, RED, 'k'); write(s, 'CINE ESTUDIO', 11.3, 10.36, 0.15, 0.34, 0.06, LETTERS, 0.01)
  block(s, 0, 4.6, DOWN, low(2) + 0.8, 0.08, SMOOTH, 'kb'); block(s, 28.2, 31.4, DOWN, low(30) + 0.8, 0.08, SMOOTH, 'kb'); block(s, 34.6, 36, DOWN, low(35) + 0.8, 0.08, SMOOTH, 'kb')
}

/** From the ledge over the ground floor to the balcony, on each front. */
export function lowNorth(s: Shape) {
  const long = ALCALA.long, [a, b] = [NORTH.from, NORTH.to]; for (const [p, q, what] of [[0, a, GRANITE], [a, b, CREAM], [b, long, GRANITE]] as const) wall(s, p, q, LEDGE[0], SLAB[1], NORTHERN.filter((h) => h[0] > p && h[1] < q), what)
  for (const h of NORTHERN) light(s, h, { deep: 0.3, rows: [], cols: h[1] - h[0] > 2 ? 3 : 1, side: h[0] > a && h[1] < b ? CREAM : SMOOTH }); for (const u of [0.95, 3.05, 26.15, 28.35]) curl(s, u, SLAB[0], 1.15, 0.72, 0.42, 0, SMOOTH); for (const c of NORTH.pairs) both((e) => curl(s, c + e * 0.35, SLAB[0], 0.9, 0.6, 0.3, 0, CREAM))
}
export function lowEast(s: Shape) {
  wall(s, 0, RIERA.long, LEDGE[0], SLAB[1], EASTERN, GRANITE); for (const h of EASTERN) light(s, h, { deep: 0.6, rows: [], cols: h[1] - h[0] > 2 ? 3 : 1, side: SMOOTH }); for (const u of [37.4, 38.3, 40.3]) curl(s, u, SLAB[0], 1.15, 0.72, 0.42, 0, SMOOTH); for (const c of [...EAST.pairs, 4.95]) { block(s, c - 0.85, c + 0.85, LEDGE[1], SLAB[0] - 0.35, 0.14, SMOOTH, 'k'); curl(s, c, SLAB[0], 0.8, 0.6, 0.9, 0.1, SMOOTH) }
  // The south end of the balcony lies apart, before the columns of this front.
  const v = SLAB[0], [a, b] = [EAST.from, EAST.to]; moulding(s, a, b, [[0, v - 0.2], [0.3, v - 0.16], [0.7, v], [0.88, v + 0.04], [0.88, v + 0.22], [0.78, v + 0.25], [0.78, RAIL - 0.16], [0.84, RAIL - 0.13], [0.84, RAIL], [0.5, RAIL], [0.5, SLAB[1]], [-1, SLAB[1]]], SMOOTH); for (const c of EAST.bays) inset(s, c, 1, v + 0.34, RAIL - 0.2, 0.78, SMOOTH); moulding(s, 0, 28.4, [[0, LEDGE[0] - 0.1], [0.2, LEDGE[0]], [0.42, LEDGE[0] + 0.08], [0.45, LEDGE[1] - 0.1], [0, LEDGE[1]]], SMOOTH)
}
/** What goes round the corner: the ledge and the balcony, in the frame of the front on the Calle de Alcalá. */
export function balcony(s: Shape) {
  const v = SLAB[0]; run(s, about(28.4, ALCALA.long, 1.2), [[0, LEDGE[0] - 0.16], [0.12, LEDGE[0] - 0.14], [0.2, LEDGE[0]], [0.62, LEDGE[0] + 0.05], [0.72, LEDGE[0] + 0.16], [0.72, LEDGE[1] - 0.06], [0.66, LEDGE[1]], [-0.9, LEDGE[1] + 0.02]], SMOOTH, false)
  run(s, about(35.1, ALCALA.long, 1.2), [[0, v - 0.24], [0.16, v - 0.22], [0.3, v - 0.06], [0.84, v], [0.96, v + 0.05], [0.96, v + 0.22], [0.86, v + 0.25], [0.86, RAIL - 0.17], [0.93, RAIL - 0.14], [0.93, RAIL], [0.56, RAIL], [0.56, SLAB[1]], [-1.1, SLAB[1]]], SMOOTH, false)
  for (const c of [2.1, ...NORTH.bays, 27.3]) inset(s, c, c > 3 && c < 26 ? 1.25 : 0.75, v + 0.34, RAIL - 0.22, 0.86, SMOOTH)
  const end = across(35.1), side = across(35.1, 0.95); for (const k of [1, -1]) s.flat(([[end[0], v, end[1]], [side[0], v, side[1]], [side[0], RAIL, side[1]], [end[0], RAIL, end[1]]] as P3[])[k > 0 ? 'slice' : 'reverse'](), SMOOTH); s.box(ALCALA.long - 0.02, v, 0, ALCALA.long, RAIL, 0.93, SMOOTH, 'k')
}
/** What is on in the house: long cloths between the columns, before the tall windows; one window stays free. */
const SHOWS: readonly { bay: number; cloth: Paint; ink: Paint; text: string; kind: 'moon' | 'bars' | 'squares' | 'steps' }[] = [
  { bay: 0, cloth: dyed([0.02, 0.15, 0.16]), ink: dyed([0.66, 0.62, 0.52]), text: 'CINE', kind: 'moon' }, { bay: 1, cloth: dyed([0.62, 0.4, 0.03]), ink: dyed([0.025, 0.025, 0.03]), text: 'MÚSICA', kind: 'bars' },
  { bay: 2, cloth: dyed([0.022, 0.026, 0.05]), ink: dyed([0.6, 0.12, 0.05]), text: 'POESÍA', kind: 'steps' }, { bay: 4, cloth: dyed([0.6, 0.57, 0.5]), ink: dyed([0.35, 0.03, 0.04]), text: 'PINTURA', kind: 'squares' },
]
function dyed(tone: P3) { return paint(tone, 'cloth', { rough: 0.85 }) }
export function banners(s: Shape) {
  const half = 0.92, top = 21.7, foot = 16.6, w = -0.34, n = small ? 3 : 8; for (const { bay, cloth, ink, text, kind } of SHOWS) {
    const c = NORTH.bays[bay], x = (v: number) => w + Math.sin((v - foot) * 2.1 + bay) * 0.035, rows = Array.from({ length: n + 1 }, (_, i) => foot + ((top - foot) * i) / n); for (let i = 0; i < n; i++) { const [a, b] = [rows[i], rows[i + 1]]; s.flat([[c - half, a, x(a)], [c + half, a, x(a)], [c + half, b, x(b)], [c - half, b, x(b)]], cloth, true) }
    for (const v of [foot, top]) s.bar([c - half - 0.12, v, w], [c + half + 0.12, v, w], 0.05, 0.05, FRAME); const f = w + 0.06, mark = (a: number, b: number, d: number, e: number) => s.flat([[c + a, d, f], [c + b, d, f], [c + b, e, f], [c + a, e, f]], ink)
    if (kind === 'moon') coin(s, c, 20.1, f, 0.62, ink, fine(28)); else if (kind === 'bars') for (let i = 0; i < 7; i++) mark(-0.66 + i * 0.2, -0.56 + i * 0.2, 18.9, 19.5 + [0.5, 1.2, 0.8, 1.6, 1, 0.6, 1.3][i]); else if (kind === 'steps') for (let i = 0; i < 4; i++) mark(-0.6 + i * 0.3, -0.3 + i * 0.3, 18.9 + i * 0.5, 19.5 + i * 0.5); else for (let i = 0; i < 9; i++) if (i % 2 === 0) mark(-0.6 + (i % 3) * 0.42, -0.24 + (i % 3) * 0.42, 19 + Math.floor(i / 3) * 0.62, 19.5 + Math.floor(i / 3) * 0.62)
    const high = Math.min(0.42, (1.5 * 1) / strokes(text).wide); write(s, text, c, 17.5, f, high, high * 0.17, ink, 0.01); mark(-0.6, 0.6, 17.16, 17.2)
  }
}
