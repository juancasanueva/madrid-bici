/** The Bolsa de Madrid over the Plaza de la Lealtad, laid in the axes of the house: the same places as tools/city/bolsa.py, those of the street map, the land register and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'

/** The middle of the porch, on the line its columns stand behind: u runs along the front to the south-east, w out to the square. */
export const ORIGIN = { x: 877.1, z: 143.35, turn: 0.8745 }
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** The axes of a place on the map. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), dx = x - ORIGIN.x, dz = z - ORIGIN.z; return [dx * c + dz * s, dz * c - dx * s] }

/** All the house stands on: the front between the wings, which swing out to the square; the long sides; the round hall behind. */
export const BODY: Spot[] = [[-32.5, 0.2], [-24.6, -2.3], [-24.6, -3.6], [24.6, -3.6], [24.6, -2.3], [32.5, 0.2], [47.6, -21.3], [24.1, -41], [14.9, -40.6], [14.7, -43.6], [13.6, -47.6], [10, -52.7], [3.5, -55.9], [-3.8, -56.1], [-10.2, -53.4], [-14.2, -48.6], [-15.2, -43.9], [-15.3, -40.8], [-20.4, -40.7], [-45.2, -9.9]]
/** How far the arcades to both sides of the porch lie open, behind the front. */
export const OPEN = -8.5
/** The garden behind its railing in front of the left wing, and the bed to the right of the steps. */
export const GARDEN: Spot[] = [[-66.6, 17.2], [-48.4, -5], [-40.6, 2], [-36.6, 11.2], [-45.6, 16.7], [-56.6, 24.7], [-58.8, 24.1], [-62.6, 21.8]], BED: Spot[] = [[15.2, -3.4], [24.2, -3.4], [24.2, 4.6], [15.2, 4.6]]
/** The line of the hedge about the garden and before the left arcade, up to the steps; that of the bed. The street lies to the right of both. */
export const HEDGE: Spot[] = [[-48.2, -5.4], [-66.6, 17.2], [-62.6, 21.8], [-58.8, 24.1], [-56.6, 24.7], [-45.6, 16.7], [-36.6, 11.2], [-15.8, 6.2]], ASIDE: Spot[] = [[15.8, 4.4], [24, 4.4], [24, -3]]
