/** The old Hospicio on the Calle de Fuencarral, now the Museo de Historia: the same places as tools/city/hospicio.py, from the land register, the street map and the picture from the air, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** A place on the front, how far it is turned; u runs to the right as one looks at it from the street, w out to the street. */
export const HOSPICE: Axes = { x: 147.1, z: -855, turn: 1.06 }
export const at = (u: number, w: number): Spot => turned(HOSPICE, u, w)

/** The house as it stands on the ground, and the open part of its court: from u to u, from w to w. */
export const BODY: Spot[] = [[-36.7, 0], [38.09, 0], [37.54, -49.2], [8.64, -48.88], [8.57, -54.47], [-3.83, -54.34], [-3.61, -34.53], [-0.54, -34.57], [-0.31, -14.72], [-34.18, -14.34]]
export const YARD = [9.2, 18.3, -34.4, -24.5] as const
/** The portal in the middle, on the axis of the chapel behind it; the drum of that with its eight sides. */
export const MIDDLE = 4.7, DRUM: Spot = [4.7, -39.1], EIGHT = 5.75
/** The two towers: from u to u, from w to w. How deep the long wing on the street is, and where the one on the lane begins. */
export const TOWERS = [[-22.25, -9.95, -6.6, -14.55], [18.98, 31.08, -7.05, -14.95]] as const, LONG = 14.7, LANE = 19.4
/** The railing round the strip of garden, how far its gate stands open, the two beds inside. */
export const RAILING: Spot[] = [[-36.7, 0.3], [-27.7, 3.3], [0.5, 9.2], [7.6, 10.7], [31.1, 15.3], [33.4, 15.1], [35.3, 13.5], [37.1, 9.9], [38.9, 0]], GATE = [2.6, 6.8] as const
export const BEDS: Spot[][] = [
  [[-27.3, 2.7], [-27.3, 3.2], [0.4, 9], [0.9, 5.7], [-3.4, 5.7], [-3.4, 5], [-6.5, 5], [-6.5, 4.5], [-14.6, 4.3], [-14.7, 3.7], [-20.4, 3.4], [-20.5, 2.7]],
  [[7.9, 5.7], [7.8, 10.5], [31.1, 15.1], [33.3, 14.9], [35.1, 13.3], [36.5, 10.9], [36.7, 9.9], [33.1, 10.4], [33.3, 11.4], [27.3, 13.1], [26.9, 11.5], [21.6, 11.9], [21.4, 10.5], [16.1, 10.8], [16.2, 9.5], [11.4, 9.8], [11.4, 8.1], [10.1, 8], [10.2, 5.7]]]
