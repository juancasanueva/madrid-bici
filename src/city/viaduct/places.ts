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
/** The parapet goes on beside the street as far as there is a slope to fall down. */
export const RAIL = [-70.5, 78.5] as const
/** So far the ground beside it is lower than the street, on which the map of the land knows nothing of it. */
export const RAISED = [-78, 86] as const
/** Half as wide as the bridge, and its carriageway. */
export const HALF = 10, ROAD = 6.6
/** The two pairs of towers beside the middle arch: their edges along the bridge, and how far the balconies on them go out. */
export const TOWERS = [[-19, -16.3], [17.4, 20.2]] as const, OUT = 12.5
/** The lamps: one every so many metres on both sides, the first of them next to the middle; how far out, and how high their light is over the slabs. */
export const LAMPS = { from: 0.5, apart: 18, w: 7.35, high: 4.7 }
/** The parapet: its middle, half as thick, and how high it goes. */
export const EDGE = { w: 9.72, half: 0.28, high: 1.25 }
/** Where one walks over it, on both sides: from where those of the city turn back to the next corner behind it. */
export const WAY = [-78, 82] as const
export const PATHS: Spot[][] = [-8, 8].map((w) => [WAY[0], OPEN[0], 0, OPEN[1], WAY[1]].map((u) => at(u, w)))
/** How far apart the posts of the parapet are, and those that carry the street on the arches. */
export const BAY = 33.7 / 8
/** The three arches: the middle of each, and half the way between what stands left and right of it. */
export const ARCHES = [[-35.75, 16.75], [0.55, 16.85], [37.1, 16.9]] as const
/** Each has four ribs side by side: their middles on one half, half as wide; how thick they are at the top and at the foot. */
export const RIBS = [2.9, 8.7] as const, RIB = 0.75, THICK = [1, 1.7] as const

/** How far a foot of an arch reaches out from its tower as high as a rider's head, up the slope and beside the Calle de Segovia. */
const LEAN = [3.2, 2.2]
/** What stands in the valley, where one bumps into it: from and to along the bridge, from and to beside its middle line, the same on both halves. Its solid ends, and the towers with the feet of the arches. */
export const BLOCKS: (readonly [number, number, number, number])[] = [[-76, OPEN[0], -1, HALF + 0.7], [OPEN[1], 84, -1, HALF + 0.7],
  ...TOWERS.flatMap(([a, b], i) => [[a, b, HALF - 0.6, OUT] as const, ...RIBS.map((w) => [a - LEAN[i], b + LEAN[1 - i], w - RIB - 0.05, w + RIB + 0.05] as const)]),
  // The feet of the outer arches on the slopes.
  ...RIBS.flatMap((w) => [[OPEN[0], -45.4, w - RIB - 0.05, w + RIB + 0.05] as const, [48.2, OPEN[1], w - RIB - 0.05, w + RIB + 0.05] as const])]
