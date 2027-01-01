/** The Palacio del Marqués de Salamanca on the Paseo de Recoletos, with its garden. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { walled } from '../villa'
import { ARCH, front, MAST, MIDST, POLE } from './front'
import { garden } from './garden'
import { at, HOUSES, SALAMANCA } from './places'
import { BASE, carved } from './plan'
import { wings } from './wings'
export { garden }

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; front(s); wings(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'white', lit: 'ledge' })) }
const lamp = (u: number, w: number, high: number, power: number, reach = 14): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.84, 0.62] } }, [x, z] = at(...MAST)
export const palace: Thing = {
  name: 'Palacio del Marqués de Salamanca', holes: [], posts: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(SALAMANCA, ring as Spot[])),
  // One in each arch of the porch, two that light the front from the drive, one before either wing.
  lamps: [...ARCH.at.map((c) => lamp(c, MIDST.out - 0.2, 3.9, 0.34, 10)), ...[-13.4, 13.4].map((u) => lamp(u, 2.6, 7.4, 0.3, 16)), lamp(36.9, 16, 7.4, 0.26), lamp(-34.5, 15, 7.4, 0.26)],
  flags: () => [{ x, y: BASE + POLE - 0.15, z, way: [-0.78, 0.62], long: 2.7 }],
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const salamanca: Thing[] = [palace, garden]
