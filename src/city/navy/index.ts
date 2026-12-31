/** The headquarters of the Navy, beside the Palacio de Cibeles: granite below, cream stone over it in four storeys, a pavilion on every corner, a white tower with the flag. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { walled } from '../villa'
import { fronts, MONTALBAN, PASEO } from './fronts'
import { CANOPY, granite, POLE } from './gates'
import { at, HOUSES, NAVY } from './places'
import { BASE, carved } from './plan'
import { roofs } from './roofs'
import { AXIS, MAST, tower } from './tower'

let list: Figure[] = []
/** What is carved in granite; the rest is of the cream stone. */
const GREY = new Set<Figure['name']>(['ancla'])
const build = (s: Shape) => { carved.list = []; fronts(s); granite(s); tower(s); roofs(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: GREY.has(f.name) || (f.name === 'fiera' && f.size! < 0.8) ? 'granite' : 'sandy', lit: true })) }
/** A place along one of its streets: so far from its left end, so far out. */
const along = ([a, b]: [Spot, Spot], u: number, w: number): Spot => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, y] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return at(a[0] + x * u - y * w, a[1] + y * u + x * w) }
const PASEOS = Math.hypot(PASEO[1][0] - PASEO[0][0], PASEO[1][1] - PASEO[0][1]) / 2, LONG = (MONTALBAN[1][0] - MONTALBAN[0][0]) / 2
const lamp = ([x, z]: Spot, high: number, power: number, reach = 14): Lamp => ({ x, z, high, power, reach, tone: [1, 0.83, 0.6] })
/** Where its poles stand on the map. */
export const FLAGS = { tower: at(...AXIS), gate: along(PASEO, PASEOS, 0.2), canopy: along(MONTALBAN, LONG, CANOPY.w - 0.1) }
export const headquarters: Thing = {
  name: 'Cuartel General de la Armada', holes: [], posts: [-1, 1].map((e) => { const [x, z] = along(MONTALBAN, LONG + e * CANOPY.u, CANOPY.w); return { x, z, r: 0.3 } }), room: walled(NAVY, HOUSES.house.ring as Spot[]),
  // Two before the gate on the Paseo, two under the canopy, two that light the great arches, one for the tower.
  lamps: [...[-3.1, 3.1].map((u) => lamp(along(PASEO, PASEOS + u, 1.1), 4.4, 0.45)), ...[-3, 3].map((u) => lamp(along(MONTALBAN, LONG + u, 2.6), 4.6, 0.4)), ...[-13, 13].map((u) => lamp(along(PASEO, PASEOS + u, 2.4), 7.6, 0.3, 16)), ...[-19, 19].map((u) => lamp(along(MONTALBAN, LONG + u, 2.4), 7.6, 0.3, 16)), lamp(along(MONTALBAN, LONG, 2.4), 16.4, 0.3, 20)],
  flags: () => [{ x: FLAGS.tower[0], y: BASE + MAST - 0.2, z: FLAGS.tower[1], way: [-0.78, 0.62], long: 6.2 }, { x: FLAGS.gate[0], y: BASE + POLE.top - 0.15, z: FLAGS.gate[1], way: [-0.6, 0.8], long: 3 }, { x: FLAGS.canopy[0], y: BASE + CANOPY.mast - 0.15, z: FLAGS.canopy[1], way: [-0.7, -0.7], long: 2.6 }],
  build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const navy: Thing[] = [headquarters]
