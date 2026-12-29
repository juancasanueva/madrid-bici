/** The Palacio de Villahermosa, which holds the Museo Thyssen-Bornemisza: three floors of orange brick between corners and frames of granite, built in 1805 at the corner of the Paseo del Prado. How high its parts go, what it is made of, the pieces its fronts share. Corners are those of the land register, measures were read from photographs; heights count over the pavement at the corner. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { IRON } from '../encarnacion/plan'
import { bracket, opened, own, railing } from '../espana/houses/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, moulding, strip } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { PALACE } from './places'

/** How high the pavement at the corner lies over the sea of the map; how deep the walls go under it. */
export const BASE = -3.2, DEEP = -0.8
export const { on, wall } = inside(PALACE, BASE)
/** From the foot upwards: the top of the granite, where the bricks of the ground floor end, the band with the floor of the great balconies, the ledge under the upper windows, where the bricks end, the cornice. */
export const FOOT = 1.68, BRICKED = 5.24, BAND = 6.97, FLOOR = 6.03, LEDGE = 11.46, UPPER = 11.55, FRIEZE = 15.71, CORNICE = 17.02, OUT = 0.9
/** The windows by floors: half as wide, sill, head. */
export const LOW = [0.8, 1.05, 4.2] as const, MAIN = [0.75, 6.05, 9.47] as const, HIGH = [0.65, 11.57, 14.71] as const

