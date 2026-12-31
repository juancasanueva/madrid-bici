/** The Viaducto de Segovia, on which the Calle de Bailén goes level over the valley: the same places as tools/city/viaduct.py, from the street map, the picture from the air and photographs, in metres. */
import { KERB } from '../map'
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

/** Its middle; u runs south along it, w to the west. */
export const BRIDGE: Axes = { x: -947.5, z: 457.5, turn: 1.6589 }
export const at = (u: number, w: number): Spot => turned(BRIDGE, u, w)
const C = Math.cos(BRIDGE.turn), S = Math.sin(BRIDGE.turn)
/** From the map to its own axes. */
export const own = (x: number, z: number): Spot => { const a = x - BRIDGE.x, b = z - BRIDGE.z; return [a * C + b * S, b * C - a * S] }

/** How high the asphalt lies over the sea of the map, and the slabs beside it. */
export const HIGH = -2, WALK = HIGH + KERB
/** The street stands on air from here to there; at both ends it lies on solid ground between walls, as far as the towers go. */
export const OPEN = [-52.5, 54] as const, ENDS = [-67.6, 70] as const
/** Half as wide as the bridge, and its carriageway. */
export const HALF = 10, ROAD = 6.6
/** The two pairs of towers beside the middle arch: their edges along the bridge, and how far the balconies on them go out. */
export const TOWERS = [[-19, -16.3], [17.4, 20.2]] as const, OUT = 12.5
/** The lamps: one every so many metres on both sides, the first of them next to the middle; how far out, and how high their light is over the slabs. */
export const LAMPS = { from: 0.5, apart: 18, w: 7.35, high: 4.7 }
/** The parapet: its middle, half as thick, and how high it goes. */
export const EDGE = { w: 9.72, half: 0.28, high: 1.25 }
/** Where one walks over it, on both sides, from the houses before it to those behind. */
export const PATHS: Spot[][] = [-8, 8].map((w) => [-104, OPEN[0], 0, OPEN[1], 98].map((u) => at(u, w)))
/** What stands in the valley, as wide as it is where one bumps into it: its solid ends and the two pairs of towers. From and to along the bridge, half as wide. */
export const BLOCKS: (readonly [number, number, number])[] = [[-76, OPEN[0], HALF], [OPEN[1], 84, HALF], ...TOWERS.map(([a, b]) => [a, b, OUT] as const)]
