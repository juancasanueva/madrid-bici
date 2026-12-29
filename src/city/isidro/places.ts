/** The Colegiata de San Isidro on the Calle de Toledo: the same places as tools/city/isidro.py, from the land register, the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front, how far it is turned; u runs to the right as one looks at it from the Calle de Toledo, w out to the street. */
export const ISIDRO: Axes = { x: -416.85, z: 565.15, turn: 1.7208 }
/** The door of the old school beside it: the middle of its front of three storeys. */
export const SCHOOL: Axes = { x: -420.25, z: 600.15, turn: 1.6247 }
export const at = (u: number, w: number): Spot => turned(ISIDRO, u, w)

/** All that is built here of the church and its houses: what stands behind the choir stays as the records have it. */
export const BODY: Spot[] = [[-15.73, 0], [15.73, 0], [15.92, -8.12], [16.47, -35.21], [18.19, -37.89], [18.48, -54.73], [16.99, -55.21], [11.09, -57.45], [10.12, -65.9], [-3.9, -66.31], [-2.54, -70.66], [0.94, -82.42], [-5.96, -84.61], [-9.95, -72.88], [-15.81, -55.41], [-25.49, -15.11], [-15.38, -14.41], [-15.44, -8.84]]
/** The front with its towers, as deep as they are; the towers from the middle of the front, half as wide as they are. */
export const FRONT: Spot[] = [[-15.73, 0], [15.73, 0], [15.92, -8.12], [-15.44, -8.84]], TOWERS: Spot[] = [[-11.35, -4.3], [11.45, -4.2]], TOWER = 3.7
/** The nave between its chapels, the arms of the church, the choir: from one side to the other, from the front to the back. */
export const NAVE = [-9.5, -36, 10.9, -8.4] as const, ARMS = [-15.6, -56, 17.6, -36.2] as const, CHOIR = [-9, -65.9, 10.1, -56] as const
/** The low roofs of the chapels on both sides of the nave. */
export const CHAPELS = [[-15.4, -36, -9.5, -8.8], [10.9, -36, 16.3, -8.2]] as const
/** The middle of the dome, half the square it stands on, and as far out as its eight corners. */
export const DOME: Spot = [1.14, -45.63], CROSSING = 9.9, DRUM = 9.95
/** The wall along the Calle de la Colegiata, from the last house up to the Calle del Duque de Alba, and where along it the low part ends and the high one. */
export const SIDE: Spot[] = [[-25.49, -15.11], [-15.81, -55.41], [-9.95, -72.88], [-5.96, -84.61]], LOW_END = 20.6
/** The chapel with eight sides that rises from the low part, as far out as its corners. */
export const CHAPEL: Spot = [-17.8, -22.1], EIGHT = 4
