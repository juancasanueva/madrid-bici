/** Over the Casa de Correos: two slopes of red tiles that meet in a ridge all the way round, and the court between them under a roof of glass. */
import { small } from '../../core/small'
import { grown, lid, run } from '../espana/mould'
import { paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { COURT, CUT } from './places'
import { IRON, TILE, ZINC } from './plan'

const PANES = paint([0.13, 0.15, 0.155], 'plain', { rough: 0.2, metal: 0.25 }), CORNERS: Spot[] = [[-76.15, 165.15], [-143.5, 172.9], [-138.65, 221.95], [-70.45, 214.5]]
export const EAVES = 25.55, RIDGE = 28.4
/** On the map. */
export function roofs(s: Shape) {
  s.stand(0, 0, 0); lid(s, grown(CUT, 0.45), EAVES - 0.1, ZINC); run(s, CORNERS, [[-0.5, EAVES], [-7.1, RIDGE], [-13.9, EAVES + 0.25]], TILE); run(s, CORNERS, [[-6.95, RIDGE - 0.02], [-7.1, RIDGE + 0.08], [-7.25, RIDGE - 0.02]], TILE)
  const glass = grown(COURT, 0.1), n = small ? 8 : 16; run(s, glass, [[0, EAVES], [0, EAVES + 0.7], [-0.05, EAVES + 0.75]], ZINC); run(s, glass, [[0, EAVES + 0.72], [-10.6, EAVES + 2.6]], PANES)
  const [a, b, c, d] = glass, on = (p: Spot, q: Spot, t: number): Spot => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
  for (let i = 1; i < n; i++) { const t = i / n, [p, q] = [on(a, b, t), on(d, c, t)], far = Math.min(1, Math.min(t, 1 - t) * 2 * (Math.hypot(b[0] - a[0], b[1] - a[1]) / 21.6)) / 2; for (const [u, v] of [[p, q], [q, p]]) { const m = on(u, v, far); s.bar([u[0], EAVES + 0.76, u[1]], [m[0], EAVES + 0.76 + far * 2 * 1.84, m[1]], 0.07, 0.07, IRON) } }
}
