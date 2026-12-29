/** The Museo Thyssen-Bornemisza at the corner of the Paseo del Prado: the palace of brick and granite, its garden with the gate and the pots, the white wing. */
import type { Lamp } from '../../light/lamps'
import { clipped, LAUREL, table } from '../leafy'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { walled } from '../villa'
import { DOOR, fronts } from './fronts'
import { beside, FENCE, garden, GATE, POT, POTS } from './garden'
import { at, HOUSES, PALACE } from './places'
import { carved } from './plan'
import { roofs } from './roofs'

let list: Figure[] = []
const build = (s: Shape, ground: (x: number, z: number) => number) => { carved.list = []; fronts(s); garden(s, ground); roofs(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'granite', lit: true })) }
const lamp = ([x, z]: Spot, high: number, power: number, reach: number): Lamp => ({ x, z, high, power, reach, tone: [1, 0.84, 0.6] }), plaza = (s: number, out: number): Spot => at(5.6 - (5.6 * s) / 41.58 - out * 0.99, -41.2 + (41.2 * s) / 41.58 - out * 0.135)
const { from, to, w } = FENCE, line = (a: number, b: number) => fence([at(a, w), at(b, w)], 0.35)
export const palace: Thing = {
  name: 'Museo Thyssen', holes: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(PALACE, ring)),
  posts: [...line(79.2, GATE.u - GATE.half - 0.35), ...line(GATE.u + GATE.half + 0.35, from), ...line(from, to), ...POTS.map(([t, o]) => { const [x, z] = beside(t, o); return { x, z, r: POT.r + 0.1 } }), ...([-1, 1] as const).map((e) => { const [x, z] = plaza(DOOR.u + e * DOOR.column, 0.7); return { x, z, r: 0.6 } })],
  lamps: [lamp(plaza(DOOR.u, 2.2), 4.4, 0.5, 11), ...[20.2, 37].map((t) => lamp(beside(t, 2.4), 3.6, 0.42, 11)), lamp(at(GATE.u, -1.4), 3.4, 0.4, 9)],
  build, figures: () => { if (!list.length) build(new Shape(), () => 0); return list },
  leafy(s, ground) { for (const [t, o] of POTS) { const [x, z] = beside(t, o); clipped(s, x, z, ground(x, z), table(POT.crown, 1.55, POT.top), LAUREL, { foot: 1.55 }) } },
}
export const thyssen: Thing[] = [palace]
