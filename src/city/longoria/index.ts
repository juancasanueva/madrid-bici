/** The Palacio Longoria, the house of a banker from 1902 whose stone grows like plants: at the corner of the Calle de Fernando VI and the Calle de Pelayo. */
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { fronts } from './fronts'
import { garden } from './garden'
import { at, BACK, CORNER, LEFT, PLOT, RIGHT, ROUND } from './places'
import { BASE, carved, FLOOR } from './plan'
import { freed, kept, railing } from './rail'
import { tower } from './tower'

let list: Figure[] = []
const build = (s: Shape) => {
  carved.list = []; tower(s); fronts(s); garden(s); s.stand(0, 0, 0)
  list = carved.list.map((f): Figure => ({ ...f, of: 'honeyed', lit: f.y > BASE + FLOOR[1] ? 'ledge' : true }))
}
const house: Thing = {
  name: 'Palacio Longoria', holes: [], posts: [], room: [...walled(CORNER, [...RIGHT, ...BACK, ...[...LEFT].reverse()]), { ...((([x, z]) => ({ x, z }))(at(0, 0))), r: ROUND + 1 }],
  lamps: [[0, 7], [9, 0.2], [-9, 0.2], [18, -8], [-18, -8]].map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 2.6, power: 0.34, reach: 11, tone: [1, 0.84, 0.58] } }),
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
const rail: Thing = { name: 'railing of the Palacio Longoria', holes: [], posts: kept(), shut: [PLOT.map((p) => at(...p))], room: freed(), lamps: [], build: (s, ground) => { railing(s, ground); s.stand(0, 0, 0) } }
export const longoria: Thing[] = [house, rail]
