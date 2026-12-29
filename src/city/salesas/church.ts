/** The church of the Salesas Reales, today the parish of Santa Bárbara: its front, the towers at its ends, the long side on the street, the roofs, the dome. */
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { body } from './body'
import { dome } from './dome'
import { front } from './front'
import { BODY, CHURCH } from './places'
import { carved } from './plan'
import { towers } from './towers'

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; front(s); towers(s); body(s); dome(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: PALE.has(f.name) ? 'marble' : 'granite', lit: true })) }
/** Of white marble; what else is carved is of the granite of the walls. */
const PALE: ReadonlySet<Figure['name']> = new Set(['visitation', 'tables', 'posy', 'garland', 'teresa', 'john'] as const)
export const church: Thing = { name: 'church of the Salesas', holes: [], posts: [], room: walled(CHURCH, BODY), lamps: [], build, figures: () => { if (!list.length) build(new Shape()); return list } }
