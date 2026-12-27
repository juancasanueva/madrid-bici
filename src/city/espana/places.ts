/** Where things lie and stand in the Plaza de España, metres on the map: measured in the picture from the air and in a photograph from the tower laid flat on it. The same numbers as tools/city/espana.py. */

/** The great circle: its middle, the edge of brown stone about the slabs, the outermost band. */
export const RING = { x: -816.5, z: -601.7, r: 35.9, last: 38.35 }
/** Bands of cobbles cross it in arcs about one far point, one every ten metres; a paler one runs three metres nearer to that point. */
export const ARCS = { x: -867.4, z: -485.9, first: 104.2, next: 10, pale: -3 }
/** A shallow oval of pebbles before the monument, half as long and as wide. */
export const HOLLOW = { x: -826, z: -578.7, long: 12.8, wide: 10 }
/** Round stones where the lines that run through the whole square meet the circle. */
export const KNOTS = [[-850.8, -611.2], [-812.8, -637.5], [-782.4, -612.4], [-794.4, -574.1]] as const
/** Those lines, thin and dark. */
export const LINES: readonly (readonly (readonly [number, number])[])[] = [
  [[-850.8, -611.2], [-855.5, -603], [-872, -580], [-882, -559.5], [-888.4, -542.6], [-892.1, -519.8], [-896, -480], [-898.6, -447]],
  [[-888.4, -542.6], [-850.9, -554.4], [-831, -561.4], [-812, -568.6], [-794.4, -574.1]],
  [[-850.8, -611.2], [-860, -617.6]], [[-812.8, -637.5], [-809, -652], [-801, -668], [-801, -686]], [[-782.4, -612.4], [-742, -607]], [[-794.4, -574.1], [-787, -561.5]],
]
/** The middle of the monument to Cervantes, and which way he looks: to the south-west. */
export const MONUMENT = { x: -849.75, z: -572.7, turn: 0.9617 }
/** The middle of the brown path for bicycles on the north side. */
export const TRACK = [[-789, -696.2], [-802, -689.7], [-806.4, -683.5], [-812.6, -676.3], [-884.9, -624.3], [-933.7, -590.1], [-970.7, -566], [-981.8, -556.5]] as const
