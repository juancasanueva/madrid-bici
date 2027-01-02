/** The Casa de Correos, begun in 1760 to plans of Jaime Marquet, its clock tower of 1866: how high its parts go over the sea of the map, what it is made of, the pieces its fronts share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../core/small'
import { block, both, curl, fine, glazed, own, reveal, tendril, track, type Hole } from '../canalejas/plan'
import { lid, run } from '../espana/mould'
import { swell } from '../laredo/plan'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'

/** Pale stone, the same in blocks and in the shade of a joint; the white of the tower; grey granite; red brick; the stucco behind. */
export const STONE = lit(paint([0.6, 0.57, 0.51], 'stone', { rough: 0.84 })), ASHLAR = lit(paint([0.57, 0.54, 0.48], 'blocks', { rough: 0.84 })), JOINT = lit(paint([0.27, 0.255, 0.22], 'plain', { rough: 0.92 })), WHITE = lit(paint([0.74, 0.725, 0.685], 'plain', { rough: 0.86 })), SEAM = lit(paint([0.44, 0.43, 0.4], 'plain', { rough: 0.9 }))
export const GRANITE = lit(paint([0.34, 0.335, 0.32], 'blocks', { rough: 0.84 })), BRICK = lit(paint([0.285, 0.088, 0.055], 'brick', { rough: 0.88 })), STUCCO = lit(paint([0.56, 0.215, 0.1], 'plain', { rough: 0.92 }))
export const IRON = paint([0.016, 0.018, 0.018], 'plain', { rough: 0.45, metal: 0.35 }), FRAME = paint([0.6, 0.605, 0.57], 'plain', { rough: 0.5 }), BARS = paint([0.024, 0.026, 0.026], 'plain', { rough: 0.5, metal: 0.3 }), DARK = paint([0.014, 0.014, 0.014], 'plain', { rough: 0.9, shade: 0.5 })
export const TILE = paint([0.34, 0.165, 0.105], 'tile', { rough: 0.86 }), LEAD = paint([0.085, 0.092, 0.095], 'slate', { rough: 0.5, metal: 0.25 }), ZINC = paint([0.27, 0.285, 0.29], 'plain', { rough: 0.5, metal: 0.25 }), GLOBE = paint([1, 0.84, 0.6], 'lamp', { glow: 1.5 })

/** How far its walls go down; the granite; barred windows, small ones behind little balconies, the string on them; tall windows, the beam, the cornice, the wall before the roof. */
export const DOWN = 6.9, PLINTH = 10.05, GROUND = [10.29, 13.4] as const, SHELF = 14.74, LITTLE = [14.86, 16.5] as const, STRING = [17.3, 17.85] as const, FLOOR = 18.24, MAIN = [18.3, 21.56] as const, BEAM = [23.55, 23.85] as const, CORNICE = [24.55, 25.35] as const, PARAPET = 26.8
/** Bands of stone between the panels of brick. */
export const BANDS = [[PLINTH, 10.55], [13.85, 15.05], [16.8, 18.55], [23.1, BEAM[0]], [BEAM[1], CORNICE[0]]] as const

