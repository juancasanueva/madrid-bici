/** The Banco de Bilbao, built from 1920 to 1923 to plans of Ricardo Bastida: what its front is made of, how high its parts go, the small pieces they share. Widths are those of the land register, the rest was solved from three photographs at once; heights count over the pavement before it. */
import { small } from '../../core/small'
import { whorl } from '../armeria/iron'
import { Carver } from '../cibeles/masonry'
import { along, coin, teeth } from '../cortes/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { glazed, LIVELY, moulding, plain, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { raised, type Round } from '../wound'
import { ENDS, FOOT } from './places'
export { along, coin, glazed, moulding, plain, reveal, teeth }

/** Grey granite in blocks, smooth, the joints between them; the paler stone of what is carved and of the towers; what lies in its own shade. */
export const BLOCKS = lit(paint([0.4, 0.384, 0.35], 'blocks', { rough: 0.84 })), GREY = lit(paint([0.415, 0.4, 0.366], 'stone', { rough: 0.8 })), JOINT = lit(paint([0.19, 0.178, 0.157], 'plain', { rough: 0.92 })), SHADED = lit(paint([0.33, 0.315, 0.285], 'stone', { rough: 0.86, shade: 0.25 }))
export const PALE = lit(paint([0.63, 0.606, 0.552], 'stone', { rough: 0.78 })), WHITE = lit(paint([0.61, 0.588, 0.535], 'blocks', { rough: 0.8 })), MARBLE = lit(paint([0.43, 0.44, 0.45], 'stone', { rough: 0.45 })), DECK = paint([0.4, 0.385, 0.35], 'plain', { rough: 0.94 })
/** Brown bronze of windows and gates, lighter where it is worn; gilt; black iron; a dark room. */
export const BRONZE = paint([0.118, 0.066, 0.036], 'plain', { rough: 0.48, metal: 0.25 }), RUBBED = paint([0.2, 0.118, 0.062], 'plain', { rough: 0.42, metal: 0.3 }), GILT = paint([0.62, 0.4, 0.12], 'plain', { rough: 0.38, metal: 0.45 }), IRON = paint([0.018, 0.018, 0.017], 'plain', { rough: 0.45, metal: 0.35 }), BLACK = paint([0.014, 0.012, 0.01], 'plain', { rough: 0.9, shade: 0.6 }), GLOBE = paint([1, 0.88, 0.68], 'lamp', { glow: 2.4 })

/** Down into the ground; the ledge over the plinth, the gates of bronze, their beam, the windows over it; the long balcony and its rings; the windows over that, the string, the low balustrade, where the columns stand and end; the beam, the cornice, the balustrade on it, the storey drawn back behind that. */
export const DOWN = -0.55, PLINTH = [2.3, 2.47] as const, GATE = 5.5, BEAM = 6.13, MEZZANINE = 8.36, SLAB = [9.03, 9.56] as const, RINGS = 10.22, SECOND = [10.32, 12.1] as const, STRING = [12.65, 12.98] as const, RAIL = 13.81, PEDESTAL = 14.2, NECK = 21.75, ARCHITRAVE = 22.75, CORNICE = [24.37, 24.85] as const, TOP = 26.3, BACKED = 28.05
/** The rows of windows behind the columns. */
export const ROWS = [[13.95, 15.95], [17.05, 19.2], [20.25, 22.4]] as const
/** The two pavilions: their middles, half as wide, how far they stand before the rest. */
export const PAVILIONS = [-15, 15] as const, HALF = 4.28, OUT = 0.2
/** The columns between them, the windows between those, how deep these lie. */
export const COLUMNS = [-10.075, -6.045, -2.015, 2.015, 6.045, 10.075], BAYS = [-8.06, -4.03, 0, 4.03, 8.06], DEEP = 1.1, INNER = 10.72
/** On the Calle de Sevilla: seven axes, the flat pillars between them, which of these are fluted; where its stone begins and ends. */
export const AXES = Array.from({ length: 7 }, (_, i) => (i - 3) * 2.32), PILLARS = Array.from({ length: 8 }, (_, i) => (i - 3.5) * 2.32), FLUTED = [0, 2, 5, 7], LEFT = -9.75, RIGHT = ENDS.wing[1]
/** How far the long balcony stands out of each. */
export const LEDGE = { front: 1, wing: 0.62 }