export const BRICK = lit(paint([0.395, 0.18, 0.1], 'brick', { rough: 0.88 })), GRANITE = lit(paint([0.4, 0.385, 0.35], 'stone', { rough: 0.82 })), BLOCKS = lit(paint([0.375, 0.36, 0.325], 'blocks', { rough: 0.84 })), WHITE = lit(paint([0.68, 0.67, 0.64], 'plain', { rough: 0.8 })), CLAY = paint([0.42, 0.19, 0.1], 'plain', { rough: 0.85 })
export const SASH = paint([0.6, 0.59, 0.55], 'plain', { rough: 0.5 }), BLIND = paint([0.42, 0.5, 0.4], 'plain', { rough: 0.75 }), OAK = paint([0.1, 0.045, 0.025], 'plain', { rough: 0.45 }), GLASS = paint([0.03, 0.04, 0.042], 'plain', { rough: 0.12, metal: 0.2 }), METAL = paint([0.3, 0.31, 0.32], 'plain', { rough: 0.45, metal: 0.35 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block against the wall. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = GRANITE, skip = 'k') => s.box(Math.min(u0, u1), v0, 0, Math.max(u0, u1), v1, w, what, skip)

/** What stands over a window of the main floor: a flat ledge, a gable or a low bow. */
export type Hood = 'flat' | 'gable' | 'bow'
/** What one wall has: where its windows are, the strips of granite from its foot to its cornice, doors instead of windows, windows without a balcony, how high the pavement lies along it. */
export interface Front { bays: number[]; piers: Spot[]; hood?: (i: number) => Hood; open?: (i: number) => boolean; doors?: number[]; ground?: (u: number) => number; blinds?: boolean; seed?: number; bare?: number[]; low?: number[][] }

/** A window with its white frame and, on some, a pale blind let down part of the way. */
function window(s: Shape, hole: number[], seed: number, blinds: boolean, rows: number[]) {
  opened(s, hole, 0.32, seed, GRANITE, SASH, 2, rows); if (!blinds) return
  const [a, b, c, d] = hole, down = [0.32, 0.62, 0.85, 0.5][Math.floor(own(seed * 91, 5) * 4)], v = d - (d - c) * down; quad(s, a + 0.02, b - 0.02, v, d, -0.24, BLIND); if (!small) along(v, d, 0.16, (y) => s.box(a + 0.02, y - 0.006, -0.24, b - 0.02, y + 0.006, -0.228, BLIND, 'klr')); s.box(a + 0.02, v - 0.04, -0.25, b - 0.02, v, -0.215, BLIND, 'k')
}
/** Bars before a window, straight and close, two rails across, a row of rings between the upper ones. */
function barred(s: Shape, a: number, b: number, c: number, d: number, w: number) {
  along(a, b, 0.135, (u) => s.box(u - 0.012, c, w - 0.012, u + 0.012, d, w + 0.012, IRON, 'ktb')); for (const v of small ? [c + 0.05, d - 0.3] : [c + 0.05, c + (d - c) * 0.45, d - 0.34, d - 0.05]) s.box(a, v - 0.022, w - 0.02, b, v + 0.022, w + 0.022, IRON, 'k')
}
/** A balcony: a slab of granite with a rounded edge, on two curls or on none, thin bars about it. */
export function perch(s: Shape, c: number, half: number, v: number, out: number, curls: boolean) {
  moulding(s, c - half, c + half, [[0, v - 0.26], [out * 0.72, v - 0.24], [out * 0.8, v - 0.16], [out, v - 0.1], [out, v - 0.01], [0, v]], GRANITE); if (curls) both((e) => bracket(s, c + e * (half - 0.24), v - 0.25, 0.18, 0.5, out * 0.75, GRANITE)); railing(s, [[c - half + 0.05, 0], [c - half + 0.05, out - 0.06], [c + half - 0.05, out - 0.06], [c + half - 0.05, 0]], v, 0.94, 0.125)
}
/** The great windows with their frames, their balconies and what is over them. */
function middle(s: Shape, c: number, seed: number, hood: Hood, blinds: boolean, stands = true) {
  const [half, sill, head] = MAIN, hole = [c - half, c + half, sill, head]; window(s, hole, own(701, seed), blinds, [0.76]); framed(s, [c - half, c + half, sill, head], 0, 0.27, 0.07, GRANITE); block(s, c - half - 0.27, c + half + 0.27, head + 0.27, 10.2, 0.05); both((e) => bracket(s, c + e * (half + 0.36), 10.2, 0.16, 0.6, 0.24, GRANITE))
  moulding(s, c - 1.28, c + 1.28, strip(10.2, 10.45, 0.32), GRANITE, 0.5, 0.5); if (stands) perch(s, c, 1.12, FLOOR, 0.62, true); if (hood === 'flat') return
  const n = hood === 'bow' ? (small ? 6 : 12) : 2, line = Array.from({ length: n + 1 }, (_, i): Spot => { const x = -1 + (2 * i) / n; return [c + x * 1.36, 10.42 + (hood === 'bow' ? 0.44 * (1 - x * x) : 0.5 * (1 - Math.abs(x)))] })
  for (let i = 0; i < n; i++) { const [a, b] = [line[i], line[i + 1]]; s.flat([[a[0], 10.42, 0.08], [b[0], 10.42, 0.08], [b[0], b[1], 0.08], [a[0], a[1], 0.08]], GRANITE); s.bar([a[0], a[1] + 0.05, 0.19], [b[0], b[1] + 0.05, 0.19], 0.38, 0.13, GRANITE, [0, 1, 0]) }
}
/** The smaller windows under the roof. */
function above(s: Shape, c: number, seed: number, blinds: boolean) { const [half, sill, head] = HIGH; window(s, [c - half, c + half, sill, head], own(709, seed), blinds, [0.74]); framed(s, [c - half, c + half, sill, head], 0, 0.27, 0.06, GRANITE); block(s, c - half - 0.36, c + half + 0.36, head + 0.27, head + 0.45, 0.13); perch(s, c, 1, UPPER, 0.5, false) }
/** The windows of the ground floor behind their bars, or on the garden tall ones with a low rail. */
function below(s: Shape, c: number, seed: number, tall: boolean, sill: number, blinds: boolean) {
  const [half, , head] = LOW, hole = [c - half, c + half, sill, head]; window(s, hole, own(719, seed), blinds, [0.7]); framed(s, hole, 0, 0.2, 0.06, GRANITE); block(s, c - half - 0.2, c + half + 0.2, head + 0.2, head + 0.34, 0.1)
  if (tall) { s.box(c - half - 0.24, sill - 0.12, 0, c + half + 0.24, sill, 0.2, GRANITE, 'k'); railing(s, [[c - half, 0.08], [c + half, 0.08]], sill, 0.95, 0.12) } else { s.box(c - 1.02, sill - 0.13, 0, c + 1.02, sill, 0.16, GRANITE, 'k'); barred(s, c - 0.9, c + 0.9, sill, head, 0.09); if (!small) block(s, c - 0.62, c + 0.62, 0.1, 0.47, 0.05, IRON) }
}

/** One front from its left end to its right one, l metres long: granite below, brick in three floors, bands and piers of granite, windows, all that hangs before them. */
export function front(s: Shape, l: number, { bays, piers, hood = () => 'flat', open = () => false, doors = [], ground = () => 0, blinds = false, seed = 0, bare = [], low = [] }: Front) {
  const sill = (c: number, i: number) => (open(i) ? Math.max(0.75, ground(c) + 0.35) : Math.max(LOW[1], ground(c) + 0.55)), floor = bays.map((c, i) => ({ c, i })).filter(({ i }) => !doors.includes(i)), lows = floor.map(({ c, i }) => [c - LOW[0], c + LOW[0], sill(c, i), LOW[2]]), mains = bays.map((c) => [c - MAIN[0], c + MAIN[0], MAIN[1], MAIN[2]]), highs = bays.map((c) => [c - HIGH[0], c + HIGH[0], HIGH[1], HIGH[2]]), holes = [...lows, ...mains, ...highs, ...low]
  holed(s, 0, l, DEEP, FOOT, holes, BLOCKS); holed(s, 0, l, FOOT, BRICKED, holes, BRICK); holed(s, 0, l, BRICKED, BAND, holes, GRANITE); holed(s, 0, l, BAND, FRIEZE, holes, BRICK); holed(s, 0, l, FRIEZE, CORNICE, [], GRANITE)
  // The foot stands out a little; bands of granite run between the windows.
  const free = (list: Spot[]) => { const out: Spot[] = []; let u = 0; for (const [a, b] of [...list].sort((p, q) => p[0] - q[0]).concat([[l, l]])) { if (a - u > 0.05) out.push([u, a]); u = Math.max(u, b) } return out }
  const wide = (half: number, of = bays) => of.map((c): Spot => [c - half, c + half]), doorway = [...doors.map((i): Spot => [bays[i] - 1.1, bays[i] + 1.1]), ...low.map(([a, b]): Spot => [a - 0.4, b + 0.4])]
  for (const [a, b] of free([...wide(1.02, floor.map((f) => f.c)), ...doorway])) block(s, a, b, DEEP, FOOT - 0.06, 0.05, BLOCKS); for (const [a, b] of free(doorway)) block(s, a, b, DEEP, 0.9, 0.09, BLOCKS)
  for (const [a, b] of free(low.map(([p, q]): Spot => [p - 1.4, q + 1.4]))) moulding(s, a, b, [[0, BRICKED], [0.06, BRICKED + 0.02], [0.06, 5.68], [0.14, 5.74], [0.16, 5.9], [0.06, 5.95], [0.06, BAND - 0.02], [0, BAND]], GRANITE); for (const [a, b] of free(wide(1))) moulding(s, a, b, strip(LEDGE - 0.3, LEDGE, 0.16), GRANITE)
  // Piers of granite in blocks, their edges cut like teeth into the brick.
  for (const [a, b] of piers) { for (const [v0, v1] of [[FOOT, BRICKED], [BAND, LEDGE - 0.3], [LEDGE, FRIEZE]]) { const n = Math.round((v1 - v0) / (small ? 1.3 : 0.65)), h = (v1 - v0) / n; for (let i = 0; i < n; i++) { const t = i % 2 ? 0.2 : 0; s.box(a + (a > 0.1 ? t : 0), v0 + i * h, 0, b - (b < l - 0.1 ? t : 0), v0 + (i + 1) * h - 0.025, 0.08, GRANITE, 'k') } } }
  bays.forEach((c, i) => { if (!doors.includes(i)) below(s, c, seed + i, open(i), sill(c, i), blinds); middle(s, c, seed + 40 + i, hood(i), blinds, !bare.includes(i)); above(s, c, seed + 80 + i, blinds) })
}
/** The cornice along the fronts with its teeth, and the shade under it. */
export const CROWN: Spot[] = [[0, FRIEZE], [0.07, FRIEZE + 0.03], [0.07, 16.08], [0.14, 16.12], [0.14, 16.42], [0.3, 16.5], [0.72, 16.56], [0.74, 16.76], [0.82, 16.8], [OUT, 16.95], [OUT, CORNICE], [-0.2, CORNICE + 0.02]]
export const at3 = ([u, w]: Spot, v: number): P3 => [u, v, w]
