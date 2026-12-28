/** San Jerónimo el Real, 1505, dressed anew in the nineteenth century: how far its parts reach and how high they go. All heights are those of the map, read from photographs; the corners are those of the street map. */
import { ledge } from '../../oriente/opera/plan'
import type { Shape } from '../../shape'
import { CHURCH } from '../places'

export { CHURCH }
/** How far the walls go down; the floor of the porch. */
export const DEEP = 3.8, FLOOR = 5.42
/** The aisles: their outer walls, the top of these, and where their roof meets the nave. The nave: its walls, its eaves, the ridge. */
export const AISLE = { north: 395.4, south: 419.4, top: 16.8, high: 19.1 }, NAVE = { north: 400.9, south: 414.2, eaves: 26.4, ridge: 30.3 }
/** Where the front stands, where the transept begins, where the choir does. */
export const WEST = 952.1, CROSSING = 988.8, CHOIR = 1000.4
/** The arms of the transept, their walls. */
export const ARMS = { north: 397.6, south: 417.7, eaves: 25.5, roof: 26.25, ridge: 29.6 }
/** The piers of the aisles, and the middle of the bays between them. */
export const PIERS = [960, 967.5, 975, 982.5], BAYS = [957, 964.5, 971.5, 979, 985.5]
export const TOWERS = [{ x0: 1000.4, z0: 397, x1: 1005.4, z1: 401.7 }, { x0: 1000.3, z0: 413.4, x1: 1005.3, z1: 418 }]
/** The choir behind the altar, from its southern corner to the northern one, as one sees it from the east. */
export const APSE: [number, number][] = [[1000.4, 414.6], [1005, 414.1], [1007.5, 411.7], [1007.6, 403.8], [1005, 401.4], [1000.4, 400.8]]

/** What `draw` puts up is lit by lamps that stand on a ledge at this height, not from the ground. */
export const shone = (s: Shape, height: number, draw: () => void) => { const mark = s.corners; draw(); ledge(s, mark, 0, height) }
