/** The Senate, a college of Augustinian friars from 1590 whose church became the chamber: how high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before the porch. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { barred } from '../encarnacion/plan'
import { bracket, opened, own } from '../espana/houses/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, moulding, strip } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { SENATE } from './places'

/** How high the pavement before the porch lies over the sea of the map; how deep the walls go under it, on the square and at the back, where the streets fall away. */
export const BASE = 2.73, DEEP = -3.4, BACK = -9.9
export const { on, wall } = inside(SENATE, BASE)
/** From the foot upwards: the top of the granite, the ledge over the ground floor, the beam and the cornice over the first one, the cornice of the attic, the top of the wall. */
export const PLINTH = 0.9, LEDGE = [4.35, 4.95] as const, BEAM = 9.4, CORNICE = [10.3, 10.95] as const, EAVES = [12.5, 12.92] as const, TOP = 13.62
/** The windows by floors: half as wide, sill, head. */
export const LOW = [0.69, 1.2, 3.38] as const, MAIN = [0.65, 5.9, 7.72] as const, HIGH = [0.65, 11.25, 12.1] as const

export const STONE = lit(paint([0.575, 0.505, 0.405], 'stone', { rough: 0.8 })), SMOOTH = lit(paint([0.6, 0.53, 0.43], 'plain', { rough: 0.8 })), SHADED = lit(paint([0.45, 0.39, 0.3], 'stone', { rough: 0.85, shade: 0.28 })), PLASTER = lit(paint([0.66, 0.565, 0.355], 'plain', { rough: 0.88 }))
export const GRANITE = lit(paint([0.36, 0.355, 0.34], 'blocks', { rough: 0.84 })), SLAB = lit(paint([0.4, 0.395, 0.375], 'stone', { rough: 0.82 })), ROSY = lit(paint([0.53, 0.385, 0.325], 'plain', { rough: 0.9 }))
export const SASH = paint([0.58, 0.585, 0.58], 'plain', { rough: 0.5 }), BLIND = paint([0.5, 0.52, 0.47], 'plain', { rough: 0.8 }), SLATS = paint([0.36, 0.22, 0.085], 'plain', { rough: 0.7 }), WOOD = lit(paint([0.15, 0.052, 0.022], 'plain', { rough: 0.45 })), CARVED = lit(paint([0.115, 0.038, 0.016], 'plain', { rough: 0.5 }))
export const ZINC = paint([0.335, 0.35, 0.36], 'plain', { rough: 0.5, metal: 0.25 }), SEAM = paint([0.265, 0.28, 0.29], 'plain', { rough: 0.5, metal: 0.25 }), STEEL = paint([0.42, 0.43, 0.44], 'plain', { rough: 0.35, metal: 0.6 }), IRON = paint([0.02, 0.022, 0.022], 'plain', { rough: 0.45, metal: 0.3 }), INK = paint([0.022, 0.022, 0.024], 'plain', { rough: 0.5 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block against the wall, or from so far before it. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = STONE, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
/** A thing on wires: a railing of grey steel along a line, a rail at each of these heights, a post every so often. */
export function rails(s: Shape, line: Spot[], v: number, heights: readonly number[], gap = 2.6, what = STEEL) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (const h of heights) s.bar([a[0], v + h, a[1]], [b[0], v + h, b[1]], 0.035, 0.035, what)
    for (let j = 0; j <= n; j++) { const t = j / n, u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t; s.box(u - 0.02, v, w - 0.02, u + 0.02, v + heights[heights.length - 1], w + 0.02, what, 'tb') }
  }
}

