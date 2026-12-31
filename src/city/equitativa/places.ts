/** The Palacio de la Equitativa on the corner of the Calle de Alcalá and the Calle de Sevilla: two long fronts that meet in a round corner under a lantern of iron, later storeys drawn back behind their parapet: the same places as tools/city/equitativa.py, from the land register, the street map, the picture from the air and photographs, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The axis of the round corner, how far it is turned; w runs out half way between the two streets, u to the right as one looks at the corner, which is to the Calle de Alcalá. */
export const EQUITATIVA: Axes = { x: 206.93, z: 69.76, turn: -2.2368 }
export const at = (u: number, w: number): Spot => turned(EQUITATIVA, u, w)
/** How high the pavement before the corner lies over the sea of the map. */
export const FOOT = 15.12

/** Where its two fronts end: on the Calle de Sevilla at the next house and at the corner, on the Calle de Alcalá at the corner and at the next house. How wide the round corner is from its axis. */
export const SOUTH: Spot = [-26.54, -56.76], LEFT: Spot = [-4.16, -1.4], RIGHT: Spot = [4.16, -1.47], WEST: Spot = [22.89, -47.81], ROUND = 3.45
export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over that pavement, their outline. */
export const HOUSES = {
  house: { eaves: 28, ring: [[-26.54, -56.76], [-4.16, -1.4], [-3.24, -1.18], [-3.33, 0.89], [-2.08, 2.75], [0, 3.45], [2.08, 2.75], [3.33, 0.89], [3.24, -1.18], [4.16, -1.47], [22.89, -47.81], [16.15, -50.56], [10.33, -36.68], [3.52, -39.5], [-2.79, -42.16], [-4, -40.45], [-6.85, -39.25], [-10.07, -36.94], [-19.49, -59.74]] },
  step: { eaves: 31.3, ring: [[-24.04, -57.84], [-3.25, -6.28], [-1.7, -6.85], [0, -7.06], [1.7, -6.85], [3.45, -6.23], [20.93, -48.71], [16.15, -50.56], [10.33, -36.68], [3.52, -39.5], [-2.79, -42.16], [-4, -40.45], [-6.85, -39.25], [-10.07, -36.94], [-19.49, -59.74]] },
  top: { eaves: 34.6, ring: [[-22.34, -58.55], [-12.99, -35.81], [-10.07, -36.94], [-4.93, -24.39], [5.32, -24.47], [10.06, -36.01], [10.33, -36.68], [3.52, -39.5], [-2.79, -42.16], [-4, -40.45], [-6.85, -39.25], [-10.07, -36.94], [-19.49, -59.74]] },
  turret: { eaves: 41, ring: [[-1.7, 1.7], [1.7, 1.7], [1.7, -1.7], [-1.7, -1.7]] },
} satisfies Record<string, Part>
