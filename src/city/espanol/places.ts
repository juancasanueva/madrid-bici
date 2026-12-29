/** The Teatro Español on the Plaza de Santa Ana: the same places as tools/city/espanol.py, from the land register and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the main front, how far it is turned; u runs to the right as one looks at it from the plaza, w out to the plaza. */
export const THEATRE: Axes = { x: 195.905, z: 366.27, turn: 1.477 }
export const at = (u: number, w: number): Spot => turned(THEATRE, u, w)

export type Part = { eaves: number; ring: Spot[] }
/** The houses one by one: how high their eaves lie over the pavement before the doors, their outline. */
export const HOUSES = {
  front: { eaves: 14.1, ring: [[-11.6, 0], [11.6, 0], [11.4, -8], [-11.6, -8]] },
  base: { eaves: 5.5, ring: [[-33.8, 0], [-11.6, 0], [-11.6, -1.3], [-33.7, -1.3]] },
  wing: { eaves: 14.1, ring: [[-33.7, -1.3], [-11.6, -1.3], [-11.6, -9], [-33.1, -9]] },
  lane: { eaves: 14.1, ring: [[-33.1, -9], [-28.3, -9], [-28.3, -26], [-17.6, -26], [-17.6, -30], [-32, -30]] },
  hall: { eaves: 10.8, ring: [[-28.3, -9], [-17.6, -9], [-17.6, -26], [-28.3, -26]] },
  gap: { eaves: 11, ring: [[-17.6, -9], [-11.2, -9], [-11.2, -30], [-17.6, -30]] },
  rear: { eaves: 11.8, ring: [[-32, -30], [-11.1, -30], [-11.1, -37], [-16.1, -37], [-16.1, -41.2], [-31.3, -41.1]] },
  house: { eaves: 14.6, ring: [[-11.2, -8], [10.4, -8], [10.3, -25.6], [-11.2, -25.6]] },
  stage: { eaves: 16, ring: [[-11.1, -25.6], [10.2, -25.6], [10, -37], [-11.1, -37]] },
  back: { eaves: 13.2, ring: [[-16.1, -37], [5.4, -37], [5.4, -49.1], [-16, -50.6]] },
  arm: { eaves: 13.6, ring: [[10.3, -22.1], [20.5, -22.4], [20, -26.5], [10.2, -25.7]] },
} satisfies Record<string, Part>
export type Name = keyof typeof HOUSES
