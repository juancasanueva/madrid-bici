/** The stalls of the market in twelve blocks: counters all round with what they sell, shelves behind, a dark board with a name over each, and a band of glowing panes above the boards. */
import { small } from '../../core/small'
import { paint, unit, type P3, type Paint, type Shape } from '../shape'
import { write } from '../strokes'
import { lit } from './hall'
import { at, BLOCKS, FLOOR, type Block } from './places'

type Tone = readonly [number, number, number]
const MARBLE = lit([0.46, 0.38, 0.29], 0.5), PALE = lit([0.33, 0.27, 0.2], 0.45), OAK = lit([0.3, 0.165, 0.08], 0.75), PINE = lit([0.45, 0.29, 0.15], 0.85), BOARD = lit([0.05, 0.036, 0.03], 0.55), BLACK = lit([0.03, 0.028, 0.027], 0.4), FOOT = lit([0.05, 0.045, 0.04], 0.25), BACK = lit([0.11, 0.055, 0.032], 0.6), OVER = lit([0.24, 0.15, 0.08], 0.7)
const CHROME = paint([0.5, 0.5, 0.5], 'plain', { rough: 0.22, metal: 0.9 }), ICE = lit([0.62, 0.66, 0.66], 0.8), DISH = lit([0.66, 0.58, 0.47], 0.7), NAME = lit([0.9, 0.86, 0.76], 1.3), BULB = paint([1, 0.74, 0.42], 'lamp', { glow: 5 }), STRIP = paint([1, 0.74, 0.42], 'lamp', { glow: 2.4 }), GLOW = [1, 0.62, 0.25], BROWN = lit([0.1, 0.06, 0.04], 0.6), GLASSY = lit([0.5, 0.48, 0.42], 0.6)
const odd = (k: number) => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1
const pick = <T,>(list: readonly T[], k: number) => list[Math.floor(odd(k) * list.length)]
/** Whether what is built now is seen only from afar, through the hall, or on a small screen: fewer and larger things do there. */
let far = small
/** Each tone with what lies in its shade. */
const kept = new Map<Tone, [Paint, Paint]>()
const both = (tone: Tone) => { let two = kept.get(tone); if (!two) kept.set(tone, (two = [lit(tone, 1), lit([tone[0] * 0.3, tone[1] * 0.26, tone[2] * 0.24], 0.8)])); return two }

