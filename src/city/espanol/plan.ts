/** The Teatro Español, on the spot of the Corral del Príncipe where plays have been given since 1583; as it is now it was made between 1887 and 1894 by Román Guerrero, the wing beside the front repeats it. How high its parts go, what it is made of, and what the two share: a bay with its tall window and a poet over it, the doors, the posts of the order. Metres over the pavement at the doors, read from photographs. */
import { small } from '../../core/small'
import { Carver, dragged, low } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { DARK, fine, IRON } from '../encarnacion/plan'
import { balcony, bracket, opened } from '../espana/houses/plan'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { THEATRE } from './places'

/** How high the pavement before the doors lies over the sea of the map. */
export const BASE = 14.3
export const { on, wall } = inside(THEATRE, BASE)
/** The ledge over the ground floor and the floor of the balconies; the foot and the neck of the pillars; the beam, its frieze, the edge of the roof. */
export const LEDGE = 5.2, FLOOR = 5.56, FOOT = 6.6, NECK = 11.5, BEAM = 12.49, FRIEZE = [12.83, 13.37] as const, EAVES = 14.14
/** From and to which height the tall windows go, those in the attic, the small ones over the doors; where the poets sit. */
export const TALL = [5.75, 8.48] as const, ATTIC = [11.11, 11.89] as const, POET = 10.23

export const GRANITE = lit(paint([0.185, 0.186, 0.182], 'blocks', { rough: 0.86 })), SMOOTH = lit(paint([0.205, 0.205, 0.198], 'stone', { rough: 0.84 })), SEAM = paint([0.13, 0.128, 0.12], 'stone', { rough: 0.92 })
export const STONE = lit(paint([0.52, 0.475, 0.395], 'stone', { rough: 0.8 })), HOLLOW = lit(paint([0.33, 0.295, 0.24], 'stone', { rough: 0.86 })), PLASTER = lit(paint([0.56, 0.385, 0.27], 'plain', { rough: 0.9 })), LETTERS = paint([0.16, 0.135, 0.105], 'stone', { rough: 0.8 })
export const CREAM = paint([0.62, 0.53, 0.37], 'plain', { rough: 0.55 }), CHALK = paint([0.62, 0.59, 0.53], 'plain', { rough: 0.5 }), ZINC = paint([0.17, 0.185, 0.2], 'plain', { rough: 0.55, metal: 0.25 }), GREY = lit(paint([0.25, 0.245, 0.235], 'plain', { rough: 0.92 }))

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }

/** Two leaves of louvres, shut. */
function louvred(s: Shape, [a, b, c, d]: number[], w: number) {
  const m = (a + b) / 2; for (const [x, y] of [[a, m - 0.01], [m + 0.01, b]]) {
    s.box(x, c, w - 0.04, y, d, w, CHALK, 'ktb'); const n = small ? 0 : 26, h = (d - c - 0.24) / n
    for (let i = 0; i < n; i++) { const v = c + 0.12 + i * h; s.flat([[x + 0.07, v, w + 0.002], [y - 0.07, v, w + 0.002], [y - 0.07, v + h * 0.4, w + 0.002], [x + 0.07, v + h * 0.4, w + 0.002]], HOLLOW) }
  }
}
export type Bay = { half?: number; shut?: boolean; poet: 'retrato_a' | 'retrato_b' | 'retrato_c'; round?: boolean; seed: number }
/** The openings of a bay in the wall. */
export const holes = (c: number, half = 0.63) => [[c - half, c + half, ...TALL], [c - 0.68, c + 0.68, ...ATTIC]]
/** What dresses the openings of a bay: the tall window in its frame, a ledge on brackets with a gable over it, a poet between sprays of laurel, the window of the attic. */
export function bay(s: Shape, c: number, { half = 0.63, shut = false, poet, round = false, seed }: Bay) {
  const [tall, attic] = holes(c, half); framed(s, tall, 0, 1.06 - half, 0.1, STONE); if (!small) framed(s, tall, 0.1, 0.09, 0.03, STONE)
  if (shut) { reveal(s, tall, 0, 0.16, STONE); louvred(s, tall, -0.13) } else opened(s, tall, 0.24, seed, STONE, CHALK, 2, [0.3, 0.74])
  // The ledge and its gable, round or pointed; what is carved in it comes in one piece with the brackets.
  carve(s, 'frontis', c, 8.2, 0.1); const line: Spot[] = round ? low(c, 9.31, 1.3, 0.5, fine(14)) : [[c - 1.3, 9.31], [c, 9.76], [c + 1.3, 9.31]]
  s.box(c - 1.22, 9.13, 0, c + 1.22, 9.2, 0.36, STONE, 'k').box(c - 1.3, 9.2, 0, c + 1.3, 9.33, 0.48, STONE, 'k'); s.flat([...line].reverse().map(([u, v]): P3 => [u, v, 0.06]), STONE)
  dragged(s, line, [[-0.05, 0], [-0.05, 0.3], [0.02, 0.38], [0.04, 0.46], [0.1, 0.5], [0.13, 0]], STONE)
  carve(s, poet, c, POET, 0.05); s.box(c - 1.08, 10.9, 0, c + 1.08, 10.96, 0.3, STONE, 'k').box(c - 1.14, 10.96, 0, c + 1.14, 11.06, 0.38, STONE, 'k')
  framed(s, attic, 0, 0.3, 0.1, STONE); s.box(c - 1.06, 12.2, 0, c + 1.06, 12.31, 0.2, STONE, 'k'); opened(s, attic, 0.2, seed + 0.31, STONE, CREAM, 2, [0.5])
}

