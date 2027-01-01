/** La Gran Peña, a club that built its house between 1914 and 1916 to plans of Eduardo Gambra and Antonio de Zumárraga: how high its parts go over the pavement at its corner, what it is made of, where its windows are, the small pieces its two fronts and its round corner share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { along, block, both, fine, glazed, guard, IRON, moulding, own, quad, reveal, type Hole } from '../../canalejas/plan'

/** Walls yellow like cream, all that is carved on them white, the floor in the street grey, a foot of granite; dark windows, shutters rolled up; iron, terraces, the awnings, gold. */
export const CREAM = lit(paint([0.66, 0.535, 0.335], 'plain', { rough: 0.86 })), WHITE = lit(paint([0.78, 0.755, 0.69], 'plain', { rough: 0.74 })), GREY = lit(paint([0.36, 0.33, 0.285], 'plain', { rough: 0.85 })), DARK = lit(paint([0.16, 0.145, 0.12], 'plain', { rough: 0.9 })), TAN = lit(paint([0.53, 0.46, 0.35], 'plain', { rough: 0.85 })), GRANITE = lit(paint([0.38, 0.375, 0.36], 'blocks', { rough: 0.82 }))
export const FRAME = paint([0.035, 0.022, 0.018], 'plain', { rough: 0.45 }), ROLLER = paint([0.1, 0.045, 0.034], 'plain', { rough: 0.6 }), FLOOR = paint([0.35, 0.325, 0.28], 'plain', { rough: 0.95 }), BLIND = lit(paint([0.5, 0.455, 0.38], 'plain', { rough: 0.9 })), GOLD = lit(paint([0.72, 0.46, 0.12], 'plain', { rough: 0.34, metal: 0.45 })), PIT = paint([0.02, 0.02, 0.02], 'plain', { rough: 0.9, shade: 0.5 })

/** How far its walls go down. Over the pavement: the foot of granite; the windows in the street; the great ledge over them; the glazed storey that lies forward on it, the ledge on that, its stone rail; the windows of four storeys, the long balcony, the small ones, the string with bows over the third; the cornice, the rail on it. */
export const DOWN = -0.9, FOOT = 1.05, STREET = [1.55, 4.5] as const, LEDGE = [5.45, 6.15] as const, GLASS = [6.5, 10] as const, TERRACE = [10.25, 11] as const, RAIL = 12.05, FIRST = [11.05, 13.5] as const, LONG = [14.4, 14.8] as const, SECOND = [14.8, 17.2] as const, BOXES = [18.1, 18.5] as const, THIRD = [18.5, 20.95] as const, STRING = 21.85, FOURTH = [22.8, 24.45] as const, CORNICE = [24.85, 25.35] as const, PARAPET = 26.6
/** The same over its four pavilions: the tall pillars, their heads, the beam, the rail on that, the small window over it, the ledge with a bow, the two arches of the tower, its cornice, its rail. */
export const PILLARS = [12.6, 21.1] as const, BEAM = [21.1, 22.45] as const, UPPER = 23.55, SMALL = [23.7, 24.7] as const, LID = [25.25, 25.75] as const, ARCHES = [26.35, 28.4] as const, TOP = [30.4, 31] as const, CROWN = 32.05
/** How far the glazed storey lies before the walls, the pavilions. */
export const FORWARD = 0.9, PROUD = 0.72

/** A front: how long it is, the middles of its pavilions, the four windows between them; at which end the round corner follows. */
export interface Front { long: number; towers: readonly [Spot[0], Spot[0]]; axes: readonly number[]; corner: 0 | 1 }
export const GRAN_VIA: Front = { long: 25, towers: [2.9, 22.3], axes: [7.9, 11.1, 14.3, 17.5], corner: 1 }
export const SIDE: Front = { long: 24.04, towers: [2.75, 21.3], axes: [7.55, 10.55, 13.55, 16.55], corner: 0 }
/** The windows of the round corner, along its wall. */
export const ROUND = [-7.15, -3.6, 0, 3.6, 7.15] as const
/** Half as wide as a pavilion; the places between its windows, with one more at either end. */
export const HALF = 2.68
export const gaps = (axes: readonly number[]) => { const mid = axes.slice(1).map((x, i) => (x + axes[i]) / 2); return [axes[0] * 1.5 - axes[1] * 0.5, ...mid, axes[axes.length - 1] * 1.5 - axes[axes.length - 2] * 0.5] }

