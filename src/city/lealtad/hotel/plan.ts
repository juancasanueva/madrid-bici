/** The hotel on the Plaza de la Lealtad, 1910: white walls over a ground floor of cream ashlar, a round tower at either end of its front under a bell of slate. Its corners are those of the street map, its measures were read from photographs. */
import { small } from '../../../core/small'
import { street } from '../../espana/houses/plan'
import { lit } from '../../mayor/arcades'
import type { Figure } from '../../oriente/figures'
import { ledge } from '../../oriente/opera/plan'
import { paint, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { about, wound, type Round } from '../../wound'
import { Carver } from '../../cibeles/masonry'
import { HOTEL } from '../places'

/** Heights on the map: the first slab from, to, and its rail; the great balcony from, to, its rail; the cornice from, to; the ridge; the points of the towers. */
export const SLAB = 5.75, FLOOR = 6.25, RAIL = 7.2, GREAT = 20.3, DECK = 20.8, TOP = 21.7, EAVES = 23.2, ROOF = 24, RIDGE = 27.4, TIP = 32.2
/** The arches of the ground floor: where they begin to bend, and half as wide as they are. The sill of the windows in them. */
export const SPRING = 4, ARCH = 1.2, SILL = 1.1
/** The windows of the storeys, from and to; the fourth ends in a low bow. */
export const ROWS = [[6.4, 9.1], [10.6, 12.95], [14, 16.35], [17.3, 19.72]] as const, HALF = 0.68

export const WHITE = lit(paint([0.61, 0.59, 0.535], 'stone', { rough: 0.76 })), PALE = lit(paint([0.66, 0.64, 0.585], 'stone', { rough: 0.72 })), SHADED = lit(paint([0.47, 0.45, 0.4], 'stone', { rough: 0.8, shade: 0.3 }))
export const CREAM = lit(paint([0.545, 0.465, 0.335], 'stone', { rough: 0.8 })), HONEY = lit(paint([0.58, 0.505, 0.375], 'stone', { rough: 0.76 })), JOINT = lit(paint([0.27, 0.225, 0.155], 'stone', { rough: 0.85, shade: 0.3 })), SEAM = lit(paint([0.36, 0.345, 0.31], 'stone', { rough: 0.85, shade: 0.25 })), GRANITE = lit(paint([0.33, 0.32, 0.3], 'blocks', { rough: 0.8 }))
export const SLATE = paint([0.052, 0.058, 0.07], 'slate', { rough: 0.45 }), LEAD = paint([0.13, 0.137, 0.148], 'plain', { rough: 0.5, metal: 0.25 }), BLACK = paint([0.012, 0.013, 0.015], 'plain', { rough: 0.35 }), GOLD = paint([0.62, 0.44, 0.13], 'plain', { rough: 0.3, metal: 0.8 }), CLOTH = paint([0.02, 0.055, 0.23], 'cloth', { rough: 0.85 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** A long front: strips of grooved ashlar at its ends, as many bays between them; over: how far its ground floor is drawn on into the towers; how its upper balcony ends. */
export interface Front { from: Spot; to: Spot; long: number; strips: readonly [number, number][]; bays: number[]; pitch: number; over: [number, number]; seed: number; round?: Round }
const row = (first: number, last: number, many: number) => { const pitch = (last - first) / many; return { pitch, bays: Array.from({ length: many }, (_, i) => first + pitch * (i + 0.5)) } }
const front = ([from, to]: readonly [Spot, Spot], many: number, first: number, last: number, over: [number, number], seed: number, sag = 0): Front => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = street([from, to])[0].turn, r = sag ? (long * long) / 8 / sag + sag / 2 : 0
  const out: Front = { from, to, long, strips: [[0, first], [long - last, long]], ...row(first, long - last, many), over, seed }
  // It swings in: the axis lies before its middle.
  if (sag) out.round = { x: (from[0] + to[0]) / 2 - Math.sin(turn) * (r - sag), z: (from[1] + to[1]) / 2 + Math.cos(turn) * (r - sag), r: -r, turn: turn - long / 2 / r }
  return out
}
export const WEST = front(HOTEL.west, 5, 3.4, 3.4, [1.6, 2], 1), SOUTH = front([[829.5, 313.8], HOTEL.south[1]], 9, 2.8, 3.4, [2.5, 0], 2), NORTH = front([HOTEL.north[0], HOTEL.north[5]], 5, 3.1, 3.4, [0, 1.6], 3, 1.25)

/** Where the towers stand, and which way they look: over the corner. The length of their round wall to either side of that. */
export const TOWER = { r: 3.1, reach: 4.6, axis: 2.62 }
export const TOWERS: Round[] = [{ x: HOTEL.towers[0][0], z: HOTEL.towers[0][1], r: TOWER.r, turn: 2.26 }, { x: HOTEL.towers[1][0], z: HOTEL.towers[1][1], r: TOWER.r, turn: 0.71 }]

/** A place on the map: so far along a front, so far before it, and which way it looks there. */
export function place(f: Front, u: number, w = 0): [x: number, z: number, turn: number] {
  if (f.round) return about(f.round, u, w)
  const { turn } = street([f.from, f.to])[0]
  return [f.from[0] + u * Math.cos(turn) - w * Math.sin(turn), f.from[1] + u * Math.sin(turn) + w * Math.cos(turn), turn]
}
/** From above downwards: what is lit by lamps on the great balcony, what by those on the first slab, what by the street. */
export type Tier = 'crown' | 'body' | 'foot' | 'roof'
/** Builds one tier of a wall and lights it: `draw` puts it up straight, then it is laid about its axis if it has one. */
export function raise(s: Shape, at: Round | Front, tier: Tier, draw: (s: Shape) => void) {
  const mark = s.corners, round = 'r' in at ? at : at.round
  if (round) {
    const flat = new Shape(), first = carved.list.length
    draw(flat); wound(s, flat, round, Math.max(Math.abs(round.r) * 0.03, small ? 0.9 : 0.42))
    for (const f of carved.list.slice(first)) { const [x, z, turn] = about(round, f.x, f.z); Object.assign(f, { x, z, turn }) }
  } else if (!('r' in at)) { const [x, z, turn] = place(at, 0); s.stand(x, 0, z, turn); draw(s); s.stand(0, 0, 0) }
  if (tier === 'crown') ledge(s, mark, 0, DECK - 1.2); else if (tier === 'body') ledge(s, mark, 0, FLOOR)
}
