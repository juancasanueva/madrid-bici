/** The Congreso de los Diputados and the Plaza de las Cortes, laid in the axes of the house: the same places as tools/city/cortes.py, those of the street map, the land register and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'

/** The middle of the six columns: u runs along the front to the east, w over the street into the square. */
export const ORIGIN = { x: 491.6, z: 221.3, turn: 0.3379 }
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** The axes of a place on the map. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), dx = x - ORIGIN.x, dz = z - ORIGIN.z; return [dx * c + dz * s, dz * c - dx * s] }

/** The walls: wings to both sides of the porch, long sides, the chamber behind. */
export const BODY: Spot[] = [[-27.7, -2.3], [-9.9, -2.3], [-9.9, -1.2], [9.9, -1.2], [9.9, -2.3], [27.9, -2.3], [28.2, -62.5], [15.8, -62.5], [15.8, -68.4], [-13.7, -68.4], [-13.7, -62.7], [-26.8, -62.7]]
/** The square between the three streets, a hedge round its eastern end, and how wide the bed of the hedge is to both sides. */
export const SQUARE: Spot[] = [[-13.4, 20.4], [52, 20.4], [57.6, 24.4], [56.4, 29.4], [18, 66.4], [3.4, 79], [-1, 77], [-14.8, 30]]
export const HEDGE: Spot[] = [[27.7, 24.7], [44.2, 25.2], [48.4, 25.8], [50.3, 26.6], [51.6, 27.6], [51.8, 28.7], [50.8, 31], [46.3, 35], [24.5, 54.4]], BED = 0.62
/** Cervantes on his pedestal. */
export const CERVANTES: Spot = [31.9, 34.8]
