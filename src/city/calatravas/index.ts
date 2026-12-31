/** The church of the Calatravas on the Calle de Alcalá: a front of red plaster and carved clay, the wings beside it, a dome of slate on a drum of eight sides. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { walled } from '../villa'
import { dome } from './dome'
import { front } from './front'
import { at, CALATRAVAS, HOUSES } from './places'
import { carved } from './plan'
import { roofs } from './roofs'
import { wings } from './wings'

let list: Figure[] = []
/** What of the carving is pale stone; the rest is the clay of its ornaments. */
const PALE: Partial<Record<Figure['name'], Figure['of']>> = { virgin: 'chalk', alferez: 'chalk', abad: 'chalk' }
const build = (s: Shape) => { carved.list = []; front(s); wings(s); roofs(s); dome(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: PALE[f.name] ?? 'sandy', lit: true })) }
const lamp = (u: number, w: number, high: number, power: number, reach = 14): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.83, 0.6] } }
export const church: Thing = {
  name: 'Iglesia de las Calatravas', holes: [], posts: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(CALATRAVAS, ring as Spot[])),
  // Two at the foot of the pillars, one on the cornice for the saints, two over the wings for the drum.
  lamps: [lamp(-4.2, 2.6, 3.2, 0.42), lamp(4.2, 2.6, 3.2, 0.42), lamp(0, 2.2, 10.8, 0.3, 11), lamp(-10.4, -0.6, 19.8, 0.22, 14), lamp(10.4, -0.6, 19.8, 0.22, 14)],
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const calatravas: Thing[] = [church]
