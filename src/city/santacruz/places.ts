/** The parish church of Santa Cruz on the Calle de Atocha: the same places as tools/city/santacruz.py, from the land register, the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front, how far it is turned; u runs along it to the right as one looks at it from the street, w out to the street. */
export const CHURCH: Axes = { x: -230.3, z: 384.35, turn: -2.7572 }
export const at = (u: number, w: number): Spot => turned(CHURCH, u, w)

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over the pavement before the door, their outline. */
export const HOUSES = {
  front: { eaves: 21.74, ring: [[-12.4, 0], [12.4, 0], [12.1, -10.2], [-12.6, -9.7]] },
  tower: { eaves: 47, ring: [[-4.6, 0], [4.6, 0], [4.6, -9.2], [-4.6, -9.2]] },
  nave: { eaves: 16.4, ring: [[-6.4, -9.8], [6.2, -10], [6.2, -31.5], [-6.4, -31.5]] },
  left: { eaves: 8.8, ring: [[-12.6, -9.7], [-6.4, -9.8], [-6.4, -31.5], [-12.9, -31.5]] },
  right: { eaves: 8.8, ring: [[6.2, -10], [12.1, -10.2], [11.9, -31.5], [6.2, -31.5]] },
  arms: { eaves: 16.4, ring: [[-12.9, -31.5], [11.9, -31.5], [11.8, -44.2], [-12.9, -44.2]] },
  choir: { eaves: 14.6, ring: [[-7.4, -44.2], [6, -44.2], [5.7, -49.7], [1.6, -53.3], [-3.7, -53], [-7.5, -49.4]] },
  house: { eaves: 7.2, ring: [[11.9, -32.2], [18.7, -34.9], [11.4, -53], [5.7, -49.7], [6, -44.2], [11.8, -44.2]] },
} satisfies Record<string, Part>
export type Name = keyof typeof HOUSES
