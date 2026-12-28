/** The Bolsa de Madrid, built from 1886 to 1893: how high its parts go, what it is made of, and the small pieces all its walls share. Its corners are those of the land register, its measures were read from photographs. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { street } from '../espana/houses/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import type { Wall } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { at, BODY, ORIGIN } from './places'

/** The floor of the porch, which all heights are counted from: before the garden the street lies four metres under it, at the right wing hardly two. */
export const BASE = 5
/** The course over the arches, the ledge over the great windows, the cornice over the small ones, the edge of the parapet; how deep into the ground all of it goes. */
export const STRING = [6.5, 7] as const, LEDGE = [14.4, 14.95] as const, EAVES = [17.2, 17.95] as const, TOP = 18.75, DEEP = 0.6
/** The hall at the back is lower. */
export const HALL = { eaves: 12.6, top: 13.5 }
/** All its walls, each from its left end as one sees it from outside: the left wing, a side of it, the front with the porch, the same again; then round the house. */
export const WALLS: Wall[] = street(BODY.map(([u, w]) => at(u, w)), true)
export const LEFT = 0, FRONT = 2, RIGHT = 4, ROUNDED = [8, 9, 10, 11, 12, 13, 14, 15, 16], SIDES = [5, 6, 7, 17, 18, 19]
/** From here on is built in the axes of the house, from the floor of the porch. */
export const on = (s: Shape, u: number, w: number, way = 0) => { const [x, z] = at(u, w); return s.stand(x, BASE, z, ORIGIN.turn - (way * Math.PI) / 2) }

