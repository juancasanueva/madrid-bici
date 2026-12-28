/** The great hotel on the Plaza de Cánovas del Castillo, 1912: cream ashlar with ornament the colour of honey, bay windows between flat bays, three round corners under domes of slate. Its corners are those of the street map, its measures were read from photographs. */
import { Carver } from '../../cibeles/masonry'
import { street } from '../../espana/houses/plan'
import { lit } from '../../mayor/arcades'
import type { Figure } from '../../oriente/figures'
import { ledge } from '../../oriente/opera/plan'
import { paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { about, raised, type Round, type Straight } from '../../wound'
import { FRONTS, ROUND, TOWERS } from '../places'

/** Heights on the map: how far the walls go down; the heads of the shops; the band over them from, to; the arched windows from, to; the slab of the lower balconies and the top of their rail; that of the upper ones; the frieze from, to; the parapet; the ridge. */
export const DEEP = -5, SHOP = 0.92, BELT = 1.9, BAND = 2.44, ARCHED = [3.14, 5.85] as const, LOW = 7.5, FLOOR = 7.83, RAIL = 8.94, UPPER = 18.02, FRIEZE = 21.42, EAVES = 23.55, TOP = 24.1, PARAPET = 25.25, RIDGE = 29.8
/** The windows of three storeys, from and to; the foot of the fourth and the crown of its arch; the small ones in the frieze. */
export const ROWS = [[8.02, 10.94], [12.27, 14.19], [15.5, 17.39]] as const, ROUNDED = 20.65, SMALL = [21.93, 23.4] as const

export const WALL = lit(paint([0.63, 0.56, 0.455], 'stone', { rough: 0.76 })), WHITE = lit(paint([0.62, 0.575, 0.49], 'stone', { rough: 0.74 })), FINE = lit(paint([0.5, 0.44, 0.35], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.42, 0.385, 0.32], 'stone', { rough: 0.8, shade: 0.3 })), JOINT = lit(paint([0.3, 0.265, 0.21], 'stone', { rough: 0.85, shade: 0.3 }))
export const HONEY = lit(paint([0.56, 0.4, 0.215], 'stone', { rough: 0.78 })), OCHRE = lit(paint([0.47, 0.32, 0.165], 'stone', { rough: 0.82, shade: 0.1 })), GRANITE = lit(paint([0.3, 0.295, 0.285], 'blocks', { rough: 0.8 }))
export const SLATE = paint([0.034, 0.037, 0.045], 'slate', { rough: 0.42 }), LEAD = paint([0.24, 0.24, 0.235], 'plain', { rough: 0.55, metal: 0.2 }), GREY = lit(paint([0.4, 0.39, 0.37], 'stone', { rough: 0.8 })), BLACK = paint([0.012, 0.013, 0.015], 'plain', { rough: 0.35 }), GOLD = paint([0.62, 0.44, 0.13], 'plain', { rough: 0.3, metal: 0.8 }), TEAL = paint([0.09, 0.17, 0.165], 'plain', { rough: 0.45 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** narrow: one slim window over the other with a balcony like a basket; bow: a bay window; flat: wide windows with balconies. */
export type Kind = 'narrow' | 'bow' | 'flat'
/** Its axis, and from where to where its wall runs. */
export interface Bay { kind: Kind; at: number; from: number; to: number }
/** A long front: its bays; between: what of it stands forward, and how far; over: how far the wall behind its ends is drawn on into the round corners; shops: whether there are any under it. */
export interface Front { from: Spot; long: number; turn: number; bays: Bay[]; forward?: [number, number, number]; over: [number, number]; seed: number; shops: boolean }
const front = ([from, to]: readonly [Spot, Spot], kinds: Kind[], edge: number, slim: number, over: [number, number], seed: number, shops: boolean, forward = 0): Front => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = street([from, to])[0].turn, pitch = (long - edge * 2) / kinds.length
  const bays: Bay[] = kinds.map((kind, i) => ({ kind, at: edge + pitch * (i + 0.5), from: edge + pitch * i, to: edge + pitch * (i + 1) }))
  // A slim bay at either end.
  if (edge) { bays.unshift({ kind: 'narrow', at: slim, from: 0, to: edge }); bays.push({ kind: 'narrow', at: long - slim, from: long - edge, to: long }) }
  return { from, long, turn, bays, over, seed, shops, ...(forward ? { forward: [edge, long - edge, forward] as [number, number, number] } : {}) }
}
const turns = (many: number, first: Kind = 'bow'): Kind[] => Array.from({ length: many }, (_, i) => ((i % 2 === 0) === (first === 'bow') ? 'bow' : 'flat'))
export const EAST = front(FRONTS.east, turns(5), 4.75, 2.1, [1.9, 1.9], 1, true, 0.25), NORTH = front(FRONTS.north, turns(11), 2.4, 1.4, [2.4, 0.8], 2, true)
export const WEST = front(FRONTS.west, Array(21).fill('flat'), 3.4, 1.7, [0.8, 0], 3, false), SOUTH = front([FRONTS.back[0], FRONTS.south[1]], [...Array(5).fill('flat'), ...turns(9, 'bow')] as Kind[], 3.2, 1.6, [0, 1.2], 4, true)
/** The short end in the south-west, where two streets meet. */
export const END = front([FRONTS.west[1], FRONTS.back[0]], ['flat'], 0, 0, [0, 0], 5, false)

/** The round corners: which way each looks, how far apart its windows are along the wall, how far its wall runs to either side. */
export interface Tower extends Round { step: number; reach: number; seed: number; portal?: boolean }
const corner = (i: number, turn: number, step: number, reach: number, portal = false): Tower => ({ x: TOWERS[i][0], z: TOWERS[i][1], r: ROUND, turn, step, reach, seed: 11 + i, portal })
export const CORNERS: Tower[] = [corner(0, -1.244, 4.1, 6.9), corner(1, -2.308, 4.1, 6.6), corner(2, 2.469, 5.3, 8.4, true)]
/** The face over the great door stands flat before the round of the corner: half as wide, and its distance from the axis. */
export const FACE = { half: 2.5, w: 5.05 }

/** A place on the map: so far along a front, so far before it, and which way it looks there. */
export const place = (f: Front, u: number, w = 0): [x: number, z: number, turn: number] => [f.from[0] + u * Math.cos(f.turn) - w * Math.sin(f.turn), f.from[1] + u * Math.sin(f.turn) + w * Math.cos(f.turn), f.turn]
/** The face over the great door as a wall of its own. */
export const face = (m: Tower): Straight => { const c = Math.cos(m.turn), n = Math.sin(m.turn); return { from: [m.x - FACE.half * c - FACE.w * n, m.z - FACE.half * n + FACE.w * c], turn: m.turn } }
export { about }

/** From above downwards: what is lit by lamps under the frieze, what by those on the lower balconies, what by the street. */
export type Tier = 'crown' | 'body' | 'foot' | 'roof'
/** Builds one tier of a wall and lights it: `draw` puts it up straight, then it is laid about its axis if it has one. */
export function raise(s: Shape, at: Round | Straight, tier: Tier, draw: (s: Shape) => void) {
  const mark = s.corners; raised(s, at, carved, draw)
  if (tier === 'crown') ledge(s, mark, 0, FRIEZE - 0.5); else if (tier === 'body') ledge(s, mark, 0, LOW + 0.3)
}
