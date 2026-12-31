/** The church of San José, where the Gran Vía leaves the Calle de Alcalá: a tall red front framed in granite, lower wings beside it, a nave under tiles, two domes of slate: the same places as tools/city/jose.py, from the land register, the picture from the air and photographs, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the gabled front, how far it is turned; u runs along the street to the right as one looks at it, w out to it. */
export const JOSE: Axes = { x: 501.4, z: -102.95, turn: -0.174 }
export const at = (u: number, w: number): Spot => turned(JOSE, u, w)
/** How high the pavement before the great door lies over the sea of the map. */
export const FOOT = 6.45

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over that pavement, their outline. The yard is only the wall before it, on the Calle del Marqués de Valdeiglesias. */
export const HOUSES = {
  front: { eaves: 20.7, ring: [[-5.66, 0], [5.66, 0], [5.66, -1.5], [-5.66, -1.5]] },
  left: { eaves: 18.9, ring: [[-11, 0], [-5.66, 0], [-5.66, -13.9], [-11.6, -13.9]] },
  right: { eaves: 18.9, ring: [[5.66, 0], [11, 0], [11, -13.9], [5.66, -13.9]] },
  block: { eaves: 18.9, ring: [[11, 2.1], [17.1, 2], [16.6, -13.9], [11, -13.9]] },
  nave: { eaves: 22.6, ring: [[-6.4, -1.5], [6.4, -1.5], [6.4, -28.5], [-6.4, -28.5]] },
  west: { eaves: 18.9, ring: [[-11.6, -13.9], [-6.4, -13.9], [-6.4, -29], [-12, -29]] },
  east: { eaves: 15.6, ring: [[6.4, -13.9], [16.6, -13.9], [16.2, -29], [6.4, -29]] },
  arms: { eaves: 21.4, ring: [[-12, -29], [12, -29], [12, -43.9], [-12, -43.9]] },
  side: { eaves: 15.6, ring: [[12, -29], [16.2, -29], [15.8, -43.9], [12, -43.9]] },
  chapel: { eaves: 17.6, ring: [[-24.4, -32.4], [-14.6, -32.6], [-14.6, -43.8], [-24.4, -43.7]] },
  porch: { eaves: 7.6, ring: [[-28.5, -32], [-24.4, -32.4], [-24.4, -43.7], [-28.4, -43.6]] },
  link: { eaves: 13, ring: [[-14.6, -32.6], [-12, -32.6], [-12, -43.9], [-14.6, -43.8]] },
  back: { eaves: 10.4, ring: [[-18.4, -43.9], [15.7, -43.9], [15.4, -62.3], [-26.5, -62.4], [-26.7, -55.5], [-18.6, -55.6]] },
  yard: { eaves: 5.7, ring: [[-28.4, -43.6], [-27.9, -43.6], [-26.2, -55.5], [-26.7, -55.5]] },
} satisfies Record<string, Part>
/** The axes of the great dome and of the small one over the chapel; the drum of the great one, a square with its corners cut off: half as wide, how much of the corners is cut, how high it goes. */
export const DOME: Spot = [0, -36], SMALL: Spot = [-19.5, -38.1], DRUM = { half: 7.4, cut: 2.4, eaves: 27.3 }