/** Grey granite of the lower walls and the columns; the cream stone of all that lies over it, in blocks and in one piece, and in the shade. */
export const GREY = lit(paint([0.3, 0.318, 0.335], 'blocks', { rough: 0.82 })), PLAIN = lit(paint([0.315, 0.332, 0.348], 'stone', { rough: 0.8 })), DIM = lit(paint([0.2, 0.21, 0.22], 'stone', { rough: 0.88, shade: 0.35 }))
export const CREAM = lit(paint([0.64, 0.555, 0.405], 'blocks', { rough: 0.8 })), PALE = lit(paint([0.665, 0.585, 0.44], 'stone', { rough: 0.76 })), SHADED = lit(paint([0.5, 0.43, 0.31], 'stone', { rough: 0.84, shade: 0.25 }))
export const STAIR = lit(paint([0.36, 0.358, 0.345], 'stone', { rough: 0.8 })), WHITE = lit(paint([0.74, 0.735, 0.715], 'plain', { rough: 0.45 }))
export const SASH = paint([0.062, 0.028, 0.016], 'plain', { rough: 0.5 }), IRON = paint([0.018, 0.02, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
/** Copper gone green over the windows of the sides; zinc on the roofs. */
export const GREEN = lit(paint([0.2, 0.3, 0.235], 'plain', { rough: 0.7, metal: 0.15 })), ZINC = paint([0.2, 0.225, 0.25], 'plain', { rough: 0.5, metal: 0.25 }), SEAM = paint([0.15, 0.17, 0.19], 'plain', { rough: 0.5, metal: 0.25 })
/** Behind the arches: the wall, and the ceiling between its ribs. */
export const INNER = lit(paint([0.4, 0.375, 0.325], 'stone', { rough: 0.85, shade: 0.15 })), VAULT = lit(paint([0.56, 0.5, 0.385], 'stone', { rough: 0.85, shade: 0.2 }))
export const GOLD = lit(paint([0.27, 0.17, 0.055], 'plain', { rough: 0.45, metal: 0.4 }))

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

export type Form = readonly (readonly [out: number, v: number])[]
/** The mouldings that go round the whole house, metres out from the wall, and up. */
export const COURSE: Form = [[0, 6.42], [0.06, 6.44], [0.06, 6.6], [0.13, 6.66], [0.18, 6.8], [0.3, 6.84], [0.31, 6.96], [0, STRING[1]]]
export const OVER: Form = [[0, 14.05], [0.05, 14.06], [0.05, 14.3], [0.11, 14.36], [0.14, 14.48], [0.4, 14.54], [0.42, 14.72], [0.49, 14.8], [0.52, 14.92], [0, LEDGE[1] + 0.02]]
export const CORNICE: Form = [[0, 16.92], [0.05, 16.93], [0.05, 17.14], [0.12, 17.2], [0.15, 17.32], [0.48, 17.4], [0.5, 17.6], [0.62, 17.72], [0.68, 17.86], [0.72, EAVES[1]], [-0.05, EAVES[1] + 0.05]]
export const PARAPET: Form = [[0.05, EAVES[1] + 0.03], [0.05, 18.14], [-0.03, 18.18], [-0.03, 18.55], [0.05, 18.59], [0.08, 18.7], [0.08, TOP], [-0.42, TOP + 0.02]]
export const FOOTING: Form = [[0.12, -0.4], [0.2, -0.34], [0.2, -0.1], [0.1, 0], [0, 0.03]]

/** A pointed bud on a small block, over the parapet. */
export function bud(s: Shape, u: number, w = -0.18, v = TOP, k = 1) {
  s.box(u - 0.36 * k, EAVES[1] + 0.05, w - 0.22 * k, u + 0.36 * k, v + 0.06, w + 0.28 * k, PALE, 'b').box(u - 0.27 * k, v + 0.06, w - 0.2 * k, u + 0.27 * k, v + 0.2 * k, w + 0.22 * k, PALE, 'b')
  s.lathe(([[0.12, 0.2], [0.09, 0.3], [0.21, 0.42], [0.245, 0.58], [0.19, 0.78], [0.1, 0.94], [0, 1.06]] as Spot[]).map(([r, y]) => [r * k, v + y * k]), small ? 6 : 8, PALE, u, w)
  if (!small) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a), p = (r: number, y: number): P3 => [u + c * r * k, v + y * k, w + z * r * k]; s.tube([p(0.2, 0.4), p(0.285, 0.56), p(0.24, 0.72), p(0.29, 0.76)], [0.05 * k, 0.06 * k, 0.045 * k, 0.02 * k], PALE, 4) }
}
/** Leaves and scrolls that stand on the corners of the wings. */
export function crown(s: Shape, u: number, w = -0.3) {
  s.box(u - 0.62, EAVES[1] + 0.05, w - 0.45, u + 0.62, TOP + 0.14, w + 0.42, PALE, 'b'); const v = TOP + 0.14
  s.lathe([[0.3, v], [0.34, v + 0.12], [0.2, v + 0.3], [0.32, v + 0.6], [0.24, v + 0.9], [0, v + 1.12]], small ? 6 : 10, PALE, u, w)
  for (const e of [-1, 1]) { s.tube([[u + e * 0.2, v + 0.04, w + 0.1], [u + e * 0.5, v + 0.12, w + 0.14], [u + e * 0.6, v + 0.42, w + 0.12], [u + e * 0.4, v + 0.5, w + 0.14], [u + e * 0.36, v + 0.32, w + 0.16]], [0.12, 0.14, 0.12, 0.09, 0.05], PALE, 5); s.tube([[u + e * 0.16, v + 0.5, w + 0.1], [u + e * 0.4, v + 0.86, w + 0.1], [u + e * 0.62, v + 0.84, w + 0.08]], [0.12, 0.11, 0.03], PALE, 5) }
}
/** A flat band up the wall between two heights, at one end of it: it goes round the corner as the mouldings do. */
export function edge(s: Shape, { long, l, r }: Pick<Wall, 'long' | 'l' | 'r'>, end: -1 | 1, v0: number, v1: number, wide: number, out: number, what: Paint) {
  const [a, b, A, B] = end < 0 ? [0, wide, -l * out, wide] : [long - wide, long, long - wide, long + r * out], u = end < 0 ? b : a
  s.flat([[A, v0, out], [B, v0, out], [B, v1, out], [A, v1, out]], what); const side: P3[] = [[u, v0, out], [u, v0, 0], [u, v1, 0], [u, v1, out]]; s.flat(end < 0 ? side : side.reverse(), what)
}
