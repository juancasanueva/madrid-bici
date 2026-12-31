/** What hangs over one's head below the brick of CaixaForum: a ceiling of steel folded like paper, a stair that comes down out of it like a cut stone, rooms behind black glass where the house does touch the ground. How it is folded is this game's own. */
import { small } from '../../core/small'
import type { P3, Shape } from '../shape'
import { KERB } from '../data'
import { within } from '../espana/planting'
import type { Spot } from '../thing'
import { BASE, BLACK, EDGE, FLOOR, JOINT, on, own, STEELS, STEP, WARM, WELD } from './plan'
import { at, CORES, OUTLINE } from './places'

type Ground = (x: number, z: number) => number
/** The least room over the pavement anywhere, in metres. */
export const HEAD = 2.55
const [A, B, C, D] = OUTLINE, mix = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** How high the lower edge of the brick lies at a place on the outline. */
const edge = (u: number, w: number) => (u > 43.5 && w < -STEP.from ? STEP.up : 0)

/** The points it is folded at: a ring close behind the brick, others all over between it, never two rows alike. */
export function points(ground: Ground): { rim: P3[]; all: P3[] } {
  const inner = ([u, w]: Spot): Spot => { const m: Spot = [23.5, -18.2], l = Math.hypot(m[0] - u, m[1] - w); return mix([u, w], m, 0.42 / l) }
  const sides: [Spot, Spot, number[]][] = [[A, B, [0, 0.11, 0.24, 0.35, 0.49, 0.6, 0.74, 0.87]], [B, C, [0, 0.14, 0.2, 0.356, 0.37, 0.52, 0.66, 0.83]], [C, D, [0, 0.15, 0.32, 0.5, 0.64, 0.83]], [D, A, [0, 0.13, 0.29, 0.43, 0.6, 0.72, 0.88]]]
  const rim = sides.flatMap(([a, b, ts]) => ts.map((t): P3 => { const [u, w] = inner(mix(a, b, t)); return [u, edge(...mix(a, b, t)), w] }))
  const all = [...rim]
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    const u = 6.4 + i * 6.7 + (j % 2) * 2.9 + (own(i, j) - 0.5) * 3.1, w = -4.6 - j * 6.8 + (own(j + 9, i) - 0.5) * 3
    if (u > 41 || w < -33.5 || (w < -4 && u < 3 + -w * 0.214 + 2)) continue
    if (Math.hypot(u - STAIR.u, w - STAIR.w) > 5.2) all.push([u, Math.max(-0.45 + own(i + 4, j + 2) * 2.7, ground(...at(u, w)) - BASE + HEAD), w])
  }
  return { rim, all }
}
/** The triangles between points in which no other point lies: three by three, for there are few. */
export function folds(all: P3[]): [number, number, number][] {
  const out: [number, number, number][] = [], n = all.length
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
    const [ax, , ay] = all[a], [bx, , by] = all[b], [cx, , cy] = all[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)); if (Math.abs(d) < 0.12) continue
    const [la, lb, lc] = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy], x = (la * (by - cy) + lb * (cy - ay) + lc * (ay - by)) / d, y = (la * (cx - bx) + lb * (ax - cx) + lc * (bx - ax)) / d, r = Math.hypot(ax - x, ay - y)
    if (all.every(([px, , py], k) => k === a || k === b || k === c || Math.hypot(px - x, py - y) > r - 1e-6)) out.push(d > 0 ? [a, b, c] : [a, c, b])
  }
  return out
}
/** A facet between three points, bright welds between it and the next. Which steel: the one that fits the way it leans. */
function facet(s: Shape, t: P3[], seed: number) {
  const m = [0, 1, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3), near = t.map((p): P3 => { const l = Math.hypot(...p.map((x, k) => x - m[k])), k = 1 - Math.min(0.02 / l, 0.2); return p.map((x, i) => m[i] + (x - m[i]) * k) as unknown as P3 })
  const [a, b] = [1, 2].map((i) => t[i].map((x, k) => x - t[0][k])), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1
  // What leans to the square and its light is bright, what leans away from it dark.
  s.flat(near, STEELS[Math.max(0, Math.min(4, Math.round(1.8 + (n[2] / l) * 3.2 + (own(seed, 5) - 0.5) * 1.6)))])
}