/** A tone in more and in less light, by the tenth. */
const steps = new Map<string, Paint>()
const dim = (tone: readonly number[], much: number, glow: number) => { const m = Math.round(much * 10) / 10, key = `${tone}|${m}|${glow}`; let p = steps.get(key); if (!p) steps.set(key, (p = lit(tone.map((c) => c * m), glow))); return p }
/** A face whose corners lie in more or less light. */
function shaded(s: Shape, points: P3[], tone: readonly number[], much: readonly number[], glow = 0.6) {
  const [a, b, d] = [points[0], points[1], points[points.length - 1]], u = [0, 1, 2].map((i) => b[i] - a[i]), v = [0, 1, 2].map((i) => d[i] - a[i]), n = unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]), k = points.map((p, i) => s.corner(p, n, dim(tone, much[i], glow)))
  for (let i = 1; i + 1 < k.length; i++) s.idx.push(k[0], k[i], k[i + 1])
}
/** Something round that lies among others: only its upper half, dark where it touches them. */
function dome(s: Shape, u: number, v: number, w: number, r: number, tone: Tone, long = 1, turn = 0) {
  const [light, dark] = both(tone), n = far ? 4 : 6, c = Math.cos(turn), d = Math.sin(turn), top = s.corner([u, v + r * 0.95, w], [0, 1, 0.3], light)
  const rim = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * r * long, z = Math.sin(a) * r; return s.corner([u + x * c - z * d, v, w + x * d + z * c], [Math.cos(a), 0.3, Math.sin(a)], dark) })
  for (let i = 0; i < n; i++) s.idx.push(top, rim[(i + 1) % n], rim[i])
}
/** A slope full of them, from (w0, v0) in front to (w1, v1) behind. */
function heap(s: Shape, u0: number, u1: number, w0: number, v0: number, w1: number, v1: number, r: number, tones: readonly Tone[], seed: number) {
  const q = far ? r * 1.75 : r, rows = Math.max(1, Math.round(Math.hypot(w1 - w0, v1 - v0) / (q * 1.7))), n = Math.max(1, Math.floor((u1 - u0) / (q * 1.95)))
  s.flat([[u0, v0 - q * 0.1, w0], [u1, v0 - q * 0.1, w0], [u1, v1 - q * 0.1, w1], [u0, v1 - q * 0.1, w1]], both(tones[0])[1])
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const t = (j + 0.5) / rows, k = seed + i * 3.7 + j * 11.3; dome(s, u0 + ((i + 0.5 + (j % 2 ? 0.24 : -0.24) + (odd(k) - 0.5) * 0.2) * (u1 - u0)) / n, v0 + (v1 - v0) * t - q * 0.1 + odd(k + 1) * q * 0.35, w0 + (w1 - w0) * t, q, pick(tones, k + 2)) }
}
const bottle = (s: Shape, u: number, v: number, w: number, k: number) => {
  const t = 0.25 + 0.07 * odd(k + 1), r = 0.034 + 0.008 * odd(k + 2), what = both(pick(BOTTLES, k))[0]
  s.lathe(far ? [[r * 1.1, v], [r, v + t * 0.62], [0.012, v + t]] : [[r, v], [r, v + t * 0.58], [0.013, v + t * 0.76], [0.014, v + t]], far ? 4 : 5, what, u, w)
  if (!far) s.lathe([[r * 1.04, v + t * 0.14], [r * 1.04, v + t * 0.42]], 5, pick(LABEL, k + 7), u, w)
}
const BOTTLES: readonly Tone[] = [[0.02, 0.07, 0.03], [0.02, 0.05, 0.025], [0.14, 0.055, 0.015], [0.3, 0.27, 0.22], [0.1, 0.014, 0.017], [0.27, 0.05, 0.02], [0.34, 0.2, 0.035], [0.015, 0.03, 0.02], [0.05, 0.02, 0.012]], LABEL = [[0.5, 0.42, 0.28], [0.42, 0.08, 0.05], [0.5, 0.34, 0.1], [0.36, 0.35, 0.33]].map((t) => lit(t, 0.7))
const FRUIT: readonly (readonly Tone[])[] = [[[0.75, 0.3, 0.03], [0.82, 0.37, 0.04]], [[0.62, 0.05, 0.03], [0.7, 0.12, 0.05]], [[0.3, 0.48, 0.07], [0.4, 0.55, 0.1]], [[0.8, 0.62, 0.08], [0.76, 0.54, 0.06]], [[0.75, 0.35, 0.2], [0.8, 0.45, 0.24]], [[0.14, 0.04, 0.09], [0.1, 0.03, 0.08]], [[0.1, 0.24, 0.05], [0.16, 0.3, 0.07]], [[0.6, 0.03, 0.04], [0.5, 0.02, 0.03]], [[0.36, 0.24, 0.1], [0.42, 0.3, 0.14]]]
const OLIVES: readonly (readonly Tone[])[] = [[[0.32, 0.38, 0.07], [0.4, 0.44, 0.1]], [[0.07, 0.035, 0.03], [0.13, 0.05, 0.035]], [[0.45, 0.42, 0.1], [0.6, 0.12, 0.04]], [[0.6, 0.18, 0.05], [0.42, 0.44, 0.12]]]
const PLATES: readonly (readonly Tone[])[] = [[[0.75, 0.42, 0.28], [0.8, 0.7, 0.6]], [[0.65, 0.09, 0.05], [0.5, 0.3, 0.12]], [[0.7, 0.5, 0.2], [0.3, 0.42, 0.1]], [[0.72, 0.66, 0.5], [0.6, 0.3, 0.1]]]
const PASTRY: readonly Tone[] = [[0.6, 0.36, 0.14], [0.75, 0.68, 0.55], [0.24, 0.1, 0.05], [0.7, 0.16, 0.16], [0.72, 0.5, 0.12], [0.4, 0.55, 0.2], [0.72, 0.4, 0.42]]

