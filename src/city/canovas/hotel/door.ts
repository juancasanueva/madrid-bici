/** The great door in the north-western corner, two leaves of black iron with gilt between piers of ashlar, and the roof over it: black, swung out in a bow, three white lines about its edge, small lamps on its underside. */
import { small } from '../../../core/small'
import { lid, run } from '../../espana/mould'
import { glazed, LIVELY, moulding, plain, reveal } from '../../oriente/opera/plan'
import { lantern } from '../../oriente/lamps'
import { paint, type P3, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { joints } from './fronts'
import { BLACK, carve, DEEP, GOLD, GRANITE, GREY, LEAD, LOW, WALL, WHITE, type Bay } from './plan'

/** Half as wide as the door, and its head. The roof over it: from, to. */
export const WIDE = 1.55, HEAD = 3.25, ROOF = [3.72, 4.34] as const
const LINE = paint([0.72, 0.71, 0.68], 'plain', { rough: 0.4 }), BULB = paint([1, 0.86, 0.62], 'lamp', { glow: 2.2 })

/** Its edge, seen from the axis of the corner: turned by a, so far out. */
const edge = (a: number) => 5.75 + 3 * Math.exp(-((a / 0.52) ** 4))
/** Places along the edge from left to right; k: that much nearer to the wall. The middle of the door is 0, the face of the wall lies `front` before the axis. */
const along = (front: number, k = 0, n = small ? 22 : 44): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n - 0.5) * 2.9, r = edge(a) - k; return [Math.sin(a) * r, Math.cos(a) * r - front] })

