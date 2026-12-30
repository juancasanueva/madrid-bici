/** The seat of the Real Academia Española on the Calle de Felipe IV: brick and white stone, the porch towards the Prado with its garden, the great hall on the Calle de Moreto. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Halo, Spot, Thing } from '../thing'
import { walled } from '../villa'
import { garden } from './garden'
import { hall } from './hall'
import { ACADEMY, at, HOUSES } from './places'
import { BASE, carved, IRON, MARBLE, on } from './plan'
import { flying, from, HALF, porch, STEPS } from './porch'
import { roofs } from './roofs'
import { GLOBES, hung, walls } from './walls'

let list: Figure[] = []
const GLOBE = 0.21
const build = (s: Shape) => { carved.list = []; walls(s); on(s, 0, 0); for (const [u, v, w] of GLOBES) { s.lathe(Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 6; return [Math.max(Math.cos(a) * GLOBE, 0.001), v + Math.sin(a) * GLOBE] as const }), 10, MARBLE, u, w); s.box(u - 0.05, v + GLOBE - 0.02, w - 0.05, u + 0.05, v + GLOBE + 0.09, w + 0.05, IRON) }
  hall(s); porch(s); roofs(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: f.name === 'crucible' ? 'umber' : 'cream', lit: true })) }
const lamp = (u: number, w: number, high: number, power: number, reach = 14): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.82, 0.58] } }
/** The steps of the porch: nobody rides up them. */
export const PLATFORM: Spot[] = (() => { const u = HALF + 0.6, w = STEPS.from + (STEPS.many - 1) * STEPS.deep - 0.15; return [from(-u, w), from(u, w), from(u, 0), from(-u, 0)] })()
export const academy: Thing = {
  name: 'Real Academia Española', holes: [], posts: [], shut: [PLATFORM.map((p) => at(...p))], room: Object.values(HOUSES).flatMap(({ ring }) => walled(ACADEMY, ring as Spot[])),
  // The two globes beside the door; from below the columns of the porch, the wall behind them.
  lamps: [lamp(0, 1.6, 4.5, 0.6, 13), ...[-3.2, 3.2].map((u) => lamp(...from(u, 4.4), 1.2, 0.5, 13)), lamp(...from(0, 1.2), 5.8, 0.4, 9)],
  halos: GLOBES.map(([u, v, w]): Halo => { const [x, z] = at(u, w); return { x, y: BASE + v, z, r: 0.75, tone: [1, 0.86, 0.62] } }),
  flags: () => [hung, flying], build, figures: () => { if (!list.length) build(new Shape()); return list },
}
export const academia: Thing[] = [academy, garden]
