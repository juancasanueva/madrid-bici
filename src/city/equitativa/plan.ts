/** What the Palacio de la Equitativa is made of and how high everything lies on it, in metres over the pavement at its round corner; what is carved, bent and forged on both fronts and round the corner alike. */
import { small } from '../../core/small'
import { band, scrolls } from '../armeria/iron'
import { Carver, grooved } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { raised, type Round } from '../wound'
import { EQUITATIVA, FOOT, ROUND } from './places'

export const BASE = FOOT
export const { on, wall } = inside(EQUITATIVA, BASE)

/** The base; the ledge on the piers from which the arches spring; the long balcony and its rail; the balconies over it; the carved band and the ledge on it; the cornice; the parapet. */
export const PLINTH = 0.55, IMPOST = [5, 5.35] as const, SPRING = 5.45, SLAB = [7.7, 8.3] as const, RAIL = 9.3, UPPER = [12.95, 13.28] as const, BAND = [21.95, 22.6] as const, LEDGE = 22.95, CORNICE = [25.5, 27] as const, TOP = 28
/** How far the long balcony stands out, and the pillars of blocks between the groups of windows. */
export const OUT = 1.2, STEP = 0.1

export const CREAM = lit(paint([0.565, 0.51, 0.4], 'stone', { rough: 0.84 })), CARVED = lit(paint([0.535, 0.475, 0.36], 'plain', { rough: 0.86 })), SHADED = lit(paint([0.32, 0.285, 0.215], 'stone', { rough: 0.88, shade: 0.35 })), GAP = lit(paint([0.155, 0.135, 0.1], 'plain', { rough: 0.92 }))
/** The blue-grey stone of the walls between, granite at their foot, the marble and the pink granite of the corner. */
export const GREY = lit(paint([0.395, 0.405, 0.42], 'blocks', { rough: 0.84 })), GRANITE = lit(paint([0.36, 0.345, 0.31], 'stone', { rough: 0.84 })), MARBLE = lit(paint([0.6, 0.575, 0.47], 'stone', { rough: 0.4 })), PINK = lit(paint([0.33, 0.19, 0.16], 'stone', { rough: 0.38 }))
export const IRON = paint([0.021, 0.023, 0.022], 'plain', { rough: 0.45, metal: 0.35 }), BRONZE = lit(paint([0.092, 0.066, 0.046], 'plain', { rough: 0.5, metal: 0.35 })), LEAF = lit(paint([0.115, 0.09, 0.062], 'plain', { rough: 0.45, metal: 0.4 })), UMBER = lit(paint([0.048, 0.039, 0.03], 'plain', { rough: 0.6, metal: 0.25 })), GREEN = paint([0.035, 0.055, 0.045], 'plain', { rough: 0.5 }), GOLD = lit(paint([0.8, 0.52, 0.12], 'plain', { rough: 0.34, metal: 0.4 })), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.7 })
export const GLOBE = paint([1, 0.86, 0.62], 'lamp', { glow: 2 }), TORCH = paint([0.055, 0.27, 0.19], 'lamp', { rough: 0.3, glow: 0.12 }), ROOF = paint([0.3, 0.295, 0.28], 'stone', { rough: 0.95 }), PLASTER = lit(paint([0.55, 0.5, 0.4], 'plain', { rough: 0.9 }))

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = CREAM, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)

/** A curve through all the places told, so many steps between two of them. */
export function bend(line: P3[], n = small ? 2 : 4): P3[] {
  const out: P3[] = []; for (let i = 0; i + 1 < line.length; i++) { const [p, a, b, q] = [line[Math.max(i - 1, 0)], line[i], line[i + 1], line[Math.min(i + 2, line.length - 1)]]; for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1, 2].map((j) => 0.5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + q[j]) * t ** 3)) as unknown as P3) } }
  return [...out, line[line.length - 1]]
}
/** A stem of iron along such a curve, that grows thinner or thicker from place to place. */
export function stem(s: Shape, line: P3[], thick: number[], what: Paint = IRON, round = 4, n = small ? 2 : 4) { const many = (line.length - 1) * n; s.tube(bend(line, n), Array.from({ length: many + 1 }, (_, i) => { const k = (i / many) * (thick.length - 1), j = Math.min(Math.floor(k), thick.length - 2); return thick[j] + (thick[j + 1] - thick[j]) * (k - j) }), what, round) }

