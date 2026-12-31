/** What the Real Jardín Botánico is built from: the granite of its gates and walls, its iron, the pale green posts of its lamps, and how things stand in its axes. */
import { small } from '../../core/small'
import type { Town } from '../data'
import { lit } from '../mayor/arcades'
import { paint, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { at, ORIGIN } from './places'

export type Garden = Town['garden']
export type Ground = (x: number, z: number) => number

export const GRANITE = lit(paint([0.31, 0.293, 0.262], 'blocks', { rough: 0.86 })), SMOOTH = lit(paint([0.335, 0.318, 0.284], 'stone', { rough: 0.84 })), PALE = lit(paint([0.56, 0.52, 0.45], 'stone', { rough: 0.8 })), WORN = lit(paint([0.3, 0.285, 0.25], 'stone', { rough: 0.9 })), SHADED = lit(paint([0.26, 0.245, 0.215], 'stone', { rough: 0.9, shade: 0.35 }))
export const IRON = paint([0.021, 0.03, 0.027], 'plain', { rough: 0.45, metal: 0.35 }), GREEN = paint([0.16, 0.2, 0.15], 'plain', { rough: 0.5 }), LEAD = paint([0.24, 0.255, 0.27], 'plain', { rough: 0.6, metal: 0.2 }), INK = lit(paint([0.09, 0.085, 0.075], 'plain', { rough: 0.9 })), DARK = paint([0.014, 0.015, 0.015], 'plain', { rough: 0.7 })

/** From here on is built at a place of the garden, its front to the south, or turned by so much from there. */
export const on = (s: Shape, u: number, w: number, y: number, turn = 0) => { const [x, z] = at(u, w); return s.stand(x, y, z, ORIGIN.turn + turn) }
/** Fronts that look to the promenade, to the Prado Museum, up to the pavilion. */
export const WEST = Math.PI / 2, NORTH = Math.PI, EAST = -Math.PI / 2
/** Where a place of such a thing lies on the map. */
export const placed = (u: number, w: number, turn: number, a: number, b: number): Spot => at(u + a * Math.cos(turn) - b * Math.sin(turn), w + a * Math.sin(turn) + b * Math.cos(turn))

export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A block that stands out to w; its back is not drawn unless asked for. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = SMOOTH, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)

/** The map of the game ends at the southern railing. */
export const END = 899
/** From so far off nobody makes out what is low, between the trees of the garden. */
export const AFAR = 230
export { within } from '../espana/planting'
