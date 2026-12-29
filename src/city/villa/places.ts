/** The Plaza de la Villa: the old town hall, the tower of the Lujanes with the houses beside it, the house of Cisneros, and the bed of flowers about the admiral; the same places as tools/city/villa.py, from the street map, the land register and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'

/** Axes of a house: the middle of its front, how far it is turned; u runs to the right as one looks at it from the square, w out to the square. */
export interface Axes { x: number; z: number; turn: number }
export const HALL: Axes = { x: -687.45, z: 314.25, turn: -1.7505 }, TORRE: Axes = { x: -653.77, z: 307.23, turn: 1.5762 }, LUJAN: Axes = { x: -659.85, z: 338.9, turn: 1.7281 }, CISNEROS: Axes = { x: -680.9, z: 346.8, turn: 3.1599 }
export const at = (house: Axes, u: number, w: number): Spot => turned(house, u, w)
/** A place on the map in the axes of a house. */
export const axes = (house: Axes, x: number, z: number): Spot => { const c = Math.cos(house.turn), s = Math.sin(house.turn), dx = x - house.x, dz = z - house.z; return [dx * c + dz * s, dz * c - dx * s] }

/** The town hall as far as its towers reach, its towers and half as wide as they are, its court under glass. */
export const BODY: Spot[] = [[-25.5, 0], [25.5, 0], [24.1, -31.2], [-23.4, -31.4], [-25.8, -23], [-25.6, -7.7]], SPIRES: Spot[] = [[-21.65, -3.85], [21.65, -3.85], [20.35, -27.35]], SPIRE = 3.85
export const COURT: Spot[] = [[4.7, -24.6], [5.4, -11.3], [-8, -10.6], [-8.9, -24]]
/** The tower of the Lujanes, and the house beside it as far back as its first roof. */
export const TOWER: Spot[] = [[-4.6, 0], [4.6, 0], [4.6, -10.3], [-4.6, -10.3]], HOUSE: Spot[] = [[4.6, 0], [21.3, 4.3], [21.3, -4.2], [4.6, -8.4]]
/** The low house with the two doors, the higher one with the arch like a horseshoe. */
export const LEFT: Spot[] = [[-10.5, 0], [0.5, 0.7], [0.5, -6.6], [-10.5, -6.4]], RIGHT: Spot[] = [[0.5, 0.7], [10.5, 0], [17.2, -1.2], [17.2, -7.6], [0.5, -7]]
/** The tower of the house of Cisneros with its three arches, the wing beside it. */
export const CORNER: Spot[] = [[-16.4, 0], [-8.6, 0.6], [-7.7, -8.8], [-15.6, -9.3]], WING: Spot[] = [[-8.6, 0.4], [16.4, 0], [17.3, -8.5], [-7.7, -7.8]]
/** The bed of flowers on the map, its kerb, and where the admiral stands; the middle of the square is laid with setts. */
export const BED: Spot[] = [[-678.5, 333.3], [-679.1, 318.4], [-663.9, 317.8], [-663.3, 332.7]], EDGE = 0.3, ADMIRAL = { x: -671.2, z: 325.4 }
export const SETTS: Spot[] = [[-687, 294.6], [-680, 336.4], [-679, 341.6], [-667.6, 341.8], [-664, 334], [-658, 306], [-661.4, 289.4], [-672, 288.6]]
