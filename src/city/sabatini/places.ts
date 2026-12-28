/** The Jardines de Sabatini, laid in their own axes: the same places as tools/city/sabatini.py, those of the street map, in metres. */
import { turned, type Spot } from '../thing'

/** The middle of the basin: u runs from there to the east, w to the palace in the south. */
export const ORIGIN = { x: -977.7, z: -216.9, turn: 0.0935 }
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** The axes of a place on the map. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), dx = x - ORIGIN.x, dz = z - ORIGIN.z; return [dx * c + dz * s, dz * c - dx * s] }

/** How high one walks: in the gardens and in the court of the palace beside them, on the square to the north, on the terrace of the palace. */
export const LEVEL = -12.57, SQUARE = -11.07, TERRACE = -8.17
/** The ground between the walls, from the north-west round by the east; the niches in the north hold the stairs. */
export const GARDEN: Spot[] = [
  [-71.9, -40], [-59, -40], [-30.8, -40], [-30.8, -43.3], [-14.8, -43.3], [-14.8, -40], [15.9, -40], [15.9, -43.3], [30.8, -43.3], [30.8, -40], [62.1, -40.3], [66.7, -42], [76.5, -42],
  [77.2, -20.5], [77.5, -0.6], [77.6, 19.9], [77.7, 42.2], [-69.6, 44.4], [-69.6, 42.9],
]
export const COURT: Spot[] = [[-69.6, 44.4], [77.7, 42.2], [77.9, 90.3], [-93.2, 90.3], [-93.9, 78], [-93.6, 71.2], [-89.7, 58.3], [-84.8, 52.4], [-76.9, 46.9]]
/** The front of the terrace before the palace: from u to u along this line. */
export const FRONT = { west: -72, east: 70.6, w: 90.3 }
/** West of the way down the square ends at a wall over the street. */
export const CORNER: Spot[] = [[-71.9, -40], [-72.3, -54.6], [-73.3, -60.2], [-43.1, -91.9], [-43.1, -40], [-59, -40]]
/** The way down for wheels, from the square at `head` to the gardens at `foot`. */
export const RAMP = { west: -69.4, east: -61, foot: -40, head: -58 }
/** The flights of steps beside the two horses, from u to u; where they begin and end. */
export const FLIGHTS: Spot[] = [[-30.8, -26], [-21, -14.8], [15.9, 21.5], [26.5, 30.8]]
export const STEPS = { foot: -39.8, head: -43.3 }
/** Four gardens of box, each of four beds about a small fountain: their middles; how far they reach; half a path; the round about the fountain. */
export const PARTERRES: Spot[] = [[45.3, -17.6], [45.4, 16.4], [-45.5, -17.3], [-45.5, 16.8]]
export const REACH = { west: 13.45, east: 14.2, north: 13.6, south: 14.2 }, PATH = 0.8, ROUND = 5
/** Low hedges in the shape of a key along the wide paths: their corners, how wide and how long. */
export const KEYS: Spot[] = [23, -24.9].flatMap((u) => [-31.5, -16.1, 4.1, 19.4].map((w): Spot => [u, w]))
export const KEY = { wide: 2.9, long: 11.6 }
/** About the basin: half its width, its northern and its southern end; the same of the inner hedge and the outer one. */
export const BASIN = { half: 8.75, north: -24.35, south: 24.75, corner: 2.9 }, INNER = { half: 10.35, north: -26.1, south: 26 }, OUTER = { half: 15.5, north: -31.2, south: 31.2 }
/** How far the quarter rounds at the corners of its rim are cut in, how far the rim reaches, and half the way through the gaps of the hedges at both ends. */
export const CUT = 3, RIM = { half: 9.6, north: -25, south: 25.4 }, GAP = 1.3
/** The high hedge before the wall of the court: from u to u, w to w. */
export const SCREEN = { west: -58.2, north: 38.4, east: 66.8, south: 44.3 }
/** The way down from the Calle de Bailén: from its gate at the wall to both sides, and back to the foot between two walls. */
export const STAIRS = { outer: 77.5, middle: 74.5, inner: 70.6, north: -20.4, south: 20.2, gate: -0.6 }
/** Its gate in the wall, from w to w. */
export const GATE = { from: -2.1, to: 1.3 }
