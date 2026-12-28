/** What the houses about the Plaza de España are put together from: walls by the corners of the land register, windows, balconies, corner stones, roofs. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { FRAME, framed, glazed, grille, IRON, pane, reveal, walls, type Wall } from '../../oriente/opera/plan'
import { ORIGIN } from '../../oriente/places'
import { paint, STUFF, type P3, type Paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { slab } from '../mould'

/** The walls along a line of corners on the map, from left to right as seen from outside. */
export const street = (line: Spot[], closed = false): Wall[] => walls(line, closed).map((w) => ({ ...w, turn: w.turn - ORIGIN.turn }))
/** From here on the wall is built: u from its left end, w before it, v over y. */
export const before = (s: Shape, { left: [x, z], turn }: Wall, y: number) => s.stand(x, y, z, turn)
/** The sides of a tower with so many sides, `r` metres from its middle; the first of them looks where `turn` says. */
export const round = (x: number, z: number, r: number, n: number, turn: number): Wall[] => {
  const half = Math.PI / n, far = r / Math.cos(half)
  return street(Array.from({ length: n }, (_, k): Spot => { const a = turn + half * (1 - 2 * k); return [x - Math.sin(a) * far, z + Math.cos(a) * far] }), true)
}

export const WHITE = lit(paint([0.63, 0.61, 0.56], 'stone', { rough: 0.72 })), SHADED = lit(paint([0.56, 0.54, 0.49], 'stone', { rough: 0.76, shade: 0.22 })), SLATE = paint([0.062, 0.068, 0.078], 'slate', { rough: 0.42 }), LEAD = paint([0.15, 0.155, 0.16], 'plain', { rough: 0.5, metal: 0.25 })
export const SASH = paint([0.6, 0.59, 0.56], 'plain', { rough: 0.5 }), NIGHT = paint([0.03, 0.033, 0.036], 'plain', { rough: 0.12, metal: 0.25 })
/** A number of its own for a window: what is behind it. */
export const own = (i: number, j: number) => { const k = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return k - Math.floor(k) }