/** Three points of the ring on one side of the house: between them there is no ceiling, only the strip along the brick. */
const rimmed = (t: P3[]) => OUTLINE.some((p, i) => { const q = OUTLINE[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return t.every(([u, , w]) => Math.abs((q[0] - p[0]) * (w - p[1]) - (q[1] - p[1]) * (u - p[0])) / l < 0.7) })

function ceiling(s: Shape, ground: Ground) {
  const { rim, all } = points(ground)
  on(s, 0, 0)
  for (const [a, b, c] of folds(all)) {
    const t = [all[a], all[b], all[c]]; if (rimmed(t)) continue
    facet(s, t, a * 3 + b + c * 7); s.flat(t.map(([u, v, w]): P3 => [u, v + 0.012, w]), WELD) }
  // The even strip between the brick and the first fold.
  for (let i = 0; i < rim.length; i++) {
    const p = rim[i], q = rim[(i + 1) % rim.length], out = ([u, v, w]: P3): P3 => { const m: Spot = [23.5, -18.2], l = Math.hypot(u - m[0], w - m[1]), k = 1 + 0.42 / l; return [m[0] + (u - m[0]) * k, v, m[1] + (w - m[1]) * k] }
    s.flat([out(p), out(q), q, p], EDGE)
  }
}

/** Rooms behind black glass, a joint every metre and a half, light behind some panes in the evening. */
function rooms(s: Shape, ground: Ground) {
  const { south, north } = CORES
  for (const [ring, set] of [[south, 0], [north, 0], [CORES.west, 0.3]] as const) ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length] as Spot, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.5)), m: Spot = [ring.reduce((t, p) => t + p[0], 0) / ring.length, ring.reduce((t, p) => t + p[1], 0) / ring.length]
    const [x, y] = [mix(a as Spot, m, set / Math.hypot(a[0] - m[0], a[1] - m[1])), mix(b, m, set / Math.hypot(b[0] - m[0], b[1] - m[1]))]
    on(s, 0, 0)
    for (let k = 0; k < n; k++) {
      const p = mix(x, y, k / n), q = mix(x, y, (k + 1) / n), foot = Math.min(ground(...at(...p)), ground(...at(...q))) - BASE - 0.05
      s.flat([[p[0], foot, p[1]], [q[0], foot, q[1]], [q[0], 2, q[1]], [p[0], 2, p[1]]], BLACK)
      if (!small) s.bar([p[0], foot, p[1]], [p[0], 2, p[1]], 0.035, 0.035, JOINT)
    }
  })
}

/** The stair: a stone of steel, wider with every fold up to the ceiling, with a flight of steps in the side that looks to the square. */
export const STAIR = { u: 20.9, w: -17.5, turn: 0.95, half: 1.1 } as const
function stair(s: Shape, ground: Ground) {
  const { u, w, turn, half } = STAIR, foot = ground(...at(u, w)) - BASE - 0.1, n = 7, open = 0.34
  on(s, 0, 0)
  const ring = (v: number, r: number, wild: number, seed: number): P3[] => Array.from({ length: n }, (_, i) => { const a = turn + open + ((Math.PI * 2 - open * 2) * (i + (i % (n - 1) ? (own(i, seed + 5) - 0.5) * 0.55 : 0))) / (n - 1), k = i % (n - 1) ? r + (own(i, seed) - 0.5) * wild : Math.min(r, 4.2); return [u + Math.cos(a) * k, v + (i % (n - 1) ? (own(i + 3, seed) - 0.5) * wild * 0.55 : 0), w + Math.sin(a) * k] })
  const rings = [ring(foot, 2.4, 0.3, 1).map(([a, , b]): P3 => [a, foot, b]), ring(foot + 0.72, 3.3, 0.7, 2), ring(foot + 2.45, 4.1, 0.8, 3), ring(foot + 4.9, 6.1, 0.8, 4)]
  for (let k = 0; k < 3; k++) for (let i = 0; i + 1 < n; i++) {
    const [a, b, c, d] = [rings[k][i], rings[k][i + 1], rings[k + 1][i + 1], rings[k + 1][i]], t = own(i, k + 11) > 0.5 ? [[b, a, c], [c, a, d]] : [[b, a, d], [c, b, d]]
    for (const [j, f] of t.entries()) { facet(s, f, i * 5 + j + k * 17); s.flat(f.map(([x, y, z]): P3 => [u + (x - u) * 0.997, y + 0.004, w + (z - w) * 0.997]), WELD) }
  }
  // Steps between two walls of steel, up into the light.
  const [c, d] = [Math.cos(turn), Math.sin(turn)], to = (along: number, side: number, v: number): P3 => [u + c * along - d * side, v, w + d * along + c * side], far = 4.4, many = 22, high = 0.175, deep = 0.3
  for (const e of [-1, 1]) {
    const side = [to(far, e * half, foot), to(far - many * deep, e * half, foot + many * high), to(far - many * deep, e * half, foot + many * high + 3), to(far - 0.6, e * half, foot + 4)]; s.flat(e > 0 ? side : side.reverse(), STEELS[e > 0 ? 3 : 1])
    // From the wall of the flight to the first fold of the stone.
    const line = rings.map((r) => r[e > 0 ? 0 : n - 1]); for (let k = 0; k < 3; k++) { const v = (p: P3) => to(far - 0.15, e * half, p[1]); const q = [v(line[k]), line[k], line[k + 1], v(line[k + 1])]; s.flat(e > 0 ? q.reverse() : q, STEELS[k % 2 ? 1 : 2]) }
  }
  for (let i = 0; i < many; i++) { const a = far - i * deep, v = foot + 0.1 + i * high; s.flat([to(a, half, v - high), to(a, -half, v - high), to(a, -half, v), to(a, half, v)], STEELS[3]).flat([to(a, half, v), to(a, -half, v), to(a - deep, -half, v), to(a - deep, half, v)], STEELS[1]) }
  s.flat([to(far - many * deep, half, foot + 3), to(far - many * deep, -half, foot + 3), to(far - many * deep, -half, foot + 7), to(far - many * deep, half, foot + 7)], WARM)
}

