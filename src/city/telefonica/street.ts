/** The street floors of the Edificio Telefónica, all of grey granite: display windows between grooved jambs under flat arches, smaller windows over them, smooth pillars, the ledge that carries the pale walls; a door in the corner to the Calle de Valverde, a small carved one in the corner to the Calle de Fuencarral. */
import { small } from '../../core/small'
import { block, both, carve, glazed, moulding, plain, reveal, slab, stack, type Hole } from '../canalejas/plan'
import { pediment } from '../cibeles/masonry'
import { run } from '../espana/mould'
import { LIVELY } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { ARCH, CAPITAL, DOWN, FOOTLINE, FRAME, GAP, GRANITE, IRON, LEDGE, light, PLINTH, SHOW, SMOOTH, UPPER_LIGHT, urn } from './plan'

type Low = (u: number) => number
/** Of a front at the street: middle and half the width of its display windows, its narrow ones, its pillars from where to where; the doorway is built apart. */
export interface Foot { bays: readonly Spot[]; narrow: readonly number[]; piers: readonly Spot[]; door?: Hole; gate?: number }
export const DOORWAY: Hole = [19.25, 22.35, DOWN, 29.8]
export const FEET: Foot[] = [
  { bays: [10.4, 17.9, 25.4, 32.9, 40.4].map((c): Spot => [c, 2.2]), narrow: [1.9, 4.6, 45.9, 48.2], piers: [[0, 0.72], [3.05, 3.45], [5.8, 7.6], [13.2, 15.1], [20.7, 22.6], [28.2, 30.1], [35.7, 37.6], [43.2, 44.7], [49.35, 49.9]] },
  { bays: [], narrow: [], piers: [[0, 0.72], [3.58, 4.3]], gate: 2.15 },
  { bays: [[7.82, 1.92], [14.3, 1.9], [27.3, 1.9], [33.78, 1.92]], narrow: [2.6, 39], piers: [[0, 1.45], [3.75, 5.3], [10.3, 11.8], [16.75, 17.6], [24, 24.85], [29.8, 31.3], [36.3, 37.85], [40.15, 41.3]], door: DOORWAY },
  { bays: [], narrow: [], piers: [[0, 0.66], [3.96, 4.62]], gate: 2.31 },
  { bays: [7.55, 15.05, 22.43].map((c): Spot => [c, 2.2]), narrow: [1.75, 28.46, 31.7], piers: [[0, 0.58], [3, 4.75], [10.3, 12.3], [17.8, 19.68], [25.2, 27.2], [29.7, 30.45], [32.95, 33.39]] },
]
const show = (c: number, half: number): Hole => [c - half, c + half, ...SHOW], upper = (c: number, half: number): Hole => [c - half, c + half, ...UPPER_LIGHT], over = (half: number) => Math.min(half * 0.7, 1.5)
/** The door in a corner that is cut off: how wide to a side, up to where; the carved one is lower. */
const GATE = { west: { half: 0.95, top: 27.2 }, east: { half: 0.8, top: 25.1 } }

