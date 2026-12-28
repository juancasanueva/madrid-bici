/** The Plaza de la Armería between the Royal Palace and the cathedral, and the great court of the palace. The same places as tools/city/armeria.py, those of the land register; metres in axes of its own. */
import { turned, type Spot } from '../thing'

/** The middle of the gate: u runs along the railing to the east, w from the palace towards the cathedral. */
export const ORIGIN = { x: -1012.3, z: 157.4, turn: 0.0897 }
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** The axes of a place on the map. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), dx = x - ORIGIN.x, dz = z - ORIGIN.z; return [dx * c + dz * s, dz * c - dx * s] }

/** The great court: between the arcades, from the front of the palace to the railing. */
export const COURT = { west: -54.2, east: 55.45, north: -146.5, south: 0 }
/** The backs of the arcades, and from where to where they are open to the court. */
export const ARCADES = { west: -60.2, east: 60.8, from: -128.3, to: -20.5 }
/** The square before the cathedral: from the parapet over the park to the beds along the street, and to the wall of the wings. */
export const SQUARE = { west: -67.5, east: 72.6, north: 0, south: 56.4 }
/** The great lamps of the court, in rings of dark slabs; the lamps of the square. */
export const LAMPS: Spot[] = [-105.7, -42.3].flatMap((w) => [-26.65, 26.65].map((u): Spot => [u, w]))
export const POSTS: Spot[] = [10, 39].flatMap((w) => [-61, -16, 16, 61].map((u): Spot => [u, w]))
/** Beds with clipped cones along the street, and the lawn beside them: from u, w to u, w. */
export const BEDS: [number, number, number, number][] = [[73.7, 10.1, 78.4, 19.8], [73.7, 30.3, 78.4, 39.4]], LAWN: [number, number, number, number] = [72.9, 41.3, 79.4, 51.4]
