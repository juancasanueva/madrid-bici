/** The church of the Calatravas on the Calle de Alcalá: a long nave beside the street, its red front with the gable over the crossing, a drum of eight sides with a dome of slate: the same places as tools/city/calatravas.py, from the land register, the picture from the air and photographs, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the gabled front, how far it is turned; u runs along the street to the right as one looks at it, w out to it. */
export const CALATRAVAS: Axes = { x: 299.7, z: -7.95, turn: -0.4031 }
export const at = (u: number, w: number): Spot => turned(CALATRAVAS, u, w)
/** How high the pavement before the great door lies over the sea of the map. */
export const FOOT = 14.5

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over that pavement, their outline. */
export const HOUSES = {
  left: { eaves: 9.8, ring: [[-14, 0], [-6.2, 0], [-6.2, -5], [-13.9, -5]] },
  right: { eaves: 9.8, ring: [[6.2, 0], [22.9, 0], [22.9, -5], [6.2, -5]] },
  front: { eaves: 15.4, ring: [[-6.2, 0], [6.2, 0], [6.2, -5], [-6.2, -5]] },
  nave: { eaves: 14.4, ring: [[-13.9, -5], [17.9, -5], [17.9, -21.4], [-7.5, -21.7], [-13.7, -19.7]] },
  east: { eaves: 8.6, ring: [[17.9, -5], [22.9, -5], [22.9, -21.4], [17.9, -21.4]] },
  back: { eaves: 8, ring: [[-7.5, -21.7], [22.9, -21.4], [22.9, -25.6], [20.8, -25.8], [21.2, -27.8], [-6.6, -29]] },
} satisfies Record<string, Part>
/** The axis of the dome; the square block over the crossing, the eight sides of the drum on it: how far out they lie, how high they go. */
export const DOME: Spot = [0, -10.5], BLOCK = { half: 7.3, eaves: 18.2 }, DRUM = { far: 7, eaves: 24.4 }
