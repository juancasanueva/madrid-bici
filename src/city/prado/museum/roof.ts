/** The roofs of zinc as one sees them from the air: long slopes with seams, a strip of glass along every ridge, a low cone over the round hall, boxes of glass over the wings. */
import { small } from '../../../core/small'
import { oblong } from '../../espana/mould'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { ATTIC, BRICK, cornice, EAST, EAVES, GALLERY, LEAD, NORTH, on, PANES, plain, PORTICO, SEAM, SMOOTH, SOUTH, WEST, WINGS, ZINC } from './plan'
import { ARM } from './goya'

/** A slope between two lines on the plan, lower and upper, with its seams. */
function slope(s: Shape, a: P3, b: P3, c: P3, d: P3, what = ZINC, gap = 1.1) {
  s.flat([a, b, c, d], what); if (small) return
  const mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 0.03, p[2] + (q[2] - p[2]) * t], along = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(along / gap)
  // The seams run straight up: where the slope narrows towards its ridge they end at its edge.
  const dir: Spot = [(b[0] - a[0]) / along, (b[2] - a[2]) / along], far = (p: P3) => (p[0] - a[0]) * dir[0] + (p[2] - a[2]) * dir[1], left = far(d), right = far(c)
  for (let i = 1; i < n; i++) { const x = (along * i) / n, low = mix(a, b, x / along), k = x < left ? x / left : x > right ? (along - x) / (along - right) : 1, high = mix(d, c, Math.min(Math.max((x - left) / (right - left || 1), 0), 1)), foot: P3 = [a[0] + dir[0] * x, 0, a[2] + dir[1] * x], up: P3 = x < left || x > right ? mix(low, [foot[0] + ((d[0] - a[0]) - dir[0] * left), d[1], foot[2] + ((d[2] - a[2]) - dir[1] * left)], k) : high; s.bar(low, up, 0.05, 0.05, SEAM) }
}
/** Four slopes over an oblong, from the edge up to a strip of glass along the ridge; what lies in the middle stays open for a court. */
function hipped(s: Shape, outer: Spot[], ridge: Spot[], v0: number, v1: number, glass = 0.82) {
  const at = ([u, w]: Spot, v: number): P3 => [u, v, w], n = outer.length
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, part = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], m0 = part(outer[i], ridge[i], glass), m1 = part(outer[j], ridge[j], glass), v = v0 + (v1 - v0) * glass
    slope(s, at(outer[i], v0), at(outer[j], v0), at(m1, v), at(m0, v)); slope(s, at(m0, v + 0.05), at(m1, v + 0.05), at(ridge[j], v1), at(ridge[i], v1), PANES, 1.6)
  }
}
const rect = (u0: number, u1: number, w0: number, w1: number) => oblong(u0, u1, w0, w1)

