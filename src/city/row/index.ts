/** Three houses in a row on the north side of the Calle de Alcalá: the old customs house, the Real Academia de Bellas Artes de San Fernando, the Casino de Madrid. */
import type { Lamp } from '../../light/lamps'
import type { Cloth, Flag } from '../flag'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Halo, Thing } from '../thing'
import { walled } from '../villa'
import { aduana, MAST, POLE } from './aduana'
import { BAYS, casino, PIERS, POST, SCONCE } from './casino'
import { fernando, MASTS, MIDST as DOORWAY } from './fernando'
import { ADUANA, CASINO, FERNANDO, spot, type House } from './places'
import { carved } from './plan'
import { MAST as STAFF, MIDST, tower } from './tower'

type Tone = [number, number, number]
const WARM: Tone = [1, 0.74, 0.44], MILD: Tone = [1, 0.84, 0.62]
/** One of them as the game wants it: what builds it, what is carved on it. */
function thing(name: string, house: House, put: (s: Shape) => void, of: (f: Omit<Figure, 'of' | 'lit'>) => Pick<Figure, 'of' | 'lit'>, more: Pick<Thing, 'lamps' | 'halos' | 'flags'>): Thing {
  let list: Figure[] = []; const build = (s: Shape) => { carved.list = []; put(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, ...of(f) })) }
  return { name, holes: [], posts: [], room: walled(house.axes, house.cut), build, figures: () => { if (!list.length) build(new Shape()); return list }, ...more }
}
const lamp = (house: House, u: number, w: number, high: number, power: number, reach: number, tone: Tone): Lamp => { const [x, z] = spot(house, u, w); return { x, z, high, power, reach, tone } }
const halo = (house: House, u: number, v: number, w: number, r: number, tone: Tone): Halo => { const [x, z] = spot(house, u, w); return { x, y: house.foot + v, z, r, tone } }
/** A flag at the tip of a pole that is so high over the pavement, blown along the street and a little outwards. */
const flag = (house: House, u: number, v: number, w: number, long: number, cloth?: Cloth): Flag => { const [x, z] = spot(house, u, w); return { x, y: house.foot + v - 0.1, z, way: [0.36, 0.93], long, cloth } }
/** Red with seven white stars, four over three: the flag of the region. */
const STARS = [0.2, 0.4, 0.6, 0.8].map((u) => [u, 0.64]).concat([0.3, 0.5, 0.7].map((u) => [u, 0.36]))
export const region: Cloth = (u, v) => STARS.some(([a, b]) => { const [x, y] = [(u - a) * 1.5, v - b], q = Math.atan2(x, y), t = Math.abs(((q / (Math.PI * 2)) * 5 + 10.5) % 1 - 0.5) * 2; return Math.hypot(x, y) < 0.115 - 0.068 * t }) ? [0.8, 0.79, 0.76] : [0.5, 0.012, 0.03]

export const customs = thing('Real Casa de la Aduana', ADUANA, aduana, () => ({ of: 'weathered', lit: true }), { lamps: [-17.08, 0, 17.08].map((u) => lamp(ADUANA, u, 1.6, 3.6, 0.3, 13, MILD)), flags: () => [flag(ADUANA, MAST[0], POLE, MAST[1], 2.4)] })
export const academy = thing('Real Academia de Bellas Artes de San Fernando', FERNANDO, fernando, () => ({ of: 'umber', lit: true }), { lamps: [lamp(FERNANDO, DOORWAY, 1.8, 4.4, 0.4, 12, MILD)], flags: () => MASTS.map(({ u, to: [v, w] }, i) => flag(FERNANDO, u, v, w, 2, i ? region : undefined)) })
/** Its lanterns in the arches, beside the gate and between the windows, its globes on the roof. */
export const club = thing('Casino de Madrid', CASINO, (s) => { casino(s); tower(s) }, () => ({ of: 'chalk', lit: 'ledge' }), {
  lamps: [...[BAYS[0], BAYS[2], BAYS[4]].map((u) => lamp(CASINO, u, 1.5, 3.9, 0.42, 12, WARM)), lamp(CASINO, MIDST, 1.7, 4.2, 0.55, 14, WARM)],
  halos: [...PIERS.slice(1, -1).map((u) => halo(CASINO, u, SCONCE.v - 0.3, SCONCE.w, 0.4, WARM)), ...[-1, 1].map((e) => halo(CASINO, MIDST + e * 3.86, SCONCE.v - 0.3, SCONCE.w, 0.4, WARM)), ...BAYS.map((u) => halo(CASINO, u, 12.3, -0.45, 0.5, WARM)), ...PIERS.map((u) => halo(CASINO, u, POST + 0.98, -0.15, 0.85, MILD))],
  flags: () => [flag(CASINO, MIDST + STAFF.u, STAFF.v, STAFF.w, 2)],
})
export const row: Thing[] = [customs, academy, club]