/** The round corner: its axis, which way it looks. */
const TURNED: Round = { ...EQUITATIVA, r: ROUND }
/** Built on a straight wall and laid about that axis, `more` further out: u along the round wall from its middle, heights as everywhere. */
export const wound = (s: Shape, draw: (s: Shape) => void, more = 0) => raised(s, { ...TURNED, r: ROUND + more }, carved, (flat) => { flat.stand(0, BASE, 0); draw(flat) })
/** So many degrees along the round wall, in metres. */
export const deg = (a: number) => (a * Math.PI * ROUND) / 180

/** Blocks with deep joints between them, one course over the other. */
export function courses(s: Shape, u0: number, u1: number, v0: number, v1: number, out = STEP, high = 0.52, what: Paint = CREAM) {
  const n = Math.max(1, Math.round((v1 - v0) / high / (small ? 2 : 1))), h = (v1 - v0) / n, gap = 0.055
  s.box(u0 + 0.02, v0, 0, u1 - 0.02, v1, out * 0.35, GAP, 'ktb'); for (let i = 0; i < n; i++) s.box(u0, v0 + i * h + gap, 0, u1, v0 + (i + 1) * h, out, what, 'k')
}
/** A strip of wall without openings, blocks from the street at l to the cornice. */
export function strip(s: Shape, a: number, b: number, l: number) {
  quad(s, a, b, l - 0.4, CORNICE[0], 0, CREAM); block(s, a, b, l - 0.4, PLINTH - 0.14, 0.15, GRANITE, 'kb'); block(s, a, b, PLINTH - 0.14, PLINTH, 0.12)
  courses(s, a, b, PLINTH, IMPOST[0], 0.09); block(s, a, b, IMPOST[0], IMPOST[1] - 0.1, 0.13); block(s, a, b, IMPOST[1] - 0.1, IMPOST[1], 0.19)
  if (small) block(s, a, b, SLAB[1], BAND[0] - 0.14, STEP, CREAM, 'ktb'); else grooved(s, a, b, SLAB[1], BAND[0] - 0.14, STEP, CREAM, GAP, 0, 0.62); block(s, a + 0.08, b - 0.08, BAND[0] + 0.06, BAND[1] - 0.04, 0.06); block(s, a, b, LEDGE, CORNICE[0], STEP, CREAM, 'ktb')
}
/** A line of joints that spread from an arch, from `low` to v. */
export function fan(s: Shape, c: number, half: number, low: (x: number) => number, v: number, n: number, w = 0.004) {
  if (!small) for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1, x = t * half, y = low(x) + 0.02, k = 0.022, to = x * 1.22; s.flat([[c + x - k, y, w], [c + x + k, y, w], [c + to + k, v, w], [c + to - k, v, w]], GAP) }
}

const round = (w: number, v: number, r: number, from: number, to: number, n: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = from + ((to - from) * i) / n; return [w + Math.cos(a) * r, v + Math.sin(a) * r] })
/** A bracket that rolls out under the balcony and rolls in at its foot: seen from the side, from the wall round and back to it. */
const ROLLED: Spot[] = [[0, SLAB[0]], [0, 5.92], ...round(0.2, 6.08, 0.17, -2, 1.2, fine(6)), [0.3, 6.5], [0.42, 6.86], ...round(0.72, 7.2, 0.2, -2.2, 1.2, fine(6)), [0.86, SLAB[0]]]
/** A block under the balcony on what carries it. */
export const abacus = (s: Shape, u: number, half: number) => { block(s, u - half + 0.06, u + half - 0.06, SLAB[0] - 0.05, SLAB[0] + 0.04, 1.0); block(s, u - half, u + half, SLAB[0] + 0.04, SLAB[0] + 0.13, 1.08); block(s, u - half - 0.03, u + half + 0.03, SLAB[0] + 0.13, SLAB[1] - 0.12, OUT + 0.05) }
/** Two of them side by side. */
export const corbels = (s: Shape, u: number, apart = 0.21, wide = 0.27) => both((e) => { slab(s, ROLLED, u + e * apart - wide / 2, u + e * apart + wide / 2, CARVED, true); if (!small) block(s, u + e * apart - 0.05, u + e * apart + 0.05, 6.25, 7.02, 0.46, CARVED, 'kt') })

