/** The Edificio Telefónica, the first tall house of the Gran Vía: it fills its plot: the same places as tools/city/telefonica.py, from the land register and photographs, in metres on the map. */
import { from } from '../laredo/places'
import type { Spot } from '../thing'

/** About how high the pavement before it lies over the sea of the map where it is lowest. All its other heights count from that sea. */
export const FOOT = 21.1
/** Its fronts from their left corner to their right one, as one sees them from the street: on the Calle de Valverde, the corner cut off, on the Gran Vía, the other corner (the register draws it narrower than it is), on the Calle de Fuencarral. */
export const VALVERDE = from([32.5, -287.84], [27.33, -238.21]), WEST = from([27.33, -238.21], [30.05, -234.88]), VIA = from([30.05, -234.88], [71.13, -230.61]), EAST = from([71.13, -230.61], [74.7, -233.55]), FUENCARRAL = from([74.7, -233.55], [84.47, -265.48])
/** Where on the Gran Vía the wall goes up to the twelfth floor. */
export const RISE = [10.43, 30.72] as const
/** Its outline: of the street floors, of what rises to twelve floors, of what rises to fourteen. */
export const CUT: Spot[] = [[30.05, -234.88], [71.13, -230.61], [74.7, -233.55], [84.47, -265.48], [82.11, -266.29], [81.44, -266.52], [78.12, -267.65], [59.01, -274.18], [57.58, -274.67], [59.05, -279.99], [54.54, -281.32], [43.45, -284.6], [41.16, -285.28], [35.76, -286.88], [32.5, -287.84], [27.33, -238.21]]
export const TWELVE: Spot[] = [[40.42, -233.81], [60.61, -231.71], [60.99, -234.58], [69, -233.91], [72.41, -235.76], [82.11, -266.29], [59.01, -274.18], [51.38, -280.91], [35.61, -285.54], [30.61, -240.35], [32.9, -237.55], [40.67, -236.73]]
export const FOURTEEN: Spot[] = [[34.86, -241.76], [44.44, -240.88], [58.14, -239.32], [68.69, -238.17], [78.12, -267.65], [59.01, -274.18], [57.08, -256.06], [48.82, -256.7], [51.38, -280.91], [39.15, -282.33], [37.54, -268.41], [33.76, -268.82], [32.4, -256.54], [36.33, -256.16]]
/** The tower: its front, from its left corner, and how deep it is; how high its floors go, and the smaller storey with the clocks on them, half its width to a side. */
export const TOWER = from([43.72, -233.98], [57.47, -232.63]), DEEP = 13.8, TOP = 91.5, STAGE = { half: 5, top: 105.5 } as const
/** Up to where its other parts go over the sea: the corners, the strips on the side streets, the twelve floors, the fourteen. */
export const LOW = 61.3, STRIP = 65.4, HIGH = 77.9, UPPER = 85.1
