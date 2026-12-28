/** The church of San Jerónimo on its terrace behind the museum, with the stairs down to the street, and the brick cube over the old cloister beside it. The same places as tools/city/lealtad.py. */
import { turned, type Spot } from '../thing'

/** The middle of the western front, on the terrace: u runs from north to south, w towards the museum. */
export const CHURCH = { x: 952.1, z: 407.5, turn: Math.PI / 2 }
export const by = (u: number, w: number): Spot => turned(CHURCH, u, w)
/** The churchyard: its outer edges, and how high it lies at both ends of the church. */
export const YARD = { west: 941.9, north: 385.3, east: 1010.8, south: 423.4 }, LEVEL = [[952, 5.1], [1006, 5.8]] as const
export const level = (x: number) => LEVEL[0][1] + Math.min(Math.max((x - LEVEL[0][0]) / (LEVEL[1][0] - LEVEL[0][0]), 0), 1) * (LEVEL[1][1] - LEVEL[0][1])
/** The stairs: between which walls, how far they come out, how many steps. */
export const STAIRS = { north: 401.8, south: 412.9, foot: 934.4, steps: 18 }
/** The cube, and the low house before it. */
export const CUBE = { west: 950.9, east: 989, north: 423.4, south: 462 }, ANNEX = { west: 940.9, inner: 943.5, bend: 437.6, south: 442.6, top: 6.6 }
