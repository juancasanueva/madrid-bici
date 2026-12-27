/** What the great houses about the Plaza de Cibeles have in common: stretches of wall that stand out a little, pediments, turned posts along a bow, shutters, low arches with a door. */
import { small } from '../../core/small'
import { lit } from '../mayor/arcades'
import { FRAME, moulding, pane, type Wall } from '../oriente/opera/plan'
import { run, slab } from '../espana/mould'
import type { Figure } from '../oriente/figures'
import { paint, STUFF, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'

export const SHUTTER = lit(paint([0.56, 0.555, 0.53], 'plain', { rough: 0.6 })), LOUVRE = lit(paint([0.4, 0.4, 0.385], 'plain', { rough: 0.65 })), WOOD = paint([0.095, 0.04, 0.017], 'plain', { rough: 0.42 }), DEEP = paint([0.055, 0.023, 0.011], 'plain', { rough: 0.45 })
export const GRANITE = lit(paint([0.3, 0.3, 0.305], 'blocks', { rough: 0.8 })), SMOOTH = lit(paint([0.32, 0.32, 0.32], 'stone', { rough: 0.78 }))
type Form = readonly (readonly [number, number])[]

/** From here on a stretch of the wall is built that stands `by` metres before the rest of it. */
export const ahead = (s: Shape, { left: [x, z], turn }: Wall, y: number, by = 0) => s.stand(x - Math.sin(turn) * by, y, z + Math.cos(turn) * by, turn)
/** A part of a wall from its left end, and how far it stands out. */
export interface Part { from: number; to: number; by: number }
/** A moulding along such a part: at the ends of the wall it goes round the corner, elsewhere it is closed. */
export function course(s: Shape, wall: Wall, { from, to, by }: Part, form: Form, what: Paint) {
  const first = from <= 0, last = to >= wall.long
  moulding(s, from - (first ? wall.l * by : 0), to + (last ? wall.r * by : 0), form, what, first ? wall.l : 0, last ? wall.r : 0)
}

/** Drags a section along a line that is drawn on the wall; `form`: how far across the line, to its left, and how far out of the wall. */
export function dragged(s: Shape, line: Spot[], form: Form, what: Paint, ends = true) {
  const n = line.length, way = (i: number): Spot => { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const across = line.map((_, i): Spot => { const a = way(Math.max(i - 1, 0)), b = way(Math.min(i, n - 2)), k = 1 / Math.max(1 + a[0] * b[0] + a[1] * b[1], 0.3); return [(a[0] + b[0]) * k, (a[1] + b[1]) * k] })
  const at = (i: number, [off, out]: readonly [number, number]): P3 => [line[i][0] + across[i][0] * off, line[i][1] + across[i][1] * off, out]
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k + 1 < form.length; k++) s.flat([at(i, form[k]), at(i + 1, form[k]), at(i + 1, form[k + 1]), at(i, form[k + 1])], what)
  if (ends) s.flat(form.map((f) => at(0, f)), what).flat(form.map((f) => at(n - 1, f)).reverse(), what)
}
/** Courses of blocks with deep joints between them, as on a corner; teeth: every second one is that much shorter, at its right end or, if less than nothing, at its left. */
export function grooved(s: Shape, u0: number, u1: number, v0: number, v1: number, out: number, what: Paint, dark: Paint, teeth = 0, high = 0.5) {
  const n = Math.max(1, Math.round((v1 - v0) / high / (small ? 1.6 : 1))), h = (v1 - v0) / n, gap = 0.08
  s.box(u0 + Math.max(-teeth, 0), v0, 0, u1 - Math.max(teeth, 0), v1, out * 0.25, dark, 'ktb')
  for (let i = 0; i < n; i++) { const k = i % 2 ? Math.abs(teeth) : 0, a = teeth < 0 ? u0 + k : u0, b = teeth > 0 ? u1 - k : u1, y0 = v0 + i * h, y1 = y0 + h - gap; s.box(a, y0, 0, b, y1, out, what, 'k') }
}
/** Places on a low bow over c: half as wide, its height, from left to right. */
export const low = (c: number, v: number, half: number, rise: number, n: number): Spot[] => { const r = (half * half + rise * rise) / (2 * rise), a = Math.asin(half / r); return Array.from({ length: n + 1 }, (_, i): Spot => { const t = -a + (2 * a * i) / n; return [c + Math.sin(t) * r, v + rise - r + Math.cos(t) * r] }) }
/** A pediment over an opening: a ledge, a field, a cornice that rises over it; round: in a bow, otherwise to a point. */
export function pediment(s: Shape, c: number, v: number, half: number, rise: number, out: number, what: Paint, round = false) {
  const k = 0.16 + half * 0.05, line: Spot[] = round ? low(c, v + k, half, rise - k * 1.6, small ? 6 : 12) : [[c - half, v + k], [c, v + rise - k * 0.6], [c + half, v + k]]
  s.box(c - half + 0.08, v, 0, c + half - 0.08, v + k * 0.45, out * 0.55, what, 'k').box(c - half, v + k * 0.45, 0, c + half, v + k, out, what, 'k')
  slab(s, [[c + half - 0.05, v + k], ...line.slice(1, -1).reverse(), [c - half + 0.05, v + k]], 0, 0.07, what, false, 'k')
  dragged(s, line, [[0, 0], [0, out * 0.5], [k * 0.4, out * 0.6], [k * 0.45, out * 0.95], [k * 0.85, out], [k * 0.95, 0]], what)
}

/** Turned posts under a rail along any line on the plan. */
export function posts(s: Shape, line: Spot[], v: number, high: number, what: Paint, gap = small ? 0.62 : 0.3, wide = 0.17) {
  const foot = 0.15, head = 0.19
  run(s, line, [[-wide, v], [wide, v], [wide, v + foot], [-wide, v + foot]], what, false); run(s, line, [[-wide, v + high - head], [wide, v + high - head], [wide + 0.05, v + high - head + 0.07], [wide + 0.05, v + high], [-wide - 0.05, v + high], [-wide - 0.05, v + high - head + 0.07], [-wide, v + high - head]], what, false)
  const long = line.slice(1).map((b, i) => Math.hypot(b[0] - line[i][0], b[1] - line[i][1])), all = long.reduce((a, b) => a + b, 0), n = Math.max(1, Math.round(all / gap)), k = high - foot - head
  for (let i = 0; i < n; i++) {
    let d = ((i + 0.5) * all) / n, j = 0; while (j + 1 < long.length && d > long[j]) d -= long[j++]
    const [a, b] = [line[j], line[j + 1]], t = d / long[j]
    s.lathe((small ? [[0.06, 0], [0.095, 0.35], [0.05, 1]] : [[0.075, 0], [0.045, 0.1], [0.098, 0.34], [0.05, 0.7], [0.075, 1]]).map(([r, q]) => [r, v + foot + q * k] as const), small ? 4 : 6, what, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
  }
}

/** Shutters of white slats before a window, shut or folded back; [from, to, foot, head]. */
export function shutters(s: Shape, [a, b, c, d]: number[], w: number, open = false) {
  const half = (b - a) / 2, n = small ? 0 : Math.round((d - c) / 0.26)
  for (const e of [0, 1]) {
    const u0 = open ? (e ? b + 0.02 : a - half - 0.02) : a + half * e + 0.015, u1 = u0 + half - 0.03
    s.box(u0, c + 0.03, w - 0.03, u1, d - 0.03, w + 0.03, SHUTTER, 'k')
    for (const [v0, v1] of [[c + 0.14, c + (d - c) * 0.5 - 0.06], [c + (d - c) * 0.5 + 0.06, d - 0.14]]) for (let i = 0, m = Math.max(1, Math.round(n / 2)); i < m; i++) { const v = v0 + ((v1 - v0) * i) / m, h = (v1 - v0) / m; s.flat([[u0 + 0.07, v, w + 0.034], [u1 - 0.07, v, w + 0.034], [u1 - 0.07, v + h * 0.62, w + 0.031], [u0 + 0.07, v + h * 0.62, w + 0.031]], LOUVRE) }
  }
}

/** A pane under a low arch, half an oval over `from`. */
export function oval(s: Shape, c: number, from: number, r: number, rise: number, w: number, seed: number) {
  const n = small ? 8 : 16, foot = from - 0.01, corner = (u: number, v: number) => s.corner([u, v, w], [0, 0, 1], { tone: [0.5 + (u - c) / r / 2, 0.55 + 0.45 * ((v - foot) / rise), seed], feel: [0.07, 0, 0, STUFF.glass] }), hub = corner(c, foot), rim = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return corner(c + Math.cos(a) * r, foot + Math.sin(a) * rise) })
  for (let i = 0; i < n; i++) s.idx.push(hub, rim[i], rim[i + 1])
}
/** A door of dark wood of two leaves with panels under a fan of wrought iron. */
export function portal(s: Shape, c: number, v: number, from: number, r: number, rise: number, w: number, iron: Paint, seed = 0.7) {
  const wood = 0.1, n = small ? 8 : 16, bow = (k: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * r * k, from + Math.sin(a) * rise * k] })
  s.box(c - r, v, w - 0.08, c + r, from + 0.02, w, DEEP, 'kb').box(c - r, from - 0.12, w - 0.02, c + r, from + 0.12, w + 0.14, WOOD, 'k')
  oval(s, c, from + 0.1, r * 0.98, rise * 0.97 - 0.1, w - 0.04, seed); dragged(s, bow(0.95), [[-0.05, w - 0.05], [-0.05, w + 0.08], [0.09, w + 0.1], [0.12, w - 0.05]], WOOD, false)
  const leaf = r - 0.06
  for (const e of [0, 1]) {
    const a = c + (e ? 0.02 : -leaf - 0.02), b = a + leaf, high = from - 0.14 - v
    s.box(a, v, w - 0.02, b, from - 0.12, w + wood * 0.5, WOOD, 'kb')
    for (const [p, q] of [[0.05, 0.27], [0.32, 0.7], [0.75, 0.95]]) { const [y0, y1] = [v + high * p, v + high * q]; s.box(a + 0.12, y0, w + 0.04, b - 0.12, y1, w + 0.085, DEEP, 'k').box(a + 0.2, y0 + 0.08, w + 0.08, b - 0.2, y1 - 0.08, w + 0.125, WOOD, 'k') }
    s.lathe([[0.001, -0.05], [0.045, -0.02], [0.045, 0.02], [0.001, 0.05]].map(([k, y]) => [k, v + high * 0.5 + y] as const), 8, paint([0.4, 0.27, 0.09], 'plain', { rough: 0.3, metal: 0.8 }), c + (e ? 0.12 : -0.12), w + 0.14)
  }
  if (small) return
  // Scrolls that spring from the middle.
  const p = (x: number, y: number): P3 => [c + x * r * 0.9, from + 0.14 + y * (rise * 0.9 - 0.14), w + 0.03]
  for (const e of [-1, 1]) {
    s.tube([p(e * 0.04, 0), p(e * 0.1, 0.4), p(e * 0.28, 0.7), p(e * 0.42, 0.55), p(e * 0.34, 0.32), p(e * 0.22, 0.4)], 0.02, iron, 4).tube([p(e * 0.1, 0.02), p(e * 0.4, 0.16), p(e * 0.66, 0.44), p(e * 0.76, 0.22), p(e * 0.62, 0.1), p(e * 0.54, 0.24)], 0.02, iron, 4)
    s.tube([p(e * 0.02, 0.4), p(e * 0.1, 0.8), p(e * 0.02, 0.96)], 0.018, iron, 4).tube([p(e * 0.45, 0.62), p(e * 0.6, 0.72), p(e * 0.52, 0.8)], 0.016, iron, 4).tube([p(e * 0.8, 0.05), p(e * 0.9, 0.2), p(e * 0.86, 0.34)], 0.016, iron, 4)
  }
  s.bar(p(-1, 0.03), p(1, 0.03), 0.03, 0.03, iron)
}
/** A plain window with its frame of wood, so many lights across. */
export function sash(s: Shape, hole: number[], w: number, seed: number, what = FRAME, cols = 2, rows: number[] = [0.7]) {
  const [a, b, c, d] = hole, t = 0.05
  pane(s, hole, w, seed)
  for (let i = 0; i <= cols; i++) { const u = a + ((b - a) * i) / cols; s.box(Math.max(u - t, a), c, w, Math.min(u + t, b), d, w + 0.05, what, 'ktb') }
  for (const q of [0, ...(small ? [] : rows), 1]) { const v = c + (d - c) * q; s.box(a, Math.max(v - t, c), w, b, Math.min(v + t, d), w + 0.045, what, 'klr') }
}

/** Notes what is carved while a wall is put together, in the measures of that wall: those pieces are statues, drawn with all the others. */
export class Carver {
  list: Omit<Figure, 'of' | 'lit'>[] = []
  put(s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) { const [x, y, z] = s.place([u, v, w]); this.list.push({ name, x, y, z, turn: s.turn, size }) }
}
