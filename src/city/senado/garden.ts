/** The garden of the Plaza de la Marina Española before the Senate: iron posts with balls on a low kerb of granite, crossed bars between them, a hedge of ivy at their feet, three gates that stand open; lamps along the paving, firs, benches of stone. */
import { small } from '../../core/small'
import { orb } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { hedge, leaf } from '../leafy'
import { lanterns } from '../oriente/lamps'
import { paint, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, SENATE } from './places'
import { BASE, IRON, on } from './plan'

type Ground = (x: number, z: number) => number
const KERB = paint([0.36, 0.352, 0.335], 'stone', { rough: 0.84 }), IVY = leaf([0.034, 0.076, 0.024], 0.45)
/** The fence in two stretches between the gates at both ends of the front and the one on the square; how high it stands on its kerb, how far apart its posts. */
export const FENCES: Spot[][] = [[[-3.95, 5.4], [-4.2, 11.4], [-2.4, 14.6], [0.6, 17.9], [30.7, 32.1]], [[35.9, 34.65], [62.6, 48], [74.4, 40.3], [83.2, 6.2]]], HIGH = 0.98, STEP = 1.95, CURB = 0.26
/** The lamps: where, how high the paving lies there over the pavement before the porch. */
export const LAMPS: [number, number, number][] = [[14.5, 9.3, -0.58], [41.2, 3, 0], [59.5, 9.3, 0.38], [72.5, 8.1, 0.73], [36.9, 21.5, 0.34], [63.4, 21, 0.82]]

/** One post: a pillar of iron with a collar and a ball. */
const post = (s: Shape, u: number, v: number, w: number) => { s.lathe([[0.075, v - 0.05], [0.075, v + 0.09], [0.048, v + 0.13], [0.043, v + HIGH - 0.13], [0.07, v + HIGH - 0.11], [0.07, v + HIGH - 0.05], [0.035, v + HIGH - 0.03]], small ? 5 : 9, IRON, u, w); orb(s, u, v + HIGH - 0.05, w, 0.082, IRON) }
function railings(s: Shape, ground: Ground) {
  on(s, 0, 0); const lift = (u: number, w: number) => ground(...at(u, w)) - BASE
  for (const line of FENCES) {
    run(s, line, [[-0.16, -0.4], [-0.16, CURB - 0.02], [-0.14, CURB], [0.14, CURB], [0.16, CURB - 0.02], [0.16, -0.4]].reverse() as Spot[], KERB, false, lift)
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP)), p = (k: number): Spot => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]
      for (let k = 0; k <= n; k++) { const [u, w] = p(k), v = lift(u, w) + CURB; if (k < n || i + 2 === line.length) post(s, u, v, w); if (k === n) break
        const [x, z] = p(k + 1), y = lift(x, z) + CURB, bar = (h0: number, h1: number, r: number) => s.bar([u, v + h0, w], [x, y + h1, z], r, r, IRON); bar(HIGH - 0.14, HIGH - 0.14, 0.05); bar(0.16, HIGH - 0.2, 0.03); bar(HIGH - 0.2, 0.16, 0.03); orb(s, (u + x) / 2, (v + y) / 2 + HIGH / 2 - 0.11, (w + z) / 2, 0.06, IRON) }
    }
  }
}
const inward = (line: Spot[], by: number): Spot[] => { const c: Spot = [40, 14]; return line.map(([u, w]) => { const l = Math.hypot(c[0] - u, c[1] - w); return [u + ((c[0] - u) / l) * by, w + ((c[1] - w) / l) * by] }) }
export const garden: Thing = {
  name: 'garden of the Senate', holes: [], lamps: [], posts: FENCES.flatMap((l) => fence(l.map((p) => at(...p)), 0.34)), room: FENCES.flatMap((l) => fence(l.map((p) => at(...p)), 0.9)),
  build(s, ground) { railings(s, ground); s.stand(0, 0, 0) },
  leafy(s, ground) { for (const line of FENCES) hedge(s, inward(line, 0.62).map((p) => at(...p)), (x, z) => ground(x, z) - 0.03, 0.78, 0.62, IVY, { step: small ? 1 : 0.5 }) },
}
export const lights: Thing[] = LAMPS.map(([u, w, v], i) => { const [x, z] = at(u, w); return lanterns(`lantern of the Senate ${i + 1}`, [{ x, z }], BASE + v, SENATE.turn) })
