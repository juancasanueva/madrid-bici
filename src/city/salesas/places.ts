/** The church of the Salesas Reales behind its forecourt, and the old convent beside it, now the Palacio de Justicia: the same places as tools/city/salesas.py, from the land register, the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the church front, how far it is turned; u runs to the right as one looks at it from its gate, w out to the gate. The same for the court from the Calle de Bárbara de Braganza. */
export const CHURCH: Axes = { x: 734.45, z: -675.35, turn: 0.2936 }, COURT: Axes = { x: 771.45, z: -621.2, turn: 0.29995 }
export const at = (u: number, w: number): Spot => turned(CHURCH, u, w)

/** The church as it stands on the ground; its two towers, and how deep they are. */
export const BODY: Spot[] = [[-15.69, 0], [15.6, 0], [15.31, -10.01], [11.75, -10.03], [12.47, -34.06], [7.12, -34.27], [7.17, -46.09], [-17.12, -45.98]]
export const TOWERS: Spot[] = [[-15.69, -10.95], [10.76, 15.6]], DEEP = 6.25
/** Nave, arms and choir under their high roofs: from u to u, from w to w; the middle of the dome and how far out it reaches. */
export const NAVE = [-8.05, 8, 0, -20.8] as const, ARMS = [-13.05, 12.3, -20.8, -34.4] as const, CHOIR = [-7.05, 7.15, -34.4, -46] as const
export const DOME: Spot = [0.04, -27.75], ROUND = 7.1
/** The court: its outer walls from the corner at the forecourt against the clock, and the courtyards in it. */
export const WALLS: Spot[] = [[-35.5, 0], [40, 0], [39.6, -19.4], [36.4, -19.4], [36.2, -41.6], [39.9, -41.6], [39.45, -61.3], [36.05, -61.3], [35.9, -83], [39.75, -83], [39.85, -101.9], [14.9, -101.9], [15, -112.4], [-48.4, -112.3], [-48.4, -101.8], [-69.4, -101.8], [-68.8, -86.7], [-44.5, -86.7], [-44.4, -75], [-39.1, -75], [-39.6, -50.9], [-35.7, -50.9]]
export const YARDS: Spot[][] = [[[6.4, -35.2], [6.5, -15.1], [-20.3, -14.8], [-20.4, -35]], [[20.8, -19.2], [20.7, -34.5], [25.8, -34.5], [25.8, -19.3]], [[-20.4, -58.4], [-20.5, -86.5], [5.8, -86.7], [6, -58.5]], [[20.3, -86.9], [26.2, -86.9], [25.5, -67.6], [20.4, -67.5]], [[-5.2, -92], [-5.3, -100.9], [1.7, -100.9], [1.8, -92.1]], [[-43.6, -91.2], [-43.7, -100.6], [-34.1, -100.4], [-34, -91]]]
/** The railing of the forecourt from the church to the corner and along the street, how far the gate in it stands open, the side gate. */
export const RAILING: Spot[] = [[-15.7, 0], [-14.8, 20.1], [-14.4, 37.4], [-11.3, 40.6], [15.6, 40.8]], GATE = [-2.4, 2.8] as const, SIDE = [18.7, 21.5] as const
/** The flights of steps up to the church: from where to where, and how high each leads; how wide walk, flights and platform are. */
export const STEPS = [[38.9, 37.7, 18.05], [12.6, 11.2, 18.67], [9.7, 6.6, 19.9]] as const
export const WALK = [-4.5, 4.5] as const, FLIGHTS = [-6.4, 5.7] as const, PLATFORM = [-9.2, 8.9] as const
/** How high the beds beside them lie, from the church out to the street. */
export const BEDS: Spot[] = [[0, 19.6], [7, 19.4], [13.5, 18.3], [41, 18.2]]
