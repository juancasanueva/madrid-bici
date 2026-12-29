/** What the parts of the Hospicio share: its axes, its colours, a wall of plaster with windows, eaves of wood, a roof of tiles about a strip of zinc. */
import { small } from '../../core/small'
import { arched, cell, disc, hoop } from '../almudena/body'
import { Carver } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { lid } from '../espana/mould'
import { opened, own } from '../espana/houses/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { plain } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { eaves, shrunk, tiled } from '../villa/brickwork'
import { HOSPICE } from './places'

export { along, arched, cell, disc, eaves, hoop, lid, opened, own, plain, quad, small }
/** The pavement before its portal, from which all heights are counted. */
export const BASE = 25.2
export const { on, wall, eight } = inside(HOSPICE, BASE)
/** Up to where plinth, floors and walls go; the windows of both floors. */
export const PLINTH = 1.05, FLOOR = 5.36, TOP = 12.2, LOWER = [1.25, 4.5] as const, UPPER = [5.66, 8.8] as const

export const WALL = lit(paint([0.47, 0.184, 0.148], 'plain', { rough: 0.92 })), PINK = lit(paint([0.5, 0.232, 0.202], 'plain', { rough: 0.92 })), CREAM = lit(paint([0.57, 0.53, 0.43], 'plain', { rough: 0.9 })), JOINT = paint([0.52, 0.262, 0.222], 'plain', { rough: 0.95 })
export const STONE = lit(paint([0.375, 0.35, 0.295], 'stone', { rough: 0.85 })), PLAIN = lit(paint([0.34, 0.315, 0.262], 'blocks', { rough: 0.87 })), ZINC = paint([0.17, 0.2, 0.195], 'plain', { rough: 0.45, metal: 0.25 }), SEAM = paint([0.11, 0.135, 0.13], 'plain', { rough: 0.5, metal: 0.25 })
export const OAK = paint([0.115, 0.05, 0.02], 'plain', { rough: 0.5 }), SLAT = paint([0.05, 0.028, 0.017], 'plain', { rough: 0.7 }), IRON = paint([0.014, 0.015, 0.016], 'plain', { rough: 0.5, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.6 }), PIPE = paint([0.2, 0.17, 0.15], 'plain', { rough: 0.5, metal: 0.25 })
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }

