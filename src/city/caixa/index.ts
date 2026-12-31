/** CaixaForum and its square on the Paseo del Prado: an old power station whose brick walls hang in the air over the street, iron on its head, a garden that grows up the wall beside it. */
import type { Lamp } from '../../light/lamps'
import type { Shape } from '../shape'
import type { Halo, Spot, Thing } from '../thing'
import { walled } from '../villa'
import { before, LONG } from './garden'
import { iron } from './iron'
import { at, CAIXA, FOOT, OUTLINE } from './places'
import { LIGHTS, soffit } from './soffit'
import { SILL, square } from './square'
import { walls } from './walls'

const lamp = (u: number, w: number, high: number, power: number, reach = 12): Lamp => { const [x, z] = at(u, w); return { x, z, high, power, reach, tone: [1, 0.84, 0.62] } }
export const house: Thing = {
  name: 'CaixaForum', holes: [], posts: [], room: walled(CAIXA, OUTLINE as Spot[]),
  lamps: [...LIGHTS.map(([u, w]) => lamp(u, w, 2.7, 0.5)),
    // Behind the low wall lamps look up into the leaves.
    ...[0.14, 0.38, 0.62, 0.86].map((t): Lamp => { const [x, z] = before(SILL.from + (LONG - SILL.from) * t, 1.25); return { x, z, high: 3.4, power: 0.4, reach: 16, tone: [0.98, 0.94, 0.8] } })],
  halos: LIGHTS.slice(0, 2).map(([u, w]): Halo => { const [x, z] = at(u, w); return { x, y: FOOT + 2.6, z, r: 0.5, tone: [1, 0.86, 0.66] } }),
  build(s: Shape, ground) { walls(s); iron(s); soffit(s, ground); s.stand(0, 0, 0) },
}
export const caixa: Thing[] = [house, square]
