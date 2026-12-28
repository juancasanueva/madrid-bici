/** The Mercado de San Miguel: where its hall stands, by the land register; the same corners as in tools/city/marks.py. Metres. */
import { turned, type Spot } from '../thing'

/** Its corners, from the one in the north-west round by the street of the Plaza Mayor; the north and the south side do not run alike. */
export const CORNERS: Spot[] = [[-580.1, 293.5], [-536.3, 280.6], [-525.2, 301.3], [-526.3, 304.2], [-575.5, 316.4]]
/** How high the floor inside lies: a step or two over the street in the north-east, more than a metre over it in the south-west. */
export const FLOOR = 10.35
/** Metres over the floor: the edge of the eaves, the foot of the tiles over the louvres, their upper edge with its crest, the ceiling between the lanterns, the ridges of the lanterns. */
export const EAVES = 5.35, TILES = 6.85, CREST = 7.8, CEILING = 6.9, RIDGE = 9.7
/** How far behind the columns the glass stands, and how far they stand inside the outline. */
export const GLASS = 0.62, SET = 0.22

/** A side of the hall as one sees it from the street: the place in its middle, half its length, where its columns stand from left to right, and which bays between them are doors. */
export interface Side { x: number; z: number; turn: number; half: number; columns: number[]; doors: number[] }
const DOOR = 4.2
const plans: { bays: number; doors: number[] }[] = [{ bays: 13, doors: [3, 9] }, { bays: 7, doors: [3] }, { bays: 1, doors: [] }, { bays: 15, doors: [] }, { bays: 7, doors: [3] }]
export const SIDES: Side[] = CORNERS.map((b, i) => {
  const a = CORNERS[(i + 1) % CORNERS.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), { bays, doors } = plans[i], wide = (long - doors.length * DOOR) / (bays - doors.length)
  const columns = [-long / 2]
  for (let k = 0; k < bays; k++) columns.push(columns[k] + (doors.includes(k) ? DOOR : wide))
  return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, turn: Math.atan2(b[1] - a[1], b[0] - a[0]), half: long / 2, columns, doors }
})

/** The axes the lanterns and the stalls keep to: u to the east, w to the south. */
export const HALL = { x: -554.5, z: 298.5, turn: -0.2648 }
export const at = (u: number, w: number): Spot => turned(HALL, u, w)
export const axes = (x: number, z: number): Spot => { const c = Math.cos(HALL.turn), s = Math.sin(HALL.turn), dx = x - HALL.x, dz = z - HALL.z; return [dx * c + dz * s, dz * c - dx * s] }
/** Eight lanterns raise the roof over the two naves: from u to u, from w to w. */
export const LANTERNS: [number, number, number, number][] = [[-7.6, -1.1], [1, 7.3]].flatMap(([w0, w1]) => [[-21.4, -13.2], [-11.7, -0.9], [1.1, 11.1], [12.9, 21]].map(([u0, u1]): [number, number, number, number] => [u0, u1, w0, w1]))

/** Twelve blocks of stalls in three rows, a nave between each two rows: the middle, half the length, half the depth, how it is turned. */
export interface Block { u: number; w: number; h: number; d: number; turn: number }
export const BLOCKS: Block[] = [[-7.35, 0, 0.0217], [-0.15, 0.1, 0], [7.9, 0, -0.0217]].flatMap(([w, less, lean], row) => [[-20.4, -12.5], [-10.7, -1.9], [1.9, 9.9], [11.7, row === 2 ? 21.6 : 19.4]].map(([u0, u1]): Block => { const u = (u0 + u1) / 2; return { u, w: w - lean * u * (row === 1 ? 0 : 1), h: (u1 - u0) / 2, d: 1.62 - less, turn: HALL.turn - lean } }))