/** Joints in the plaster from u to u, drawn a little paler than it; free: where windows and stones are. */
export function joints(s: Shape, u0: number, u1: number, v0: number, v1: number, free: Spot[]) {
  if (small) return
  for (let v = v0 + 0.56; v < v1 - 0.2; v += 0.56) { let from = u0; for (const [a, b] of [...free.filter(([a, b]) => b > u0 && a < u1).sort((p, q) => p[0] - q[0]), [u1, u1] as Spot]) { if (a > from + 0.05) quad(s, from, a, v, v + 0.022, 0.006, JOINT); from = Math.max(from, b) } }
}
/** A window in brown wood; its blind of slats is let down so far. */
export function window(s: Shape, hole: number[], seed: number, deep = 0.34, blind = Math.max(0, own(seed, 5) * 1.5 - 0.35), sides = STONE) {
  const [a, b, c, d] = hole; opened(s, hole, deep, own(seed, 2), sides, OAK, 2, [0.72]); const down = Math.min(blind, 1) * (d - c - 0.1); if (down < 0.3) return
  const n = small ? 1 : Math.round(down / 0.13), h = down / n; for (let i = 0; i < n; i++) { const v = d - 0.05 - (i + 1) * h; s.flat([[a + 0.09, v, -deep + 0.09], [b - 0.09, v, -deep + 0.09], [b - 0.09, v + h, -deep + 0.055], [a + 0.09, v + h, -deep + 0.055]], SLAT) }
}
/** A plain wall of the house from corner to corner: windows in rows, bands of cream under the floor and the eaves, wood over them. */
export function flank(s: Shape, a: Spot, b: Spot, foot: number, top: number, { at = [] as number[], rows = [] as (readonly [number, number])[], half = 0.5, paint = WALL, band = FLOOR as number | undefined, over = 0.62, seed = 1, ends = 0.45, base = 0 } = {}) {
  const l = wall(s, a, b), holes = rows.flatMap(([c, d]) => at.map((u) => [u - half, u + half, c, d])); plain(s, 0, l, foot, top, holes, paint)
  holes.forEach((h, i) => { window(s, h, seed + i, 0.24, undefined, CREAM); s.box(h[0] - 0.12, h[2] - 0.1, 0, h[1] + 0.12, h[2], 0.07, CREAM, 'k') })
  if (band) s.box(0, band - 0.13, 0, l, band + 0.13, 0.035, CREAM, 'klr'); s.box(0, top - 0.52, 0, l, top - 0.34, 0.05, CREAM, 'klr'); if (ends) for (const [p, q] of [[0, ends], [l - ends, l]]) s.box(p, foot, 0, q, top, 0.03, CREAM, 'ktb'); if (base) s.box(0, foot, 0, l, base, 0.05, STONE, 'klrb')
  if (over) eaves(s, 0, l, top, over, small ? 1.6 : 0.55)
  return l
}
/** A roof of tiles about an outline: every side slopes up so far in from the wall; on top lies zinc with standing seams, along u or w, or nothing where the sides meet. gap: from where to where the first side begins only behind the wall. */
export function hipped(s: Shape, line: Spot[], v: number, rise: number, deep: number, out: number, seams?: { long: 'u' | 'w'; from: number; to: number; a: number; b: number }[], gap?: readonly [number, number]) {
  const n = line.length, foot = shrunk(line, line.map(() => -out)), top = shrunk(line, line.map(() => deep)), low = v - (rise * out) / deep * 0.4, high = v + rise, p = ([u, w]: Spot, y: number): P3 => [u, y, w]
  on(s, 0, 0); line.forEach((_, i) => {
    const j = (i + 1) % n, [a, b, c, d] = [p(foot[i], low), p(foot[j], low), p(top[j], high), p(top[i], high)]
    if (gap && !i) { const [g, h] = gap, back = -0.5, up = low + ((high - low) * (a[2] - back)) / (a[2] - d[2]); tiled(s, a, [g, low, a[2]], [g, high, d[2]], d); tiled(s, [g, up, back], [h, up, back], [h, high, d[2]], [g, high, d[2]]); tiled(s, [h, low, a[2]], b, c, [h, high, d[2]]) } else tiled(s, a, b, c, d)
    s.bar([a[0], a[1] + 0.05, a[2]], [d[0], d[1] + 0.05, d[2]], 0.22, 0.14, RIDGE); if (Math.hypot(c[0] - d[0], c[2] - d[2]) > 0.3) s.bar([d[0], high + 0.04, d[2]], [c[0], high + 0.04, c[2]], 0.24, 0.16, RIDGE)
  })
  if (!seams) return top
  lid(s, top, high + 0.02, ZINC); for (const { long, from, to, a, b } of seams) { const m = (a + b) / 2, up = 0.42, at = (t: number, x: number, y: number): P3 => (long === 'u' ? [t, y, x] : [x, y, t]), y = high + 0.06
    for (const [x, sign] of [[a, 1], [b, -1]] as const) { const f = [at(from, x, y), at(to, x, y), at(to, m, y + up), at(from, m, y + up)], turn = (long === 'u') === (sign > 0) ? f : [f[1], f[0], f[3], f[2]]; s.flat(turn, ZINC) }
    along(from, to, 0.62, (t) => { for (const x of [a, b]) s.bar(at(t, x, y + 0.025), at(t, m, y + up + 0.025), 0.035, 0.05, SEAM) }, 2.5); s.bar(at(from, m, y + up + 0.03), at(to, m, y + up + 0.03), 0.3, 0.06, SEAM) }
  return top
}
const RIDGE = paint([0.3, 0.17, 0.108], 'plain', { rough: 0.9 })
