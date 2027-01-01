/** The church of San Manuel y San Benito on the Calle de Alcalá, across from the Retiro. */
import type { Lamp } from '../../light/lamps'
import type { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { walled } from '../villa'
import { dome } from './dome'
import { at, HOUSES, MANUEL } from './places'
import { tower } from './tower'
import { DOORS, walls } from './walls'
import { garden } from './yard'

const lamp = (u: number, w: number, high: number, power: number, reach = 14): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.84, 0.62] } }
const build = (s: Shape) => { walls(s); dome(s); tower(s); s.stand(0, 0, 0) }
export const church: Thing = {
  name: 'San Manuel y San Benito', holes: [], posts: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(MANUEL, ring as Spot[])),
  // One under the arch of each door.
  lamps: DOORS.map(([a, b]) => lamp((a[0] + b[0]) / 2 + Math.sign(a[0] + b[0]) * 0.55, (a[1] + b[1]) / 2 + 0.85, 4.4, 0.34)),
  build,
}
export const manuel: Thing[] = [church, garden]
