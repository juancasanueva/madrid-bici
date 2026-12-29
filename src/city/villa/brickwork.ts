/** What the older houses of the square are put together from: brick and plaster toothed into one another, field stones between courses of brick, eaves of dark wood, roofs of round tiles, doors with studs, windows in cages of iron. */
import { small } from '../../core/small'
import { along } from '../cortes/plan'
import { plain, reveal } from '../oriente/opera/plan'
import { lit } from '../mayor/arcades'
import { opened, own, railing } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { DARK, IRON, SHADED, SMOOTH, WOOD } from './plan'

export const OLD = lit(paint([0.285, 0.162, 0.115], 'brick', { rough: 0.9 })), RUBBLE = lit(paint([0.33, 0.185, 0.125], 'rubble', { rough: 0.9 })), PLASTER = lit(paint([0.56, 0.475, 0.335], 'plain', { rough: 0.92 })), GREY = lit(paint([0.37, 0.355, 0.325], 'blocks', { rough: 0.85 })), PALE = lit(paint([0.43, 0.41, 0.37], 'stone', { rough: 0.82 }))
export const BEAMS = paint([0.045, 0.03, 0.021], 'plain', { rough: 0.8 }), PLANKS = paint([0.052, 0.026, 0.017], 'plain', { rough: 0.6 }), PIPE = paint([0.2, 0.2, 0.195], 'plain', { rough: 0.5, metal: 0.3 }), CLAY = paint([0.33, 0.185, 0.115], 'plain', { rough: 0.88 })

