/** The stall of old books in the Pasadizo de San Ginés: cupboards of dark wood along the wall of the church, their leaves folded back, shelves and sloping tables full of worn spines, a roof of round tiles over them, a board that says what is sold. */
import { small } from '../../core/small'
import { coin, quad } from '../cortes/plan'
import { DARK, IRON } from '../encarnacion/plan'
import { own } from '../espana/houses/plan'
import { paint, type P3, type Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { CLAY, tiled } from '../villa/brickwork'
import { DEEP, on, wall } from './plan'
import { STALL } from './places'

const WOOD = paint([0.07, 0.034, 0.02], 'plain', { rough: 0.55 }), INNER = paint([0.045, 0.024, 0.015], 'plain', { rough: 0.7 }), GILT = paint([0.5, 0.36, 0.12], 'plain', { rough: 0.5 })
/** What colour old books have on their backs: leather, cloth, paper gone yellow. */
const SPINES = ([[0.16, 0.05, 0.03], [0.24, 0.13, 0.05], [0.05, 0.09, 0.06], [0.05, 0.07, 0.14], [0.5, 0.42, 0.28], [0.34, 0.3, 0.22], [0.28, 0.05, 0.04], [0.09, 0.08, 0.075], [0.55, 0.5, 0.4], [0.36, 0.22, 0.09]] as const).map((c) => paint([...c], 'plain', { rough: 0.75 }))
/** How high the tables stand, the shelves over them, the board, the eaves of the roof, where it meets the wall. */
export const TABLE = 1.62, SHELVES = [1.72, 2.08, 2.44, 2.8] as const, BOARD = [3.1, 3.42] as const, EAVES = 3.42, HIGH = 3.86
/** Lamps under the roof: which place. */
export const LIT = [{ u: -15.4, w: -3.6, v: 3 }, { u: -17.2, w: -7.4, v: 3 }] as const

/** Books side by side on a board, backs to the street, here and there one that leans or a pile that lies. */
function row(s: Shape, u0: number, u1: number, v: number, w: number, seed: number) {
  let u = u0, i = 0; while (u < u1 - 0.05) {
    const k = own(seed, i++), j = own(i, seed + 3), wide = (0.022 + k * 0.04) * (small ? 4 : 1.35), high = 0.19 + j * 0.09, what = SPINES[Math.floor(own(seed + 9, i * 5) * SPINES.length)]; if (u + wide > u1) break
    if (j > 0.94 && !small && u + 0.3 < u1) { for (let p = 0; p < 4; p++) s.box(u + 0.01 * p, v + p * 0.045, w - 0.16, u + 0.24 + 0.01 * (p % 2), v + p * 0.045 + 0.04, w, SPINES[(i + p * 3) % SPINES.length], 'kb'); u += 0.29; continue }
    s.box(u, v, w - 0.13, u + wide * 0.94, v + high, w - k * 0.02, what, 'kb'); if (!small && k > 0.55) s.box(u + wide * 0.1, v + high * 0.7, w - k * 0.02, u + wide * 0.84, v + high * 0.76, w - k * 0.02 + 0.002, GILT, 'klrtb'); u += wide
  }
}
/** Books that lie on a sloping table, covers up, in rows. */
function laid(s: Shape, u0: number, u1: number, v: number, seed: number) {
  const wide = small ? 0.42 : 0.2, n = Math.floor((u1 - u0) / wide); for (let r = 0; r < (small ? 1 : 2); r++) for (let i = 0; i < n; i++) { const k = own(seed + r, i), w0 = 0.06 + r * 0.25, u = u0 + i * wide + 0.012, h = 0.03 + k * 0.05, y = (w: number) => v + 0.02 - w * 0.16; const p = (a: number, w: number, up: number): P3 => [a, y(w) + up, w], [a, b, c, d] = [u, u + wide * 0.86, w0, w0 + 0.22], what = SPINES[Math.floor(own(i, seed + r * 7) * SPINES.length)]; s.flat([p(a, d, h), p(b, d, h), p(b, c, h), p(a, c, h)], what); s.flat([p(a, d, 0), p(b, d, 0), p(b, d, h), p(a, d, h)], SPINES[8]) }
}
/** One stretch of the stall from its left end to its right one. */
function stretch(s: Shape, l: number, bays: number, seed: number) {
  // Below: panels of wood down to the ground, the table on them.
  quad(s, 0, l, DEEP, TABLE - 0.1, 0, WOOD); const b = l / bays; for (let i = 0; i < bays; i++) { const [a, c] = [i * b, (i + 1) * b]; if (!small) for (const [x, y] of [[a + 0.1, a + b / 2 - 0.04], [a + b / 2 + 0.04, c - 0.1]]) s.box(x, 0.95, 0, y, TABLE - 0.24, 0.025, WOOD, 'k') }
  s.flat([[0, TABLE - 0.09, 0.58], [l, TABLE - 0.09, 0.58], [l, TABLE, 0], [0, TABLE, 0]], WOOD).flat([[0, TABLE - 0.2, 0.58], [l, TABLE - 0.2, 0.58], [l, TABLE - 0.05, 0.58], [0, TABLE - 0.05, 0.58]], WOOD).flat([[0, TABLE - 0.2, 0], [l, TABLE - 0.2, 0], [l, TABLE - 0.2, 0.58], [0, TABLE - 0.2, 0.58]], INNER); laid(s, 0.05, l - 0.05, TABLE, seed)
  // Above: a deep cupboard with shelves, posts between its bays, leaves of wood folded back over them.
  quad(s, 0, l, TABLE, BOARD[0], -0.3, INNER); for (let i = 0; i < bays; i++) { const [a, c] = [i * b, (i + 1) * b]; s.box(a, TABLE, -0.3, a + 0.07, BOARD[0], 0.04, WOOD, 'ktb').box(c - 0.07, TABLE, -0.3, c, BOARD[0], 0.04, WOOD, 'ktb'); SHELVES.forEach((v, k) => { s.box(a + 0.07, k ? v - 0.03 : TABLE - 0.02, -0.3, c - 0.07, v, -0.02, WOOD, 'klr'); row(s, a + 0.1, c - 0.1, v, -0.05, seed * 7 + i * 4 + k) }) }
  for (const u of [0, l]) for (const [w0, w1] of [[0.04, 0.32]]) { const e = u ? 1 : -1; s.box(u - 0.02, TABLE + 0.04, w0, u + 0.02, BOARD[0] - 0.05, w1, WOOD); if (!small) for (const v of [TABLE + 0.35, BOARD[0] - 0.4]) s.box(u + e * 0.02, v, w0, u + e * 0.04, v + 0.05, w1 - 0.04, IRON) }
  // The board along the top, a lath under it, lamps like small discs.
  s.box(0, BOARD[1], -0.3, l, BOARD[1] + 0.2, 0.02, WOOD, 'k').box(0, BOARD[0], -0.3, l, BOARD[1], 0.08, WOOD, 'k').box(0, BOARD[0] - 0.03, 0, l, BOARD[0] + 0.02, 0.12, WOOD, 'k'); for (let i = 0; i < bays; i++) if (!small) coin(s, (i + 0.5) * b, BOARD[0] - 0.012, 0.09, 0.035, paint([1, 0.86, 0.62], 'plain', { rough: 0.4 }))
}
export function stall(s: Shape) {
  const ring = STALL as Spot[], legs = [[ring[3], ring[4], 2, 3], [ring[4], ring[5], 2, 11], [ring[5], ring[0], 6, 23]] as [Spot, Spot, number, number][]
  for (const [a, b, bays, seed] of legs) { const l = wall(s, a, b); stretch(s, l, bays, seed); if (bays === 6) { for (const u of [l * 0.25, l * 0.75]) write(s, 'LIBROS ANTIGUOS', u, BOARD[0] + 0.1, 0.085, 0.15, 0.02, GILT, 0.004) } else write(s, bays === 2 && seed === 11 ? 'LIBROS' : 'GRABADOS', l / 2, BOARD[0] + 0.1, 0.085, 0.15, 0.02, GILT, 0.004) }
  // Its narrow end on the street; the back wall of the hut is the church.
  const l = wall(s, ring[0], ring[1]); quad(s, 0, l, DEEP, BOARD[1], 0, WOOD); for (const v of [TABLE, 2.4]) if (!small) s.box(0.05, v, 0, l - 0.05, v + 0.62, 0.03, WOOD, 'k')
  // The roof leans on the wall, its tiles run down to a gutter over the tables.
  on(s, 0, 0); const o = 0.72, out = (p: Spot, q: Spot): Spot => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] }, n = [out(ring[3], ring[4]), out(ring[4], ring[5]), out(ring[5], ring[0])], meet = (p: Spot, a: Spot, b: Spot): Spot => { const k = o / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k] }
  const foot: Spot[] = [[ring[3][0] + n[0][0] * o, ring[3][1]], meet(ring[4], n[0], n[1]), meet(ring[5], n[1], n[2]), [ring[0][0] + n[2][0] * o, ring[0][1] + 0.1]], top: Spot[] = [[-15.6, -10.75], [-14.85, -10.3], [-14.45, -7.2], [-13.45, 0.1]], at = ([u, w]: Spot, v: number): P3 => [u, v, w]
  for (let i = 0; i < 3; i++) { const [a, b, c, d] = [at(foot[i], EAVES), at(foot[i + 1], EAVES), at(top[i + 1], HIGH), at(top[i], HIGH)]; tiled(s, a, b, c, d); s.flat([d, c, b, a].map(([u, v, w]): P3 => [u, v - 0.06, w]), INNER); s.flat([[a[0], EAVES - 0.14, a[2]], [b[0], EAVES - 0.14, b[2]], [b[0], EAVES + 0.02, b[2]], [a[0], EAVES + 0.02, a[2]]], WOOD); if (i) s.bar([a[0], EAVES + 0.06, a[2]], [d[0], HIGH + 0.06, d[2]], 0.2, 0.12, CLAY) }
  s.flat([at(foot[3], EAVES - 0.1), at(top[3], EAVES - 0.1), at(top[3], HIGH)], WOOD, true); s.flat([at(foot[0], EAVES - 0.1), at(top[0], EAVES - 0.1), at(top[0], HIGH)], DARK, true)
}
