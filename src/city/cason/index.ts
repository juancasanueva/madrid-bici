/** The Casón del Buen Retiro at the head of the Calle de Felipe IV: a loggia of four fluted columns towards the Academia, arches and columns towards the Retiro, brick along the sides, roofs of zinc. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { walled } from '../villa'
import { east, from, STEPS } from './east'
import { monument } from './monument'
import { at, CASON, HOUSES } from './places'
import { carved, on } from './plan'
import { roofs } from './roofs'
import { sides } from './sides'
import { flying, west } from './west'

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; west(s); sides(s); east(s); roofs(s); on(s, 0, 0); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'cream', lit: true })) }
const lamp = ([u, w]: Spot, high: number, power: number, reach = 14): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.82, 0.58] } }
/** The steps towards the Retiro: nobody rides up them. */
export const PLATFORM: Spot[] = (() => { const u = STEPS.half + STEPS.many * STEPS.deep - 0.2, w = STEPS.out + STEPS.many * STEPS.deep - 0.2; return [from(-u, w), from(u, w), from(u, 0), from(-u, 0)] })()
export const ballroom: Thing = {
  name: 'Casón del Buen Retiro', holes: [], posts: [], shut: [PLATFORM.map((p) => at(...p))], room: Object.values(HOUSES).flatMap(({ ring }) => walled(CASON, ring as Spot[])),
  // Light in the loggia and at the foot of both wings; before the arches, in the loggia over them.
  lamps: [lamp([0, -7], 8.5, 0.7, 13), lamp([-9.5, 2.4], 2.6, 0.45), lamp([9.5, 2.4], 2.6, 0.45), ...[-3.8, 3.8].map((u) => lamp(from(u, 1.6), 3.4, 0.55)), lamp(from(0, -1.4), 10.6, 0.5, 11)],
  flags: () => [flying], build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const cason: Thing[] = [ballroom, monument]