/** A wall between two places and two heights with the openings that lie in it. */
export function holed(s: Shape, u0: number, u1: number, v0: number, v1: number, holes: number[][], what: Paint, w = 0) {
  plain(s, u0, u1, v0, v1, holes.filter((h) => h[0] > u0 && h[1] < u1 && h[3] > v0 && h[2] < v1).map(([a, b, c, d]) => [a, b, Math.max(c, v0), Math.min(d, v1)]), what, w)
}
/** Fields of plaster over one another, the bricks between them toothed: every second row is shorter. holes: what they keep away from, by how much. */
export function bands(s: Shape, u0: number, u1: number, v0: number, v1: number, holes: number[][], { pitch = 0.86, high = 0.56, away = 0.38, tooth = 0.27 } = {}) {
  const n = Math.max(1, Math.round((v1 - v0) / pitch)), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) {
    const v = v0 + i * h + (h - high * (h / pitch)) / 2, t = v + high * (h / pitch), k = i % 2 ? tooth : 0; let free: [number, number][] = [[u0 + k, u1 - k]]
    for (const [a, b, c, d] of holes) { if (d < v - 0.1 || c > t + 0.1) continue; const [p, q] = [a - away - k, b + away + k]; free = free.flatMap(([x, y]): [number, number][] => (q <= x || p >= y ? [[x, y]] : [[x, p], [q, y]])).filter(([x, y]) => y - x > 0.3) as [number, number][] }
    for (const [x, y] of free) panel(s, x, y, v, t)
  }
}
/** One field of plaster. */
export const panel = (s: Shape, u0: number, u1: number, v0: number, v1: number) => s.box(u0, v0, 0, u1, v1, 0.028, PLASTER, 'k')

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
/** A slope of round tiles between the eaves from a to b, left to right as one looks at it, and the ridge from d to c: hollow ones and round ones by turns, no two rows of quite one colour. */
export function tiled(s: Shape, a: P3, b: P3, c: P3, d: P3) {
  const ab = sub(b, a), long = Math.hypot(...ab), on: P3 = [ab[0] / long, ab[1] / long, ab[2] / long], ad = sub(d, a), l = dot(ad, on), r = long - dot(sub(c, a), on), up: P3 = [ad[0] - on[0] * l, ad[1] - on[1] * l, ad[2] - on[2] * l], high = Math.hypot(...up)
  const out: P3 = [(on[1] * up[2] - on[2] * up[1]) / high, (on[2] * up[0] - on[0] * up[2]) / high, (on[0] * up[1] - on[1] * up[0]) / high], n = Math.max(1, Math.round(long / (small ? 0.6 : 0.27)))
  const reach = (t: number) => Math.max(0, Math.min(1, l > 1e-3 ? t / l : 1, r > 1e-3 ? (long - t) / r : 1)), at = (t: number, k: number, h: number): P3 => [0, 1, 2].map((j) => a[j] + on[j] * t + up[j] * k + out[j] * h) as unknown as P3
  const form: Spot[] = small ? [[0, 0], [0.4, 0.09], [0.8, 0], [1, 0]] : [[0, 0], [0.14, 0.055], [0.38, 0.085], [0.62, 0.055], [0.76, 0], [1, -0.012]]
  for (let i = 0; i < n; i++) {
    const w = long / n, k = own(i, long + a[0]), aged = own(i * 3, 7 + a[2]), tone = CLAY.tone.map((x, j) => (x * (0.72 + k * 0.5)) * (1 - aged * aged * 0.42) + [0.14, 0.125, 0.09][j] * aged * aged * 0.42), what: Paint = { tone, feel: CLAY.feel }
    for (let j = 0; j + 1 < form.length; j++) { const [t0, t1] = [(i + form[j][0]) * w, (i + form[j + 1][0]) * w], [r0, r1] = [reach(t0), reach(t1)]; if (r0 + r1 < 0.01) continue; s.flat([at(t0, 0, form[j][1]), at(t1, 0, form[j + 1][1]), at(t1, r1, form[j + 1][1]), at(t0, r0, form[j][1])], what) }
  }
}
/** Tiles between two lines that are not alike long: every row runs from the eaves a–b up to its place on d–c. */
export function fanned(s: Shape, a: P3, b: P3, c: P3, d: P3) {
  const mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (small ? 0.6 : 0.29)), form: Spot[] = small ? [[0, 0], [0.4, 0.09], [0.8, 0]] : [[0, 0], [0.14, 0.055], [0.38, 0.085], [0.62, 0.055], [0.76, 0]]
  for (let i = 0; i < n; i++) {
    const k = own(i, a[0]), aged = own(i * 3, a[2]), tone = CLAY.tone.map((x, j) => x * (0.72 + k * 0.5) * (1 - aged * aged * 0.42) + [0.14, 0.125, 0.09][j] * aged * aged * 0.42) as [number, number, number], row = [...form, [1, 0]].map(([t, h]): [P3, P3] => { const q = (i + t) / n, up = (p: P3): P3 => [p[0], p[1] + h, p[2]]; return [up(mix(a, b, q)), up(mix(d, c, q))] })
    for (let j = 0; j + 1 < row.length; j++) s.flat([row[j][0], row[j + 1][0], row[j + 1][1], row[j][1]], { tone, feel: CLAY.feel })
  }
}
/** A roof of tiles with two slopes over a long house, its ridge along u or along w; how far it stands out at the eaves and at both ends. */
export function ridged(s: Shape, [u0, w0, u1, w1]: readonly [number, number, number, number], eaves: number, ridge: number, way: 'u' | 'w', over = 0.4, ends = [0.2, 0.2]) {
  const across = way === 'w', mid = across ? (u0 + u1) / 2 : (w0 + w1) / 2, half = (across ? u1 - u0 : w1 - w0) / 2, from = (across ? w0 : u0) - ends[0], to = (across ? w1 : u1) + ends[1], foot = eaves - (over * (ridge - eaves)) / half
  const p = (side: number, y: number, k: number): P3 => (across ? [mid + side, y, k] : [k, y, mid + side]), h = half + over
  for (const e of [-1, 1]) { const flip = across ? e > 0 : e < 0, [a, b] = flip ? [to, from] : [from, to]; tiled(s, p(e * h, foot, a), p(e * h, foot, b), p(0, ridge, b), p(0, ridge, a)) }
  s.bar(p(0, ridge + 0.06, from), p(0, ridge + 0.06, to), 0.26, 0.16, CLAY)
}
/** An outline whose every side is moved in by a measure of its own. */
export function shrunk(line: Spot[], by: number[]): Spot[] {
  const n = line.length, side = (i: number) => { const a = line[(i + n) % n], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o: Spot = [(a[1] - b[1]) / l, (b[0] - a[0]) / l], d = by[(i + n) % n]; return { p: [a[0] - o[0] * d, a[1] - o[1] * d] as Spot, w: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as Spot } }
  return line.map((_, i): Spot => { const { p, w } = side(i - 1), { p: q, w: v } = side(i), x = w[0] * v[1] - w[1] * v[0]; if (Math.abs(x) < 1e-3) return q; const t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / x; return [p[0] + w[0] * t, p[1] + w[1] * t] })
}
/** A roof of tiles over an outline: every side slopes up to so high over the eaves, `deep` in from the wall; gables: sides that stand upright instead, of brick. */
export function roofed(s: Shape, line: Spot[], v: number, rise: number, deep: number, out: number, gables: number[] = []) {
  const n = line.length, foot = shrunk(line, line.map((_, i) => (gables.includes(i) ? 0 : -out))), top = shrunk(line, line.map((_, i) => (gables.includes(i) ? 0 : deep))), low = v, high = v + rise
  const p = (q: Spot, y: number): P3 => [q[0], y, q[1]]
  line.forEach((_, i) => {
    const j = (i + 1) % n, [a, b, c, d] = [p(foot[i], low), p(foot[j], low), p(top[j], high), p(top[i], high)]
    if (gables.includes(i)) s.flat([a, b, c, d], OLD); else tiled(s, a, b, c, d)
    // Tiles set in mortar along the edges where two slopes meet, and along the ridge.
    if (!gables.includes(i) && !gables.includes((i + n - 1) % n)) s.bar([a[0], a[1] + 0.05, a[2]], [d[0], d[1] + 0.05, d[2]], 0.2, 0.13, CLAY)
    if (!gables.includes(i) && Math.hypot(c[0] - d[0], c[2] - d[2]) > 0.3) s.bar([d[0], high + 0.05, d[2]], [c[0], high + 0.05, c[2]], 0.22, 0.14, CLAY)
  })
  const k = top.map((q) => s.corner([q[0], high, q[1]], [0, 1, 0], CLAY)); for (let i = 1; i + 1 < n; i++) s.idx.push(k[0], k[i], k[i + 1])
}
/** Eaves of dark wood: a board that reaches out, rafters under it, a beam along the wall. */
export function eaves(s: Shape, u0: number, u1: number, v: number, out: number, gap = 0.52) {
  s.box(u0, v - 0.04, 0, u1, v, out, BEAMS, 'k').box(u0, v - 0.34, 0, u1, v - 0.18, 0.1, BEAMS, 'k'); along(u0, u1, gap, (u) => s.box(u - 0.06, v - 0.18, 0, u + 0.06, v - 0.04, out - 0.06, BEAMS, 'kt'))
}
/** Courses of brick that step out one over another, all round an outline. */
export function steps(s: Shape, line: Spot[], v: number, many: number, high: number, by: number, what = OLD, closed = true) { run(s, line, [[0, v], ...Array.from({ length: many }, (_, i): Spot[] => [[(i + 1) * by, v + i * high], [(i + 1) * by, v + (i + 1) * high]]).flat(), [-0.05, v + many * high + 0.03]], what, closed) }