/** A window with white frames, a blind let down behind some of them. */
export function sash(s: Shape, hole: number[], seed: number, { deep = 0.3, rows = [] as number[], blind = BLIND, often = 0.55, side = SHADED } = {}) {
  const mine = own(seed, 3); opened(s, hole, deep, own(seed, 7), side, SASH, 2, rows); if (mine > often) return
  const [a, b, c, d] = hole, v = d - (d - c) * [0.3, 0.55, 0.8, 1][Math.floor((mine / often) * 4) % 4]; quad(s, a + 0.05, b - 0.05, v, d, -deep + 0.052, blind)
}
/** On the ground floor: behind bars, in a flat frame under a small ledge. */
export function below(s: Shape, c: number, seed: number) {
  const [half, sill, head] = LOW, hole = [c - half, c + half, sill, head]; sash(s, hole, seed, { deep: 0.36, rows: [0.7], often: 0.3 }); framed(s, hole, 0, 0.19, 0.07, STONE); block(s, c - 0.92, c + 0.92, sill - 0.25, sill, 0.13); if (!small) block(s, c - 0.84, c + 0.84, sill - 0.32, sill - 0.25, 0.08)
  moulding(s, c - 0.98, c + 0.98, [[0, 3.57], [0.06, 3.58], [0.07, 3.7], [0.2, 3.76], [0.24, 3.84], [0.24, 3.9], [0, 3.97]], STONE, 0.4, 0.4); barred(s, hole, 0.04, 0.14)
}
/** The great ones: a frame with a scroll at each shoulder that carries a heavy ledge with lead on it, a panel under the sill. */
export function middle(s: Shape, c: number, seed: number) {
  const [half, sill, head] = MAIN, hole = [c - half, c + half, sill, head]; sash(s, hole, seed); framed(s, hole, 0, 0.17, 0.08, STONE)
  block(s, c - 0.98, c + 0.98, head + 0.17, 8.17, 0.05); both((e) => { block(s, c + e * 0.86, c + e * 1.15, sill, 8.17, 0.05, STONE, 'kb'); if (!small) block(s, c + e * 0.93, c + e * 1.09, sill + 0.15, 7.05, 0.075, SMOOTH); bracket(s, c + e * 1.005, 8.17, 0.21, 0.98, 0.24, STONE) })
  moulding(s, c - 1.18, c + 1.18, [[0.03, 8.15], [0.09, 8.17], [0.1, 8.28], [0.3, 8.36], [0.33, 8.46], [0.38, 8.52], [0.39, 8.6]], STONE, 0.45, 0.45); moulding(s, c - 1.18, c + 1.18, [[0.39, 8.6], [0.41, 8.61], [0.41, 8.64], [0, 8.86]], ZINC, 0.45, 0.45)
  moulding(s, c - 1.1, c + 1.1, strip(sill - 0.2, sill, 0.17), STONE, 0.4, 0.4); block(s, c - 1, c + 1, 5.06, sill - 0.2, 0.05); block(s, c - 0.78, c + 0.78, 5.18, sill - 0.32, 0.075, SMOOTH)
}
/** The low ones of the attic, deep in the wall. */
export function above(s: Shape, c: number, seed: number) { const [half, sill, head] = HIGH; sash(s, [c - half, c + half, sill, head], seed + 500, { deep: 0.36, blind: own(seed, 11) > 0.6 ? SLATS : BLIND, often: 0.4 }) }

/** Leaves of heavy wood in a deep opening: so many of them, each with panels in rows. */
export function leaves(s: Shape, [a, b, c, d]: number[], deep: number, many: number, rows: number, cols = 2) {
  const l = (b - a) / many, w = -deep; quad(s, a, b, c, d, w, CARVED)
  for (let i = 0; i < many; i++) {
    const [x0, x1] = [a + i * l + 0.012, a + (i + 1) * l - 0.012], wide = (x1 - x0 - 0.1) / cols, high = (d - c - 0.16) / rows
    for (let k = 0; k <= cols; k++) s.box(x0 + 0.02 + k * wide, c, w, x0 + 0.08 + k * wide, d, w + 0.05, WOOD, 'ktb'); for (let r = 0; r <= rows; r++) s.box(x0, c + 0.04 + r * high, w, x1, c + 0.12 + r * high, w + 0.05, WOOD, 'k')
    if (!small) for (let k = 0; k < cols; k++) for (let r = 0; r < rows; r++) { const [p, q] = [x0 + 0.13 + k * wide, x0 + 0.03 + (k + 1) * wide], [y0, y1] = [c + 0.17 + r * high, c - 0.01 + (r + 1) * high], m = [(p + q) / 2, (y0 + y1) / 2], at: P3[] = [[p, y0, w + 0.008], [q, y0, w + 0.008], [q, y1, w + 0.008], [p, y1, w + 0.008]]; for (let j = 0; j < 4; j++) s.flat([at[j], at[(j + 1) % 4], [m[0], m[1], w + 0.045]], WOOD) }
  }
}