export const BASE = FOOT
export type Hole = [from: number, to: number, foot: number, head: number]
/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)
/** Builds straight, u along the wall, and bends it into one of the two arcs; `c`, `out`: from there u and w count. */
export const bent = (s: Shape, round: Round, draw: (s: Shape) => void, c = 0, out = 0) => raised(s, round, carved, (flat) => { flat.stand(c, BASE, out); draw(flat) })

let count = 0
/** A number of its own for every window: most rooms are bright in the evening, some have curtains. */
export const own = () => { const n = (count++ * 0.618) % 1; return n < 0.62 ? LIVELY : n }
export const afresh = () => { count = 0 }

/** Blocks with deep joints between their courses, from u0 to u1, standing out so far. */
export function courses(s: Shape, u0: number, u1: number, v0: number, v1: number, out = 0.07, high = 0.62, what = BLOCKS) {
  const n = Math.max(1, Math.round((v1 - v0) / high)), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) s.box(u0, v0 + i * h, 0, u1, v0 + (i + 1) * h - 0.06, out, what, small ? 'ktb' : 'kb')
}
/** A wall with joints: dark behind, whole blocks before it. */
export function pier(s: Shape, u0: number, u1: number, v0: number, v1: number, out = 0.07, high = 0.62) { plain(s, u0, u1, v0, v1, [], JOINT); courses(s, u0, u1, v0, v1, out, high) }

