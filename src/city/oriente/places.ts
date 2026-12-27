/** Where things stand in the Plaza de Oriente, measured in the picture from the air. Places are metres in the axes of the garden: u from the monument to the opera, w from the middle way to the south. The same numbers as tools/city/oriente.py. */
import { turned, type Spot } from '../thing'

/** The monument, and how the garden lies on the map. */
export const ORIGIN = { x: -820.2, z: -33, turn: 0.0912 }
/** A place of the garden on the map. */
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** A place of the map in the garden. */
export function own(x: number, z: number): Spot { const dx = x - ORIGIN.x, dz = z - ORIGIN.z, c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn); return [dx * c + dz * s, dz * c - dx * s] }

/** The garden ends on a curve about the monument, this far from it. */
export const CURVE = 54.3
/** The band of slabs from the palace to the monument, half as wide. */
export const WAY = 4.05
/** The two basins: an oval about the monument, along u and w, cut in two by the platform, half as wide. */
export const OVAL = { u: 13.3, w: 8.9 }, PLATFORM = 4.55
/** Before the palace: the middle of the two half rounds, how far they reach, and the space between dotted lines before the gate. */
export const ROUND = { u: -94, long: 21.5, wide: 17.7 }, FORE = { u0: -115, u1: -103.7, w0: -24.3, w1: 23.6 }
/** Iron grates over what lies below: from, to. */
export const GRATES = [[-60.3, -29.2, -56.2, -12.2], [-60.3, 11.9, -56.2, 28], [61.3, -3.7, 64.2, 3.3]] as const