/** A window in the wall with its frame. */
export function light(s: Shape, h: Hole, deep = 0.28, w = 0, cols = 2, rows = [0.76]) { reveal(s, h, w, deep, WHITE); glazed(s, h, w - deep, own(), cols, small ? [] : rows, 0.065, FRAME) }
/** A flat frame round an opening; `ears`: it is wider at its upper corners, with a ledge on it and drops at its sides. */
export function framed(s: Shape, [a, b, c, d]: Hole, wide: number, ears: boolean, w = 0) {
  for (const [p, q] of [[a - wide, a], [b, b + wide]]) block(s, p, q, c, d, w + 0.06, WHITE, 'kb', w); const more = ears ? 0.13 : 0; block(s, a - wide - more, b + wide + more, d, d + wide, w + 0.07, WHITE, 'k', w); if (!ears) return
  both((e) => { const u = e < 0 ? a - wide - 0.07 : b + wide + 0.07; block(s, u - 0.06, u + 0.06, d - 0.22, d, w + 0.065, WHITE, 'kt', w); if (!small) for (let i = 0; i < 3; i++) block(s, u - 0.045, u + 0.045, d - 0.5 - i * 0.16, d - 0.4 - i * 0.16, w + 0.07, WHITE, 'k', w) })
  moulding(s, a - 0.1, b + 0.1, [[w, d + wide], [w + 0.07, d + wide + 0.02], [w + 0.07, d + wide + 0.16], [w + 0.18, d + wide + 0.2], [w + 0.2, d + wide + 0.27], [w, d + wide + 0.29]], WHITE)
}
/** Turned posts of stone under a rail from place to place, whole blocks at these middles. */
export function rail(s: Shape, a: number, b: number, v: number, high: number, w: number, blocks: readonly Spot[], gap = 0.31) {
  const k = high - 0.3; let from = a
  for (const [c, half] of [...blocks, [b, 0] as const]) {
    const to = c - half; if (to - from > 0.2) { s.box(from, v, w - 0.14, to, v + 0.14, w + 0.14, WHITE, 'lrb').box(from, v + high - 0.16, w - 0.16, to, v + high, w + 0.16, WHITE); along(from, to, gap, (u) => s.lathe((small ? [[0.05, 0], [0.09, 0.3], [0.045, 1]] : [[0.07, 0], [0.095, 0.3], [0.045, 0.66], [0.07, 1]]).map(([r, t]) => [r, v + 0.14 + t * k] as const), small ? 4 : 5, WHITE, u, w)) }
    if (half) { s.box(c - half, v, w - 0.2, c + half, v + high, w + 0.2, WHITE, 'bt').box(c - half - 0.05, v + high - 0.14, w - 0.25, c + half + 0.05, v + high + 0.03, w + 0.25, WHITE, '') } from = c + half
  }
}
/** A vase with a lid on a block. */
export const vase = (s: Shape, u: number, v: number, w: number, k = 1) => s.lathe([[0.16, 0], [0.16, 0.07], [0.08, 0.14], [0.13, 0.24], [0.3, 0.44], [0.28, 0.54], [0.15, 0.62], [0.17, 0.74], [0.1, 0.86], [0.14, 0.97], [0, 1.12]].map(([r, y]) => [r * k, v + y * k] as const), fine(10), WHITE, u, w)
export const point = (s: Shape, u: number, v: number, w: number, high = 1.1) => { s.box(u - 0.17, v, w - 0.17, u + 0.17, v + 0.2, w + 0.17, WHITE, 'b'); s.lathe([[0.2, v + 0.2], [0.12, v + 0.2 + high * 0.72], [0.09, v + 0.2 + high * 0.76], [0, v + 0.2 + high]], 4, WHITE, u, w) }
/** A balcony: a slab on a wedge of stone under each window, bars of iron round it. */
export function balcony(s: Shape, a: number, b: number, [v0, v1]: readonly [number, number], out: number, under: readonly number[], w = 0) {
  s.box(a, v0 + 0.14, w, b, v1, w + out, WHITE, 'k').box(a + 0.08, v0, w, b - 0.08, v0 + 0.14, w + out - 0.1, WHITE, 'kt')
  for (const c of under) { const k = Math.min(0.86, (b - a) / 2 - 0.1); s.flat([[c - k * 0.8, v0 - 0.3, w + 0.02], [c + k * 0.8, v0 - 0.3, w + 0.02], [c + k, v0, w + out * 0.75], [c - k, v0, w + out * 0.75]], WHITE).flat([[c - k, v0, w], [c - k * 0.8, v0 - 0.3, w + 0.02], [c - k, v0, w + out * 0.75]], WHITE).flat([[c + k * 0.8, v0 - 0.3, w + 0.02], [c + k, v0, w], [c + k, v0, w + out * 0.75]], WHITE) }
  guard(s, [[a + 0.06, w], [a + 0.06, w + out - 0.07], [b - 0.06, w + out - 0.07], [b - 0.06, w]], v1, 1.02, [], [], 0.19)
}
/** A low railing across a window. */
export function bars(s: Shape, a: number, b: number, v: number, high: number, w: number, gap = 0.15) {
  for (const y of [v + 0.04, v + high]) s.box(a, y - 0.02, w - 0.02, b, y + 0.02, w + 0.02, IRON, 'lr'); along(a, b, gap, (u) => s.box(u - 0.01, v, w - 0.01, u + 0.01, v + high, w + 0.01, IRON, 'tb'))
}
/** Courses of smooth blocks with a groove between them. */
export function courses(s: Shape, a: number, b: number, v0: number, v1: number, w: number, high = 0.52, what = GREY, skip = 'k') {
  if (b - a < 0.03) return; const n = Math.max(1, Math.round((v1 - v0) / high / (small ? 2 : 1))), h = (v1 - v0) / n; quad(s, a, b, v0, v1, w - 0.03, DARK)
  for (let i = 0; i < n; i++) block(s, a, b, v0 + i * h, v0 + (i + 1) * h - 0.045, w, what, skip, w - 0.05)
}
