/** Roofs of tiles that are only seen from far above: a few broad stripes instead of tile by tile. */
import { small } from '../../core/small'
import { own } from '../espana/houses/plan'
import type { P3, Paint, Shape } from '../shape'
import { CLAY, OLD, tiled } from './brickwork'

/** A slope of tiles far from any street: broad stripes, no two of quite one colour. */
export function slope(s: Shape, a: P3, b: P3, c: P3, d: P3) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (small ? 2.4 : 0.42))), on = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]
  for (let i = 0; i < n; i++) { const k = 0.76 + own(i, a[0] + a[2]) * 0.34, what: Paint = { tone: CLAY.tone.map((x) => x * k), feel: CLAY.feel }; s.flat([on(a, b, i / n), on(a, b, (i + 1) / n), on(d, c, (i + 1) / n), on(d, c, i / n)], what) }
}
/** A roof with two slopes over a stretch of house, along u or w, its ends of brick if nothing else is said. */
export function gabled(s: Shape, [u0, w0, u1, w1]: [number, number, number, number], eaves: number, ridge: number, way: 'u' | 'w', fine = false, out = 0.4, ends: Paint = OLD) {
  const m = way === 'u' ? (w0 + w1) / 2 : (u0 + u1) / 2, p = (t: number, x: number, v: number): P3 => (way === 'u' ? [t, v, x] : [x, v, t]), [f, t] = way === 'u' ? [u0, u1] : [w0, w1], [a, b] = way === 'u' ? [w0, w1] : [u0, u1], put = fine ? tiled : slope
  if (way === 'u') { put(s, p(f, b + out, eaves), p(t, b + out, eaves), p(t, m, ridge), p(f, m, ridge)); put(s, p(t, a - out, eaves), p(f, a - out, eaves), p(f, m, ridge), p(t, m, ridge)) } else { put(s, p(t, b + out, eaves), p(f, b + out, eaves), p(f, m, ridge), p(t, m, ridge)); put(s, p(f, a - out, eaves), p(t, a - out, eaves), p(t, m, ridge), p(f, m, ridge)) }
  s.bar(p(f, m, ridge + 0.04), p(t, m, ridge + 0.04), 0.24, 0.16, CLAY); for (const e of [f, t]) s.flat([p(e, a, eaves - 0.3), p(e, b, eaves - 0.3), p(e, m, ridge)], ends, true)
}
