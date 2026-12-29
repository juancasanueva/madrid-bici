/** The Palacio de Santa Cruz, once the prison of the court and now a ministry: the old palace on the Plaza de la Provincia. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { body } from './front'
import { at, HOUSE, PALACE } from './places'
import { BASE, carved } from './plan'
import { COLUMNS, MAST, portal } from './portal'
import { roofs, towers } from './towers'

let list: Figure[] = []
const build = (s: Shape, ground: (x: number, z: number) => number) => {
  carved.list = []; body(s, ground); portal(s); towers(s); roofs(s); s.stand(0, 0, 0)
  // The angel is of white marble; the arms on the towers and over the door are of the pale stone of Colmenar.
  list = carved.list.map((f): Figure => ({ ...f, of: f.name === 'angel' ? 'white' : f.name === 'mask' ? 'granite' : 'weathered', lit: f.name === 'mask' ? true : 'ledge' }))
}
const palace: Thing = {
  name: 'Palacio de Santa Cruz', holes: [], room: walled(PALACE, HOUSE),
  // The columns of the door stand out from the wall.
  posts: [-1, 1].flatMap((e) => COLUMNS.map(([u, w]): Pole => { const [x, z] = at(e * u, w); return { x, z, r: 0.55 } })),
  lamps: [[-10, 0.9], [0, 2.2], [10, 0.9]].map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 6.2, power: 0.34, reach: 12, tone: [0.92, 0.95, 1] } }),
  build, figures: (ground) => { if (!list.length) build(new Shape(), ground); return list },
  flags: () => { const [x, z] = at(0, MAST.w); return [{ x, y: BASE + MAST.v - 0.1, z, way: [-0.82, 0.32], long: 2.6 }] },
}
export const cruz: Thing[] = [palace]
