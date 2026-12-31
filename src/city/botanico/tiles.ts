/** Roofs of clay tiles: a skin the colour of old clay, and over it the rows of round tiles that cover the joints, no two rows of one tone. */
import { small } from '../../core/small'
import { paint, type P3, type Shape } from '../shape'

const CLAY = [0.36, 0.185, 0.105], tone = (k: number, dull = 1) => paint(CLAY.map((c, i) => c * k * (i ? 1 + (k - 1) * 0.5 : 1)), 'plain', { rough: 0.88 * dull })
const UNDER = tone(0.55), ROWS = [0.82, 1.06, 0.93, 1.2, 0.74, 1, 1.12].map((k) => tone(k)), CAP = tone(0.9)
const STEP = small ? 0.6 : 0.25

/** A slope that hangs from its ridge: a and b its two ends at the eaves, from left to right as one stands before it, c and d those above them. On a hip c and d lie nearer to each other than a and b. */
export function slope(s: Shape, a: P3, b: P3, c: P3, d: P3, seed = 0) {
  const mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], long = Math.hypot(b[0] - a[0], b[2] - a[2]), side: P3 = [(b[0] - a[0]) / long, 0, (b[2] - a[2]) / long]
  const along = (p: P3) => (p[0] - a[0]) * side[0] + (p[2] - a[2]) * side[2], from = along(c), to = along(d), tip = Math.hypot(c[0] - d[0], c[2] - d[2]) < 0.01
  s.flat(tip ? [a, b, c] : [a, b, d, c], UNDER)
  // Every row runs straight up the slope, until it meets the ridge or a hip.
  const foot = mix(a, b, 0), up: P3 = (() => { const p = c, t = from; return [p[0] - foot[0] - side[0] * t, p[1] - foot[1], p[2] - foot[2] - side[2] * t] })(), rise = Math.hypot(...up)
  const n = Math.max(1, Math.round(long / STEP)), w = (long / n) * 0.33, high = 0.075, lean = high / rise, out: P3 = [(side[1] * up[2] - side[2] * up[1]) * lean, (side[2] * up[0] - side[0] * up[2]) * lean, (side[0] * up[1] - side[1] * up[0]) * lean]
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * long) / n, t = u < from ? u / from : u > to ? (long - u) / (long - to) : 1; if (t * rise < 0.15) continue
    const p = (e: number, k: number, lift: number): P3 => [foot[0] + side[0] * (u + e) + up[0] * k + out[0] * lift, foot[1] + up[1] * k + out[1] * lift, foot[2] + side[2] * (u + e) + up[2] * k + out[2] * lift]
    // A few lengths of tiles after one another, each with its foot over the head of the one below it.
    const l = [-w, -w * 0.5, w * 0.5, w], h = [0, 1, 1, 0], end = -0.04 / rise, many = small ? 1 : Math.max(1, Math.round((t * rise) / 1.3 + ((i * 7) % 3) * 0.3))
    for (let m = 0; m < many; m++) {
      const k0 = m ? (t * m) / many : end, k1 = (t * (m + 1)) / many, what = ROWS[(i * 5 + m * 4 + seed * 3 + ((i * i) % 7) + 21) % ROWS.length], low = 1.12, top = many > 1 ? 0.72 : 1
      for (let j = 0; j < 3; j++) s.flat([p(l[j], k0, h[j] * low), p(l[j + 1], k0, h[j + 1] * low), p(l[j + 1], k1, h[j + 1] * top), p(l[j], k1, h[j] * top)], what)
      s.flat([p(l[0], k0, 0), p(l[3], k0, 0), p(l[2], k0, low), p(l[1], k0, low)], what)
    }
  }
}
/** The tiles along a ridge or down a hip. */
export const ridge = (s: Shape, a: P3, b: P3) => s.bar([a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], 0.26, 0.15, CAP, [0, 1, 0], true)

/** A roof hipped at both ends, or at the ends named, over an oblong: its eaves at one height, its ridge along the longer side. */
export function hipped(s: Shape, [u0, u1, w0, w1]: readonly [number, number, number, number], eaves: number, top: number, ends: { left?: boolean; right?: boolean } = { left: true, right: true }, seed = 0) {
  const m = (w0 + w1) / 2, h = (w1 - w0) / 2, r0 = u0 + (ends.left ? h : 0), r1 = u1 - (ends.right ? h : 0), a: P3 = [r0, top, m], b: P3 = [r1, top, m]
  slope(s, [u0, eaves, w1], [u1, eaves, w1], a, b, seed); slope(s, [u1, eaves, w0], [u0, eaves, w0], b, a, seed + 1); ridge(s, a, b)
  if (ends.left) { slope(s, [u0, eaves, w0], [u0, eaves, w1], a, a, seed + 2); ridge(s, [u0, eaves, w0], a); ridge(s, [u0, eaves, w1], a) }
  if (ends.right) { slope(s, [u1, eaves, w1], [u1, eaves, w0], b, b, seed + 3); ridge(s, [u1, eaves, w0], b); ridge(s, [u1, eaves, w1], b) }
}
