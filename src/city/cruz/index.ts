/** The Palacio de Santa Cruz, once the prison of the court and now a ministry: the old palace on the Plaza de la Provincia, the younger house behind it, the fountain of Orpheus before it. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { walled } from '../villa'
import { fountain } from './fountain'
import { body } from './front'
import { at, HOUSE, PALACE } from './places'
import { BASE, carved } from './plan'
import { COLUMNS, MAST, portal } from './portal'
import { roofs, towers } from './towers'
import { DOOR, entry, GATE, LINE, young } from './young'

type Ground = (x: number, z: number) => number
/** Puts a house together and keeps what is carved on it: both share one list, which each of them starts anew. The angel is of white marble; the arms are of the pale stone of Colmenar. */
const bears = (put: (s: Shape, ground: Ground) => void): Pick<Thing, 'build' | 'figures'> => {
  let list: Figure[] = []; const build = (s: Shape, ground: Ground) => { carved.list = []; put(s, ground); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: f.name === 'angel' ? 'white' : f.name === 'mask' ? 'granite' : 'weathered', lit: f.name === 'mask' ? true : 'ledge' })) }
  return { build, figures: (ground) => { if (!list.length) build(new Shape(), ground); return list } }
}
const palace: Thing = {
  name: 'Palacio de Santa Cruz', holes: [], room: walled(PALACE, HOUSE),
  // The columns of the door stand out from the wall.
  posts: [-1, 1].flatMap((e) => COLUMNS.map(([u, w]): Pole => { const [x, z] = at(e * u, w); return { x, z, r: 0.55 } })),
  lamps: [[-10, 0.9], [0, 2.2], [10, 0.9]].map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 6.2, power: 0.34, reach: 12, tone: [0.92, 0.95, 1] } }),
  ...bears((s, ground) => { body(s, ground); portal(s); towers(s); roofs(s) }),
  flags: () => { const [x, z] = at(0, MAST.w); return [{ x, y: BASE + MAST.v - 0.1, z, way: [-0.82, 0.32], long: 2.6 }] },
}
const spot = ([x, z]: Spot) => ({ x, z }), [low, high] = GATE.open, across = (a: number, b: number) => fence([at(GATE.u, a), at(GATE.u, b)], 0.35)
const back: Thing = {
  name: 'younger house of the Palacio de Santa Cruz', holes: [], room: walled(PALACE, LINE),
  // The wall across the lane, to both sides of its open gate, and the columns beside the door.
  posts: [...across(GATE.from, low), ...across(high, GATE.to), ...[-1, 1].map((e): Pole => { const [x, z] = at(...entry(e * (DOOR.half + 0.8), 0.15)); return { x, z, r: 0.4 } })],
  lamps: [{ ...spot(at(-0.3, -39.8)), high: 4.1, power: 0.3, reach: 11, tone: [1, 0.82, 0.58] }, { ...spot(at(...entry(0, 1))), high: 5.6, power: 0.3, reach: 10, tone: [1, 0.82, 0.58] }],
  ...bears(young),
}
export const cruz: Thing[] = [palace, back, fountain]
