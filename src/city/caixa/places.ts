/** CaixaForum on the Paseo del Prado: the brick walls of an old power station that no longer touch the ground, iron on top of them, and the garden that grows up the house beside its square: the same places as tools/city/caixa.py, from the land register, the picture from the air and photographs, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The corner where the front towards the square meets the Calle del Gobernador, how far that front is turned; u runs along it to the right as one looks at it, w out to the Paseo. */
export const CAIXA: Axes = { x: 771.5, z: 803.7, turn: -1.5618 }
export const at = (u: number, w: number): Spot => turned(CAIXA, u, w)
/** How high the pavement before that front lies over the sea of the map; how high over it the brick begins. */
export const FOOT = -10.2, RAISED = 3.3

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high they go over that pavement, their outline. */
export const HOUSES = {
  tall: { eaves: 25.6, ring: [[0, 0], [9, 0], [9, -14], [3, -14]] },
  notch: { eaves: 19.9, ring: [[9, 0], [14.1, 0], [12, -5.2], [9, -5.2]] },
  slant: { eaves: 25.6, ring: [[14.1, 0], [20.2, 0], [20.2, -10], [12, -10], [12, -5.2]] },
  side: { eaves: 22.6, ring: [[20.2, 0], [33.2, 0], [33.2, -13], [20.2, -13]] },
  north: { eaves: 26, ring: [[33.2, 0], [44.2, 0], [44.34, -13], [33.2, -13]] },
  middle: { eaves: 22.4, ring: [[9, -5.2], [12, -5.2], [12, -10], [20.2, -10], [20.2, -13], [33.2, -13], [44.34, -13], [44.48, -26], [5.57, -26], [3, -14], [9, -14]] },
  west: { eaves: 23.4, ring: [[5.57, -26], [44.48, -26], [44.58, -36.1], [7.87, -36.77]] },
} satisfies Record<string, Part>
/** What reaches down to the ground of it: rooms behind black glass at three corners, the stair in its folded steel; the rest is open. */
export const CORES = {
  south: [[1.6, -1.4], [9.5, -1.4], [9.5, -11.5], [3.8, -11.5]],
  north: [[34, -1.4], [42.9, -1.4], [42.9, -12.8], [34, -12.8]],
  west: [[4.5, -20], [9, -20], [13, -25.5], [43.4, -25.5], [44.58, -36.1], [7.87, -36.77]],
  stair: [[16.2, -17.2], [18.6, -13.6], [23.2, -13.8], [25.6, -17.6], [23, -21.4], [18.4, -21.2]],
} satisfies Record<string, Spot[]>
/** The four corners of the brick: from the square to the right, round it, back to the Calle del Gobernador. */
export const OUTLINE: Spot[] = [[0, 0], [44.2, 0], [44.58, -36.1], [7.87, -36.77]]
/** The wall of the house beside the square that the garden grows on, on the map: from the corner behind to the one on the Paseo. */
export const GARDEN: [Spot, Spot] = [[777.8, 787.2], [796.7, 783.4]]
