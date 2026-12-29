/** The Palacio Longoria: what it is made of, how high it goes, and the few forms of which its stone flows: walls that bend, windows with bowed heads, ribs that wander over a wall, iron in loops. Heights were read from photographs, metres over the foot of the round tower. */
import { small } from '../../core/small'
import { cell, type Opening } from '../almudena/body'
import { Carver } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { glazed, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { CORNER, ROUND } from './places'

/** The foot of the tower. The Calle de Fernando VI climbs by more than a metre as far as the end of the house, the Calle de Pelayo by half as much. */
export const BASE = 16.3, DEEP = -1.6
/** The floor of the balconies, the heads of the windows over them, the cornice of the two fronts and the top of the roof behind it; the cornice of the tower and of the pavilions, the top of the crown on the tower. */
export const FLOOR = [4.72, 5.02] as const, HEAD = 8.89, EAVES = [10.2, 10.94] as const, ROOF = 13.7, CROWN = [13.5, 14.41] as const, TOP = 16.2
export const { on, wall, sides } = inside(CORNER, BASE)

/** Stone the colour of honey, in one piece, in the shade and hewn into blocks; iron green as a bottle; the small tiles of the roof; the blinds before the windows; metal roofs. */
export const STONE = lit(paint([0.8, 0.675, 0.485], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.56, 0.465, 0.33], 'stone', { rough: 0.85, shade: 0.3 })), HEWN = lit(paint([0.7, 0.585, 0.415], 'blocks', { rough: 0.88 })), IRON = paint([0.014, 0.043, 0.031], 'plain', { rough: 0.45, metal: 0.3 })
export const TILES = lit(paint([0.215, 0.1, 0.078], 'mosaic', { rough: 0.6 })), BLIND = paint([0.15, 0.13, 0.115], 'plain', { rough: 0.75 }), FRAME = paint([0.1, 0.092, 0.085], 'plain', { rough: 0.55 }), ROOFED = paint([0.13, 0.042, 0.034], 'plain', { rough: 0.85 }), FLAT = paint([0.42, 0.385, 0.32], 'stone', { rough: 0.9 })
export const DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** Where a place of a drawing lies: so far along the wall, so high, so far out of it. */
export type Lay = (u: number, v: number, w: number) => P3
export const straight: Lay = (u, v, w) => [u, v, w]
/** A wall that goes round a middle, metres along it from its foremost place. */
export const about = (r: number): Lay => (u, v, w) => [Math.sin(u / r) * (r + w), v, Math.cos(u / r) * (r + w)]

/** A smooth way through places, so many steps between two of them. */
export function flowing(points: P3[], steps = small ? 2 : 5): P3[] {
  const q = [points[0].map((a, k) => 2 * a - points[1][k]) as unknown as P3, ...points, points[points.length - 1].map((a, k) => 2 * a - points[points.length - 2][k]) as unknown as P3], out: P3[] = []
  for (let i = 1; i + 2 < q.length; i++) for (let j = 0; j < steps; j++) { const t = j / steps; out.push([0, 1, 2].map((k) => { const [a, b, c, d] = [q[i - 1][k], q[i][k], q[i + 1][k], q[i + 2][k]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) }) as unknown as P3) }
  return [...out, points[points.length - 1]]
}
/** A rib of stone, or a rod of iron, that wanders over a wall. */
export function rib(s: Shape, lay: Lay, points: P3[], thick: number, what: Paint = STONE, round = small ? 4 : 6, steps?: number) { s.tube(flowing(points, steps).map(([u, v, w]) => lay(u, v, w)), thick, what, round) }

/** A round wall from place to place along it, with square holes. */
export function drum(s: Shape, r: number, u0: number, u1: number, v0: number, v1: number, holes: number[][], what: Paint, step = small ? 0.9 : 0.45) {
  const cuts = new Set([u0, u1]); for (const h of holes) for (const u of [h[0], h[1]]) if (u > u0 && u < u1) cuts.add(u)
  const list = [...cuts].sort((a, b) => a - b)
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]], n = Math.max(1, Math.ceil((b - a) / step)), here = holes.filter((h) => h[0] < b - 1e-6 && h[1] > a + 1e-6).sort((p, q) => p[2] - q[2]); let from = v0; const rows: Spot[] = []; for (const h of here) { if (h[2] > from) rows.push([from, h[2]]); from = Math.max(from, h[3]) } if (from < v1) rows.push([from, v1])
    for (const [p, q] of rows) {
      const k = Array.from({ length: n + 1 }, (_, j) => { const t = (a + ((b - a) * j) / n) / r, way: P3 = [Math.sin(t), 0, Math.cos(t)]; return [s.corner([way[0] * r, p, way[2] * r], way, what), s.corner([way[0] * r, q, way[2] * r], way, what)] })
      for (let j = 0; j < n; j++) s.idx.push(k[j][0], k[j + 1][0], k[j + 1][1], k[j][0], k[j + 1][1], k[j][1])
    }
  }
}
/** An outline that goes round a middle, between two places along a wall so far out. */
export const ring = (r: number, u0: number, u1: number, n: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = (u0 + ((u1 - u0) * i) / n) / r; return [Math.sin(a) * r, Math.cos(a) * r] })
/** How far a flat window lies behind the round wall it is set in. */
export const sunk = (half: number, r = ROUND) => r - Math.sqrt(r * r - half * half)

