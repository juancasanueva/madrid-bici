/** The Casón del Buen Retiro at the head of the Calle de Felipe IV and the monument to María Cristina before it: the same places as tools/city/cason.py, from the land register, the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front towards the Academia, how far it is turned; u runs along it to the right as one looks at it, w out to the west. */
export const CASON: Axes = { x: 1059.05, z: 324, turn: 1.559 }
export const at = (u: number, w: number): Spot => turned(CASON, u, w)

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over the pavement before that front, their outline. */
export const HOUSES = {
  left: { eaves: 19.4, ring: [[-12.7, 0], [-6.3, 0], [-6.3, -7.9], [-12.7, -7.9]] },
  right: { eaves: 19.4, ring: [[6.3, 0], [12.7, 0], [12.7, -8], [6.3, -7.9]] },
  loggia: { eaves: 18.7, ring: [[-6.3, -2], [6.3, -2], [6.3, -12.6], [-6.3, -12.6]] },
  west: { eaves: 20, ring: [[-12.7, -7.9], [-6.3, -7.9], [-6.3, -12.6], [6.3, -12.6], [6.3, -7.9], [12.7, -8], [12.6, -29.1], [-12.9, -29.1]] },
  middle: { eaves: 16.8, ring: [[-12.9, -29.1], [12.6, -29.1], [12.7, -49.5], [-13, -49.5]] },
  east: { eaves: 20.4, ring: [[-13, -49.5], [12.7, -49.5], [12.7, -65], [-13.1, -64.9]] },
  centre: { eaves: 20.7, ring: [[-6.9, -64.9], [6.7, -65], [6.6, -68.3], [-6.9, -68.3]] },
} satisfies Record<string, Part>
export type Name = keyof typeof HOUSES
/** The monument between the two arms of the street: it looks down it to the west. */
export const QUEEN: Axes = { x: 1024.3, z: 324.8, turn: Math.PI / 2 }
/** How far out the flat sides of its eight-sided island lie. */
export const ISLE = 4.5
export const by = (u: number, w: number): Spot => turned(QUEEN, u, w)