/** A face that closes a step in a wall: at u, from one depth to another, looking to the right or to the left. */
export const side = (s: Shape, u: number, v0: number, v1: number, w0: number, w1: number, way: 1 | -1, what: Paint) => s.flat(way > 0 ? [[u, v0, w1], [u, v0, w0], [u, v1, w0], [u, v1, w1]] : [[u, v0, w0], [u, v0, w1], [u, v1, w1], [u, v1, w0]], what)
/** A frame of stone about a window: two strips and a head, which stands out further under a thin lid. */
export function frame(s: Shape, [a, b, c, d]: Hole, wide: number, w: number, out: number, what: Paint = STONE) {
  for (const [p, q] of [[a - wide, a], [b, b + wide]]) block(s, p, q, c, d, w + out, what, 'kb', w)
  block(s, a - wide, b + wide, d, d + wide, w + out, what, 'k', w); if (!small) block(s, a - wide - 0.05, b + wide + 0.05, d + wide, d + wide + 0.07, w + out + 0.07, what, 'k', w)
}
/** A railing of wrought iron along a line on the plan: two rails, uprights, and between them scrolls in pairs that roll towards one another. */
export function scrolls(s: Shape, line: readonly Spot[], v: number, high: number, cell = 0.5) {
  const way = track(line as Spot[]), n = Math.max(1, Math.round(way.all / cell / (small ? 1.5 : 1))), step = way.all / n, mid = v + high * 0.5, r = Math.min(step * 0.27, high * 0.25)
  for (let i = 0; i + 1 < line.length; i++) for (const [y, t] of [[v + 0.07, 0.03], [v + high, 0.05]] as const) s.bar([line[i][0], y, line[i][1]], [line[i + 1][0], y, line[i + 1][1]], 0.04, t, IRON)
  for (let i = 0; i <= n; i++) { const [u, w] = way.at(Math.min(way.all - 1e-4, i * step)); s.box(u - 0.014, v, w - 0.014, u + 0.014, v + high, w + 0.014, IRON, 'tb') }
  const put = (d: number, y: number): P3 => { const [u, w] = way.at(Math.max(0, Math.min(way.all - 1e-4, d))); return [u, y, w] }
  for (let i = 0; i < n; i++) for (const [e, f] of [[1, 1], [-1, -1]] as const) {
    const c = (i + 0.5) * step + e * step * 0.2, y = mid + f * high * 0.2, m = small ? 5 : 8, at = (k: number, edge: number) => { const t = k / m, a = (e > 0 ? Math.PI : 0) - t * Math.PI * 2.9, q = r * (1 - t * 0.75) + edge * 0.015; return put(c + Math.cos(a) * q, y + Math.sin(a) * q) }
    for (let k = 0; k < m; k++) s.flat([at(k, 1), at(k, -1), at(k + 1, -1), at(k + 1, 1)], IRON, true)
    if (!small) s.bar(put(c - e * r, y), put(c - e * r * 1.15, mid - f * high * 0.36), 0.02, 0.02, IRON)
  }
}
/** A tall window: two leaves and a light over them, its balcony of iron on a bowed slab, the lamp that hangs before it. */
export function tall(s: Shape, c: number, w: number, balcony = true) {
  const h: Hole = [c - 0.75, c + 0.75, ...MAIN]; reveal(s, h, w, 0.4, STONE); glazed(s, h, w - 0.38, own(), 2, small ? [] : [0.73], 0.085, FRAME); frame(s, h, 0.3, w, 0.06); if (!small) frame(s, [c - 0.93, c + 0.93, MAIN[0], MAIN[1] + 0.18], 0.12, w + 0.02, 0.09)
  if (!balcony) return
  const line = swell(c, 1.06, 0.6, small ? 4 : 8).map(([u, o]): Spot => [u, w + o]); run(s, line, [[-0.55, 17.84], [-0.3, 17.9], [-0.14, 18.03], [0, 18.07], [0, FLOOR - 0.03], [-0.03, FLOOR], [-0.14, FLOOR]], STONE, false); lid(s, swell(c, 0.97, 0.52, small ? 4 : 8).map(([u, o]): Spot => [u, w + o]), FLOOR, STONE)
  scrolls(s, line.map(([u, o]): Spot => [c + (u - c) * 0.96, w + (o - w) * 0.93]), FLOOR, 0.95); hanging(s, c, w)
}
/** An arm of iron over a window with a small lamp on it. */
export function hanging(s: Shape, c: number, w: number, top = 21.95) {
  s.bar([c, top, w], [c, top + 0.06, w + 0.62], 0.03, 0.04, IRON); if (!small) { tendril(s, c, top + 0.14, w + 0.3, 0.1, Math.PI, 1.2, IRON, 0.014, 6); s.bar([c, top - 0.28, w + 0.03], [c, top, w + 0.3], 0.02, 0.025, IRON) }
  const y = top - 0.52, z = w + 0.62; s.lathe([[0.012, y + 0.36], [0.012, y + 0.58]], 4, IRON, c, z).lathe([[0, y + 0.13], [0.2, y + 0.14], [0.05, y + 0.24], [0.045, y + 0.38], [0, y + 0.4]], fine(8), IRON, c, z).lathe([[0, y - 0.07], [0.08, y - 0.03], [0.105, y + 0.06], [0.09, y + 0.15]], fine(8), GLOBE, c, z)
}
/** One of the small windows over the ground floor behind its straight little balcony on two brackets. */
export function little(s: Shape, c: number, w: number) {
  const h: Hole = [c - 0.62, c + 0.62, ...LITTLE]; reveal(s, h, w, 0.4, STONE); glazed(s, h, w - 0.38, own(), 2, [], 0.08, FRAME); frame(s, h, 0.22, w, 0.05)
  block(s, c - 1.06, c + 1.06, SHELF - 0.14, SHELF, w + 0.42, STONE, 'k', w); both((e) => curl(s, c + e * 0.78, SHELF - 0.14, 0.44, 0.3, 0.15, w, STONE)); scrolls(s, [[c - 1, w], [c - 1, w + 0.36], [c + 1, w + 0.36], [c + 1, w]], SHELF, 0.62, 0.44)
}
/** A tall window in the street behind bars of iron, a scroll of stone on its head. */
export function barred(s: Shape, c: number, w: number) {
  const h: Hole = [c - 0.65, c + 0.65, ...GROUND], [a, b, v0, v1] = h, n = small ? 4 : 7; reveal(s, h, w, 0.42, STONE); glazed(s, h, w - 0.4, own(), 2, small ? [] : [0.72], 0.08, FRAME); frame(s, h, 0.26, w, 0.06)
  for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) * (b - a)) / n; s.box(u - 0.014, v0, w - 0.1, u + 0.014, v1, w - 0.07, BARS, 'tbk') } for (let i = 1; i < 5; i++) s.box(a, v0 + ((v1 - v0) * i) / 5 - 0.02, w - 0.11, b, v0 + ((v1 - v0) * i) / 5 + 0.02, w - 0.06, BARS, 'klr')
  if (!small) curl(s, c, v1 + 0.42, 0.44, 0.24, 0.2, w, STONE)
}
/** An opening to the cellar in the granite, a low half-moon. */
export const cellar = (s: Shape, c: number, v: number, w: number) => s.flat(Array.from({ length: 9 }, (_, i): P3 => { const a = (i / 8) * Math.PI; return [c + Math.cos(a) * 0.5, v + Math.sin(a) * 0.34, w] }), DARK)
