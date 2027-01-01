/** Three houses about the Plaza de Canalejas: the Casa de Allende between the Carrera de San Jerónimo and the square, the Edificio Meneses on the corner of the Calle del Príncipe beside it, the Banco Hispano Americano across the square. Their fronts are built by hand, as deep as the first rooms; behind them the houses stay as the land register has them: the same places as tools/city/canalejas.py, from the land register and photographs, in metres on the map. */
import type { Spot } from '../thing'
import type { Round, Straight } from '../wound'

/** How high the pavement lies over the sea of the map before the two houses side by side, and before the door of the bank. */
export const FOOT = 13.6, BASE = 13.1
/** A straight wall from its left corner to its right one, as one sees it from the street, and how long it is. */
const from = (a: Spot, b: Spot): Straight & { long: number } => ({ from: a, turn: Math.atan2(b[1] - a[1], b[0] - a[0]), long: Math.hypot(b[0] - a[0], b[1] - a[1]) })
/** The Casa de Allende: its round tower (u runs to the right from the column in its middle), the front on the Carrera de San Jerónimo on its left, the narrow one on the square on its right. Where the tower ends at either side, along its wall. */
export const TOWER: Round = { x: 199.73, z: 177.04, r: 3.85, turn: 2.5583 }, SIDE = from([218.89, 174.49], [201.77, 173.8]), SQUARE = from([195.74, 177.74], [193.11, 181.21]), ENDS = [-4.42, 4.46] as const
/** The Edificio Meneses: its hollow front to the square, the round corner, the front on the Calle del Príncipe. */
export const HOLLOW: Round = { x: 167.024, z: 159.169, r: -34.139, turn: 2.4067 }, CORNER: Round = { x: 185.86, z: 189.85, r: 2.643, turn: 2.31 }, PRINCIPE = from([183.52, 191.08], [183.99, 197.58]), BEND = 4.583
/** The Banco Hispano Americano: the front on the Carrera de San Jerónimo, the hollow one on the square with the door in its middle, the one on the Calle de Sevilla. */
export const JERONIMO = from([119.19, 154.22], [149.9, 156.64]), BOW: Round = { x: 175.311, z: 167.668, r: -27.729, turn: -0.678 }, SEVILLA = from([169.96, 140.49], [178.73, 125.68]), SWEEP = 13.406
/** What is cut out of the plot of each: along the street, then back along the line where the land register takes over. */
export const CUT: Record<'allende' | 'meneses' | 'hispano', Spot[]> = {
  allende: [[218.89, 174.49], [201.77, 173.8], [201.15, 173.46], [200.44, 173.26], [199.7, 173.19], [198.97, 173.27], [198.26, 173.48], [197.61, 173.83], [197.04, 174.29], [196.56, 174.85], [196.2, 175.5], [195.97, 176.2], [195.88, 176.93], [195.74, 177.74], [193.11, 181.21], [197.46, 184.87], [200.62, 181.18], [203.04, 179.01], [211.16, 179.39], [219.05, 179.76]],
  meneses: [[193.1, 181.21], [191.88, 182.57], [190.59, 183.87], [189.22, 185.1], [187.8, 186.26], [186.32, 187.33], [185.69, 187.21], [185.06, 187.33], [184.43, 187.62], [183.91, 188.07], [183.51, 188.64], [183.28, 189.28], [183.22, 189.97], [183.31, 190.56], [183.52, 191.08], [183.99, 197.58], [189.08, 197.58], [189, 193.58], [190.6, 191.17], [197.46, 184.87]],
  hispano: [[119.19, 154.22], [149.9, 156.64], [150.46, 155.36], [151.62, 153.26], [152.96, 151.26], [154.46, 149.39], [156.12, 147.66], [157.92, 146.07], [159.85, 144.65], [161.9, 143.4], [164.05, 142.33], [166.28, 141.45], [168.58, 140.77], [169.96, 140.49], [178.73, 125.68], [169.99, 120.89], [163.65, 131.86], [160.72, 132.85], [157.88, 134.1], [155.17, 135.58], [152.6, 137.3], [150.18, 139.24], [147.94, 141.38], [145.9, 143.7], [143.98, 146.32], [134.22, 145.47], [133.87, 149.97], [122.9, 148.93], [119.62, 148.62]],
}