/** How an opening is dressed: bricks on edge over it, a sill, bars before it that stand out, a small balcony. */
export interface Dress { arch?: Paint; sill?: boolean; cage?: boolean; bars?: boolean; rail?: boolean; deep?: number; cols?: number; stone?: Paint }
export function light(s: Shape, [a, b, c, d]: number[], seed: number, { arch, sill = false, cage = false, bars = false, rail = false, deep = 0.3, cols = 2, stone }: Dress = {}) {
  const hole = [a, b, c, d], m = (a + b) / 2, half = (b - a) / 2
  if (d - c < 0.75) { reveal(s, hole, 0, 0.25, SHADED); s.flat([[a, c, -0.25], [b, c, -0.25], [b, d, -0.25], [a, d, -0.25]], DARK) } else opened(s, hole, deep, seed, stone ?? OLD, WOOD, cols, d - c > 1.5 ? [0.36, 0.7] : [0.5])
  if (arch) slab(s, [[a - 0.02, d], [b + 0.02, d], [b + 0.2, d + 0.42], [a - 0.2, d + 0.42]], 0, 0.02, arch, false, 'k')
  if (sill) s.box(a - 0.14, c - 0.13, 0, b + 0.14, c, 0.16, SMOOTH, 'k')
  if (bars) { along(a, b, 0.15, (u) => s.box(u - 0.012, c, 0.03, u + 0.012, d, 0.054, IRON, 'ktb')); for (const q of small ? [0.5] : [0.05, 0.35, 0.65, 0.95]) s.box(a - 0.05, c + (d - c) * q - 0.018, 0.028, b + 0.05, c + (d - c) * q + 0.018, 0.058, IRON, 'k') }
  if (cage) {
    const o = 0.24, [x0, x1, y0, y1] = [a - 0.12, b + 0.12, c - 0.12, d + 0.14]; along(x0, x1, 0.14, (u) => s.box(u - 0.012, y0, o - 0.012, u + 0.012, y1, o + 0.012, IRON, 'tb'))
    for (const q of small ? [0, 1] : [0, 0.25, 0.5, 0.75, 1]) { const v = y0 + (y1 - y0) * q; s.box(x0, v - 0.02, 0, x1, v + 0.02, o + 0.02, IRON, 'k') } for (const u of [x0, x1]) s.box(u - 0.014, y0, 0.08, u + 0.014, y1, 0.11, IRON, 'tb').box(u - 0.014, y0, o - 0.014, u + 0.014, y1, o + 0.014, IRON, 'tb')
    if (!small) for (const u of [m - half * 0.5, m, m + half * 0.5]) s.lathe([[0.02, y1], [0.04, y1 + 0.06], [0, y1 + 0.17]], 4, IRON, u, o)
  }
  if (rail) {
    const x = half + 0.24, o = 0.52; s.box(m - x, c - 0.07, 0, m + x, c, o, IRON, 'k'); for (const e of [-1, 1]) s.tube([[m + e * (x - 0.12), c - 0.5, 0], [m + e * (x - 0.12), c - 0.3, 0.16], [m + e * (x - 0.12), c - 0.07, o - 0.1]], 0.02, IRON, 4)
    railing(s, [[m - x, 0], [m - x, o - 0.03], [m + x, o - 0.03], [m + x, 0]], c, 1, 0.13)
  }
}
/** Two leaves of heavy wood with panels and rows of studs. */
export function studded(s: Shape, [a, b, c, d]: number[], w: number, what = PLANKS, panels = true) {
  const m = (a + b) / 2; s.flat([[a, c, w], [b, c, w], [b, d, w], [a, d, w]], what).box(m - 0.02, c, w, m + 0.02, d, w + 0.03, DARK, 'ktb')
  if (small) return
  for (const [x, y] of [[a, m], [m, b]]) {
    if (panels) for (const [p, q] of [[0.03, 0.57], [0.6, 0.68], [0.71, 0.97]]) s.box(x + 0.1, c + (d - c) * p, w, y - 0.1, c + (d - c) * q, w + 0.035, what, 'k')
    const cols = Math.round((y - x) / 0.24), rows = Math.round((d - c) / 0.27); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const u = x + ((i + 0.5) * (y - x)) / cols, v = c + ((j + 0.5) * (d - c)) / rows; s.box(u - 0.024, v - 0.024, w + 0.03, u + 0.024, v + 0.024, w + 0.06, IRON, 'k') }
  }
}
/** A stretch of wall with an opening whose edge is a line from its left foot over its top to its right foot, both on the lower edge of the wall; its sides so deep. */
export const pierced = (s: Shape, u0: number, u1: number, v0: number, v1: number, edge: Spot[], deep: number, what: Paint, w = 0) => slab(s, [[u0, v0], ...edge, [u1, v0], [u1, v1], [u0, v1]], w - deep, w, what, false, 'k')
/** Part of a circle that goes on under its middle, as in the arches of the Moors: up from the foot, round, and down again. */
export function horseshoe(c: number, foot: number, jamb: number, r: number, mid: number, n = small ? 12 : 28): Spot[] { const a = Math.acos(jamb / r); return [[c - jamb, foot], ...Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI + a - ((Math.PI + 2 * a) * i) / n; return [c + Math.cos(t) * r, mid + Math.sin(t) * r] }), [c + jamb, foot]] }
/** A chimney of brick with a hood of tiles. */
export function chimney(s: Shape, u: number, w: number, v: number, high: number) { s.box(u - 0.42, v, w - 0.3, u + 0.42, v + high, w + 0.3, OLD, 'b').box(u - 0.5, v + high, w - 0.38, u + 0.5, v + high + 0.12, w + 0.38, OLD); for (const e of [-1, 1]) s.box(u + e * 0.24 - 0.12, v + high + 0.12, w - 0.22, u + e * 0.24 + 0.12, v + high + 0.45, w + 0.22, OLD, 'b'); s.box(u - 0.46, v + high + 0.45, w - 0.32, u + 0.46, v + high + 0.53, w + 0.32, CLAY) }

