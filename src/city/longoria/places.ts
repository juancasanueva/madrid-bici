/** The Palacio Longoria where the Calle de Fernando VI and the Calle de Pelayo meet: the same places as tools/city/longoria.py, from the land register and the picture from the air, in metres. */
import { shut } from '../shut'
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The middle of the round tower on the corner, how far it is turned; u runs to the right as one looks at it from the crossing, w out to it. */
export const CORNER: Axes = { x: 509.49, z: -802.25, turn: -1.6734 }
export const at = (u: number, w: number): Spot => turned(CORNER, u, w)
/** How wide the tower is. */
export const ROUND = 4.64
/** The fronts, each from the tower out to its end: where it begins, where the pavilion at its end stands forward, the end of that. */
export const RIGHT: Spot[] = [[5.88, 0.01], [20.58, -12.95], [21.13, -12.39], [27.97, -18.32]], LEFT: Spot[] = [[-5.78, 0.02], [-20.31, -12.13], [-20.55, -11.76], [-27.08, -17.66]]
/** The walls against the neighbours and the garden side, from the end of the right front round to the end of the left one. */
export const BACK: Spot[] = [[20.92, -24.98], [19.26, -30.38], [17.3, -32.79], [10.14, -26.69], [3.09, -20.78], [2.34, -21.26], [0.99, -21.8], [-1.32, -21.84], [-3, -21.11], [-3.74, -20.78], [-14.64, -30.15], [-16.92, -27.57]]
/** The high wing behind the right front. */
export const WING: Spot[] = [[20.92, -24.98], [6.41, -12], [2.91, -16.08], [17.5, -28.85]]
/** How deep the pavilions at the ends go: the right one down to the high wing, the left one through the house. */
export const DEEP = [8.9, 14.2] as const
/** The railing along both streets, and where it breaks at the corner. */
export const RAILING: Spot[] = [[-28.59, -15.7], [0.05, 8.76], [28.74, -16.03]]
/** The corner of the neighbour on the Calle de Pelayo, as far as the last gate reaches. */
export const WEST: Spot = [-34.79, -20.96]
/** The whole plot with the garden behind the house: nobody is put there. */
export const PLOT: Spot[] = [WEST, RAILING[1], RAILING[2], [27.97, -18.32], [20.92, -24.98], [19.26, -30.38], [21, -35.5], [13.5, -41], [7, -48.5], [-5, -47], [-17, -42], [-21, -36.5], [-25.5, -29.5], [-32, -23]]
/** Whether a place lies behind the railing and its gates. */
export const behind = shut([PLOT.map((p) => at(...p))])