/** A flat pillar with flutes, filled up in their lower third, on a pedestal; its head is carved. The wall lies at 0, the pillar stands `out` before it. */
export function fluted(s: Shape, a: number, b: number, out: number, from = 0, floor = FLOOR) {
  s.box(a - 0.07, floor - 0.3, from, b + 0.07, FOOT - 0.16, out + 0.07, STONE, 'kb').box(a - 0.12, FOOT - 0.16, from, b + 0.12, FOOT, out + 0.12, STONE, 'k').box(a - 0.08, FOOT, from, b + 0.08, FOOT + 0.12, out + 0.08, STONE, 'kb').box(a - 0.04, FOOT + 0.12, from, b + 0.04, FOOT + 0.24, out + 0.04, STONE, 'kb')
  const foot = FOOT + 0.24, mark = 8.4; s.box(a - 0.03, NECK - 0.06, from, b + 0.03, NECK, out + 0.03, STONE, 'k'); if (small) { s.box(a, foot, from, b, NECK, out, STONE, 'ktb'); return }
  s.box(a, foot, from, b, NECK, out, STONE, 'ktbf'); const n = Math.max(3, Math.round((b - a) / 0.145)), p = (b - a) / n, g = p * 0.33, deep = out - 0.035, v0 = foot + 0.1, v1 = NECK - 0.14
  quad(s, a, b, foot, v0, out, STONE); quad(s, a, b, v1, NECK, out, STONE); for (let i = 0; i <= n; i++) quad(s, i ? a + (i - 0.5) * p + g : a, i < n ? a + (i + 0.5) * p - g : b, v0, v1, out, STONE)
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * p; quad(s, c - g, c + g, v0, mark, out - 0.012, STONE); s.flat([[c - g, mark, out - 0.012], [c + g, mark, out - 0.012], [c + g * 0.5, mark, deep], [c - g * 0.5, mark, deep]], STONE)
    s.flat([[c - g, mark, out], [c - g * 0.5, mark, deep], [c - g * 0.5, v1, deep], [c - g, v1, out]], STONE).flat([[c + g * 0.5, mark, deep], [c + g, mark, out], [c + g, v1, out], [c + g * 0.5, v1, deep]], STONE); quad(s, c - g * 0.5, c + g * 0.5, mark, v1, deep, HOLLOW)
  }
}
/** The head of a pillar, about its middle: leaves and scrolls. */
export const head = (s: Shape, u: number, w: number) => carve(s, 'capital', u, NECK, w, (BEAM - NECK) / 1.22)

/** The beam that runs over the pillars, its frieze and the cornice, up to where a gable may begin; the last roll on top of it. Out from the wall, height. */
export const ORDER = [[0, BEAM - 0.02], [0.05, BEAM - 0.02], [0.05, 12.6], [0.08, 12.61], [0.08, 12.74], [0.15, 12.77], [0.15, 12.83], [0.05, 12.84], [0.05, 13.36], [0.12, 13.4], [0.12, 13.56], [0.3, 13.61], [0.33, 13.68], [0.5, 13.69], [0.5, 13.85], [0.55, 13.87], [0.55, 13.92], [-0.5, 13.94]] as const
export const ROLL = [[0.5, 13.9], [0.56, 13.92], [0.6, 14.02], [0.68, 14.08], [0.68, EAVES], [-0.5, EAVES + 0.03]] as const

