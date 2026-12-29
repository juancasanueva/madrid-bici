/** San Ginés: the church on the Calle del Arenal with its two front blocks, its courtyard, its tower, its great door and its long side on the plazuela, the stall of old books beside it. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { walled } from '../villa'
import { blocks, LAMPS, REACH } from './blocks'
import { at, CHURCH, COURT, HOUSES, STALL } from './places'
import { carved } from './plan'
import { PASSAGE, range } from './range'
import { LIT, stall } from './stall'
import { tower } from './tower'
import { CORNER, FLAME, FLAMES, FROM, TO, west } from './west'

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; blocks(s); tower(s); west(s); range(s); stall(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: f.name === 'papal' ? 'sandy' : 'cream', lit: true })) }
/** A place so far along a wall and so far before it. */
const before = ([a, b]: Spot[], s: number, out: number): Spot => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, y] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + x * s - y * out, a[1] + y * s + x * out] }
const lamp = ([u, w]: Spot, v: number, power = 0.42, reach = 12): Lamp => { const [x, z] = at(u, w); return { x, z, high: v, power, reach, tone: [1, 0.8, 0.54] } }
const { corner, lane } = HOUSES
/** What the stall takes of the pavement: its tables stand out before its boards. */
const TABLES: Spot[] = [[-18.35, -10.8], [-18.1, -7.95], [-15.5, -6.75], [-14.45, 0]]
export const church: Thing = {
  name: 'San Ginés', holes: [], room: [...Object.values(HOUSES).flatMap(({ ring }) => walled(CHURCH, ring)), ...walled(CHURCH, STALL)], posts: [...fence(([[-6.7, -0.1], [6.7, -0.1]] as Spot[]).map(([u, w]) => at(u, w)), 0.4), ...fence(TABLES.map(([u, w]) => at(u, w)), 0.3)], shut: [COURT.map(([u, w]) => at(u, w))],
  lamps: [
    ...LAMPS.map(({ u, w, v }) => lamp([u, w + REACH], v + 0.4)), ...FLAMES.map((s) => lamp(before([FROM, TO], s, 1), FLAME + 0.4)), lamp(before([corner.ring[2], corner.ring[3]], CORNER.s, 1), CORNER.v + 0.4), lamp(before([lane.ring[5], lane.ring[0]], PASSAGE.s, 1), PASSAGE.v + 0.4), ...LIT.map(({ u, w, v }) => lamp([u, w], v, 0.22, 6)),
  ],
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const gines: Thing[] = [church]
