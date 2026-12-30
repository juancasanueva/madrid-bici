/** The Senate on the Plaza de la Marina Española, its garden, the round hall behind it: the same places as tools/city/senado.py, from the land register, the street map and the picture from the air, in metres. */
import { shut } from '../shut'
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The corner of the long front beside the old church, how far it is turned; u runs along it to the right as one looks at it from the square, w out to the square. */
export const SENATE: Axes = { x: -813.7, z: -305, turn: -0.6719 }
export const at = (u: number, w: number): Spot => turned(SENATE, u, w)

export type Part = { eaves: number; ring: Spot[] }
/** The old house part by part: how high its walls go over the pavement before the porch, their outline. */
export const HOUSES = {
  chapel: { eaves: 13.2, ring: [[-2, 0], [17.6, 0], [17.6, -36], [0, -36], [0, -22.3], [-1.7, -15.8]] },
  bay: { eaves: 10.85, ring: [[-4.2, 0], [-2, 0], [-1.7, -15.8], [-4.1, -6.9]] },
  front: { eaves: 13.62, ring: [[17.6, 0], [84.4, 0], [86.8, -9.7], [17.6, -9.7]] },
  cross: { eaves: 13.4, ring: [[41, -9.7], [57.5, -9.7], [57.5, -34.5], [41, -34.5]] },
  side: { eaves: 13.62, ring: [[78.5, -9.7], [86.8, -9.7], [93, -34.5], [81.5, -34.5]] },
  back: { eaves: 13.62, ring: [[17.6, -34.5], [93, -34.5], [95.3, -43.8], [3.6, -43.8], [1.5, -41.6], [0, -39.7], [0, -36], [17.6, -36]] },
  courts: { eaves: 8.2, ring: [[17.6, -9.7], [78.5, -9.7], [81.5, -34.5], [17.6, -34.5]] },
} satisfies Record<string, Part>
export type Name = keyof typeof HOUSES
/** The round hall: its middle, how far out its wall of granite stands, from where to where it goes round, the corner of its flat side; how high it ends, how high its columns do. */
export const HALL = { u: 45.9, w: -75.2, r: 25, from: 103.65, to: 265.6, drum: 5.4, heads: -2.4 } as const, CORNER: Spot = [46.6, -75.2]
/** The terrace it stands on, and how high that lies over the sea of the map. */
export const TERRACE: Spot[] = [[5.6, -61.1], [6.6, -58.9], [8.2, -58.15], [20.9, -58.25], [21, -56.8], [26.7, -56.85], [28.1, -58.1], [34.9, -52.6], [40, -50.9], [46.6, -75.2], [44, -100.1], [46.9, -101], [50.5, -112.8], [42, -113.8], [6.6, -63.5]]
export const LEVEL = -6.6
/** The low wing between hall and old house, the offices with their roofs of glass. */
export const WINGS = {
  link: { eaves: -2.4, ring: [[33.5, -44], [34.9, -52.6], [40, -50.9], [46.6, -75.2], [44, -100.1], [46.9, -101], [50.5, -112.8], [71.2, -110.1], [57.6, -55], [94.9, -45.6], [94.7, -44]] },
  offices: { eaves: 7.6, ring: [[57.6, -55], [94.9, -45.6], [110.3, -105.4], [71.2, -110.1]] },
} satisfies Record<string, Part>
/** The garden behind its fence, what of it is paved, the round bed of the monument. */
export const GARDEN: Spot[] = [[-4.2, 0.2], [-3.9, 2.8], [-4.2, 11.4], [-2.4, 14.6], [0.6, 17.9], [33.3, 33.3], [62.6, 48], [74.4, 40.3], [83.9, 3.5], [84.9, 0.2]]
export const PAVED: Spot[] = [[-4.2, 0.2], [84.9, 0.2], [83.9, 3.5], [82.6, 8], [68, 9.4], [62.6, 14], [62.6, 26], [57.4, 32.6], [47, 33.6], [40.4, 31.2], [36.6, 34.8], [30.2, 31.7], [33.4, 27.6], [38.2, 20], [37.6, 13.6], [32.6, 9.6], [17, 9], [6, 7.6], [-1.4, 9.4], [-4.2, 11.4], [-3.9, 2.8]]
export const BED = { u: 50.5, w: 19.2, r: 6.6 } as const
/** Whether a place lies in it, or on the terrace. */
export const inGarden = shut([GARDEN, TERRACE].map((ring) => ring.map((p) => at(...p))))
/** The place on the ring of the hall so far out, at an angle in degrees: 180 looks at the Calle de Bailén. */
export const ring = (deg: number, r: number = HALL.r): Spot => { const a = (deg * Math.PI) / 180; return [HALL.u + r * Math.cos(a), HALL.w + r * Math.sin(a)] }
