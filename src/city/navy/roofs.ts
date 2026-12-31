/** The flat roofs of the Navy headquarters behind their merlons, the low storeys on the pavilions and on the middle, and the plain one that was set back on top of it all. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { barred } from '../encarnacion/plan'
import { lid, oblong, run } from '../espana/mould'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { HOUSES } from './places'
import { DARK, EAVES, MIDDLE, on, PLASTER, PLUM, ROOF, SHADED, STEP, STONE, TOP, wall } from './plan'

/** The storey set back on the roof: its outline, how high it goes. */
export const BACK: Spot[] = [[-38.6, -9.6], [38.9, -9.6], [40.4, -36.4], [-39.7, -29.6]], HIGH = 37.4

export function roofs(s: Shape) {
  on(s, 0, 0); lid(s, HOUSES.house.ring, EAVES[1], ROOF)
  for (const { ring } of [HOUSES.northwest, HOUSES.southwest, HOUSES.northeast, HOUSES.southeast]) { run(s, ring, [[0, EAVES[1] - 0.3], [0, TOP - 0.3]], STONE); lid(s, ring, TOP - 0.3, ROOF) }
  // The middle, back to behind the tower.
  const mid = oblong(-MIDDLE, MIDDLE, -8.6, STEP); run(s, mid, [[0, EAVES[1] - 0.3], [0, 36.9]], STONE); lid(s, mid, 36.9, ROOF)
  // Set back behind the edge: cream plaster, white blinds, a dark edge to its roof.
  run(s, BACK, [[0, EAVES[1]], [0, HIGH - 0.5]], PLASTER); run(s, BACK, [[0.5, HIGH - 0.5], [0.5, HIGH], [0, HIGH + 0.02]], PLUM); run(s, BACK, [[0, HIGH - 0.52], [0.5, HIGH - 0.5]], SHADED); lid(s, BACK, HIGH, ROOF)
  if (!small) for (let k = 0; k < 4; k++) { const long = wall(s, BACK[k], BACK[(k + 1) % 4]); if (k === 2) continue; const from = k ? [k === 1 ? 0 : 0, long] : [0, long]; for (let u = from[0] + 3; u < from[1] - 2; u += 4.35) { const U = k ? 99 : BACK[0][0] + u; if (Math.abs(U) < MIDDLE + 1.5) continue; quad(s, u - 1, u + 1, 35, 36.3, 0.02, DARK); barred(s, [u - 1, u + 1, 35, 36.3], 0.05, 1) } }
}
