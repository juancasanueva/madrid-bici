/** The Mercado de San Miguel, a hall of iron and clear glass beside the Plaza Mayor: one looks from the street at its stalls. */
import type { Halo, Spot, Thing } from '../thing'
import { fence, turned } from '../thing'
import { frame, glazing, ring, RING } from './frame'
import { guests, stools } from './guests'
import { hall, roof } from './hall'
import { FLOOR, SIDES } from './places'
import { stalls } from './stalls'

/** What falls out through the glass on to the street, every so many metres along each side. */
const OUTSIDE = SIDES.flatMap((side) => { const n = Math.round(side.half / 3.8); return Array.from({ length: n }, (_, i): Spot => turned(side, -side.half + ((i + 0.5) * 2 * side.half) / n, 1.3)) })
/** The foot of the steps before each door, from its left to its right. */
export const STEPS = SIDES.flatMap((side, i) => side.doors.map((k) => { const m = (side.columns[k] + side.columns[k + 1]) / 2; return { side: i, at: (u: number, w: number): Spot => turned(side, m + u, w) } }))
const nothing = { holes: [], posts: [], room: [], lamps: [] }

export const market: Thing = {
  name: 'Mercado de San Miguel', holes: [], shut: [RING], closed: true,
  posts: [...fence(ring(0.1), 0.5, true), ...STEPS.flatMap(({ at }) => [-1.8, -0.9, 0, 0.9, 1.8].map((u) => { const [x, z] = at(u, 0.95); return { x, z, r: 0.5 } }))],
  room: fence(ring(0.8), 1.4, true),
  lamps: OUTSIDE.map(([x, z]) => ({ x, z, high: 2.6, power: 0.45, tone: [1, 0.8, 0.52], reach: 9 })),
  halos: SIDES.flatMap((side) => side.doors.map((k): Halo => { const [x, z] = turned(side, (side.columns[k] + side.columns[k + 1]) / 2, -1.6); return { x, y: FLOOR + 3.7, z, r: 1.6, tone: [1, 0.78, 0.45] } })),
  seats: guests,
  build(s, ground) { frame(s, ground); return glazing(s) },
}
export const inside: Thing = { name: 'hall of the market', ...nothing, build(s) { hall(s); roof(s) } }
export const counters: Thing = { name: 'stalls of the market', ...nothing, build(s) { stalls(s); stools(s) } }
export const miguel: Thing[] = [market, inside, counters]