type Body = readonly (readonly [number, number, number])[]
const WHITE: Body = [[0.52, 0.43, 0.32], [0.48, 0.4, 0.3], [0.5, 0.41, 0.31]], WOOD: Body = [[0.34, 0.18, 0.08], [0.29, 0.15, 0.065], [0.38, 0.21, 0.1], [0.25, 0.125, 0.055]], INK: Body = [[0.07, 0.055, 0.047], [0.06, 0.047, 0.04]], ZINC: Body = [[0.3, 0.29, 0.27], [0.27, 0.26, 0.245]]
/** A body of panels or planks with a foot set back and a slab on top; its front is where w is 0. The light falls on it from above. */
function counter(s: Shape, h: number, high: number, body: Body, top: Paint, deep = 0.72) {
  const n = Math.max(1, Math.round((2 * h) / (body === WOOD ? (far ? 0.4 : 0.16) : 1.15))), edge = body === WOOD ? 0.004 : 0.008
  for (let i = 0; i < n; i++) { const a = -h + (i * 2 * h) / n + edge, b = -h + ((i + 1) * 2 * h) / n - edge; shaded(s, [[a, 0.1, 0], [b, 0.1, 0], [b, high - 0.04, 0], [a, high - 0.04, 0]], pick(body, i * 3.7 + h), [0.4, 0.4, 1, 1], 0.7) }
  for (const e of [-1, 1]) { const p: P3[] = [[e * h, 0.1, 0], [e * h, 0.1, -deep], [e * h, high - 0.04, -deep], [e * h, high - 0.04, 0]]; shaded(s, e > 0 ? p : p.reverse(), body[0], e > 0 ? [0.4, 0.3, 0.7, 0.9] : [0.9, 0.7, 0.3, 0.4], 0.6) }
  s.box(-h, 0, -deep, h, high - 0.05, -0.012, FOOT, 'kbtlr').box(-h, 0, -deep, h, 0.1, -0.07, FOOT, 'kbtlr').box(-h - 0.02, high - 0.04, -deep, h + 0.02, high, 0.05, top, 'k')
}
/** A case of glass on the counter: its edges, its shelves and the light in it; the panes are left to be thought of. */
function show(s: Shape, h: number, v: number, high: number, shelves: number) {
  for (let j = 0; j <= shelves; j++) s.box(-h, v + (high * j) / shelves - 0.012, -0.5, h, v + (high * j) / shelves + 0.012, j === shelves ? -0.14 : -0.04, j === shelves ? CHROME : GLASSY, 'k')
  for (const u of [-h, h]) s.bar([u, v, -0.03], [u, v + high, -0.14], 0.025, 0.025, CHROME, [1, 0, 0])
  s.box(-h, v + high - 0.035, -0.19, h, v + high - 0.015, -0.16, STRIP, 'k').box(-h, v, -0.52, h, v + high, -0.5, PALE, 'kb')
}
function fish(s: Shape, u: number, v: number, w: number, long: number, turn: number, slope: number) {
  const c = Math.cos(turn), d = Math.sin(turn), at = (a: number, b: number, up: number): P3 => { const x = a * c - b * d, z = a * d + b * c; return [u + x, v + up - z * slope, w + z] }, back = lit([0.13, 0.19, 0.25], 0.9), belly = lit([0.68, 0.72, 0.74], 1.1)
  const line: [number, number][] = [[-0.5, 0.02], [-0.36, 0.1], [-0.05, 0.13], [0.3, 0.05], [0.4, 0.015], [0.52, 0.09]]
  for (const [e, what] of [[-1, back], [1, belly]] as const) {
    const ridge = line.map(([a]) => s.corner(at(a * long, 0, 0.02 + 0.09 * long * Math.max(0, 1 - Math.abs(a) * 2)), [0, 1, 0], back)), edge = line.map(([a, b]) => s.corner(at(a * long, e * b * long, 0.012), [0, 0.6, e], what))
    for (let i = 0; i + 1 < line.length; i++) { const [p, q, r, t] = [ridge[i], ridge[i + 1], edge[i + 1], edge[i]]; s.idx.push(...(e > 0 ? [p, r, q, p, t, r] : [p, q, r, p, r, t])) }
  }
}
const ham = (): [number, number][] => far ? [[0, 0], [0.1, 0.07], [0.12, 0.2], [0.035, 0.46], [0.03, 0.66]] : [[0, 0], [0.07, 0.025], [0.112, 0.1], [0.122, 0.2], [0.088, 0.33], [0.038, 0.45], [0.026, 0.56], [0.034, 0.64], [0.02, 0.68]]
const HAMS = [[0.36, 0.17, 0.06], [0.42, 0.22, 0.09], [0.3, 0.12, 0.05]].map((t) => lit(t, 0.85))