export function roofs(s: Shape) {
  on(s, 0, 0, WEST)
  // The southern block round its court.
  const { u0, u1, w0, w1 } = SOUTH, inset = 0.6, e = ATTIC + 0.08, high = 22.4, a = rect(u0 + inset, u1 - inset, w0 + inset, w1 - inset), r = rect(u0 + 7.4, u1 - 7.4, w0 + 7.4, w1 - 7.4), court = rect(70.5, 85, -27.4, -12.6)
  hipped(s, a, r, e, high); hipped(s, court, r.map(([u, w]): Spot => [u, w]), e, high, 0.86)
  // The arms of the northern one, and the low part between them with the cone over the round hall.
  const b = NORTH, arms = [[b.w1 - ARM, b.w1], [b.w0, b.w0 + ARM]] as const
  for (const [p, q] of arms) { const m = (p + q) / 2; hipped(s, rect(b.u0 + inset, b.u1 - inset, p + inset, q - inset), rect(b.u0 + 6.6, b.u1 - 6.6, m - 0.05, m + 0.05), e, high - 0.4) }
  s.flat([[b.u0 + 6, EAVES + 0.4, b.w1 - ARM], [b.u1, EAVES + 0.4, b.w1 - ARM], [b.u1, EAVES + 0.4, b.w0 + ARM], [b.u0 + 6, EAVES + 0.4, b.w0 + ARM]], LEAD)
  const round = small ? 16 : 40, U = -78.7, W = -20.4; s.lathe([[9.4, EAVES + 0.4], [9.4, 18.3], [2.6, 21.4]], round, ZINC, U, W).lathe([[2.6, 21.4], [2.6, 21.9], [0.001, 23.4]], 8, PANES, U, W); if (!small) for (let i = 0; i < 32; i++) { const t = (i / 32) * Math.PI * 2; s.bar([U + Math.cos(t) * 9.35, 18.35, W + Math.sin(t) * 9.35], [U + Math.cos(t) * 2.7, 21.42, W + Math.sin(t) * 2.7], 0.05, 0.05, SEAM) }
  for (const w of arms.map(([p, q], i) => (i ? q : p))) s.flat([[b.u0 + 2, 17, w], [b.u1, 17, w], [b.u1, ATTIC + 0.1, w], [b.u0 + 2, ATTIC + 0.1, w]], BRICK, true)
  // The long hall, its back wall over the roofs of the wings.
  for (const [p, q] of [[-56.2, -PORTICO.half], [PORTICO.half, 55.7]]) long(s, p, q)
  s.flat([[-PORTICO.half, 17.7, GALLERY.top], [PORTICO.half, 17.7, GALLERY.top], [PORTICO.half, 17.7, GALLERY.back], [-PORTICO.half, 17.7, GALLERY.back]], ZINC)
  hipped(s, rect(-PORTICO.half - 0.3, PORTICO.half + 0.3, GALLERY.back - 0.8, GALLERY.top - 1.4), rect(-4, 4, -20.4, -18.6), 18, 22.6)
  for (const [w, m] of [[GALLERY.top - 1.4, 1], [GALLERY.back - 0.8, -1]] as const) { const line: P3[] = [[-9.4, 17.4, w], [9.4, 17.4, w], [9.4, 18.05, w], [-9.4, 18.05, w]]; s.flat(m > 0 ? line : line.reverse(), BRICK) }
  // Flat roofs behind, each with a row of long boxes of glass.
  for (const [p, q] of [WINGS.north, WINGS.south]) {
    s.flat([[p, WINGS.high, GALLERY.back], [q, WINGS.high, GALLERY.back], [q, WINGS.high, WINGS.back], [p, WINGS.high, WINGS.back]], LEAD); const n = 6, step = (q - p - 3) / n
    for (let i = 0; i < n; i++) { const x = p + 1.5 + step * (i + 0.14), y = x + step * 0.72; s.box(x, WINGS.high, WINGS.back + 4, y, 17, GALLERY.back - 5, ZINC, 'b').box(x + 0.4, 17, WINGS.back + 4.4, y - 0.4, 17.5, GALLERY.back - 5.4, PANES, 'b') }
  }
}
function long(s: Shape, p: number, q: number) {
  const front = GALLERY.top + 1.1, back = GALLERY.back - 1.1, m = (front + back) / 2, e = EAVES + 0.02, top = 21.4, at = (u: number, v: number, w: number): P3 => [u, v, w], k = 5.9
  on(s, 0, 0, WEST); s.flat([at(p, e, front + 0.26), at(q, e, front + 0.26), at(q, e + 0.3, front - 0.4), at(p, e + 0.3, front - 0.4)], LEAD); slope(s, at(p, e + 0.28, front - 0.3), at(q, e + 0.28, front - 0.3), at(q, 20.6, front - k), at(p, 20.6, front - k)); slope(s, at(q, e, back), at(p, e, back), at(p, 20.6, back + k), at(q, 20.6, back + k))
  slope(s, at(p, 20.68, front - k), at(q, 20.68, front - k), at(q, top, m), at(p, top, m), PANES, 1.6); slope(s, at(q, 20.68, back + k), at(p, 20.68, back + k), at(p, top, m), at(q, top, m), PANES, 1.6)
  on(s, q, GALLERY.back, EAST); plain(s, 0, q - p, WINGS.high - 0.4, 16.4, [], BRICK); if (small) plain(s, 0, q - p, 16.4, EAVES, [], SMOOTH); else cornice(s, 0, q - p); on(s, 0, 0, WEST)
}
