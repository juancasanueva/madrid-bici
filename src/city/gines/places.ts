/** San Ginés on the Calle del Arenal: the same places as tools/city/gines.py, from the land register and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the courtyard's gate, how far the church is turned; u runs to the right as one looks at it from the Calle del Arenal, w out to that street. */
export const CHURCH: Axes = { x: -368.8, z: 90.5, turn: -2.7919 }
export const at = (u: number, w: number): Spot => turned(CHURCH, u, w)

export type Part = { eaves: number; ring: Spot[] }
/** The houses one by one: how high their eaves lie over the pavement before the gate, their outline. */
export const HOUSES = {
  east: { eaves: 12.4, ring: [[-13.5, 0], [-6.9, 0], [-7.1, -10.9], [-14.9, -10.7]] },
  chapel: { eaves: 12.4, ring: [[6.9, 0], [25, 0], [24.5, -16.2], [7, -15.8]] },
  front: { eaves: 14.6, ring: [[-7.1, -11], [7, -11], [7, -15.8], [-7.4, -15.5]] },
  back: { eaves: 13, ring: [[-7.4, -15.5], [17.7, -15.9], [17.3, -23.1], [2.5, -21.9], [-7.6, -20.8]] },
  tower: { eaves: 34, ring: [[17.7, -15.9], [24.5, -16.2], [24.4, -23.3], [17.3, -23.1]] },
  aisle: { eaves: 12.3, ring: [[2.5, -21.9], [17.3, -23.1], [24.4, -23.3], [24.2, -27.8], [2.4, -27]] },
  nave: { eaves: 19.4, ring: [[1.8, -27], [24.2, -27.8], [23.7, -40.5], [1.2, -39.5]] },
  south: { eaves: 12.3, ring: [[1.2, -39.5], [23.7, -40.5], [23.6, -45.1], [16.5, -44.7], [1, -44.5]] },
  corner: { eaves: 18.9, ring: [[16.5, -44.7], [23.6, -45.1], [23.2, -51.7], [16.1, -51.2]] },
  range: { eaves: 16.7, ring: [[-11.4, -44.3], [16.5, -44.7], [16.1, -51.2], [-11.7, -50]] },
  end: { eaves: 15, ring: [[-19.1, -38.6], [-10.3, -38.4], [-11.4, -44.3], [-11.7, -50], [-16.5, -45]] },
  crossing: { eaves: 25.6, ring: [[-9.6, -27], [1.8, -27.7], [1.2, -39.1], [-10.3, -38.4]] },
  north: { eaves: 21.4, ring: [[-9.9, -20.7], [2.5, -21.9], [2.4, -27.2], [-9.6, -27]] },
  arm: { eaves: 21.4, ring: [[-10.3, -38.4], [1.2, -39.1], [1, -44.5], [-11.4, -44.3]] },
  apse: { eaves: 17.5, ring: [[-18.5, -26.4], [-9.6, -27], [-10.3, -38.4], [-19.1, -38.6]] },
  lane: { eaves: 13.6, ring: [[-17.8, -10.9], [-7.1, -10.9], [-7.6, -20.8], [-9.9, -20.7], [-9.6, -27], [-18.5, -26.4]] },
} satisfies Record<string, Part>
export type Name = keyof typeof HOUSES
/** The dome of the chapel on the corner: its middle, how wide its eight-sided foot is, how high. */
export const DOME = { u: 15.8, w: -10.1, r: 3.3, foot: 16.5 }
/** The courtyard behind its gate, and the wooden stall of old books along the wall in the Pasadizo de San Ginés. */
export const COURT: Spot[] = [[-6.9, 0], [6.9, 0], [7, -11], [-7.1, -11]]
export const STALL: Spot[] = [[-14, 0], [-13.5, 0], [-14.9, -10.7], [-17.8, -10.9], [-17.6, -8.3], [-15, -7.2]]