/** A door of two leaves painted the colour of cream: long panels, a small pane behind bars at the top of each. */
export function leaves(s: Shape, [a, b, c, d]: number[], w: number) {
  const m = (a + b) / 2, wide = (b - a) / 2; for (const [x, y] of [[a, m - 0.012], [m + 0.012, b]]) {
    s.box(x, c, w - 0.06, y, d, w, CREAM, 'k'); const u0 = x + wide * 0.17, u1 = y - wide * 0.17
    for (const [v0, v1] of [[0.18, 0.95], [1.1, 2.1]]) if (!small) framed(s, [u0 + 0.05, u1 - 0.05, c + v0 + 0.05, c + v1 - 0.05], w, 0.05, 0.022, CREAM)
    const q = [u0 + 0.06, u1 - 0.06, d - 0.72, d - 0.32]; quad(s, q[0], q[1], q[2], q[3], w + 0.004, DARK); framed(s, q, w, 0.05, 0.03, CREAM); if (!small) for (const t of [0.33, 0.67]) { const u = q[0] + (q[1] - q[0]) * t; s.box(u - 0.01, q[2], w + 0.004, u + 0.01, q[3], w + 0.022, IRON, 'ktb') }
  }
  if (!small) s.box(m - 0.07, 1.05, w, m - 0.04, 1.25, w + 0.05, IRON, 'k')
}
/** A door in the granite: its frame of smooth stone, its leaves far back. */
export function door(s: Shape, c: number, half: number, high = 3.02) { const hole = [c - half, c + half, 0, high]; reveal(s, hole, 0, 0.26, SMOOTH); leaves(s, [c - half, c + half, 0.02, high], -0.2); framed(s, hole, 0, 0.17, 0.05, SMOOTH); s.box(c - half, -0.4, -0.3, c + half, 0.02, 0.06, SMOOTH, 'kb') }
/** The flat hood over doors: a ledge that rises to a low point over each. */
export function hood(s: Shape, u0: number, u1: number, points: number[]) {
  const line: Spot[] = points.flatMap((c): Spot[] => [[c - 0.95, 3.42], [c, 3.6], [c + 0.95, 3.42]]); s.box(u0 + 0.1, 3.19, 0, u1 - 0.1, 3.3, 0.14, SMOOTH, 'k')
  slab(s, [[u0, 3.3], [u1, 3.3], [u1, 3.42], ...line.reverse(), [u0, 3.42]], 0, 0.3, SMOOTH, false, 'k')
}
/** A small window over a door. */
export function upper(s: Shape, hole: number[], seed: number) { opened(s, hole, 0.22, seed, SMOOTH, CREAM, 3, [0.5]); framed(s, hole, 0, 0.13, 0.05, SMOOTH) }
/** A balcony of iron on a slab of granite with two brackets at either end. */
export function perch(s: Shape, c: number, half = 1.2) {
  balcony(s, c, half, FLOOR, 0.74, SMOOTH, 1.02, 0.125); both((e) => bracket(s, c + e * (half - 0.62), FLOOR - 0.24, 0.2, 0.62, 0.58, SMOOTH)); if (small) return
  both((e) => { for (const [v, r] of [[FLOOR + 0.24, 0.1], [FLOOR + 0.84, 0.1], [FLOOR + 0.54, 0.13]]) { const u = c + e * (half - 0.24), n = 9, ring = (i: number): P3 => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r, 0.7] }; s.tube(Array.from({ length: n + 1 }, (_, i) => ring(i)), 0.013, IRON, 4) } })
}
/** Channelled blocks of granite, stone upon stone. */
export function channelled(s: Shape, u0: number, u1: number, v0: number, v1: number, out = 0.08) {
  const n = Math.round((v1 - v0) / (small ? 0.9 : 0.46)), h = (v1 - v0) / n; for (let i = 0; i < n; i++) s.box(u0, v0 + i * h + 0.025, 0, u1, v0 + (i + 1) * h - 0.025, out, SMOOTH, 'k')
}