type Goods = (s: Shape, h: number, k: number) => void
const glasses = (s: Shape, h: number) => { const n = Math.round(h * (far ? 3 : 8)); s.box(-h, 2.42, -0.62, h, 2.45, -0.3, OAK); for (let i = 0; i < n; i++) s.lathe([[0.032, 2.4], [0.004, 2.39], [0.005, 2.31], [0.036, 2.27], [0.03, 2.19]], 5, GLASSY, -h + ((i + 0.5) * 2 * h) / n, i % 2 ? -0.38 : -0.54) }
const row = (s: Shape, h: number, v: number, w: number, k: number, apart = 0.1) => { const n = Math.floor((2 * h) / (far ? apart * 1.7 : apart)); for (let i = 0; i < n; i++) if (odd(k + i * 1.7) > 0.12) bottle(s, -h + ((i + 0.5) * 2 * h) / n, v, w + (odd(k + i) - 0.5) * 0.04, k + i * 3.1) }
const pots = (s: Shape, u0: number, u1: number, k: number, v: number, w0: number, w1: number, lists: readonly (readonly Tone[])[], r: number) => {
  const n = Math.max(1, Math.round((u1 - u0) / 0.36))
  for (let i = 0; i < n; i++) { const a = u0 + (i * (u1 - u0)) / n + 0.015, b = u0 + ((i + 1) * (u1 - u0)) / n - 0.015, rise = (w0 - w1) * 0.35; s.flat([[a, v - 0.04, w0 + 0.01], [b, v - 0.04, w0 + 0.01], [b, v + 0.05, w0 + 0.02], [a, v + 0.05, w0 + 0.02]], DISH); for (const u of [a, b]) s.flat([[u, v, w0], [u, v, w1], [u, v + rise + 0.05, w1], [u, v + 0.05, w0]], DISH, true); heap(s, a, b, w0, v + 0.03, w1, v + rise + 0.03, r, pick(lists, k + i * 5.3), k + i) }
}
export const GOODS = {
  fruit: (s, h, k) => {
    counter(s, h, 0.6, WHITE, PALE, 1.05)
    for (let j = 0; j < 3; j++) { const n = Math.round(h * 3.4); for (let i = 0; i < n; i++) { const a = -h + (i * 2 * h) / n, b = a + (2 * h) / n - 0.02, w = -0.02 - j * 0.34, v = 0.64 + j * 0.2, kind = Math.floor(odd(k + i * 7.3 + j * 3.1) * FRUIT.length); s.box(a, v - 0.05, w - 0.02, b, v + 0.08, w, PINE, 'kb').flat([[b, v - 0.05, w], [b, v - 0.05, w - 0.33], [b, v + 0.24, w - 0.33], [b, v + 0.08, w]], PINE, true); heap(s, a, b, w - 0.02, v + 0.04, w - 0.34, v + 0.22, 0.042 + 0.02 * odd(kind * 3.3), FRUIT[kind], k + i * 2.1 + j) } }
  },
  fish: (s, h, k) => {
    counter(s, h, 0.84, ZINC, MARBLE, 0.95)
    s.flat([[-h, 0.9, 0], [h, 0.9, 0], [h, 1.22, -0.9], [-h, 1.22, -0.9]], ICE).box(-h, 0.84, -0.01, h, 0.93, 0.03, CHROME, 'kb')
    const n = Math.round(h * 2.6)
    for (let i = 0; i < n; i++) { const u = -h + ((i + 0.5) * 2 * h) / n, what = odd(k + i * 4.7), at = (w: number) => 0.905 - w * 0.355; if (what < 0.6) for (let j = 0; j < 5; j++) fish(s, u + (odd(k + i + j) - 0.5) * 0.05, at(-0.12 - j * 0.16), -0.12 - j * 0.16, 0.24 + what * 0.2, (odd(k + j * 3 + i) - 0.5) * 0.3 + 0.15, 0.355); else heap(s, u - 0.16, u + 0.16, -0.08, at(-0.08), -0.82, at(-0.82), 0.032, what < 0.8 ? [[0.75, 0.26, 0.12], [0.8, 0.36, 0.2]] : [[0.3, 0.29, 0.27], [0.45, 0.43, 0.38], [0.8, 0.66, 0.1]], k + i) }
  },
  ham: (s, h, k) => {
    counter(s, h, 0.98, INK, MARBLE); show(s, h - 0.05, 0.98, 0.34, 1)
    const n = Math.round(h * 3.4); for (let i = 0; i < n; i++) { const u = -h + ((i + 0.5) * 2 * h) / n; s.box(u - 0.13, 0.99, -0.44, u + 0.13, 1.06 + 0.08 * odd(k + i), -0.12, both(pick([[0.42, 0.05, 0.045], [0.5, 0.12, 0.09], [0.62, 0.35, 0.26]] as Tone[], k + i * 2.3))[0], 'kb') }
    s.tube([[-h, 2.52, -0.42], [h, 2.52, -0.42]], 0.018, CHROME, 5)
    const m = Math.round(h * (far ? 3 : 5)); for (let i = 0; i < m; i++) { const u = -h + ((i + 0.5) * 2 * h) / m; s.lathe(ham().map(([r, v]) => [r, v + 1.8 + odd(k + i) * 0.04]), 7, HAMS[i % 3], u, -0.42 + (i % 2 ? 0.05 : -0.05), 0.62) }
  },
  cheese: (s, h, k) => {
    counter(s, h, 0.98, WOOD, MARBLE); show(s, h - 0.05, 0.98, 0.3, 1)
    const n = Math.round(h * 2.7); for (let i = 0; i < n; i++) { const u = -h + ((i + 0.5) * 2 * h) / n, many = 1 + Math.floor(odd(k + i) * 3); for (let j = 0; j < many; j++) { const r = 0.15 - 0.02 * j, v = 1.29 + j * 0.105; s.lathe([[r, v], [r * 1.05, v + 0.05], [r, v + 0.1], [0, v + 0.1]], 9, both(pick([[0.62, 0.42, 0.14], [0.32, 0.17, 0.07], [0.72, 0.64, 0.46], [0.5, 0.14, 0.05]] as Tone[], k + i * 3 + j))[0], u, -0.3) } s.box(u - 0.14, 0.99, -0.42, u + 0.12, 1.08, -0.14, both([0.72, 0.58, 0.28])[0], 'kb') }
  },
  olives: (s, h, k) => { counter(s, h, 0.92, WHITE, PALE); pots(s, -h, h, k, 0.96, -0.02, -0.34, OLIVES, 0.036); pots(s, -h, h, k + 40, 1.12, -0.36, -0.68, OLIVES, 0.036); s.box(-h, 1.42, -0.42, h, 1.435, -0.06, CHROME); for (const u of [-h, h]) s.bar([u, 0.94, -0.03], [u, 1.43, -0.1], 0.025, 0.025, CHROME, [1, 0, 0]) },
  cakes: (s, h, k) => {
    counter(s, h, 0.8, WHITE, MARBLE); show(s, h - 0.03, 0.8, 0.62, 3)
    for (let j = 0; j < 3; j++) { const n = Math.round((h * 2) / (far ? 0.26 : 0.16)); for (let i = 0; i < n; i++) { const u = -h + 0.08 + ((i + 0.5) * (2 * h - 0.16)) / n, tone = pick(PASTRY, k + Math.floor(i / 3) * 5.1 + j * 2.7), v = 0.815 + j * 0.207; for (const w of far ? [-0.3] : [-0.15, -0.32]) if (j % 2) dome(s, u, v, w, 0.055, tone); else s.box(u - 0.05, v, w - 0.06, u + 0.05, v + 0.07, w + 0.05, both(tone)[0], 'kb') } }
  },
  tapas: (s, h, k) => {
    counter(s, h, 1.02, k % 2 ? WOOD : WHITE, k % 2 ? OAK : MARBLE)
    const n = Math.round(h * 3); for (let i = 0; i < n; i++) for (const w of [-0.2, -0.52]) { const u = -h + ((i + 0.5 + (w < -0.4 ? 0.2 : -0.1)) * 2 * h) / n, tones = pick(PLATES, k + i * 2.9 + w), v = w < -0.4 ? 1.1 : 1.02; s.lathe([[0.07, v], [0.145, v + 0.025], [0, v + 0.02]], 9, DISH, u, w); for (let j = 0; j < 6; j++) { const a = (j / 5) * Math.PI * 2; dome(s, u + (j < 5 ? Math.cos(a) * 0.075 : 0), v + 0.02, w + (j < 5 ? Math.sin(a) * 0.075 : 0), 0.038, tones[j % 2]) } }
    s.box(-h, 1.38, -0.34, h, 1.392, 0.02, GLASSY); for (const u of [-h + 0.02, h - 0.02]) s.box(u - 0.012, 1.02, -0.02, u + 0.012, 1.38, 0.01, CHROME, 'tb')
  },
  bar: (s, h, k) => {
    counter(s, h, 1.08, k % 3 ? WOOD : INK, k % 2 ? MARBLE : OAK, 0.62); glasses(s, h); row(s, h * 0.45, 1.08, -0.5, k, 0.11)
    // Taps for beer, a tray of glasses already filled.
    s.box(h * 0.62 - 0.05, 1.08, -0.42, h * 0.62 + 0.05, 1.46, -0.32, CHROME).box(h * 0.62 - 0.2, 1.42, -0.42, h * 0.62 + 0.2, 1.5, -0.32, CHROME)
    for (const e of [-0.14, 0, 0.14]) s.lathe([[0.014, 1.5], [0.02, 1.66], [0, 1.68]], 5, BLACK, h * 0.62 + e, -0.34)
    for (let i = 0; i < 6; i++) s.lathe([[0.022, 1.08], [0.034, 1.2], [0.03, 1.2], [0, 1.17]], 6, both(pick([[0.7, 0.44, 0.06], [0.45, 0.03, 0.04], [0.75, 0.6, 0.28]] as Tone[], k + i))[0], -h * 0.72 + (i % 3) * 0.1, -0.14 - Math.floor(i / 3) * 0.1)
  },
  coffee: (s, h, k) => {
    counter(s, h, 1.06, INK, MARBLE); s.box(-0.5, 1.06, -0.66, 0.42, 1.5, -0.22, CHROME, 'b').box(-0.46, 1.12, -0.24, 0.38, 1.32, -0.2, BLACK, 'k')
    for (let i = 0; i < 8; i++) s.lathe([[0.026, 1.5], [0.04, 1.57], [0.034, 1.57], [0, 1.52]], 6, DISH, -0.42 + (i % 4) * 0.25, -0.34 - Math.floor(i / 4) * 0.16)
    const n = Math.max(1, Math.round((h - 0.5) * 3)); for (let i = 0; i < n; i++) { const u = 0.62 + (i * (h - 0.7)) / n; s.lathe([[0.08, 1.06], [0.13, 1.09], [0, 1.085]], 9, DISH, u, -0.2); dome(s, u, 1.085, -0.2, 0.085, pick(PASTRY, k + i)); s.lathe([[0.026, 1.06], [0.04, 1.13], [0.034, 1.13], [0, 1.1]], 6, DISH, -u, -0.18) }
  },
  rice: (s, h, k) => {
    counter(s, h, 0.92, k % 2 ? WHITE : ZINC, MARBLE)
    const n = Math.max(1, Math.round((2 * h) / 0.95)); for (let i = 0; i < n; i++) { const u = -h + ((i + 0.5) * 2 * h) / n; s.lathe([[0.36, 0.93], [0.41, 1.01], [0.39, 1.01], [0.35, 0.98], [0, 0.985]], 16, BLACK, u, -0.36, 0.85).lathe([[0.355, 0.986], [0, 1]], 16, lit(pick([[0.75, 0.42, 0.05], [0.7, 0.5, 0.1], [0.08, 0.05, 0.045]] as Tone[], k + i), 1), u, -0.36, 0.85); for (let j = 0; j < 12; j++) { const a = j * 2.4, r = 0.08 + 0.022 * j; dome(s, u + Math.cos(a) * r, 0.99, -0.36 + Math.sin(a) * r * 0.85, 0.028, pick([[0.72, 0.2, 0.08], [0.2, 0.34, 0.07], [0.1, 0.09, 0.1], [0.8, 0.55, 0.3]] as Tone[], k + j + i)) } }
  },
  bread: (s, h, k) => {
    counter(s, h, 0.86, WOOD, PINE)
    for (let j = 0; j < 2; j++) { const n = Math.round(h * 2.6); for (let i = 0; i < n; i++) { const u = -h + ((i + 0.5) * 2 * h) / n, w = -0.18 - j * 0.34, v = 0.88 + j * 0.2; s.lathe([[0.15, v], [0.19, v + 0.12], [0.17, v + 0.12], [0.13, v + 0.05], [0, v + 0.05]], 8, lit([0.3, 0.19, 0.08], 0.8), u, w); for (let m = 0; m < 5; m++) dome(s, u + (odd(k + m + i) - 0.5) * 0.16, v + 0.09 + m * 0.012, w + (odd(k + m * 3 + i) - 0.5) * 0.14, 0.058, pick([[0.55, 0.3, 0.1], [0.64, 0.4, 0.17], [0.42, 0.2, 0.07]] as Tone[], k + m + i), 1.7, odd(k + m * 7) * 3) } }
  },
} satisfies Record<string, Goods>
export type Kind = keyof typeof GOODS
/** What the boards say, and what lies under them. */
export const STALLS: readonly (readonly [string, Kind])[] = [
  ['FRUTAS', 'fruit'], ['JAMONES', 'ham'], ['PESCADOS', 'fish'], ['VINOS', 'bar'], ['QUESOS', 'cheese'], ['ACEITUNAS', 'olives'], ['TAPAS', 'tapas'], ['CAFÉ', 'coffee'], ['PASTELES', 'cakes'], ['VERMUT', 'bar'], ['ARROCES', 'rice'], ['PAN', 'bread'],
  ['FRUTOS SECOS', 'olives'], ['MARISCO', 'fish'], ['CERVEZAS', 'bar'], ['EMBUTIDOS', 'ham'], ['CROQUETAS', 'tapas'], ['VERDURAS', 'fruit'], ['HELADOS', 'cakes'], ['SALAZONES', 'cheese'], ['OSTRAS', 'fish'], ['EMPANADAS', 'bread'], ['CONSERVAS', 'olives'], ['TORTILLAS', 'rice'],
]
/** What is sold on a side of a block: left and right of its front, then of its back, then at both ends. */
export const sold = (block: number, side: number) => STALLS[(block * 6 + side * 1 + (block >> 2) * 6) % STALLS.length]

