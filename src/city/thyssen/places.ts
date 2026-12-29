/** The palace of the Museo Thyssen-Bornemisza at the corner of the Paseo del Prado: the same places as tools/city/thyssen.py, from the land register, the street map and the picture from the air, in metres. */
import { shut } from '../shut'
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** The corner on the Plaza de Cánovas, how far the palace is turned; u runs along its long front to the right as one looks at it from the Paseo del Prado, w out to the street. */
export const PALACE: Axes = { x: 650.5, z: 279.6, turn: -1.3587 }
export const at = (u: number, w: number): Spot => turned(PALACE, u, w)

export type Part = { eaves: number; ring: Spot[] }
/** The houses one by one: how high their eaves lie over the pavement at the corner, their outline. */
export const HOUSES = {
  palace: { eaves: 16.6, ring: [[0, 0], [78.9, 0], [78.5, -57.2], [70.8, -57.1], [68.9, -44.1], [62.9, -44.3], [36.1, -43.2], [25.3, -43.1], [25.1, -40.1], [5.6, -41.2]] },
  low: { eaves: 13.6, ring: [[78.5, -57.2], [88.6, -57.4], [89.8, -64.7], [78.4, -64.7]] },
  wing: { eaves: 17.4, ring: [[88.6, -57.4], [114.4, -58.4], [114.3, -64.7], [89.8, -64.7]] },
} satisfies Record<string, Part>
export type Name = keyof typeof HOUSES
/** The garden beside the palace behind its fence, the white paving along the garden front, the walk round the trees. */
export const GARDEN: Spot[] = [[78.9, 0.2], [119.9, 0.2], [120.5, -58.5], [78.5, -57.2]]
export const PAVED: Spot[] = [[78.9, 0.2], [92, 0.2], [92, -57.6], [78.5, -57.2]]
export const WALK: Spot[] = [[92, -4.2], [112.2, -4.8], [111.8, -22], [92, -29], [92, -26.4], [109.4, -20.2], [109.8, -7.2], [92, -6.8]]
/** Whether a place lies in it. */
export const inGarden = shut([GARDEN.map((p) => at(...p))])
