/** The Senate on the Plaza de la Marina Española: the long front with its porch, the old church front, garden, flags and monument, the round hall behind them. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { walled } from '../villa'
import { church, over } from './church'
import { flags, masts, PAIR, poles } from './flags'
import { AXIS, front, hung } from './front'
import { garden, lights } from './garden'
import { flying, green, hall, kept, NAME, POLE } from './hall'
import { monument } from './monument'
import { at, HALL, HOUSES, ring, SENATE, TERRACE, WINGS } from './places'
import { carved, on } from './plan'
import { roofs } from './roofs'

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; front(s); church(s); roofs(s); on(s, 0, 0); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'cream', lit: true })) }
const lamp = (u: number, w: number, high: number, power = 0.45, reach = 14): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.8, 0.54] } }
export const senate: Thing = {
  name: 'Senado', holes: [], posts: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(SENATE, ring)),
  // One before the doors of the porch, one before that of the old church.
  lamps: [lamp(AXIS, 2.4, 3.2, 0.7), lamp(7.8, 3, 2.4, 0.55)],
  flags: () => [hung, over], build, figures: () => { if (!list.length) build(new Shape()); return list },
}
/** The row of flags before the front. */
export const row: Thing = {
  name: 'Senado: flags', holes: [], posts: [...poles, ...PAIR.u.map((u): Spot => [u, PAIR.w])].map((p) => { const [x, z] = at(...p); return { x, z, r: 0.09 } }), room: poles.filter((_, i) => i % 3 === 0).map((p) => { const [x, z] = at(...p); return { x, z, r: 1.4 } }),
  lamps: [], flags, build: masts,
}
/** The round hall with its wings and its terrace. Light falls on its name, on the wall behind the columns and on the corner of the terrace. */
export const chamber: Thing = {
  name: 'Senado: round hall', holes: [], shut: [TERRACE.map((p) => at(...(p as Spot)))], posts: kept, room: [...Object.values(WINGS).flatMap(({ ring: r }) => walled(SENATE, r)), ...walled(SENATE, Array.from({ length: 15 }, (_, i): Spot => ring(HALL.to - ((HALL.to - HALL.from) * i) / 14)))],
  lamps: [lamp(...ring(NAME.deg, HALL.r + 3.4), 1, 0.8, 18), ...[128, 156, 188, 246].map((d) => lamp(...ring(d, HALL.r - 1.6), 5.6, 0.5, 13)), lamp(POLE.at[0] - 4.5, POLE.at[1] + 1, 1.2, 0.45, 9)],
  flags: () => [flying], build: hall, leafy: green,
}
export const senado: Thing[] = [senate, row, garden, ...lights, monument, chamber]
