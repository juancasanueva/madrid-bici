/** The Palacio de Santa Cruz on the Plaza de la Provincia: the same places as tools/city/cruz.py, from the land register, the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the front, how far it is turned; u runs to the right as one looks at it from the square, w out to the square. */
export const PALACE: Axes = { x: -298.95, z: 372.3, turn: 3.0805 }
export const at = (u: number, w: number): Spot => turned(PALACE, u, w)

/** The old palace as it stands on the ground; how wide the towers at the ends of its front are; its two courts under glass: from u, w to u, w. */
export const HOUSE: Spot[] = [[-31.11, 0], [31.11, 0], [31.11, -34.76], [-31.11, -34.76]], TOWER = 8.9, HALF = 31.11, BACK = -34.76
export const COURTS = [[-18.6, -23.4, -7.6, -12.4], [7, -23.85, 18.7, -12.35]] as const
/** The younger house behind it: from its corner on the lane under the Calle de Santo Tomás round by the back. */
export const YOUNG: Spot[] = [[-30.88, -43.07], [-31.39, -70.6], [-31.58, -79.08], [-23.08, -78.8], [22.81, -77.24], [31.21, -76.95], [31.1, -68.6], [30.54, -43.07], [22.2, -43.07], [22.2, -44.9], [-22.35, -44.9], [-22.35, -43.07]]
/** The bridge between both over the lane, from one side to the other. */
export const BRIDGE = [-2.57, 1.99] as const
/** The fountain on the map; half as wide as its eight sides are apart. */
export const ORFEO = { x: -316.75, z: 352.05 }, RIM = 2.35
