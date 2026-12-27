/** The Plaza de Cánovas del Castillo with Neptuno in its middle, and the Prado Museum with its gardens: where everything stands. The same places as tools/city/prado.py. */
import { turned, type Spot } from '../thing'

/** The fountain, which looks up the Carrera de San Jerónimo: its pool to the outside of the rim, the bed of flowers about it, the kerb. */
export const FOUNTAIN = { x: 707.6, z: 319.6, turn: Math.atan2(0.95, -0.316) }
export const RIM = 17.5, RING = [17.66, 19.3] as const, KERBED = 19.72
/** A place so far from the middle of the fountain, at an angle from east towards south. */
export const about = (r: number, degrees: number): Spot => { const a = (degrees * Math.PI) / 180; return [FOUNTAIN.x + r * Math.cos(a), FOUNTAIN.z + r * Math.sin(a)] }
/** Shrubs clipped like balls that stand in the ring of flowers, and how much of it each of them takes. */
export const BALLS = [8, 32, 56, 98, 122, 146, 168, 232, 258, 292, 318, 342], BALL = 1.05
/** White flagpoles in threes between them. */
export const POLES = [20, 77, 183, 245, 305].flatMap((a) => [a - 4.2, a, a + 4.2])
/** Tall lamps with six arms. */
export const MASTS: Spot[] = [[660.2, 323.8], [731.6, 270.6], [747.2, 312.9], [727.4, 359.6], [679.4, 356.2], [683.6, 285.4]]
/** Clipped yews like columns behind the fountain. */
export const COLUMNS: Spot[] = [[734.6, 312.6], [738.3, 316.4], [741.4, 312.2]]

/** The museum: the middle of its portico, level with the pavement before it. Along its front u runs from north to south, w comes out of it. */
export const MUSEUM = { x: 844.2, z: 489, turn: Math.PI / 2 - 0.1575 }
export const by = (u: number, w: number): Spot => turned(MUSEUM, u, w)
/** The monuments of the three painters. */
export const VELAZQUEZ: Spot = [830.2, 491.1], GOYA: Spot = [844.5, 351.9], MURILLO: Spot = [885, 612.5]
