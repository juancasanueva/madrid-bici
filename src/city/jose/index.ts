/** The church of San José, where the Gran Vía begins: a tall red front between banded pillars of granite, the houses of its convent beside it, tiles and two domes of slate behind. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { walled } from '../villa'
import { domes } from './dome'
import { front } from './front'
import { at, HOUSES, JOSE } from './places'
import { carved } from './plan'
import { roofs } from './roofs'
import { wings } from './wings'

let list: Figure[] = []
/** What of the carving is not granite: she stands there in white marble. */
const PALE: Partial<Record<Figure['name'], Figure['of']>> = { carmen: 'white' }
const build = (s: Shape) => { carved.list = []; front(s); wings(s); roofs(s); domes(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: PALE[f.name] ?? 'granite', lit: true })) }
const lamp = (u: number, w: number, high: number, power: number, reach = 14): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.83, 0.6] } }
export const church: Thing = {
  name: 'Iglesia de San José', holes: [], posts: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(JOSE, ring as Spot[])),
  // The two lanterns beside her niche, two at the foot of the pillars, one over the string for the shell and the gable.
  lamps: [lamp(-1.5, 1.3, 10.4, 0.17, 9), lamp(1.5, 1.3, 10.4, 0.17, 9), lamp(-4.6, 3, 3.2, 0.24), lamp(4.6, 3, 3.2, 0.24), lamp(0, 2.6, 15.6, 0.3, 14)],
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const jose: Thing[] = [church]