/** An opening with a bowed head: flat in the middle, round at its corners. */
export const bowed = (c: number, half: number, foot: number, head: number, rise = 0.28): Opening => ({ c, half, low: () => foot, high: (x) => head - rise * (1 - Math.sqrt(Math.max(0, 1 - Math.abs(x / half) ** 3.2))) })
/** Panes in it, behind a blind let down so far. */
export function filled(s: Shape, [a, b, c, d]: number[], w: number, seed: number, down = [0.3, 0.55, 0.16, 0.75, 0.42][Math.floor(seed * 5) % 5]) {
  glazed(s, [a, b, c, d], w, seed, 2, [0.26], 0.055, FRAME); const foot = d - (d - c) * down; s.box(a + 0.04, foot, w, b - 0.04, d, w + 0.1, BLIND, 'klrt'); if (!small) for (let v = foot + 0.08; v < d - 0.03; v += 0.11) s.box(a + 0.04, v, w + 0.1, b - 0.04, v + 0.07, w + 0.115, BLIND, 'klr')
}
/** A window of the first floor in its frame of stone that swells a little. */
export function window_(s: Shape, c: number, half: number, foot: number, head: number, seed: number, down?: number) {
  const hole = [c - half, c + half, foot, head]; reveal(s, hole, 0, 0.42, STONE); filled(s, hole, -0.42, seed, down)
  if (small) return
  for (const e of [-1, 1]) rib(s, straight, [[c + e * (half + 0.06), foot, 0.0], [c + e * (half + 0.1), foot + (head - foot) * 0.5, 0.02], [c + e * (half + 0.06), head - 0.25, 0.0], [c + e * (half + 0.03), head, 0.02]], 0.055)
}
/** A window with a bowed head in a stretch of wall from u0 to u1, v0 to v1, whips of stone about it. */
export function low(s: Shape, u0: number, u1: number, v0: number, v1: number, c: number, half: number, foot: number, head: number, seed: number) {
  cell(s, u0, u1, v0, v1, 0, bowed(c, half, foot, head), 0.42, STONE, STONE, small ? 6 : 14); filled(s, [c - half, c + half, foot, head], -0.42, seed)
  for (const e of [-1, 1]) { rib(s, straight, [[c + e * (half + 0.1), foot - 0.1, 0], [c + e * (half + 0.1), head - 0.6, 0.03], [c + e * (half - 0.12), head + 0.06, 0.05], [c, head + 0.14, 0.06]], 0.06); if (!small) rib(s, straight, [[c + e * (half + 0.26), foot + 0.4, 0], [c + e * (half + 0.24), head - 0.45, 0.03], [c + e * (half + 0.34), head + 0.12, 0.04], [c + e * (half + 0.62), head + 0.42, 0.03]], 0.05) }
  s.box(c - half - 0.16, foot - 0.2, 0, c + half + 0.16, foot - 0.06, 0.14, STONE, 'k')
}

/** Iron between two posts of a balcony: rods along it, loops that hang between them, a leaf in each. */
export function loops(s: Shape, lay: Lay, u0: number, u1: number, v0: number, v1: number, w = 0) {
  const n = Math.max(1, Math.round((u1 - u0) / (small ? 0.9 : 0.46))), d = (u1 - u0) / n, h = v1 - v0, k = Math.max(2, Math.ceil((u1 - u0) / 0.6)), line = (v: number): P3[] => Array.from({ length: k + 1 }, (_, i) => lay(u0 + ((u1 - u0) * i) / k, v, w))
  for (const v of small ? [v0, v1] : [v0, v0 + 0.09, v1 - 0.13, v1]) s.tube(line(v), v === v1 ? 0.028 : 0.017, IRON, 4)
  for (let i = 0; i < n; i++) {
    const c = u0 + (i + 0.5) * d
    rib(s, lay, [[c - d * 0.46, v1 - 0.06, w], [c - d * 0.42, v0 + h * 0.42, w], [c, v0 + h * 0.12, w], [c + d * 0.42, v0 + h * 0.42, w], [c + d * 0.46, v1 - 0.06, w]], 0.013, IRON, 4, small ? 1 : 3); if (small) { s.tube([lay(c, v0, w), lay(c, v1, w)], 0.012, IRON, 4); continue }
    s.tube([lay(c - 0.05, v0, w), lay(c - 0.05, v1, w)], 0.011, IRON, 4).tube([lay(c + 0.05, v0, w), lay(c + 0.05, v1, w)], 0.011, IRON, 4)
    // Leaves like stars, over the lower rod.
    for (const e of [-1, 0, 1]) { const p = lay(c, v0 + 0.1, w), q = lay(c + e * 0.1, v0 + 0.27 - Math.abs(e) * 0.05, w + 0.01), a = lay(c + e * 0.055 - 0.035, v0 + 0.19, w + 0.015), b = lay(c + e * 0.055 + 0.035, v0 + 0.17, w + 0.015); s.flat([p, b, q, a], IRON, true) }
  }
}
export { cell, own, paint, quad, reveal, small }
