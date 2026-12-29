/** The Colegiata de San Isidro, the city's cathedral for a hundred years: its front and towers on the Calle de Toledo, the nave and the great dome behind, the house of its chapels on the Calle de la Colegiata. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { ARM } from '../villa/plan'
import { BACK, COLUMNS, FLAMES, front, REACH } from './front'
import { at, BODY, ISIDRO } from './places'
import { carved } from './plan'
import { school } from './school'
import { body } from './body'
import { dome } from './dome'
import { LIT, lit, side, slope } from './side'
import { towers } from './towers'

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; front(s); towers(s); body(s); dome(s); side(s); school(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'granite', lit: true })) }
const church: Thing = {
  name: 'Colegiata de San Isidro', holes: [], room: walled(ISIDRO, BODY),
  // The blocks under the great columns stand out over the steps.
  posts: COLUMNS.map((u): Pole => { const [x, z] = at(u, -0.35); return { x, z, r: 0.95 } }),
  lamps: [...FLAMES.map(([u, v]) => ({ u, w: REACH, high: v + 0.4, power: 0.42, reach: 13 })), { u: 0, w: BACK - 1.6, high: 5.4, power: 0.4, reach: 9 }, ...LIT.map(({ t, v }) => { const [u, w] = lit(t, 0.22 + ARM.out); return { u, w, high: v + 0.4 - slope(t), power: 0.42, reach: 13 } })].map(({ u, w, high, ...l }) => { const [x, z] = at(u, w); return { x, z, high, ...l, tone: [1, 0.8, 0.54] } }),
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const isidro: Thing[] = [church]