/** An opening with its window: the sides of the wall, the pane, bars across. */
export function opened(s: Shape, hole: number[], deep: number, seed: number, sides: Paint, frame = SASH, cols = 2, rows: number[] = [0.72]) {
  reveal(s, hole, 0, deep, sides); glazed(s, hole, -deep, seed, small ? 1 : cols, small ? [] : rows, 0.045, frame)
}
/** Curls of stone that carry what stands out from a wall. */
export function bracket(s: Shape, u: number, v: number, wide: number, high: number, out: number, what: Paint) {
  slab(s, small ? [[0, v], [0, v - high], [out, v - high * 0.2], [out, v]] : [[0, v], [0, v - high], [out * 0.16, v - high * 0.98], [out * 0.32, v - high * 0.8], [out * 0.4, v - high * 0.56], [out * 0.62, v - high * 0.4], [out * 0.94, v - high * 0.34], [out, v - high * 0.2], [out, v]], u - wide / 2, u + wide / 2, what, true)
}
/** A balcony: a slab on two curls, bars of iron all round it. */
export function balcony(s: Shape, c: number, half: number, v: number, out: number, stone: Paint, high = 1.02, gap = 0.13) {
  s.box(c - half, v - 0.12, 0, c + half, v, out, stone, 'k').box(c - half + 0.07, v - 0.24, 0, c + half - 0.07, v - 0.12, out - 0.09, stone, 'kt')
  for (const e of [-1, 1]) bracket(s, c + e * (half - 0.28), v - 0.24, 0.2, 0.62, out - 0.16, stone)
  grille(s, c - half + 0.05, c + half - 0.05, v, v + high, out - 0.06, gap)
  for (const e of [-1, 1]) {
    const u = c + e * (half - 0.05), n = small ? 2 : Math.round(out / gap)
    for (const y of [v + 0.06, v + high]) s.box(u - 0.02, y - 0.025, 0, u + 0.02, y + 0.025, out - 0.04, IRON, 'k')
    for (let i = 0; i < n; i++) { const w = ((i + 0.5) / n) * (out - 0.08); s.box(u - 0.011, v, w - 0.011, u + 0.011, v + high, w + 0.011, IRON, 'tb') }
  }
}
/** Corner stones over one another, long ones and short ones by turns. at: which edge stays in line, -1 the left, 1 the right, 0 none. */
export function quoins(s: Shape, u: number, v0: number, v1: number, wide: number, out: number, what: Paint, at = 0, tooth = 0.24) {
  const n = Math.round((v1 - v0) / (small ? 1.2 : 0.6)), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) { const half = wide / 2 - (i % 2 ? tooth : 0), a = at < 0 ? u : u - half * (at > 0 ? 2 : 1), b = at > 0 ? u : u + half * (at < 0 ? 2 : 1); s.box(a, v0 + i * h, 0, b, v0 + (i + 1) * h - 0.035, out, what, 'k') }
  s.box(at < 0 ? u : u - wide / 2 * (at > 0 ? 2 : 1) + tooth, v0, 0, at > 0 ? u : u + wide / 2 * (at < 0 ? 2 : 1) - tooth, v1, out - 0.03, SHADED, 'ktb')
}
/** A round window or shield with its ring, on a wall at depth w. */
export function eye(s: Shape, c: number, v: number, w: number, r: number, wide: number, out: number, ring: Paint, inside: Paint, tall = 1) {
  const n = small ? 10 : 18, on = (i: number, k: number, o: number): P3 => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * k, v + Math.sin(a) * k * tall, w + o] }
  for (let i = 0; i < n; i++) s.flat([on(i, r, out), on(i, r + wide, out), on(i + 1, r + wide, out), on(i + 1, r, out)], ring).flat([on(i, r + wide, out), on(i, r + wide, -0.1), on(i + 1, r + wide, -0.1), on(i + 1, r + wide, out)], ring).flat([on(i, r, 0), on(i, r, out), on(i + 1, r, out), on(i + 1, r, 0)], ring)
  s.flat(Array.from({ length: n }, (_, i) => on(i, r, 0.004)), inside)
}
/** Leaves and scrolls about a shield, seen from far below. */
export function carving(s: Shape, c: number, v: number, w: number, size: number, what: Paint) {
  const p = (x: number, y: number, o: number): P3 => [c + x * size, v + y * size, w + o * size]
  s.lathe([[0.34, -0.36], [0.4, -0.1], [0.36, 0.2], [0.2, 0.42], [0.001, 0.46]].map(([r, y]) => [r * size, v + y * size] as const), small ? 6 : 10, what, c, w, 0.45, [0.5, 1])
  if (small) return
  for (const e of [-1, 1]) {
    s.tube([p(e * 0.36, 0.3, 0.05), p(e * 0.62, 0.42, 0.12), p(e * 0.86, 0.2, 0.14), p(e * 0.74, -0.02, 0.12), p(e * 0.6, 0.1, 0.1)], [0.06, 0.1, 0.1, 0.08, 0.05].map((k) => k * size), what, 5)
    s.tube([p(e * 0.3, -0.34, 0.04), p(e * 0.66, -0.3, 0.12), p(e * 1.05, -0.42, 0.08), p(e * 1.3, -0.3, 0.04)], [0.08, 0.1, 0.07, 0.02].map((k) => k * size), what, 5)
  }
  s.tube([p(-0.24, 0.46, 0.08), p(0, 0.62, 0.14), p(0.24, 0.46, 0.08)], [0.05 * size, 0.1 * size, 0.05 * size], what, 5)
}
/** A window under a round arch, its pane down to `from`; r: half as wide as it is; rise: how high the arch is, if it is a flat one. */
export function rounded(s: Shape, c: number, from: number, spring: number, r: number, w: number, seed: number, frame = FRAME, ribs = 4, rise = r) {
  const n = small ? 8 : 14, on = (i: number, k: number): P3 => { const a = (i / n) * Math.PI; return [c + Math.cos(a) * r * k, spring + Math.sin(a) * rise * k, w] }, tone = ([u, v]: P3): Paint => ({ tone: [0.5 + (u - c) / r / 2, (v - from) / (spring + rise - from), seed], feel: [0.07, 0, 0, STUFF.glass] })
  pane(s, [c - r, c + r, from, spring], w, seed)
  const mid: P3 = [c, spring, w], hub = s.corner(mid, [0, 0, 1], tone(mid)), rim = Array.from({ length: n + 1 }, (_, i) => { const p = on(i, 1); return s.corner(p, [0, 0, 1], tone(p)) })
  for (let i = 0; i < n; i++) s.idx.push(hub, rim[i], rim[i + 1])
  s.box(c - r, spring - 0.035, w, c + r, spring + 0.035, w + 0.05, frame, 'klr').box(c - 0.03, from, w, c + 0.03, spring, w + 0.05, frame, 'ktb')
  if (!small) for (let i = 1; i < ribs; i++) s.bar(mid, on((i / ribs) * n, 1), 0.035, 0.05, frame, [0, 0, 1])
}
/** Glass between posts along a line on the plan, from v0 to v1. */
export function glassy(s: Shape, line: Spot[], v0: number, v1: number, seed: number, frame: Paint, bars: number[] = [0.7]) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P3 = [(a[1] - b[1]) / l, 0, (b[0] - a[0]) / l], mine = own(seed, i)
    const k = ([[a, v0, 0, 0], [b, v0, 1, 0], [b, v1, 1, 1], [a, v1, 0, 1]] as const).map(([p, v, x, y]) => s.corner([p[0], v, p[1]], n, { tone: [x, y, mine], feel: [0.07, 0, 0, STUFF.glass] }))
    s.idx.push(k[0], k[1], k[2], k[0], k[2], k[3])
    for (const r of [0.03, ...(small ? [] : bars), 0.97]) { const v = v0 + (v1 - v0) * r; s.bar([a[0] + n[0] * 0.02, v, a[1] + n[2] * 0.02], [b[0] + n[0] * 0.02, v, b[1] + n[2] * 0.02], 0.06, r > 0.1 && r < 0.9 ? 0.045 : 0.09, frame) }
  }
  for (const [u, w] of line) s.box(u - 0.04, v0, w - 0.04, u + 0.04, v1, w + 0.04, frame, 'tb')
}
/** A railing of iron along a line on the plan. */
export function railing(s: Shape, line: Spot[], v: number, high: number, gap = 0.14) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap / (small ? 2 : 1)))
    for (const y of [v + 0.07, v + high]) s.bar([a[0], y, a[1]], [b[0], y, b[1]], 0.045, 0.05, IRON)
    for (let j = 0; j < n; j++) { const t = j / n, u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t; s.box(u - 0.011, v, w - 0.011, u + 0.011, v + high, w + 0.011, IRON, 'tb') }
  }
}
/** Places on a bow before the wall: so wide to either side of c, so far out in its middle. */
export const bowed = (c: number, half: number, out: number, n: number): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * half, Math.sin(a) * out] })
export { framed }
