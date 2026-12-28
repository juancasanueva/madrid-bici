/** San Francisco el Grande and the square before it, laid in the axes of the church: the same places as tools/city/francisco.py, those of the street map, the land register and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'

/** The middle of the round: u runs to the north, w out of the front into the square. */
export const ORIGIN = { x: -1025.7, z: 845.5, turn: -1.9296 }
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** The axes of a place on the map. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), dx = x - ORIGIN.x, dz = z - ORIGIN.z; return [dx * c + dz * s, dz * c - dx * s] }

/** The round under the great dome; the bow of the front: its middle, how far from there to its face, how far it swings to both sides. */
export const ROUND = 19.4, BOW = { u: 0.65, w: 6.3, r: 27.9, half: 0.5215 }
/** A place on the front, `d` metres along it from its middle, `out` before its face. */
export const face = (d: number, out = 0): Spot => { const a = d / BOW.r; return [BOW.u + Math.sin(a) * (BOW.r + out), BOW.w + Math.cos(a) * (BOW.r + out)] }
/** The towers: where their middles are, and half as wide as they are. */
export const TOWERS: Spot[] = [[-10.25, 16.25], [11.4, 16.25]], TOWER = 3.2
/** The chapels and the low wings to both sides, from the front to the back; the choir. */
export const NORTH: Spot[] = [[14.4, 30.5], [31.4, 26.6], [31.3, 17.3], [26.8, 17.3], [28.3, 13.7], [30, 8], [30.7, 3.8], [31, -2.6], [30.4, -8.5], [29.7, -11.4], [27.9, -17.1], [25.7, -21.6], [14.5, -21.3]]
export const SOUTH: Spot[] = [[-13.1, 30.5], [-29.1, 26.9], [-29.2, 20.9], [-21, 22.4], [-29.3, 11.1], [-29.4, -14], [-26.3, -14], [-26.2, -16.5], [-23.7, -20.1], [-13.8, -20.4]]
export const CHOIR: Spot[] = [[-10.5, -39.8], [10.7, -39.8], [14.5, -21.8], [-13.8, -21.7]]
/** The railing before the front, from the south to the north. */
export const RAILING: Spot[] = [[-16.2, 29.9], [-17.7, 36.4], [-14, 38.4], [-9.8, 40], [-5.5, 41.1], [-1.1, 41.6], [3.3, 41.5], [7.7, 41], [12.1, 39.9], [16.2, 38.3], [20.1, 36.2], [18.3, 29.7]]
/** The round bed in the square and the island north of it, on the map, and how wide their stone rims are. */
export const BED = { x: -970.05, z: 823.5, r: 4.55 }, ISLAND: Spot[] = [[-975.4, 793.3], [-976, 796.8], [-975.2, 807.8], [-974.3, 808.4], [-971.1, 807.5], [-971.3, 806.2]], RIM = 0.3
