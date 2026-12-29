/** The Plaza de Colón: the oval pool with its island, the gardens behind their wall of water, whose deck lies higher than the street, and the twin towers across the square; the same places as tools/city/colon.py, from the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'

/** How far water stands over the ground under it, and pavement over the land. */
export const KERB = 0.13, RISE = 0.25
/** The oval pool, the stone rim about it, how high one walks beside it. */
export const OVAL: Spot[] = [[1024.4, -802.9], [1021.3, -798.4], [1018.8, -794.3], [1017.6, -791.8], [1016.2, -787.6], [1014.9, -783.2], [1014.3, -778.8], [1014.2, -774.4], [1014.4, -770], [1015.3, -765.9], [1016.8, -761], [1018.7, -758.1], [1021.4, -755.9], [1024.1, -755.3], [1026.3, -755.3], [1028.8, -756], [1030.7, -757], [1032.5, -758.8], [1035, -762], [1037.4, -765.7], [1039.4, -769.7], [1040.8, -773.6], [1042.1, -777.7], [1042.7, -781.3], [1043, -785.6], [1042.9, -788.9], [1042.6, -793], [1042, -796.8], [1040.8, -800.9], [1039.2, -803.4], [1036.8, -805.6], [1033.1, -806.7], [1028.9, -806.4]]
export const RIM = 1.9, STREET = 13.95
/** The island with the monument: its middle, how far it is turned, half as wide as it is. */
export const ISLAND = { x: 1028.72, z: -780.9, turn: 0.2083, half: 6.3 }
/** The round basin at the south end of the wall of water: u runs from the street into the gardens, w along the wall to the south. */
export const ORIGIN = { x: 1080, z: -726, turn: 0.3205 }
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** The axes of a place on the map. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), dx = x - ORIGIN.x, dz = z - ORIGIN.z; return [dx * c + dz * s, dz * c - dx * s] }
/** How high the deck lies, the street under its wall, and the mirror of water before the great stones. */
export const DECK = 16, LOW = 14.05, MIRROR = 17
/** Before the round: the wall and the outer edge of the pool under it, the inner edge of the upper pool, the round terrace; how far the wall runs to the north; the edge of the deck in the gardens. */
export const WALL = 14.2, OUTER = 18, INNER = 13, ROUND = 7.4, NORTH = -59.3, EDGE = 4.6, DISC = 17.4, SHORE = -4.3, RING = 10.8
/** The pools end at this angle beyond the south, the round stairs run from there to the other one, so far out. */
export const END = -0.28, STAIRS: Spot = [-0.24, 0.66], FOOT = 20.7
/** The way up from the north. */
export const RAMP = { left: -5.2, right: 2.6, foot: -74 }
/** The pool that mirrors the great stones at the east end of the gardens. */
export const POOL: Spot[] = [[1190.5, -758], [1201, -762], [1207.6, -745], [1206.6, -730], [1204.6, -712.5], [1201, -690], [1191.5, -692.5], [1195.4, -705], [1197, -724], [1196, -742]]
/** The walks across the gardens, the bow of benches, the paved ground of the great stones. */
export const NORTHERN: Spot[] = [[1095.6, -738.6], [1178.5, -767.6], [1222, -783.6], [1227, -773], [1187, -758.6], [1099.4, -727.4]], SOUTHERN: Spot[] = [[1099.4, -723.6], [1158, -703.4], [1184, -693.6], [1184, -686.4], [1155, -695.6], [1095, -715]]
export const BOW: Spot[] = [[1180, -759], [1191.4, -756], [1196, -742], [1197, -724], [1195.4, -705], [1191.4, -690], [1179, -689], [1183, -697], [1186, -714], [1186, -730], [1183.5, -745]]
export const STONES: Spot[] = [[1201, -762], [1212, -772], [1226, -771.5], [1229, -758.9], [1220.4, -722], [1219, -711], [1204.6, -712.5], [1206.6, -730], [1207.6, -745]]
/** The small house over the hall below the ground. */
export const HOUSE: Spot[] = [[1103.5, -776], [1106.4, -784.4], [1122.9, -779.1], [1120.2, -770.5]]
/** Where the mast stands with the great flag. */
export const MAST = { x: 1178.4, z: -723 }
/** The two towers across the square: u to the right of the way between them, w towards the square; their plates from corner to corner, and the low house they stand on. */
export const TOWERS = { x: 971.8, z: -842.1, turn: 0.3218 }, PLATES = [[-21.6, -3.7, -2.6, 13.4], [4.4, -13.8, 21.4, 5.6]] as const
export const HALL: Spot[] = [[-16.2, -26.8], [-21, -8.4], [-24, -9.2], [-26.9, 1.1], [-30.5, 14.1], [-14.3, 13.8], [1.8, 13.7], [1.8, 7.1], [22.2, 5.6], [22, -21], [15.9, -21.9], [10.4, -22.8]]

/** Places at so far from the middle of the round, from one angle to another, on its axes; 0 is the south, a quarter turn the gardens. */
export const about = (r: number, a = -Math.PI, b = Math.PI, n = 48): Spot[] => Array.from({ length: n + 1 }, (_, k): Spot => { const t = a + ((b - a) * k) / n; return [r * Math.sin(t), r * Math.cos(t)] })
/** Along the wall at so far from the middle: from the north down, then round to the south. */
export const line = (r: number, n = 24): Spot[] => [[-r, NORTH], ...about(r, -Math.PI / 2, END, n)]
