/** The Palacio del Marqués de Salamanca on the Paseo de Recoletos: the palace with its porch of three arches, a long wing on either side, the gatehouse, the low house along the northern edge, the garden with its drive of setts behind a railing: the same places as tools/city/salamanca.py, from the land register, the street map and the picture from the air, in metres. */
import { shut } from '../shut'
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front, how far it is turned; u runs along it to the right as one looks at it from the garden, which is to the south, w out to the Paseo. */
export const SALAMANCA: Axes = { x: 972.6, z: -366.75, turn: 2.098 }
export const at = (u: number, w: number): Spot => turned(SALAMANCA, u, w)
/** How high the drive before the porch lies over the sea of the map. */
export const FOOT = 8

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over that drive, their outline. Behind the palace lies the low house that closes its court. */
export const HOUSES = {
  palace: { eaves: 15.7, ring: [[-21, 0], [21, 0], [21.6, -44.4], [-20.5, -44.9]] },
  south: { eaves: 15.7, ring: [[31, 13.3], [42.8, 13.3], [42.8, 9.45], [48.1, 9.5], [45.4, -52.8], [32, -52]] },
  north: { eaves: 15.7, ring: [[-42.8, 12.4], [-31, 12.5], [-30.6, -43.5], [-42.4, -43.9]] },
  gatehouse: { eaves: 4.9, ring: [[42.8, 9.45], [42.7, 19.6], [43, 20.7], [44.4, 21.1], [48.6, 20.6], [48.1, 9.5]] },
  low: { eaves: 7.2, ring: [[-43.4, 47.2], [-36.5, 45.9], [-35.8, 12.4], [-42.8, 12.4]] },
  southlink: { eaves: 11.4, ring: [[21.1, -12], [31.3, -11.9], [31.6, -20.3], [21.3, -20.4]] },
  northlink: { eaves: 11.4, ring: [[-30.9, -12.6], [-20.9, -12.5], [-20.8, -20.6], [-30.8, -20.5]] },
  back: { eaves: 14, ring: [[-20.9, -51.6], [22.4, -51.7], [22.1, -57.4], [-20.9, -57.4]] },
  yard: { eaves: 4.4, ring: [[-42.4, -43.9], [-30.6, -43.5], [-29.9, -51.5], [-20.9, -51.6], [-20.9, -57.4], [-42.4, -57.4]] },
} satisfies Record<string, Part>
/** The ground behind the railing, from its northern end round by the two gates and along the houses; the lawn in it, the rest being laid with setts. */
export const GROUNDS: Spot[] = [[-36.5, 45.9], [-33, 45.2], [-32.5, 43.6], [-25.8, 42.4], [-25.5, 44.5], [37.7, 32.2], [40.2, 32], [40.8, 29.8], [43.6, 26.1], [45.6, 25], [48.8, 25.1], [48.6, 20.6], [44.4, 21.1], [43, 20.7], [42.7, 19.6], [42.8, 13.3], [31, 13.3], [31.3, -11.9], [21.1, -12], [21, 0], [-21, 0], [-20.9, -12.5], [-30.9, -12.6], [-31, 12.5], [-35.8, 12.4]]
export const LAWN: Spot[] = [[-25.5, 44.5], [37.7, 32.2], [34.7, 27.5], [28.8, 23.2], [22.5, 18.4], [19.7, 15.5], [17.6, 12.7], [16.1, 11.3], [14, 10.7], [11.8, 11], [9.5, 12], [7, 13.6], [5.3, 14.5], [3.4, 15], [0.9, 15.3], [-1.7, 15.1], [-3.9, 14.3], [-6.6, 12.8], [-8.7, 11.6], [-11.3, 10.8], [-12.8, 10.6], [-14.2, 11], [-16.3, 11.7], [-18.3, 13.5], [-19.8, 15.7], [-22.6, 18.8], [-24.3, 24], [-24.6, 30.7], [-25.2, 38.7]]
/** The fountain on the lawn before the porch. */
export const FOUNTAIN: Spot = [1.4, 26.5]
/** Whether a place lies behind the railing. */
export const inGrounds = shut([GROUNDS.map((p) => at(...p))])
