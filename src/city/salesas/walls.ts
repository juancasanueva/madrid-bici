/** What the walls of the Tribunal Supremo share: how high its rows of windows lie, its stone, a window under its hood, a stretch of wall with a grooved base, a niche. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { Carver, low as bow } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { framed, plain, pane, reveal } from '../oriente/opera/plan'
import type { Figure } from '../oriente/figures'
import { paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { COURT } from './places'

/** The pavement at its corner on the Calle de Bárbara de Braganza, which all heights are counted from; the land climbs four metres to the back. */
export const FOOT = 17
/** Its rows of windows from the ground up, the band over the base, the cornice, the rail over that and the storey that stands back. */
export const ROWS = [[1.4, 3.6], [5.3, 7.86], [10.55, 13], [14.94, 16.45]] as const, BAND = [9, 9.5] as const, CORNICE = [17, 18] as const, RAIL = 19.3, UPPER = 20.9
export const { on, wall } = inside(COURT, FOOT)

export const STONE = lit(paint([0.4, 0.385, 0.35], 'stone', { rough: 0.84 })), TRIM = lit(paint([0.345, 0.335, 0.31], 'stone', { rough: 0.8 })), PALE = lit(paint([0.485, 0.465, 0.42], 'plain', { rough: 0.9 })), JOINT = paint([0.2, 0.19, 0.17], 'plain', { rough: 0.95, shade: 0.4 })
const FRAME = paint([0.5, 0.5, 0.485], 'plain', { rough: 0.5 }), PLINTH = lit(paint([0.33, 0.325, 0.31], 'blocks', { rough: 0.84 }))
export const DARK = paint([0.013, 0.013, 0.014], 'plain', { rough: 0.9, shade: 0.6 })
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** A window in white wood between two flat posts of stone, on a ledge, under what is told. */
export function window(s: Shape, c: number, [v0, v1]: readonly [number, number], seed: number, hood: 'flat' | 'bow' | 'none' = 'none', half = 0.65, w = 0) {
  const hole = [c - half, c + half, v0, v1], face = (a: number, b: number, d: number, e: number, out = -0.2) => s.box(a, d, w - 0.24, b, e, w + out, FRAME, small ? 'klrtb' : 'ktb')
  reveal(s, hole, w, 0.25, TRIM); pane(s, hole, w - 0.24, seed); for (const [a, b] of [[c - half, c - half + 0.09], [c - 0.05, c + 0.05], [c + half - 0.09, c + half]]) face(a, b, v0, v1)
  const cross = v0 + (v1 - v0) * 0.72; for (const [a, b] of [[v0, v0 + 0.1], [cross - 0.05, cross + 0.05], [v1 - 0.09, v1]]) face(hole[0], hole[1], a, b, -0.19)
  framed(s, hole, w, 0.2, 0.07, TRIM); s.box(c - half - 0.36, v0 - 0.2, w, c + half + 0.36, v0, w + 0.17, TRIM, 'k'); if (hood === 'none') return
  const v = v1 + 0.2; s.box(c - half - 0.16, v, w, c + half + 0.16, v + 0.4, w + 0.06, TRIM, 'ktb'); s.box(c - half - 0.4, v + 0.4, w, c + half + 0.4, v + 0.62, w + 0.32, TRIM, 'k')
  if (!small) for (const e of [-1, 1]) s.box(c + e * (half + 0.12) - 0.1, v + 0.02, w, c + e * (half + 0.12) + 0.1, v + 0.4, w + 0.2, TRIM, 'kt').box(c + e * (half + 0.12) - 0.09, v0 - 0.46, w, c + e * (half + 0.12) + 0.09, v0 - 0.2, w + 0.1, TRIM, 'kt')
  if (hood === 'bow') slab(s, bow(c, v + 0.62, half + 0.4, 0.34, small ? 4 : 9), w, w + 0.3, TRIM, false, 'k')
}
/** Joints between the courses of the base, from u to u where no window stands. */
export function courses(s: Shape, u0: number, u1: number, v0: number, v1: number, free: Spot[], gap = small ? 1.1 : 0.55) {
  for (let v = v1 - gap; v > v0; v -= gap) { let from = u0; for (const [a, b] of [...free, [u1, u1] as Spot]) { if (a > from) quad(s, from, a, v - 0.03, v, 0.008, JOINT); from = b } }
}
/** A stretch of wall with its rows of windows about the places told. foot: how low it goes. */
export function bays(s: Shape, u0: number, u1: number, at: number[], foot: number, seed: number, lower: boolean, top: 'square' | 'none' = 'square') {
  const half = 0.65, rows = ROWS.filter((_, i) => (i || lower) && (i < 3 || top === 'square')), holes = rows.flatMap(([a, b]) => at.map((c) => [c - half, c + half, a, b]))
  plain(s, u0, u1, foot, BAND[0], holes, STONE); plain(s, u0, u1, BAND[0], CORNICE[0] + 0.1, holes, PALE); s.box(u0, foot, 0, u1, foot + 1.5, 0.09, PLINTH, 'klrb').box(u0, BAND[0], 0, u1, BAND[1], 0.14, TRIM, 'klr')
  courses(s, u0, u1, foot + 1.6, BAND[0] - 0.05, at.map((c): Spot => [c - half - 0.42, c + half + 0.42]))
  at.forEach((c, i) => rows.forEach((r) => window(s, c, r, own(seed + i * 3, r[0]), r === ROWS[1] ? 'flat' : r === ROWS[2] ? 'bow' : 'none')))
}
/** Middles of so many bays side by side. */
export const spread = (u0: number, u1: number, wide = 4.5) => { const n = Math.max(1, Math.round((u1 - u0) / wide)); return Array.from({ length: n }, (_, i) => u0 + ((i + 0.5) * (u1 - u0)) / n) }
/** A corner in long and short stones, over the base. */
export const corner = (s: Shape, a: number, b: number) => { s.box(a, BAND[1], 0, b, CORNICE[0], 0.07, PALE, 'kbt'); for (let v = BAND[1] + 0.55; v < CORNICE[0]; v += small ? 1.1 : 0.55) quad(s, a, b, v - 0.03, v, 0.078, JOINT) }

/** A niche in a stretch of wall over the band, a shell of dark stone behind whoever stands in it. */
export function niche(s: Shape, c: number, near: number, foot: number, spring: number, half: number, v0 = 10, w = 0) {
  const n = small ? 7 : 14; cell(s, c - near, c + near, v0, CORNICE[0] + 0.1, w, arched(c, half, foot, spring), 0.7, PALE, TRIM, n); quad(s, c - half, c + half, foot, spring + half, w - 0.7, STONE)
  hoop(s, c, spring, half, w, 0.2, 0.09, TRIM, false, n * 2); for (const e of [-1, 1]) s.box(c + e * (half + 0.1) - 0.1, foot, w, c + e * (half + 0.1) + 0.1, spring, w + 0.09, TRIM, 'kb'); s.box(c - half - 0.4, foot - 0.25, w, c + half + 0.4, foot, w + 0.4, TRIM, 'k').box(c - 0.4, foot, w - 0.6, c + 0.4, foot + 0.3, w + 0.1, TRIM, 'kb')
}