/** A flat arch of long stones that spread like the ribs of a fan, with deep joints between them. */
function fan(s: Shape, c: number, half: number) {
  const [v0, v1] = ARCH, far = half + 0.45, n = (small ? 5 : 7) + (half > 1 ? 2 : -2), hub = v0 - far * 2.1, u = (t: number, v: number) => c + (t * far * (v - hub)) / (v1 - hub); s.flat([[u(-1, v0) + 0.03, v0, 0.02], [u(1, v0) - 0.03, v0, 0.02], [u(1, v1) - 0.03, v1 - 0.02, 0.02], [u(-1, v1) + 0.03, v1 - 0.02, 0.02]], GAP)
  for (let i = 0; i < n; i++) { const [p, q] = [-1 + (2 * i) / n, -1 + (2 * (i + 1)) / n], g = 0.022; slab(s, [[u(p, v0) + g, v0], [u(q, v0) - g, v0], [u(q, v1) - g, v1], [u(p, v1) + g, v1]], 0, i === (n - 1) / 2 ? 0.16 : 0.1, SMOOTH, false, 'k') }
}
/** A display window and the one over it. */
function bay(s: Shape, c: number, half: number) {
  const h = show(c, half), wide = half > 1, k = over(half); reveal(s, h, 0, 0.45, GRANITE); glazed(s, h, -0.43, LIVELY, small ? 2 : wide ? 4 : 2, [0.68], 0.07, FRAME); block(s, h[0] - 0.05, h[1] + 0.05, SHOW[0] - 0.14, SHOW[0], 0.16, SMOOTH)
  both((e) => stack(s, c + e * half + (e < 0 ? -0.43 : 0), c + e * half + (e < 0 ? 0 : 0.43), PLINTH, ARCH[0], 0.1, GRANITE, GAP, 0.55)); fan(s, c, half); const o = upper(c, k); light(s, o, { deep: 0.35, side: SMOOTH, cols: wide ? 4 : 2, rows: [] })
  for (const [p, q] of [[o[0] - 0.22, o[0]], [o[1], o[1] + 0.22]]) block(s, p, q, o[2], o[3], 0.08, SMOOTH, 'kb'); block(s, o[0] - 0.22, o[1] + 0.22, o[3], o[3] + 0.14, 0.08, SMOOTH, 'k'); block(s, o[0] - 0.3, o[1] + 0.3, ARCH[1] + 0.02, UPPER_LIGHT[0], 0.14, SMOOTH)
}
/** A smooth pillar with its head; l, r: how it grows at a corner. */
function pier(s: Shape, a: number, b: number, l: number, r: number) {
  const out = 0.16; block(s, a - l * out, b + r * out, PLINTH, CAPITAL[0], out, GRANITE, 'ktb'); const v = CAPITAL[0], form = [[0, v - 0.02], [0.2, v], [0.2, v + 0.1], [out, v + 0.12], [out, v + 0.3], [0.26, v + 0.36], [0.4, v + 0.52], [0.4, CAPITAL[1] + 0.02], [0, CAPITAL[1] + 0.02]] as const; moulding(s, a, b, form, SMOOTH, l, r)
}
/** Wood and glass in a high door over its step. */
export function leaves(s: Shape, [a, b, , top]: Hole, low: number, deep: number, head: number) {
  reveal(s, [a, b, DOWN, top], 0, deep, GRANITE); block(s, a, b, DOWN, low + 0.04, 0.1, GRANITE, 'kb', -deep - 0.05); glazed(s, [a, b, head, top], -deep, LIVELY, small ? 2 : 4, small ? [] : [0.5], 0.07, FRAME); block(s, a, b, head - 0.16, head + 0.04, -deep + 0.1, IRON, 'klr', -deep)
  const n = b - a > 2 ? 4 : 2; s.flat([[a, low, -deep - 0.03], [b, low, -deep - 0.03], [b, head, -deep - 0.03], [a, head, -deep - 0.03]], IRON); for (let i = 0; i < n; i++) { const p = a + ((b - a) * i) / n, q = a + ((b - a) * (i + 1)) / n; glazed(s, [p + 0.02, q - 0.02, low + 0.04, head - 0.14], -deep, LIVELY, 1, [0.12], 0.07, IRON); if (!small) block(s, i % 2 ? p + 0.13 : q - 0.19, i % 2 ? p + 0.19 : q - 0.13, low + 0.9, low + 1.5, -deep + 0.13, SMOOTH, '', -deep + 0.09) }
}
/** The small carved door: a frame with ears, a ledge with two urns, the arms between two curls, a window over it. */
function portal(s: Shape, c: number, low: number) {
  const { half, top } = GATE.east; leaves(s, [c - half, c + half, DOWN, top], low, 0.5, top - 0.75)
  for (const [wide, out] of [[0.34, 0.12], [0.16, 0.19]] as const) { both((e) => { block(s, c + e * half, c + e * (half + wide), low, top, out, SMOOTH, 'kb'); block(s, c + e * (half + wide), c + e * (half + wide + 0.16), top - 0.5, top + wide, out, SMOOTH) }); block(s, c - half - wide, c + half + wide, top, top + wide, out, SMOOTH, 'kl') }
  block(s, c - 1.15, c + 1.15, top + 0.4, top + 0.66, 0.2, SMOOTH); moulding(s, c - 1.4, c + 1.4, [[0, top + 0.64], [0.24, top + 0.66], [0.3, top + 0.76], [0.46, top + 0.82], [0.5, top + 0.95], [0, top + 1]], SMOOTH); const v = top + 0.98
  both((e) => { block(s, c + e * 1.1 - 0.2, c + e * 1.1 + 0.2, v, v + 0.5, 0.38, SMOOTH); urn(s, c + e * 1.1, 0.2, v + 0.5, 0.2, SMOOTH); const line = [[0.42, 0], [0.9, 0], [0.84, 0.5], [0.62, 0.75], [0.56, 1.3], [0.42, 1.5]].map(([u, y]): Spot => [c + e * u, v + y]); slab(s, e > 0 ? line : line.reverse(), 0, 0.2, SMOOTH, false, 'k') })
  block(s, c - 0.45, c + 0.45, v, v + 1.7, 0.16, SMOOTH); carve(s, 'escudete', c, v + 0.9, 0.16, 1.05); pediment(s, c, v + 1.66, 0.72, 0.5, 0.34, SMOOTH, true)
  const o: Hole = [c - 0.6, c + 0.6, 28.45, UPPER_LIGHT[1]]; light(s, o, { deep: 0.35, side: SMOOTH, cols: 2, rows: [] }); block(s, o[0] - 0.2, o[1] + 0.2, o[2] - 0.14, o[2], 0.2, SMOOTH); for (const [p, q] of [[o[0] - 0.2, o[0]], [o[1], o[1] + 0.2]]) block(s, p, q, o[2], o[3] + 0.14, 0.08, SMOOTH, 'kb'); block(s, o[0], o[1], o[3], o[3] + 0.14, 0.08, SMOOTH, 'klr')
}
export function street(s: Shape, foot: Foot, long: number, low: Low, l: number, r: number) {
  const { bays, narrow, piers, door, gate } = foot, all: Spot[] = [...bays, ...narrow.map((c): Spot => [c, 0.7])], east = gate !== undefined && gate > 2.2, { half, top } = east ? GATE.east : GATE.west
  const holes: Hole[] = [...all.flatMap(([c, h]) => [show(c, h), upper(c, over(h))]), ...(door ? [door] : []), ...(gate ? [[gate - half, gate + half, DOWN, top] as Hole, [gate - 0.6, gate + 0.6, east ? 28.45 : UPPER_LIGHT[0], UPPER_LIGHT[1]] as Hole] : [])]
  plain(s, 0, long, DOWN, LEDGE[0] + 0.05, holes, GRANITE); for (const [c, h] of all) bay(s, c, h); piers.forEach(([a, b]) => pier(s, a, b, a ? 0 : l, b < long - 0.01 ? 0 : r))
  const gaps = (door ? [[door[0], door[1]]] : gate ? [[gate - half, gate + half]] : []) as Spot[]; let from = -l * 0.24; for (const [a, b] of [...gaps, [long + r * 0.24, 0] as Spot]) { block(s, from, a, DOWN, PLINTH - 0.1, 0.24, GRANITE, 'kb'); block(s, from, a, PLINTH - 0.1, PLINTH, 0.19, SMOOTH, 'k'); from = b }
  if (gate === undefined) return
  if (east) portal(s, gate, low(gate)); else { leaves(s, [gate - half, gate + half, DOWN, top], low(gate), 0.5, 25.2); both((e) => stack(s, gate + e * half + (e < 0 ? -0.43 : 0), gate + e * half + (e < 0 ? 0 : 0.43), PLINTH, ARCH[0], 0.1, GRANITE, GAP, 0.55)); fan(s, gate, half); const o: Hole = [gate - 0.6, gate + 0.6, ...UPPER_LIGHT]; light(s, o, { deep: 0.35, side: SMOOTH, cols: 2, rows: [] }); block(s, o[0] - 0.24, o[1] + 0.24, ARCH[1] + 0.02, UPPER_LIGHT[0], 0.14, SMOOTH); block(s, o[0] - 0.2, o[1] + 0.2, o[3], o[3] + 0.14, 0.08, SMOOTH, 'k') }
}
/** The beam over the pillars and the ledge on it, round all five fronts; on the map. */
export function ledge(s: Shape) {
  const [v0, v1] = LEDGE; s.stand(0, 0, 0); run(s, FOOTLINE, [[-0.1, v0 - 0.02], [0.1, v0], [0.1, v0 + 0.24], [0.17, v0 + 0.28], [0.17, v0 + 0.46], [0.24, v0 + 0.56], [0.06, v0 + 0.6], [0.06, v0 + 1.38], [0.18, v0 + 1.46], [0.26, v0 + 1.6], [0.6, v0 + 1.74], [0.66, v0 + 1.98], [0.78, v0 + 2.16], [0.78, v1 - 0.03], [-0.1, v1 + 0.03]], SMOOTH, false)
}
