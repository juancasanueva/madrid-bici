/** The railing of the park along the Calle de Alfonso XII, from the Plaza de la Independencia to the edge of the map, with the Puerta de Murillo in it; the same bars as there. */
import { small } from '../../core/small'
import { leaf, type Stone } from '../alcala/retiro/gate'
import { stretch, STRETCH } from '../alcala/retiro/railing'
import { RAILING } from '../alcala/places'
import { grown, lid, oblong, run } from '../espana/mould'
import { divided, fence, turned, type Spot, type Thing } from '../thing'
import { CORNERS } from './felipe'
import { FELIPE, MURILLO, SPAIN } from './places'
import { at, ball, LIT, SMOOTH } from './plan'
import { ENDS } from './spain'

const [N, S] = [turned(MURILLO, -4.3, 0), turned(MURILLO, 4.3, 0)]
/** From one gate to the next, from north to south, as the street map has them. */
export const LINES: Spot[][] = [
  [RAILING[0][0] as Spot, [1163.7, 147], [1165.5, 149.4], [1168, 151.4], [1171.5, 152.5], ENDS[0]],
  [ENDS[1], [1173.6, 181.2], [1171.8, 182], [1166.9, 185.5], [1163.2, 190.2], [1161, 195.6], [1163.2, 302.7], CORNERS[0]],
  [CORNERS[1], [1164, 343.4], [1167.9, 469.8], N],
  [S, [1176.8, 898]],
]
/** Nearer than this to a gate it is built of finer pieces. */
const NEAR = 42
const pieces = LINES.flatMap((line) => { const p = divided(line, STRETCH); return p.slice(1).map((b, i): [Spot, Spot] => [p[i], b]) })
const close = ([x, z]: Spot) => [SPAIN, FELIPE].some((g) => Math.hypot(g.x - x, g.z - z) < NEAR)
/** How many leaves that gate has: hinge, which way it lies. */
const LEAVES = [[-3.66, 0.02], [3.66, Math.PI - 0.02], [-1.05, -Math.PI / 2 + 0.06], [1.05, -Math.PI / 2 - 0.05]] as const, STONE: Stone = LIT

export const railing: Thing = {
  name: 'railing of the Calle de Alfonso XII', holes: [], lamps: [],
  posts: [...LINES.flatMap((line) => fence(line, 0.28)), ...[-4, -1.35, 1.35, 4].map((u) => { const [x, z] = turned(MURILLO, u, 0); return { x, z, r: 0.45 } }), ...[-1, 1].flatMap((e) => fence([turned(MURILLO, e * 3.6, 0), turned(MURILLO, e * 1.7, 0)], 0.2))],
  room: [{ x: MURILLO.x - 1, z: MURILLO.z, r: 3.5 }, ...LINES.flatMap((line) => fence(line, 0.7))],
  build(s, ground) {
    for (const [a, b] of pieces) { const f = !small && close(a); stretch(s, a, b, ground, f, f ? 0.125 : small ? 0.42 : 0.25) }
    // The Puerta de Murillo: pillars of granite with a ball on each, the leaves in the middle open.
    for (const u of [-4, -1.35, 1.35, 4]) {
      at(s, ground, ...turned(MURILLO, u, 0), MURILLO.turn); const half = Math.abs(u) > 2 ? 0.42 : 0.34, high = Math.abs(u) > 2 ? 3.9 : 4.2, line = oblong(-half, half, -half, half)
      run(s, line, [[0.06, -0.6], [0.06, 0.55], [0, 0.62], [0, high - 0.5], [0.05, high - 0.45], [0.05, high - 0.38], [0, high - 0.35], [0, high - 0.25], [0.12, high - 0.13], [0.12, high - 0.03], [0.06, high]], STONE.rough); lid(s, grown(line, 0.06), high, SMOOTH); s.lathe([[0.2, high], [0.12, high + 0.06], [0.14, high + 0.1]], 10, SMOOTH); ball(s, 0, high + 0.34, 0, 0.27, SMOOTH, 14)
    }
    for (const [u, turn] of LEAVES) { at(s, ground, ...turned(MURILLO, u, 0), MURILLO.turn + turn); leaf(s, Math.abs(u) > 2 ? 1.94 : 1, 3.2) }
    s.stand(0, 0, 0)
  },
}
