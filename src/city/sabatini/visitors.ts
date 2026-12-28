/** The lamps along the paths of the gardens and on the square before them, and those who are shown the place. */
import type { Place } from '../crowd'
import { candelabra, lanterns } from '../oriente/lamps'
import type { Spot, Thing } from '../thing'
import { at, LEVEL, ORIGIN, SQUARE } from './places'

const spots = (list: Spot[]) => list.map(([u, w]) => { const [x, z] = at(u, w); return { x, z } })
/** About the basin and along the walks in the east and in the west; on the northern walk and on the southern one. */
export const LANTERNS: Spot[] = [...[-16.4, 16.4].flatMap((u) => [-29, -10.6, 7, 27].map((w): Spot => [u, w])), ...[-62.4, 62.4].flatMap((u) => [-32, 0, 32].map((w): Spot => [u, w])), [-9, -37.4], [9, -37.4], [-30, 35.2], [30, 35.2]]
/** With five arms, where the flights begin. */
export const GREAT: Spot[] = [[-12.6, -47.4], [13.6, -47.4]]
/** The one who speaks: where, which way they look (0: to the north, a quarter to the east), and how many there are with them. */
const TOURS: [number, number, number, number][] = [[-20.4, 0.4, -Math.PI / 2, 12], [2, -48.4, 0, 13], [30, 62, 0, 14]]
const tours = TOURS.map(([u, w, turn, room]): Place => { const [x, z] = at(u, w), way = turn + ORIGIN.turn; return { x, z, look: way, room, tour: true } })

export const visitors: Thing[] = [{ ...lanterns('lanterns of the gardens', spots(LANTERNS), LEVEL, ORIGIN.turn), tours }, candelabra('candelabra of the gardens', spots(GREAT), SQUARE)]
