/** The Monasterio de la Encarnación on its square: the same places as tools/city/encarnacion.py, from the land register, the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the church front, how far it is turned; u runs to the right as one looks at it from the square, w out to the square. */
export const CHURCH: Axes = { x: -755.9, z: -206.9, turn: -0.6747 }
export const at = (u: number, w: number): Spot => turned(CHURCH, u, w)

/** Church, arms and choir as they stand on the ground; the drum over the crossing as far out as its eight corners. */
export const NAVE: Spot[] = [[-5.75, 0], [5.75, 0], [5.75, -24.25], [9.25, -24.25], [9.25, -35.25], [5.85, -35.25], [5.85, -38.55], [-5.85, -38.55], [-5.85, -35.25], [-9.2, -35.25], [-9.2, -24.25], [-5.75, -24.25]]
export const DRUM: Spot = [0.08, -29.98], EIGHT = 5.95
/** The outer walls of the wings, from the church round the left one to the Calle de San Quintín, and how deep they are. */
export const LEFT: Spot[] = [[-5.75, 0], [-8.35, 0], [-8.42, 14.5], [-31.98, 14.4], [-36.47, 18.85], [-57.02, -0.92]], DEEP = 6.6
/** The link on the right, and the wing along the whole Calle de la Encarnación. */
export const LINK: Spot[] = [[5.75, 0], [10.6, 0], [10.6, -6.6], [5.75, -6.6]], RIGHT: Spot[] = [[7.52, 14.5], [13.92, 14.46], [13.27, -71.98], [6.87, -72]]
/** The forecourt between the wings, how high it lies, how far its plinth reaches before the railing, the steps in the middle of it. */
export const FORECOURT: Spot[] = [[-8.35, 0], [7.4, 0], [7.52, 14.5], [-8.42, 14.5]], LEVEL = 1.5, PLINTH = 15, STEPS = [-2.05, 1.25, 15.9] as const
/** Where the pillars of the railing stand, from the left wing to the right one. */
export const PILLARS = [-8.2, -5.22, -2.05, 1.25, 4.42, 7.3], RAIL = 14.5
/** The walk of pebbles from the steps down to the street: half as wide as it is, from where to where. */
export const WALK = [2.2, 20.4, 37.6] as const
/** Where Lope de Vega stands, on the map. */
export const LOPE = { x: -758.2, z: -174.8 }
/** The trees of the square: x, z, kind, height. */
export const CEDARS: Spot[] = [[-765.1, -176.1], [-758.4, -181.8]], CYPRESS: Spot = [-737.9, -198.6]
