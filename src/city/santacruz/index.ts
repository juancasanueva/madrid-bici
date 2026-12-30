/** The parish church of Santa Cruz on the Calle de Atocha: its tower with clock and bells, the front with the white doorway, nave, choir and the house behind them. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { body } from './body'
import { door } from './door'
import { front, LAMP, LAMPS } from './front'
import { at, CHURCH, HOUSES } from './places'
import { carved, on } from './plan'
import { tower } from './tower'

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; tower(s); front(s); door(s); body(s); on(s, 0, 0); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'cream', lit: true })) }
const lamp = (u: number, w: number, high: number, power = 0.42, reach = 12): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.8, 0.54] } }
export const parish: Thing = {
  name: 'Santa Cruz', holes: [], posts: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(CHURCH, ring)),
  // The two lanterns, a light in the pavement before the door that the white stone gives back.
  lamps: [...LAMPS.map((u) => lamp(u, 1.75, LAMP + 0.4)), lamp(0, 2.2, 1.6, 0.5, 14)],
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const santacruz: Thing[] = [parish]
