/** Three houses in a row on the north side of the Calle de Alcalá: the old customs house, the Real Academia de Bellas Artes de San Fernando, the Casino de Madrid. */
import type { Lamp } from '../../light/lamps'
import type { Cloth, Flag } from '../flag'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { aduana, MAST, POLE } from './aduana'
import { ADUANA, spot, type House } from './places'
import { carved } from './plan'

type Tone = [number, number, number]
const MILD: Tone = [1, 0.84, 0.62]
/** One of them as the game wants it: what builds it, what is carved on it. */
function thing(name: string, house: House, put: (s: Shape) => void, of: (f: Omit<Figure, 'of' | 'lit'>) => Pick<Figure, 'of' | 'lit'>, more: Pick<Thing, 'lamps' | 'halos' | 'flags'>): Thing {
  let list: Figure[] = []; const build = (s: Shape) => { carved.list = []; put(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, ...of(f) })) }
  return { name, holes: [], posts: [], room: walled(house.axes, house.cut), build, figures: () => { if (!list.length) build(new Shape()); return list }, ...more }
}
const lamp = (house: House, u: number, w: number, high: number, power: number, reach: number, tone: Tone): Lamp => { const [x, z] = spot(house, u, w); return { x, z, high, power, reach, tone } }
/** A flag at the tip of a pole that is so high over the pavement, blown along the street and a little outwards. */
const flag = (house: House, u: number, v: number, w: number, long: number, cloth?: Cloth): Flag => { const [x, z] = spot(house, u, w); return { x, y: house.foot + v - 0.1, z, way: [0.36, 0.93], long, cloth } }

export const customs = thing('Real Casa de la Aduana', ADUANA, aduana, () => ({ of: 'weathered', lit: true }), { lamps: [-17.08, 0, 17.08].map((u) => lamp(ADUANA, u, 1.6, 3.6, 0.3, 13, MILD)), flags: () => [flag(ADUANA, MAST[0], POLE, MAST[1], 2.4)] })
export const row: Thing[] = [customs]