const LOW = 2.78, HIGH = 3.2, HEAD = 4.12
/** One front, seen from the customers: a place on it is so far to the right of its middle, and before it. */
function front(s: Shape, h: number, many: number, block: number, side: number, named: boolean) {
  const x = h / many, base = s.place([0, 0, 0]), { turn } = s, mids = Array.from({ length: many }, (_, i) => s.place([-h + x * (2 * i + 1), 0, 0]))
  s.box(-h, LOW, -0.06, h, HIGH, 0, BOARD, 'tk').box(-h, LOW - 0.03, -0.16, h, LOW + 0.01, -0.07, STRIP, 'tk')
  // Milky panes over the board lean back a little, in frames of dark wood.
  const n = Math.round((2 * h) / 0.92), lean = 1 - 0.2 / h, band: number[] = [HIGH, HIGH + 0.3, HEAD]
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const at = (a: number, v: number): P3 => { const t = (v - HIGH) / (HEAD - HIGH); return [a * (1 + (lean - 1) * t), v, -0.02 - 0.2 * t] }, a = -h + (i * 2 * h) / n, b = a + (2 * h) / n, own = 0.85 + 0.25 * odd(i * 3.3 + block * 7 + side); shaded(s, [at(a, band[j]), at(b, band[j]), at(b, band[j + 1]), at(a, band[j + 1])], GLOW, (j ? [1, 1, 0.6, 0.6] : [0.7, 0.7, 1, 1]).map((m) => m * own), 1.3) }
  s.box(-h + 0.18, HEAD - 0.03, -0.27, h - 0.18, HEAD + 0.07, -0.17, BROWN)
  s.box(-h, HIGH, -0.05, h, HIGH + 0.06, 0.02, BROWN, 'k')
  for (let i = 0; i <= n; i++) { const u = -h + (i * 2 * h) / n; s.bar([u, HIGH, 0.005], [u * (1 - 0.2 / h), HEAD, -0.195], i % 2 ? 0.05 : 0.09, 0.05, BROWN, [1, 0, 0]) }
  for (let i = 0; i < many; i++) {
    const [name, kind] = sold(block, side + i), k = block * 17 + (side + i) * 5, own = s.stand(...mids[i], turn)
    GOODS[kind](own, x - (many > 1 ? 0.06 : 0.02), k)
    if (named) write(own, name, 0, LOW + 0.115, 0.006, 0.2, 0.03, NAME)
    // Lamps like bells over the counter.
    const lamps = Math.max(1, Math.round(x * (far ? 0.8 : 1.4))); for (let j = 0; j < lamps; j++) { const u = -x + ((j + 0.5) * 2 * x) / lamps, v = 2.16; own.tube([[u, LOW, -0.3], [u, v + 0.24, -0.3]], 0.008, BLACK, 3).lathe([[0.165, v], [0.15, v + 0.08], [0.07, v + 0.17], [0.03, v + 0.26]], 8, BLACK, u, -0.3).lathe([[0, v + 0.01], [0.1, v + 0.035], [0.14, v + 0.05]], 8, BULB, u, -0.3) }
  }
  s.stand(...base, turn)
  for (const u of [-h + 0.05, h - 0.05]) s.box(u - 0.04, 0, -0.14, u + 0.04, LOW, -0.06, BROWN, 'tb')
}
/** Shelves back to back down the middle of a block. */
function shelves(s: Shape, h: number, k: number) {
  s.box(-h, 0, -0.03, h, LOW, 0.03, BACK, 'tb')
  for (const e of [-1, 1]) {
    s.box(-h, 0, e < 0 ? -0.36 : 0.03, h, 0.9, e < 0 ? -0.03 : 0.36, OAK, 'b')
    for (const v of [1.25, 1.66, 2.07, 2.46]) {
      s.box(-h, v, e < 0 ? -0.25 : 0.03, h, v + 0.03, e < 0 ? -0.03 : 0.25, PINE).box(-h, v - 0.025, e * 0.06 - 0.015, h, v - 0.005, e * 0.06 + 0.015, STRIP, 't')
      if (v < 2.4) row(s, h, v + 0.03, e * 0.14, k + v * 9 + e, 0.12)
    }
  }
}
/** One of the four fronts of a block: a place on it lies so far to the right of its middle, and before it; how many stalls share it, the first of them as `sold` counts, and whether it looks to the street. */
export interface Front { block: number; x: number; z: number; turn: number; half: number; many: number; side: number; near: boolean; end: boolean }
export const FRONTS: readonly Front[] = BLOCKS.flatMap((b: Block, block) => {
  const [x, z] = at(b.u, b.w), end = b.d - (Math.abs(b.w) < 2 ? 0.7 : 0.72)
  const one = (by: number, out: number, half: number, many: number, side: number, near: boolean): Front => { const turn = b.turn + by; return { block, x: x - Math.sin(turn) * out, z: z + Math.cos(turn) * out, turn, half, many, side, near, end: many < 2 } }
  return [one(0, b.d, b.h, 2, 0, b.w > 2), one(Math.PI, b.d, b.h, 2, 2, b.w < -2), one(Math.PI / 2, b.h, end, 1, 4, block % 4 === 0), one(-Math.PI / 2, b.h, end, 1, 5, block % 4 === 3)]
})
export function stalls(s: Shape) {
  BLOCKS.forEach((b: Block, i) => {
    const [x, z] = at(b.u, b.w)
    far = true; s.stand(x, FLOOR, z, b.turn); shelves(s, b.h - 1.15, i * 31)
    s.flat([[-b.h, LOW, -b.d], [b.h, LOW, -b.d], [b.h, LOW, b.d], [-b.h, LOW, b.d]], OVER)
    s.flat([[-b.h + 0.2, HEAD + 0.05, b.d - 0.2], [b.h - 0.2, HEAD + 0.05, b.d - 0.2], [b.h - 0.2, HEAD + 0.05, -b.d + 0.2], [-b.h + 0.2, HEAD + 0.05, -b.d + 0.2]], BOARD)
  })
  // On a small screen only those have names that look to the street.
  for (const f of FRONTS) { far = small || !f.near; s.stand(f.x, FLOOR, f.z, f.turn); front(s, f.half, f.many, f.block, f.side, f.near || !small && !f.end) }
}
