/** The headquarters of the Navy beside the Palacio de Cibeles: a long house of three streets, a pavilion on every corner, a white tower over the portal in the Calle de Montalbán: the same places as tools/city/navy.py, from the land register and photographs, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front to the Calle de Montalbán, how far it is turned; u runs along that street to the right as one looks at it, which is to the Paseo del Prado, w out to it. */
export const NAVY: Axes = { x: 877.95, z: 15.75, turn: -3.0752 }
export const at = (u: number, w: number): Spot => turned(NAVY, u, w)
/** How high the pavement before the gate on the Paseo lies over the sea of the map. */
export const FOOT = 1.64

/** Its corners: where the Calle de Montalbán meets the Calle de Ruiz de Alarcón and the Paseo, and the two at the back, where the next house begins. */
export const NE: Spot = [-44.45, 0], NW: Spot = [44.45, 0], SW: Spot = [47.02, -42.66], SE: Spot = [-47.54, -34.47]
export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over that pavement, their outline. */
export const HOUSES = {
  house: { eaves: 33.8, ring: [NE, NW, SW, SE] },
  northwest: { eaves: 37.5, ring: [[29.95, 0], NW, [44.96, -8.4], [29.95, -8.4]] },
  southwest: { eaves: 37.5, ring: [[31.4, -34.3], [46.51, -34.28], SW, [31.4, -41.31]] },
  northeast: { eaves: 37.5, ring: [NE, [-29.95, 0], [-29.95, -8.4], [-45.2, -8.4]] },
  southeast: { eaves: 37.5, ring: [[-46.79, -26.1], [-31.4, -26.1], [-31.4, -35.87], SE] },
  tower: { eaves: 48.9, ring: [[-4, 0.7], [4, 0.7], [4, -7.3], [-4, -7.3]] },
} satisfies Record<string, Part>
