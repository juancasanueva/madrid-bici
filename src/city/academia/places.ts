/** The seat of the Real Academia Española on the Calle de Felipe IV: the same places as tools/city/academia.py, from the land register, the street map and the picture from the air, in metres. */
import { shut } from '../shut'
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front on the Calle de Felipe IV, how far it is turned; u runs along it to the right as one looks at it from the street, towards the Prado, w out to the street. */
export const ACADEMY: Axes = { x: 984.9, z: 341.2, turn: 3.1193 }
export const at = (u: number, w: number): Spot => turned(ACADEMY, u, w)

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over the pavement before the door, their outline. */
export const HOUSES = {
  main: { eaves: 16.4, ring: [[-22.4, 0], [22.4, 0], [22.9, -28.3], [-21.9, -29.7]] },
  hall: { eaves: 16.4, ring: [[-30, -7], [-22.3, -6.9], [-22.1, -22.9], [-29.7, -23.2]] },
  raised: { eaves: 18.7, ring: [[-22, -7.3], [-4.1, -7.3], [-3.8, -22], [-21.5, -22.5]] },
  porch: { eaves: 10.3, ring: [[22.6, -8.2], [25.5, -8.1], [25.7, -20.2], [22.7, -20.3]] },
} satisfies Record<string, Part>
export type Name = keyof typeof HOUSES
/** The garden behind its fence, what of it is paved: the place before the porch, the way there from the gate at the corner. */
export const GARDEN: Spot[] = [[22.4, 0], [40.9, 0.1], [44.5, -3.8], [44.9, -23.8], [41.5, -27.9], [22.9, -28.3]]
export const PAVED: Spot[] = [[22.6, -4.6], [29.5, -4.6], [31.2, -6.2], [33.6, -7.2], [41.6, -0.7], [43.7, -2.95], [36.4, -9.7], [34.2, -12.6], [33.6, -17.6], [31.2, -20.6], [31.2, -25.8], [22.8, -26]]
/** Whether a place lies in it. */
export const inGarden = shut([GARDEN.map((p) => at(...p))])
