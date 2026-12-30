/** What of Santa Cruz lies behind its front: the sides of the front over the roofs beside it, nave, aisles, arms and choir under sheets of zinc, the low house on the Calle de Santo Tomás. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { own } from '../espana/houses/plan'
import { lid, run } from '../espana/mould'
import { DARK as UNLIT, moulding, pane, plain } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { light } from '../villa/brickwork'
import { FRONT, railing, SHOULDER } from './front'
import { HOUSES } from './places'
import { arcade, block, BRICK, DEEP, GRANITE, gothic, LANE, on, opened, pointed, RED, roll, STONE, wall, WHITE, ZINC } from './plan'
import { TOWER } from './tower'

/** The ridges of nave and arms, the top of the half round roof over the choir. */
export const RIDGE = 20.6, LEAN = 11.6

/** Sheets of zinc over a slope, ribs along their seams. */
function sheets(s: Shape, a: P3, b: P3, c: P3, d: P3, gap = small ? 2.4 : 0.8) {
  s.flat([a, b, c, d], ZINC); const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / gap)), mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 0.03, p[2] + (q[2] - p[2]) * t]
  for (let i = 1; i < n; i++) s.bar(mix(a, b, i / n), mix(d, c, i / n), 0.05, 0.06, ZINC)
}
/** The front seen from the side and from behind: brick over the roofs of its neighbours, the roof between railing and tower. */
function flanks(s: Shape) {
  const [l, r, br, bl] = HOUSES.front.ring as Spot[], F = FRONT, H = TOWER.half
  for (const [a, b] of [[r, br], [br, bl], [bl, l]]) { const n = wall(s, a, b); quad(s, 0, n, DEEP, F.ledge, 0, BRICK); arcade(s, 0, n, 19.25, 20.1, Math.round(n / 0.45), 0.12); moulding(s, 0, n, [[0, 20.42], [0.18, 20.44], [0.26, 20.52], [0.26, F.ledge], [0, F.ledge + 0.03]], WHITE); railing(s, 0, n, F.ledge + 0.02, F.rail, 0.06) }
  on(s, 0, 0); const t = TOWER.half + 0.1, deep = TOWER.w - TOWER.half + 0.2; for (const line of [[l, [-t, 0], [-t, bl[1]], bl], [[t, 0], r, br, [t, br[1]]], [[-t, deep], [t, deep], [t, br[1]], [-t, bl[1]]]] as Spot[][]) lid(s, line, F.ledge + 0.04, ZINC)
  // Behind the shoulders the tower stands on a square block.
  const w0 = -0.9, w1 = TOWER.w - H, u = SHOULDER.to - 0.2; for (const e of [-1, 1]) { const n = wall(s, e > 0 ? [u, w0] : [-u, w1], e > 0 ? [u, w1] : [-u, w0]); quad(s, 0, n, F.ledge, SHOULDER.top - 0.1, 0, BRICK) } const n = wall(s, [u, w1], [-u, w1]); quad(s, 0, n, F.ledge, SHOULDER.top - 0.1, 0, BRICK)
  on(s, 0, 0); for (const e of [-1, 1]) { const q: P3[] = [[e * H, SHOULDER.slope, w1], [e * H, SHOULDER.slope, w0], [e * (u + 0.2), SHOULDER.top - 0.1, w0], [e * (u + 0.2), SHOULDER.top - 0.1, w1]]; s.flat(e > 0 ? q : q.reverse(), ZINC) } s.flat([[H, SHOULDER.slope, w1], [u, SHOULDER.top - 0.1, w1], [-u, SHOULDER.top - 0.1, w1], [-H, SHOULDER.slope, w1]], ZINC)
}
function roofs(s: Shape) {
  const N = HOUSES.nave.eaves, [n0, n1, n2, n3] = HOUSES.nave.ring as Spot[], c = -0.1, back = -37.85
  for (const [a, b] of [[n1, n2], [n3, n0]]) { const l = wall(s, a, b); const many = 4; for (let i = 0; i < many; i++) { const m = ((i + 0.5) * l) / many; opened(s, m - l / many / 2, m + l / many / 2, 8.6, N, 0, gothic(m, 0.6, 12, 14, 15.2), 0.3, BRICK, STONE); pane(s, [m - 0.65, m + 0.65, 12, 15.2], -0.28, UNLIT) } moulding(s, 0, l, [[0, N - 0.5], [0.12, N - 0.46], [0.12, N - 0.3], [0.26, N - 0.18], [0.3, N], [-0.1, N + 0.02]], RED) }
  // The aisles lean against the nave.
  for (const { ring, eaves } of [HOUSES.left, HOUSES.right]) { const q = ring as Spot[], left = q[0][0] < 0, [a, b] = left ? [q[3], q[0]] : [q[1], q[2]], [x, y] = left ? [q[2], q[1]] : [q[0], q[3]]; const l = wall(s, a, b); quad(s, 0, l, LANE, eaves, 0, BRICK); moulding(s, 0, l, [[0, eaves - 0.4], [0.12, eaves - 0.36], [0.26, eaves - 0.12], [0.3, eaves], [0, eaves + 0.02]], RED); on(s, 0, 0); left ? sheets(s, [a[0] - 0.3, eaves, a[1]], [b[0] - 0.3, eaves, b[1]], [y[0], LEAN, y[1]], [x[0], LEAN, x[1]]) : sheets(s, [a[0] + 0.3, eaves, a[1]], [b[0] + 0.3, eaves, b[1]], [y[0], LEAN, y[1]], [x[0], LEAN, x[1]]) }
  on(s, 0, 0); sheets(s, [n1[0] + 0.35, N, n1[1]], [n2[0] + 0.35, N, back], [c, RIDGE, back], [c, RIDGE, n1[1] + 0.2]); sheets(s, [n3[0] - 0.35, N, back], [n0[0] - 0.35, N, n0[1]], [c, RIDGE, n0[1] + 0.2], [c, RIDGE, back])
  // The arms of the cross, a gable at either end with a round window.
  const A = HOUSES.arms.ring as Spot[]; A.forEach((p, i) => { const q = A[(i + 1) % 4], l = wall(s, p, q); quad(s, 0, l, i === 1 || i === 3 ? LANE : 8, N, 0, BRICK); if (i === 1 || i === 3) { s.flat([[0, N, 0], [l, N, 0], [l / 2, RIDGE - 0.05, 0]], BRICK); const n = fine(20); s.flat(Array.from({ length: n }, (_, k): P3 => { const a = (k / n) * Math.PI * 2; return [l / 2 + Math.cos(a) * 1.3, 14.2 + Math.sin(a) * 1.3, 0.02] }), GRANITE); roll(s, Array.from({ length: n + 1 }, (_, k): Spot => { const a = (k / n) * Math.PI * 2; return [l / 2 + Math.cos(a) * 1.35, 14.2 + Math.sin(a) * 1.35] }), 0.04, 0.14, WHITE) } else moulding(s, 0, l, [[0, N - 0.5], [0.12, N - 0.46], [0.12, N - 0.3], [0.26, N - 0.18], [0.3, N], [-0.1, N + 0.02]], RED) })
  on(s, 0, 0); const [a0, a1, a2, a3] = A; sheets(s, [a0[0] - 0.1, N, a0[1] + 0.35], [a1[0] + 0.1, N, a1[1] + 0.35], [a1[0] + 0.1, RIDGE, back], [a0[0] - 0.1, RIDGE, back]); sheets(s, [a2[0] + 0.1, N, a2[1] - 0.35], [a3[0] - 0.1, N, a3[1] - 0.35], [a3[0] - 0.1, RIDGE, back], [a2[0] + 0.1, RIDGE, back])
  // The choir: many sides, its roof runs together against the arms.
  const C = HOUSES.choir.ring as Spot[], E = HOUSES.choir.eaves, line = C.slice(1); line.slice(0, -1).forEach((p, i) => { const l = wall(s, p, line[i + 1]), m = l / 2; opened(s, 0, l, LANE, E, 0, gothic(m, 0.55, 9.4, 12.2, 13.3), 0.3, BRICK, STONE); quad(s, m - 0.6, m + 0.6, 9.3, 13.4, -0.29, GRANITE); roll(s, pointed(m, 0.62, 12.2, 13.42, fine(10)), 0.03, 0.08, WHITE) })
  wall(s, C[5], C[0]); quad(s, 0, Math.hypot(C[0][0] - C[5][0], C[0][1] - C[5][1]), LANE, E, 0, BRICK); on(s, 0, 0); run(s, C, [[0, E - 0.4], [0.12, E - 0.36], [0.28, E - 0.1], [0.32, E], [-0.2, E + 0.02]], RED, true); const tip: P3 = [-0.75, 18.6, -46.6]; for (let i = 1; i + 1 < C.length; i++) s.flat([[C[i][0] * 1.03, E, C[i][1] - 0.2], [C[i + 1][0] * 1.03, E, C[i + 1][1] - 0.2], tip], ZINC)
  s.flat([[C[0][0], E, C[0][1]], [C[5][0], E, C[5][1]], tip, [C[0][0], 18.6, C[0][1]]].reverse() as P3[], ZINC); s.flat([[C[0][0] - 0.2, E, C[0][1]], [-0.75, 18.6, C[0][1]], tip, [C[5][0] - 0.2, E, C[5][1] - 0.1]].reverse() as P3[], ZINC); s.flat([[C[1][0] + 0.2, E, C[1][1]], [C[2][0] + 0.2, E, C[2][1] - 0.1], tip, [-0.75, 18.6, C[1][1]]], ZINC)
}
/** The house of the parish on the Calle de Santo Tomás: brick over granite, two rows of windows in frames of stone, as plain as the street. */
function house(s: Shape) {
  const { ring, eaves } = HOUSES.house, R = ring as Spot[]
  for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) {
    const l = wall(s, R[i], R[j]), street = i === 1, many = street ? 5 : 1, foot = -1.7, holes: number[][] = []; for (let k = 0; k < many; k++) { const m = ((k + 0.5) * l) / many; if (street && k === 2) { holes.push([m - 0.75, m + 0.75, 3.7, 5.9]); holes.push([m - 0.85, m + 0.85, foot - 1.4, 1.1]) } else if (street) holes.push([m - 0.55, m + 0.55, 3.7, 5.9], [m - 0.55, m + 0.55, -0.9, 1.4]) }
    plain(s, 0, l, LANE, eaves, holes, BRICK); holes.forEach((h, k) => { light(s, h, own(641, k), { deep: 0.3, stone: STONE, cage: h[2] < 1 && h[1] - h[0] < 1.3 }); for (const [a, b, c, d] of [[h[0] - 0.18, h[1] + 0.18, h[3], h[3] + 0.24], [h[0] - 0.18, h[0], h[2], h[3]], [h[1], h[1] + 0.18, h[2], h[3]], [h[0] - 0.22, h[1] + 0.22, h[2] - 0.16, h[2]]]) block(s, a, b, c, d, 0.06, STONE) })
    const m = l / 2, door: Spot = street ? [m - 1.05, m + 1.05] : [l, l]; for (const [a, b] of [[0, door[0]], [door[1], l]]) if (b - a > 0.1) s.box(a, LANE, 0, b, foot, 0.1, GRANITE, 'kb').box(a, foot, 0, b, foot + 0.14, 0.15, STONE, 'k'); block(s, 0, l, 2.5, 2.7, 0.1, STONE); arcade(s, 0, l, eaves - 0.95, eaves - 0.35, Math.round(l / 0.42), 0.09); moulding(s, 0, l, [[0, eaves - 0.35], [0.14, eaves - 0.3], [0.28, eaves - 0.1], [0.34, eaves], [0, eaves + 0.05]], STONE, 1, 1)
  }
  on(s, 0, 0); lid(s, R, eaves + 0.04, ZINC); block(s, 11.9, 12.3, eaves, eaves + 0.1, -44, RED)
}
export function body(s: Shape) { flanks(s); roofs(s); house(s); on(s, 0, 0) }