/** A railing of iron that swells out over its foot, as they hang before the upper windows: half as wide, how far its top stands before the wall; w of its foot line at a side. */
export function belly(s: Shape, c: number, half: number, v: number, out: number, sides = true) {
  const rows: Spot[] = small ? [[0.06, 0], [0.32, 0.16], [1, 0]] : [[0.06, 0], [0.16, 0.12], [0.34, 0.17], [0.54, 0.09], [0.74, 0], [1, 0]], g = small ? 0.016 : 0.011
  const n = Math.round((2 * half) / (small ? 0.34 : 0.13))
  for (let i = 0; i <= n; i++) { const u = c - half + (2 * half * i) / n; for (let k = 0; k + 1 < rows.length; k++) { const [[a, p], [b, q]] = [rows[k], rows[k + 1]]; s.flat([[u - g, v + a, out + p], [u + g, v + a, out + p], [u + g, v + b, out + q], [u - g, v + b, out + q]], IRON, true) } }
  const m = small ? 2 : 4
  if (sides) both((e) => { for (let i = 1; i < m; i++) { const w = (out * i) / m, x = c + e * half; for (let k = 0; k + 1 < rows.length; k++) { const [[a, p], [b, q]] = [rows[k], rows[k + 1]]; s.flat([[x + e * p, v + a, w - g], [x + e * p, v + a, w + g], [x + e * q, v + b, w + g], [x + e * q, v + b, w - g]], IRON, true) } } })
  for (const [y, t, k] of small ? [[0.98, 0.04, 0.025]] : [[0.98, 0.04, 0.025], [0.05, 0.025, 0.012], [0.72, 0.02, 0.01]]) { s.box(c - half - k, v + y, out - k, c + half + k, v + y + t, out + k, IRON); if (sides) both((e) => s.box(c + e * half - k, v + y, 0, c + e * half + k, v + y + t, out - k, IRON, 'fk')) }
  if (!small) for (let i = 0, k = Math.round(half / 0.24); i < k; i++) { const u = c - half + ((i + 0.5) * 2 * half) / k; scrolls(s, u, v + 0.18, half / k - 0.03, 0.34, out + 0.18, IRON, i % 2 === 1, 0.022) }
}
/** Sprays of iron on the ledge under the topmost windows, where lamps once stood. */
export function spray(s: Shape, u: number, e: number) {
  const v = LEDGE, p = (x: number, y: number, z: number): P3 => [u + e * x, v + y, z], bud = (x: number, y: number, z: number, r: number) => { const [a, b, c] = p(x, y, z); s.lathe([[0, b - r], [r * 0.9, b], [0, b + r * 1.5]], 4, IRON, a, c) }
  stem(s, [p(0, 0, 0.1), p(0.03, 0.26, 0.2), p(0.22, 0.46, 0.32), p(0.42, 0.42, 0.38), p(0.4, 0.26, 0.4)], [0.035, 0.045, 0.04, 0.018], IRON, 3, 2); if (small) return
  stem(s, [p(0.05, 0.3, 0.22), p(-0.08, 0.5, 0.28), p(0, 0.74, 0.3), p(0.16, 0.78, 0.32), p(0.18, 0.64, 0.33)], [0.03, 0.04, 0.032, 0.015], IRON, 3, 2); stem(s, [p(0.02, 0.12, 0.14), p(-0.2, 0.22, 0.24), p(-0.34, 0.12, 0.3), p(-0.26, 0.02, 0.32)], [0.028, 0.035, 0.014], IRON, 3, 2)
  bud(0.4, 0.24, 0.4, 0.07); bud(0.18, 0.62, 0.33, 0.06); bud(-0.26, 0.04, 0.32, 0.055); bud(0.02, 0.8, 0.31, 0.06); bud(0.24, 0.52, 0.33, 0.05)
}
/** A post of iron on the balustrade with a torch of green glass. */
export function torch(s: Shape, u: number, w: number, v = RAIL) {
  const n = small ? 4 : 7
  if (!small) for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.785, c = Math.cos(a), z = Math.sin(a); s.tube([[u + c * 0.25, v + 0.04, w + z * 0.25], [u + c * 0.2, v + 0.16, w + z * 0.2], [u + c * 0.07, v + 0.24, w + z * 0.07], [u + c * 0.1, v + 0.42, w + z * 0.1]], 0.028, IRON, 4) }
  s.lathe([[0.17, v], [0.17, v + 0.05], [0.07, v + 0.12], [0.065, v + 0.4], [0.12, v + 0.46], [0.05, v + 0.54], [0.045, v + 0.95], [0.085, v + 1], [0.04, v + 1.06], [0.04, v + 1.3], [0.1, v + 1.36], [0.05, v + 1.42]].filter((_, i) => !small || i % 2 === 0) as [number, number][], n, IRON, u, w)
  s.lathe([[0.05, v + 1.42], [0.16, v + 1.58], [0.17, v + 1.74], [0.15, v + 1.8], [0.17, v + 1.84], [0.13, v + 2.02], [0.05, v + 2.1], [0, v + 2.12]], n, TORCH, u, w)
}
/** An arm of wrought iron on a pier, a beast with raised wings, and a globe that hangs from its mouth. */
export const ARM = { v: 4.75, out: 0.98, globe: 3.72, r: 0.2 }
export function arm(s: Shape, u: number) {
  const { v, out, globe, r } = ARM, p = (z: number, y: number, x = 0): P3 => [u + x, v + y, z]
  s.box(u - 0.1, v - 0.75, 0.04, u + 0.1, v + 0.4, 0.12, IRON, 'k')
  stem(s, [p(0.1, -0.62), p(0.3, -0.5), p(0.42, -0.22), p(0.5, 0.06), p(0.7, 0.2), p(0.9, 0.16), p(out, 0)], [0.03, 0.06, 0.085, 0.095, 0.07, 0.06, 0.03], IRON, small ? 4 : 6); s.tube([p(out, 0), [u, globe + r + 0.1, out]], 0.018, IRON, 4)
  if (!small) {
    // Its tail that rolls up along the wall, its wings, a comb on its neck, a spray under it.
    stem(s, [p(0.44, -0.1), p(0.28, 0.04), p(0.14, 0.24), p(0.2, 0.46), p(0.36, 0.44), p(0.34, 0.3)], [0.05, 0.055, 0.045, 0.035, 0.015]); stem(s, [p(0.3, -0.5), p(0.46, -0.62), p(0.6, -0.5), p(0.54, -0.38)], [0.035, 0.04, 0.03, 0.012])
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 0.55 + i * 0.36, l = 0.5 - i * 0.055, q = (k: number, d: number): P3 => p(0.5 - Math.cos(a + d) * l * k, 0.1 + Math.sin(a + d) * l * k, e * (0.05 + 0.16 * k)); s.flat([q(0.05, 0), q(0.6, -0.2), q(1, 0.02), q(0.6, 0.16)], IRON, true) }
    for (const [z, y] of [[0.62, 0.22], [0.74, 0.27], [0.86, 0.24]]) s.flat([p(z - 0.05, y), p(z + 0.05, y), p(z - 0.02, y + 0.13)], IRON, true)
  }
  const k = small ? 6 : 12; s.lathe([[0.05, globe + r + 0.1], [0.12, globe + r + 0.03], [0.14, globe + r * 0.72]], k, IRON, u, out).lathe(Array.from({ length: 6 }, (_, i): [number, number] => { const a = -Math.PI / 2 + (i / 5) * (Math.PI * 0.76); return [Math.cos(a) * r, globe + Math.sin(a) * r] }), k, GLOBE, u, out)
}
/** A frame of iron before a window on the street, between its two posts: bars, scrolls at their foot and at their head. */
export function grated(s: Shape, a: number, b: number, v0: number, v1: number, w: number) {
  const n = Math.round((b - a) / (small ? 0.42 : 0.155)), g = small ? 0.02 : 0.013
  for (const v of [v0 + 0.05, v0 + 0.72, v1 - 0.62, v1 - 0.03]) s.box(a, v - 0.022, w - 0.02, b, v + 0.022, w + 0.02, IRON, 'lrk')
  for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; s.box(u - g, v0, w - g, u + g, v1, w + g, IRON, 'tbk') }
  if (small) return
  const m = Math.max(2, Math.round((b - a) / 0.5)); for (let i = 0; i < m; i++) { const u = a + ((i + 0.5) * (b - a)) / m, h = (b - a) / m / 2 - 0.02; scrolls(s, u, v0 + 0.08, h, 0.6, w + 0.03, IRON, false, 0.03); scrolls(s, u, v1 - 0.06, h, 0.52, w + 0.03, IRON, true, 0.03) }
}
/** A plate of dark iron on which stems wind along, from a to b. */
export function wrought(s: Shape, a: number, b: number, v0: number, v1: number, w: number) {
  quad(s, a, b, v0, v1, w, UMBER); if (small) return
  const n = Math.max(2, Math.round((b - a) / 0.62)), half = (b - a) / n / 2, h = v1 - v0
  for (let i = 0; i < n; i++) { const u = a + (2 * i + 1) * half; scrolls(s, u, i % 2 ? v0 + h * 0.08 : v1 - h * 0.08, half * 0.95, h * 0.84, w + 0.025, LEAF, !(i % 2), 0.045) }
  const m = n * 6; band(s, Array.from({ length: m + 1 }, (_, i): Spot => [a + ((b - a) * i) / m, (v0 + v1) / 2 + Math.sin((i / m) * n * Math.PI) * h * 0.3]), w + 0.02, 0.035, LEAF)
}
