/** Where things stand in the Plaza de la Independencia, metres on the map: the gate by its outline, the square behind the railing of the Retiro as measured in the picture from the air. The same numbers as tools/city/alcala.py. */
import { turned, type Spot } from '../thing'

/** The gate; its front with the ten columns and the royal arms looks east, up the Calle de Alcalá. */
export const GATE = { x: 1171.9, z: -199.8, turn: Math.atan2(-0.988, -0.157) }
/** A place u to the right of its middle and w before it, seen from the east. */
export const by = (u: number, w: number): Spot => turned(GATE, u, w)

/** Pale slabs about it: so far to either side, and towards either street; beyond the second pair the island is laid with setts. */
export const APRON = { side: 25.2, east: 14.6, west: 13.2 } as const, SETTS = { east: 37, west: 27 } as const
/** Within this oval the beds are grey, outside it rosemary grows. */
export const GREY = { u: 34, w: 16.4 } as const

/** The gate of the Retiro. */
export const PARK = { x: 1238.4, z: -164.4, turn: (Math.PI * 2) / 3 }
/** A place so many metres walked in through it, and metres to the right of the way. In the frame of the gate u is v, and w is -a. */
export const walked = (a: number, v: number): Spot => turned(PARK, v, -a)
/** Its small square: how far the floor reaches in and to the sides, the two flights of steps, the lawn between them. */
export const COURT = { from: 0.6, to: 30.4, side: 15.4, flights: [[-15.1, -6.2], [5.8, 15.1]], lawn: [31.6, 40, -5.7, 5.3] } as const
/** Where each step begins, and how deep the last one is. */
export const STEPS = [30.4, 31.15, 31.9, 33.5, 34.2, 34.9, 36.5, 37.2, 37.9, 38.6, 39.3] as const, TREAD = 0.75
/** The bed of flowers with its corners cut off, and the pool in its midst with its kerb. */
export const BED: readonly Spot[] = [[16.7, -1.6], [19.3, -4.1], [30, -4.1], [30, 4.1], [19.3, 4.1], [16.7, 1.6]], POOL = { from: 18.4, to: 30.2, side: 2.7 } as const
/** Lawns along the avenue behind the steps. */
export const LAWNS = [0, 1, 2].map((i) => [43.4 + i * 27.6, 67.6 + i * 27.6, -5.1, 4.6] as const)
/** Hedges beside the square and benches of white stone before them: from, to, and the side. */
export const HEDGES = [[12, 40, -16.4], [11, 40.4, 16.2]] as const, BENCHES = [[15, 19, -14.5], [21, 25, -14.5], [15.7, 19.6, 14.5], [21.5, 25.5, 14.5]] as const

/** The railing of the park: along Alfonso XII up to its gate, and from there along the Calle de Alcalá. */
export const RAILING: readonly (readonly Spot[])[] = [
  [[1162.2, 141.9], [1175.4, -2.5], [1181.7, -123.1], [1189, -124.1], [1201.3, -128], [1211.3, -133], [1219.3, -138.5], [1227.2, -145.7], [1232.4, -153]],
  [[1244.6, -175.4], [1246.9, -180.2], [1248.3, -186.2], [1249.4, -194.7], [1249.4, -202.3], [1381.4, -237.7]],
]