/** Inside the rooms the city has no pavement of its own, only land. */
const bare = (p: Spot) => Object.values(CORES).some((ring) => within(ring as Spot[], ...p) > 0.45)
/** The floor below: brown concrete, poured in fields of all shapes. */
function poured(s: Shape, ground: Ground) {
  const long = 30, deep = 24, put = (x: number, y: number, up = 0.036): P3 => { const p = mix(mix(A, B, x), mix(D, C, x), y); return [p[0], ground(...at(...p)) - BASE + up + (bare(p) ? KERB : 0), p[1]] }
  on(s, 0, 0)
  for (let i = 0; i < long; i++) for (let j = 0; j < deep; j++) s.flat([put(i / long, j / deep), put((i + 1) / long, j / deep), put((i + 1) / long, (j + 1) / deep), put(i / long, (j + 1) / deep)], FLOOR)
  for (const [x, y, z, k] of [[0.02, 0, 0.4, 0.98], [0.3, 0, 0.18, 0.7], [0.27, 0.3, 0.98, 0.12], [0.62, 0, 0.44, 0.65], [0.1, 0.62, 0.95, 0.44], [0.8, 0.2, 0.6, 0.72]]) {
    const n = 24, at_ = (t: number) => [x + (z - x) * t, y + (k - y) * t] as const, l = Math.hypot((z - x) * 44, (k - y) * 36), [a, b] = [((k - y) * 36) / l, (-(z - x) * 44) / l]
    for (let i = 0; i < n; i++) { const [p, q] = [at_(i / n), at_((i + 1) / n)], [e, f] = [(a * 0.011) / 44, (b * 0.011) / 36]; s.flat([put(p[0] - e, p[1] - f, 0.04), put(q[0] - e, q[1] - f, 0.04), put(q[0] + e, q[1] + f, 0.04), put(p[0] + e, p[1] + f, 0.04)], JOINT) }
  }
}

/** Lamps in the ceiling and in the ground, where nobody's way is blocked. */
export const LIGHTS: Spot[] = [[13.5, -4.5], [27, -5.5], [12.3, -14.6], [28.5, -14.8], [35.5, -19], [15.2, -24.2], [29.5, -23], [40.6, -18]]
export function soffit(s: Shape, ground: Ground) {
  ceiling(s, ground); rooms(s, ground); stair(s, ground); poured(s, ground)
  for (const [u, w] of LIGHTS) { const v = ground(...at(u, w)) - BASE; on(s, 0, 0).lathe([[0.16, v + 0.046], [0.001, v + 0.046]], small ? 8 : 14, WARM, u, w) }
}