function leaves(s: Shape, c: number, foot: number) {
  const w = -0.62, top = HEAD - 0.02
  glazed(s, [c - WIDE, c + WIDE, foot, top], w - 0.06, LIVELY, 2, [], 0.09, BLACK)
  for (const e of [-1, 1]) {
    const m = c + (e * WIDE) / 2, half = WIDE / 2 - 0.1
    s.box(m - half, foot, w, m + half, foot + 0.62, w + 0.06, BLACK, 'k'); if (small) continue
    // A meander of gilt bars about a wreath.
    for (const [a, b, y0, y1] of [[-1, 1, 0.2, 0.225], [-1, 1, 0.93, 0.955], [-1, -0.92, 0.2, 0.95], [0.92, 1, 0.2, 0.95], [-0.6, 0.6, 0.3, 0.315], [-0.6, 0.6, 0.83, 0.845], [-0.6, -0.54, 0.3, 0.84], [0.54, 0.6, 0.3, 0.84], [-0.04, 0.04, 0.22, 0.42], [-0.04, 0.04, 0.72, 0.94]]) s.box(m + a * half, foot + y0 * (top - foot), w, m + b * half, foot + y1 * (top - foot), w + 0.045, BLACK, 'k')
    s.tube(Array.from({ length: 13 }, (_, i): P3 => { const a = (i / 12) * Math.PI * 2; return [m + Math.cos(a) * 0.24, foot + 0.57 * (top - foot) + Math.sin(a) * 0.32, w + 0.07] }), 0.035, GOLD, 5)
    for (const y of [0.1, 0.21, 0.37, 0.77, 0.94]) for (const d of [-0.92, 0, 0.92]) s.box(m + d * half - 0.045, foot + y * (top - foot) - 0.045, w + 0.03, m + d * half + 0.045, foot + y * (top - foot) + 0.045, w + 0.075, GOLD, 'k')
  }
}
/** The ground floor of the flat face: u from the left end of the wall. ground: how high the pavement lies before it. */
export function portal(s: Shape, { at: c, from, to }: Bay, ground: number) {
  const foot = ground + 0.3, hole = [c - WIDE, c + WIDE, foot, HEAD], grey = 1.55
  plain(s, from, to, DEEP, LOW, [hole], WALL); reveal(s, hole, 0, 0.68, WHITE); leaves(s, c, foot)
  for (const [a, b] of [[from, c - WIDE], [c + WIDE, to]]) { moulding(s, a, b, [[0.2, DEEP], [0.2, ground + 0.62], [0.14, ground + 0.7], [0.14, grey], [0.22, grey + 0.08], [0.22, grey + 0.24], [0, grey + 0.3]], GREY, 0, 0, 'lr'); joints(s, a, b, grey + 0.3, 3.6) }
  // Two steps.
  for (const [i, k] of [[0, 0.42], [1, 0.84]]) s.box(c - WIDE - 0.5 - k * 0.5, ground - 0.4, -0.7, c + WIDE + 0.5 + k * 0.5, foot - 0.15 * i, k, GRANITE, 'kb')
  // Over the roof: scrolls that carry the balcony, a shield with garlands between them.
  for (const e of [-1, 1]) { carve(s, 'ancon', c + e * 1.35, LOW - 0.02, 0.02, 0.98); carve(s, 'drop', c + e * 1.35, LOW - 2.2, 0.04, 0.42) }
  carve(s, 'escut', c, 6.05, 0.04, 1.35); carve(s, 'swag', c, LOW - 0.4, 0.06, 0.5); for (const e of [-1, 1]) carve(s, 'drop', c + e * 0.86, 6.8, 0.04, 0.8)
  for (const e of [-1, 1]) {
    // An arm of black iron with gilt leaves, and the lantern that hangs from it.
    const u = c + e * (WIDE + 0.3), line: P3[] = [[u, 1.95, 0.16], [u, 2.5, 0.2], [u, 3, 0.42], [u, 3.4, 0.86], [u, 3.6, 1.5]]
    s.box(u - 0.05, 1.8, 0, u + 0.05, ROOF[0], 0.1, BLACK, 'k'); s.tube(line, [0.05, 0.05, 0.055, 0.055, 0.04], BLACK, 5); if (!small) { s.tube([[u, 2.6, 0.32], [u, 2.95, 0.6], [u, 3.3, 0.72], [u, 3.42, 0.5], [u, 3.26, 0.4]], [0.03, 0.05, 0.06, 0.05, 0.025], GOLD, 5); s.tube([[u, 3.1, 0.95], [u, 3.38, 1.2], [u, 3.58, 1.1]], [0.03, 0.05, 0.03], GOLD, 5) }
    s.box(u - 0.012, 3.1, 1.34, u + 0.012, 3.62, 1.364, BLACK, 'tb'); lantern(s, u, 2.42, 1.352, 0.72)
  }
}
/** The roof over the door. front: how far the face of the wall lies before the axis of the corner. */
export function canopy(s: Shape, front: number) {
  const [v0, v1] = ROOF, line = along(front), back: Spot[] = along(front, 0, small ? 8 : 16).map(([u, w]): Spot => { const a = Math.atan2(u, w + front); return [Math.sin(a) * 4.4, Math.cos(a) * 4.4 - front] }).reverse(), all = [...line, ...back]
  run(s, line, [[-0.14, v0], [0, v0], [0, v1 - 0.06], [-0.05, v1], [-0.2, v1 + 0.02]], BLACK, false); lid(s, all, v0 + 0.002, BLACK, true); lid(s, all, v1 - 0.02, LEAD)
  for (const v of [v0 + 0.1, v0 + 0.24, v0 + 0.38]) run(s, line, [[0, v], [0.014, v], [0.014, v + 0.07], [0, v + 0.07]], LINE, false)
  for (const [k, n] of [[0.7, 11], [1.5, 8], [2.3, 5]]) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n - 0.5) * 0.98, r = edge(a) - k, u = Math.sin(a) * r, w = Math.cos(a) * r - front; s.box(u - 0.05, v0 - 0.02, w - 0.05, u + 0.05, v0 + 0.01, w + 0.05, BULB, 't') }
}
