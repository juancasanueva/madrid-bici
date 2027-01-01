/** The church of San Manuel y San Benito on the Calle de Alcalá, across from the Retiro: a bell tower on the corner, two porches beside it, a great dome of sixteen sides between eight turrets, a gabled arm, two round chapels, the garden behind its railing: the same places as tools/city/manuel.py, from the land register, the street map and photographs, in metres. */
import { shut } from '../shut'
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front of the tower, how far it is turned; u runs along it to the right as one looks at it from the corner, w out to the corner. */
export const MANUEL: Axes = { x: 1405.33, z: -285.15, turn: -0.8856 }
export const at = (u: number, w: number): Spot => turned(MANUEL, u, w)
/** How high the pavement before the tower lies over the sea of the map. */
export const FOOT = 23.8

export type Part = { eaves: number; ring: Spot[] }
/** Its parts one by one: how high their walls go over that pavement, their outline. */
export const HOUSES = {
  tower: { eaves: 29, ring: [[-2.7, 0], [2.7, 0], [2.7, -5.4], [-2.7, -5.4]] },
  porches: { eaves: 14.5, ring: [[-2.7, -3.75], [2.7, -3.75], [6.45, -6.3], [6.45, -14.6], [-6.45, -14.6], [-6.45, -6.3]] },
  core: { eaves: 14.5, ring: [[6.45, -14.6], [10.6, -18.35], [10.6, -31.65], [6.45, -35.4], [-6.45, -35.4], [-10.6, -31.65], [-10.6, -18.35], [-6.45, -14.6]] },
  arm: { eaves: 14.3, ring: [[10.6, -20.3], [13.1, -20.3], [13.1, -29.7], [10.6, -29.7]] },
  apse: { eaves: 14.5, ring: [[-10.6, -20.8], [-12.3, -20.8], [-15.15, -23.6], [-15.15, -27.2], [-12.3, -30], [-10.6, -30]] },
  link: { eaves: 9.3, ring: [[-10.6, -33.4], [-9.5, -32.4], [-14.8, -38], [-13.3, -39.1], [-11.4, -40.4], [-6.8, -35.4]] },
} satisfies Record<string, Part>
/** The axis of the dome, its rings from below: how wide, how high they go; the round chapel behind it, its radius, how high. */
export const DOME: Spot = [0, -25], RINGS: Spot[] = [[9.1, 21.7], [8.25, 24], [7.4, 27.5], [5.9, 30], [2.1, 32]]
export const CHAPEL: Spot = [0.5, -37.2], ROUND = 5.9, EAVES = 14.5
/** The bell stage over the shaft of the tower, its spire: half as wide, how high. */
export const BELLS: Spot[] = [[2.1, 35.6], [1.2, 39.5]]
/** The garden behind its railing, what of it is paved: the places before the two porches. */
export const GARDEN: Spot[] = [[2.68, 0.11], [10.14, -4.98], [22.28, -13.25], [23.48, -17.73], [0.91, -49.18], [-16.03, -41.52], [-29.32, -18.99], [-27.95, -18], [-10.05, -5.05], [-2.57, 0.35]]
export const PAVED: Spot[][] = [[[-2.57, 0.35], [-9.75, -4.85], [-6.16, -7.14], [-6.45, -6.3], [-2.7, -3.75]], [[2.68, 0.11], [9.8, -4.75], [6.21, -6.54], [6.45, -6.3], [2.7, -3.75]]]
/** Whether a place lies in it. */
export const inGarden = shut([GARDEN.map((p) => at(...p))])
