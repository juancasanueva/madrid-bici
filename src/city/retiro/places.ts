/** Where things are on the west side of the Retiro. The same as in tools/city/retiro.py, which lays its ground and writes down its hedges, beds and statues. */
import { turned, type Spot } from '../thing'

/** The walk of the statues: u from its middle towards the pond, w to the south, metres. */
export const WALK = { x: 1337.3, z: 154.05, turn: -0.0801 }
export const along = (u: number, w: number): Spot => turned(WALK, u, w)
export const beside = (x: number, z: number): Spot => { const c = Math.cos(WALK.turn), s = Math.sin(WALK.turn), a = x - WALK.x, b = z - WALK.z; return [a * c + b * s, b * c - a * s] }

/** The great pond from its north-western corner round by the east, how high its water lies and the walk about it, and how wide that is. */
export const POND: readonly Spot[] = [[1471.8, 1.6], [1599.6, -35.6], [1676.8, 232], [1549.4, 269.6]], WATER = 25.42, SHORE = 26, WALKED = 12.5
/** What of the ground lies beyond the edge of the map. */
export const BEYOND = { x0: 1500, z0: -50, x1: 1700, z1: 300 } as const

/** The monument to Alfonso XII: its middle, and the way from the water to the land. Its floor, its steps from the water up and how many degrees they reach to both sides. */
export const MONUMENT = { x: 1652.5, z: 97, turn: (-16.2 * Math.PI) / 180 }, FLOOR = 27.75, RADIUS = 30.6, STEPS = { in: 22.6, out: 28.5, fan: 58 } as const
/** Degrees from that way, to the south, and metres from the middle. */
export const about = (angle: number, r: number): Spot => { const a = MONUMENT.turn + (angle * Math.PI) / 180; return [MONUMENT.x + r * Math.cos(a), MONUMENT.z + r * Math.sin(a)] }
/** The house of the boats on its own ground in the water. */
export const BOATHOUSE: readonly Spot[] = [[1514.6, -13.4], [1548.6, -23.2], [1551.6, -12.8], [1517.4, -3.2]]

/** How high the ground of the Parterre lies from west to east. */
export const RISES: readonly (readonly [x: number, y: number])[] = [[1175, 14.5], [1185, 14.65], [1200, 15], [1215, 15.35], [1230, 15.8], [1245, 16], [1275, 16], [1290, 16.2], [1305, 16.6], [1320, 16.95], [1335, 17.25], [1350, 17.45], [1374, 17.6]]
export const rising = (x: number) => { const i = Math.min(Math.max(RISES.findIndex((r) => r[0] > x), 1), RISES.length - 1), [a, h] = RISES[i - 1], [b, k] = RISES[i], t = Math.min(Math.max((x - a) / (b - a), 0), 1); return h + (k - h) * t }
/** The round end of it: its middle, from where to where the ramps lie, between which degrees they climb, how high the landing is that they lead to, and the steps up from there. */
export const ROUND = { x: 1347.8, z: 318.3 } as const, RAMP = { in: 25.6, out: 33.5, from: 81, to: 13 } as const, LANDING = 20.3, UPPER = { from: 1378.3, to: 1383.2 } as const
/** The sunken court behind the gate and the steps out of it: x from, x to, z from, z to. */
export const COURT = { x0: 1175.6, x1: 1181.8, z0: 316.9, z1: 327.1 } as const, LOW = 13.75
export const FRONT = { x0: 1171.3, x1: 1175.6, z0: 316.9, z1: 327.1 } as const, ASCENT = { x0: 1181.8, x1: 1185, z0: 318.8, z1: 325.2 } as const
export const SIDES = [{ x0: 1175.6, x1: 1180, z0: 313.6, z1: 316.9 }, { x0: 1175.6, x1: 1180, z0: 327.1, z1: 330.5 }] as const
/** The terrace beside that court, as high as the garden: x where it ends towards the street, from z to z, and over how many metres it runs out to both sides. */
export const TERRACE = { x: 1172.4, z0: 305, z1: 340, out: 9 } as const
/** The middle of the bed with the stele. */
export const STELE: Spot = [1323.1, 319.5]

/** The gates to the street, each with the way one walks in: that of Spain, that of Felipe IV, that of Murillo. */
export const SPAIN = { x: 1177, z: 166.2, turn: Math.PI / 2 - 0.0801 }, FELIPE = { x: 1170.9, z: 322, turn: Math.PI / 2 - 0.02 }, MURILLO = { x: 1170.5, z: 597.5, turn: Math.PI / 2 - 0.021 }