/** A shaft with hollows all round it, thinner towards its head. */
export function fluted(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what: Paint, n = small ? 12 : 20) {
  const at = (t: number) => r * (1 - 0.14 * Math.max(t - 0.25, 0) ** 1.3), stops = small ? [0, 1] : [0, 0.4, 0.72, 1], cut = small ? 2 : 3
  const place = (k: number, t: number): P3 => { const i = Math.floor(k / cut), j = k % cut, a = ((i + (j ? (small ? 0.5 : j === 1 ? 0.3 : 0.7) : 0)) / n) * Math.PI * 2, q = at(t) * (j ? 0.905 : 1.005); return [u + Math.sin(a) * q, v0 + (v1 - v0) * t, w + Math.cos(a) * q] }
  for (let i = 0; i + 1 < stops.length; i++) for (let k = 0; k < n * cut; k++) { const m = (k + 1) % (n * cut); s.flat([place(k, stops[i]), place(m, stops[i]), place(m, stops[i + 1]), place(k, stops[i + 1])], what) }
}
/** A flat pillar with upright hollows or without; its foot and its head are plain. */
export function pillar(s: Shape, u: number, half: number, v0: number, v1: number, out: number, what: Paint, hollow = false, from = 0) {
  if (!hollow) { s.box(u - half, v0, from, u + half, v1, out, what, 'ktb'); return }
  const n = small ? 3 : 5, w = (half * 2) / (n + 0.28 * (n + 1)), g = w * 0.28, top = v1 - 0.25, foot = v0 + 0.4, deep = out - 0.055
  s.box(u - half, v0, from, u + half, foot, out, what, 'ktb').box(u - half, top, from, u + half, v1, out, what, 'ktb').box(u - half, foot, from, u + half, top, deep, SHADED, 'ktb')
  for (let i = 0; i <= n; i++) { const a = u - half + i * (w + g); s.box(a, foot, deep, a + g, top, out, what, 'ktb') }
}
/** A lattice of flat bars that cross, a knot of scrolls in every second field. */
export function lattice(s: Shape, [a, b, c, d]: Hole, w: number, gap = 0.3) {
  const g = small ? gap * 1.9 : gap, t = 0.016, line = (p: Spot, q: Spot, z: number) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (-(q[1] - p[1]) / l) * t, y = ((q[0] - p[0]) / l) * t; s.flat([[p[0] - x, p[1] - y, z], [q[0] - x, q[1] - y, z], [q[0] + x, q[1] + y, z], [p[0] + x, p[1] + y, z]], BRONZE, true) }
  const wide = b - a, high = d - c
  for (let k = -high + g / 2; k < wide; k += g) { const x0 = Math.max(k, 0), x1 = Math.min(k + high, wide); if (x1 - x0 < 0.05) continue; line([a + x0, c + x0 - k], [a + x1, c + x1 - k], w); line([b - x1, c + x1 - k], [b - x0, c + x0 - k], w + 0.014) }
  s.box(a, c, w - 0.03, b, c + 0.07, w + 0.05, BRONZE, 'kb').box(a, d - 0.07, w - 0.03, b, d, w + 0.05, BRONZE, 'kt').box(a, c, w - 0.03, a + 0.06, d, w + 0.05, BRONZE, 'kltb').box(b - 0.06, c, w - 0.03, b, d, w + 0.05, BRONZE, 'krtb')
  if (!small) for (let y = c + g, i = 0; y < d - g * 0.5; y += g, i++) along(a, b, g * 2, (u) => coin(s, u + (i % 2 ? g * 0.5 : -g * 0.5), y, w + 0.03, 0.055, RUBBED, 6))
}
/** A low railing of bronze before a window: two rails, upright bars, a wheel of scrolls in its middle. */
export function railing(s: Shape, a: number, b: number, v0: number, v1: number, w: number, wheel = true) {
  const c = (a + b) / 2, r = (v1 - v0) * 0.36, gone = wheel && b - a > 1.1 ? r + 0.05 : 0
  for (const v of [v0 + 0.04, v1]) s.box(a, v - 0.022, w - 0.022, b, v + 0.022, w + 0.022, BRONZE, 'lr')
  for (const [p, q] of gone ? [[a, c - gone], [c + gone, b]] : [[a, b]]) along(p, q, 0.17, (u) => s.box(u - 0.011, v0, w - 0.011, u + 0.011, v1, w + 0.011, BRONZE, 'tbk'))
  if (gone) { const m = (v0 + v1) / 2; ring(s, c, m, w, r, 0.02, BRONZE, 10); if (!small) { ring(s, c, m, w, r * 0.5, 0.016, BRONZE, 8); both((e) => whorl(s, c + e * (gone + 0.02), m, w + 0.01, r * 0.42, e > 0 ? Math.PI : 0, e * 1.1, 0.015, BRONZE, 7)) } }
}
/** A ring that stands upright, its face to the street. */
export function ring(s: Shape, u: number, v: number, w: number, r: number, thick: number, what: Paint, n = 12) {
  const m = fine(n), at = (i: number, [d, z]: readonly [number, number]): P3 => { const a = (i / m) * Math.PI * 2; return [u + Math.cos(a) * (r + d), v + Math.sin(a) * (r + d), w + z] }, form = [[thick, -thick], [thick, 0], [0, thick], [-thick, 0], [-thick, -thick]] as const
  for (let i = 0; i < m; i++) for (let k = 0; k + 1 < form.length; k++) s.flat([at(i, form[k]), at(i + 1, form[k]), at(i + 1, form[k + 1]), at(i, form[k + 1])], what)
}
/** Panes in bronze, set into an opening that lies so deep; a small rail before their foot. */
export function window(s: Shape, h: Hole, w: number, cols: number, rows: number[], rail = false, thick = 0.07) {
  glazed(s, h, w, own(), cols, rows, thick, BRONZE); if (!rail || small) return
  for (const v of [0.1, 0.32]) s.box(h[0], h[2] + v, w + 0.1, h[1], h[2] + v + 0.03, w + 0.13, BRONZE, 'klr'); along(h[0], h[1], 0.5, (u) => s.box(u - 0.012, h[2], w + 0.1, u + 0.012, h[2] + 0.34, w + 0.125, BRONZE, 'ktb'))
}
/** Three windows one over the other, panels of bronze with a wreath between them. */
export function stack(s: Shape, c: number, half: number, w: number, cols: number, shield = false) {
  for (const [a, b] of ROWS) window(s, [c - half, c + half, a, b], w, cols, [0.3, 0.74], true)
  for (const [a, b] of [[ROWS[0][1], ROWS[1][0]], [ROWS[1][1], ROWS[2][0]]]) {
    const m = (a + b) / 2, z = w + 0.16; s.box(c - half, a, w, c + half, b, z, BRONZE, 'klr').box(c - half, b - 0.13, z, c + half, b - 0.04, z + 0.07, BRONZE, 'klr').box(c - half, a + 0.03, z, c + half, a + 0.12, z + 0.05, BRONZE, 'klr')
    s.box(c - half + 0.12, a + 0.22, z, c + half - 0.12, b - 0.24, z + 0.02, RUBBED, 'k'); if (small) continue
    ring(s, c, m, z + 0.04, 0.2, 0.035, BRONZE, 10); if (shield) coin(s, c, m, z + 0.05, 0.13, BRONZE, 8)
    both((e) => { whorl(s, c + e * 0.42, m, z + 0.03, 0.15, e > 0 ? Math.PI : 0, e * 1.2, 0.026, BRONZE, 8); if (half > 1.2) whorl(s, c + e * 0.84, m, z + 0.03, 0.14, e > 0 ? Math.PI : 0, -e * 1.2, 0.024, BRONZE, 8) })
  }
}
/** Turned posts under a rail of stone between whole blocks: the blocks' middles, half as wide. */
export function balusters(s: Shape, u0: number, u1: number, v: number, high: number, w: number, what: Paint, blocks: readonly (readonly [number, number])[], gap = 0.3, deep = 0.17) {
  let from = u0; const top = v + high, k = high - 0.27
  for (const [c, half] of [...blocks, [u1, 0] as const]) {
    const to = c - half
    if (to - from > 0.15) { s.box(from, v, w - deep, to, v + 0.12, w + deep, what, 'lrb').box(from, top - 0.15, w - deep - 0.02, to, top, w + deep + 0.02, what, 'lr'); along(from, to, gap, (u) => s.lathe((small ? [[0.05, 0], [0.085, 0.35], [0.045, 1]] : [[0.07, 0], [0.04, 0.1], [0.092, 0.34], [0.045, 0.72], [0.07, 1]]).map(([r, t]) => [r, v + 0.12 + t * k] as const), small ? 4 : 6, what, u, w)) }
    if (half) s.box(c - half, v, w - deep - 0.05, c + half, top + 0.03, w + deep + 0.05, what, 'b')
    from = c + half
  }
}
/** Rings of stone in a row under a rail, a knob between each and the next. */
export function rings(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, blocks: readonly (readonly [number, number])[]) {
  let from = u0; const low = v0 + 0.1, high = v1 - 0.14, m = (low + high) / 2, r = (high - low) / 2 - 0.02
  for (const [c, half] of [...blocks, [u1, 0] as const]) {
    const to = c - half
    if (to - from > 0.3) { s.box(from, v0, w - 0.14, to, low, w + 0.14, GREY, 'lrb').box(from, high, w - 0.15, to, v1, w + 0.16, GREY, 'lr'); along(from, to, r * 2 + 0.12, (u) => ring(s, u, m, w, r - 0.03, 0.055, PALE, 12), 1); if (!small) along(from + r, to - r, r * 2 + 0.12, (u) => s.lathe([[0, m - 0.06], [0.055, m], [0, m + 0.06]], 5, PALE, u, w + 0.05)) }
    if (half) s.box(c - half, v0, w - 0.19, c + half, v1 + 0.02, w + 0.2, GREY, 'b')
    from = c + half
  }
}
/** A form with its blocks for the phone and for the PC. */
export const form = (coarse: (readonly [number, number])[], rich: (readonly [number, number])[]) => (small ? coarse : rich)
