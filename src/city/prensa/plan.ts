/** What the Palacio de la Prensa is made of, how high everything lies on it, in metres over the pavement before its tower, and the windows its walls share. */
import { small } from '../../core/small'
import { dragged } from '../cibeles/masonry'
import { coin, quad } from '../cortes/plan'
import { glass, pointed } from '../jeronimos/gothic'
import { lit } from '../mayor/arcades'
import { balusters, DARK as DIM, glazed, LIVELY, moulding } from '../oriente/opera/plan'
import { paint, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { FOOT, PRENSA } from './places'

export const BASE = FOOT
export const { on, wall } = inside(PRENSA, BASE)

/** The ledge over the shops; the long balcony, its rail; the ledge over the storey of great arches; the cornice of the wing; the great cornice, the string over the small windows, the ledge on the columns, the last cornice, the top. */
export const SHOP = [4.15, 4.4] as const, SLAB = [7.35, 7.75] as const, RAIL = 8.7, MAIN = [13.1, 13.5] as const, CORNICE = [33.95, 34.55] as const, GREAT = [40.2, 41.4] as const, STRING = [43.35, 43.8] as const, LEDGE = [49.7, 50.6] as const, CROWN = [55.3, 56.2] as const, TOP = 57.4
/** The windows between brick piers, foot and head: one low row, three of one kind, one with flat arches. Over them pairs of small round arches. */
export const ROWS = [[15.3, 16.75], [18, 20.05], [21.3, 23.35], [24.6, 26.65]] as const, BOWED = [27.9, 29.65] as const, PAIR = [31.25, 32.45] as const
/** The two rows between the columns high on the tower. */
export const UPPER = [[44.2, 46.25], [47.1, 49.1]] as const

export const BRICK = lit(paint([0.182, 0.08, 0.06], 'brick', { rough: 0.88 })), DEEP = lit(paint([0.14, 0.06, 0.046], 'brick', { rough: 0.9 }))
export const CREAM = lit(paint([0.6, 0.505, 0.345], 'stone', { rough: 0.84 })), PLASTER = lit(paint([0.585, 0.49, 0.33], 'plain', { rough: 0.88 })), SHADED = lit(paint([0.33, 0.275, 0.185], 'plain', { rough: 0.9, shade: 0.35 })), COURSES = lit(paint([0.58, 0.49, 0.335], 'blocks', { rough: 0.86 })), GRANITE = lit(paint([0.3, 0.29, 0.265], 'stone', { rough: 0.8 }))
export const STEEL = paint([0.12, 0.145, 0.16], 'plain', { rough: 0.45, metal: 0.2 }), IRON = paint([0.02, 0.022, 0.023], 'plain', { rough: 0.45, metal: 0.35 }), INK = paint([0.022, 0.02, 0.019], 'plain', { rough: 0.6 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.7 }), ROOF = paint([0.27, 0.26, 0.245], 'stone', { rough: 0.95 }), ZINC = paint([0.12, 0.125, 0.13], 'plain', { rough: 0.6, metal: 0.25 })

export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = CREAM, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
/** What is behind a window: a number that is always the same for the same window. */
export const own = (i: number, k = 1) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
export { balusters, coin, DIM, glazed, LIVELY, moulding, quad }

/** Bars before a window, low and a little rounded. */
export function guard(s: Shape, c: number, half: number, v: number, w: number, high = 0.62) {
  if (small) { s.box(c - half, v + high - 0.03, w, c + half, v + high, w + 0.03, IRON, 'k'); return }
  for (const t of [0.12, 0.42, 0.71, 1]) s.box(c - half, v + high * t - 0.022, w, c + half, v + high * t, w + 0.025, IRON, 'lr')
  for (const e of [-1, 0, 1]) s.box(c + e * half - 0.014, v, w, c + e * half + 0.014, v + high, w + 0.028, IRON, 'tb')
}
/** A window of steel in an opening: three lights, a bar across. */
export const light = (s: Shape, c: number, half: number, v0: number, v1: number, w: number, seed: number, cols = 3) => glazed(s, [c - half, c + half, v0, v1], w, own(seed), small ? 1 : cols, small ? [] : v1 - v0 > 1.6 ? [0.36, 0.72] : [0.5], 0.05, STEEL)
export interface Arch { c: number; foot: number; from: number; r: number; rise: number }
/** The same under an arch: its frame, a bar where the arch begins, posts. */
export function arched(s: Shape, h: Arch, w: number, seed: number, posts: number[] = [0], of: Paint = STEEL) {
  glass(s, h, w, own(seed)); dragged(s, [[h.c + h.r, h.foot], [h.c + h.r, h.from], ...pointed(h.c, h.from, h.r, h.rise, fine(10)).slice().reverse().slice(1, -1), [h.c - h.r, h.from], [h.c - h.r, h.foot]], [[0, w], [0, w + 0.06], [0.07, w + 0.06], [0.07, w]], of, false)
  s.box(h.c - h.r, h.from - 0.035, w, h.c + h.r, h.from + 0.035, w + 0.06, of, 'klr'); for (const p of posts) s.box(h.c + p * h.r - 0.03, h.foot, w, h.c + p * h.r + 0.03, h.from + h.rise * Math.sqrt(1 - p * p) - 0.02, w + 0.05, of, 'kb')
  if (!small) for (const t of [0.33, 0.66]) s.box(h.c - h.r, h.foot + (h.from - h.foot) * t - 0.02, w, h.c + h.r, h.foot + (h.from - h.foot) * t + 0.02, w + 0.045, of, 'klr')
}
/** A curved hood over a window. */
export function hood(s: Shape, c: number, half: number, v: number, rise: number, w: number, out = 0.2) {
  const n = fine(10), line = Array.from({ length: n + 1 }, (_, i): Spot => { const t = (i / n) * 2 - 1; return [c + t * half, v + rise * (1 - t * t)] }); dragged(s, [[c - half - 0.18, v], ...line, [c + half + 0.18, v]], [[0, w], [0, w + out * 0.5], [0.07, w + out * 0.6], [0.09, w + out], [0.17, w + out], [0.2, w]], CREAM)
}
