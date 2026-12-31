/** What stands over the round corner of the Palacio de la Equitativa: a low wall of white stone, a clock in a scrolled frame between two golden figures, a bell of lead, a gallery of iron, a small open house of eight columns with a bell in it, a ball of copper and a long spire. */
import { small } from '../../core/small'
import { slab } from '../espana/mould'
import { ledge, moulding } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { lit } from '../mayor/arcades'
import { ROUND } from './places'
import { BASE, block, both, carve, CORNICE, CREAM, deg, GOLD, IRON, on, stem, wound } from './plan'

/** Lead gone grey and green, iron painted dark red and dark green, copper kept bright, the white of the dial. */
export const LEAD = lit(paint([0.215, 0.235, 0.185], 'plain', { rough: 0.62, metal: 0.25 })), SEAM = lit(paint([0.14, 0.155, 0.12], 'plain', { rough: 0.6, metal: 0.25 })), RED = lit(paint([0.125, 0.036, 0.028], 'plain', { rough: 0.5, metal: 0.25 })), DUSK = lit(paint([0.05, 0.062, 0.052], 'plain', { rough: 0.5, metal: 0.25 })), COPPER = lit(paint([0.6, 0.255, 0.165], 'plain', { rough: 0.38, metal: 0.4 })), RIB = lit(paint([0.42, 0.17, 0.11], 'plain', { rough: 0.42, metal: 0.4 })), FACE = paint([0.78, 0.77, 0.71], 'lamp', { rough: 0.4, glow: 0.4 })
/** The clock: how high its middle, how far before the axis its face, how wide. */
export const CLOCK = { v: 31.2, w: 3.32, r: 0.78 }
/** The low wall under it; the gallery and its rail; the open house; the ball; the end of the spire. */
export const ATTIC = 29.75, GALLERY = [32.95, 34.05] as const, FENCE = 35.05, LOGGIA = { foot: 36.6, head: 38.1, r: 1.28 }, BALL = [39.15, 41.1] as const, SPIRE = 47.3
/** The bell of lead from the cornice up to the gallery: how far from the axis at every height. */
export const HOOD: Spot[] = [[ROUND + 0.05, 27], [3.42, 28.2], [3.24, 29.3], [2.92, 30.4], [2.5, 31.4], [2.12, 32.3], [1.92, 33]]
const ring = (n: number, put: (a: number, i: number) => void, from = 0) => { for (let i = 0; i < n; i++) put(from + (i / n) * Math.PI * 2, i) }
const at = (a: number, r: number, v: number): P3 => [Math.sin(a) * r, v, Math.cos(a) * r]

/** Its face, the marks of the hours, both hands: ten past ten. */
function dial(s: Shape) {
  const { v, w, r } = CLOCK, n = small ? 16 : 32, p = (a: number, k: number, z: number): P3 => [Math.sin(a) * k, v + Math.cos(a) * k, w + z]
  for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2]; s.flat([p(0, 0, 0.03), p(b, r, 0.03), p(a, r, 0.03)], FACE); for (const [r0, z0, r1, z1] of [[r, 0.03, r, 0.1], [r, 0.1, r + 0.1, 0.12], [r + 0.1, 0.12, r + 0.2, 0]]) s.flat([p(b, r0, z0), p(a, r0, z0), p(a, r1, z1), p(b, r1, z1)], CREAM) }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; for (const d of small || i % 3 ? [0] : [-0.035, 0.035]) s.bar(p(a + d, r * 0.72, 0.045), p(a + d, r * 0.92, 0.045), 0.045, 0.008, IRON, [0, 0, 1]) }
  if (!small) for (let i = 0; i < 60; i++) if (i % 5) { const a = (i / 60) * Math.PI * 2; s.bar(p(a, r * 0.94, 0.04), p(a, r * 0.98, 0.04), 0.014, 0.006, IRON, [0, 0, 1]) }
  for (const [a, k, t] of [[(10 / 60) * Math.PI * 2, 0.8, 0.045], [(10.17 / 12) * Math.PI * 2, 0.52, 0.07]]) s.bar(p(a, -0.12, 0.06), p(a, r * k, 0.06), t, 0.012, IRON, [0, 0, 1])
}
/** A garland of gold that hangs from place to place. */
function garland(s: Shape, line: P3[], r: number) {
  if (small) { s.tube(line, r * 1.1, GOLD, 4); return }
  s.tube(line, r * 0.8, GOLD, 5); for (let i = 0; i + 1 < line.length; i++) for (const t of [0, 0.5]) { const [a, b] = [line[i], line[i + 1]], q: P3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], R = r * (t ? 1.25 : 1); s.lathe([[0, q[1] - R], [R, q[1]], [0, q[1] + R]], 5, GOLD, q[0], q[2]) }
}

/** The low wall and the clock on it. */
function face(s: Shape) {
  const v0 = CORNICE[1], E = deg(58)
  wound(s, (s) => {
    block(s, -E, E, v0 - 0.02, ATTIC - 0.3, 0, CREAM, 'k', -1.2); moulding(s, -E, E, [[0, v0], [0.16, v0 + 0.02], [0.16, v0 + 0.34], [0.08, v0 + 0.42], [0, v0 + 0.44]], CREAM); moulding(s, -E, E, [[0, ATTIC - 0.34], [0.06, ATTIC - 0.3], [0.08, ATTIC - 0.2], [0.2, ATTIC - 0.14], [0.22, ATTIC - 0.02], [-1.2, ATTIC]], CREAM)
    for (const [a, b] of [[-E + 0.35, -1.25], [-0.95, 0.95], [1.25, E - 0.35]]) for (const [p, q, y, z] of [[a, b, v0 + 0.62, v0 + 0.7], [a, b, ATTIC - 0.6, ATTIC - 0.52], [a, a + 0.08, v0 + 0.7, ATTIC - 0.6], [b - 0.08, b, v0 + 0.7, ATTIC - 0.6]]) block(s, p, q, y, z, 0.05)
    // Volutes at both ends, where it leans on the lead.
    both((e) => { const line = Array.from({ length: small ? 6 : 12 }, (_, i): P3 => { const t = i / (small ? 5 : 11), a = t * 5; return [e * (E + 0.34 - Math.cos(a) * 0.3 * (1 - t * 0.6)), v0 + 0.5 + Math.sin(a) * 0.3 * (1 - t * 0.6), -0.1] }); s.tube([[e * E, v0 + 1.9, -0.1], [e * (E + 0.04), v0 + 1.2, -0.1], ...line], 0.13, CREAM, 6) })
  }, -0.2)
  on(s, 0, 0); const { v, w } = CLOCK
  const half: Spot[] = [[1.5, ATTIC - 0.02], [1.42, ATTIC + 0.35], [1.12, ATTIC + 0.62], [1.2, v - 0.42], [1.26, v + 0.12], [1.46, v + 0.2], [1.46, v + 0.5], [1.2, v + 0.56], [1.02, v + 0.92], [0.72, v + 1.2], [0.42, v + 1.32], [0.4, v + 1.9]], shape: Spot[] = [...half, ...[...half].reverse().map(([u, y]): Spot => [-u, y])]
  slab(s, shape, w - 1.1, w, CREAM); both((e) => { block(s, e * 1.0, e * 1.52, v + 0.18, v + 0.32, w + 0.12, CREAM, 'k', w - 1); block(s, e * 0.32, e * 0.56, v + 1.3, v + 1.62, w + 0.14, CREAM, 'k', w - 0.8); s.tube([[e * 0.5, v + 1.42, w - 0.8], [e * 0.5, v + 1.42, w + 0.16]], 0.17, CREAM, small ? 6 : 12).tube([[e * 1.42, v + 0.02, w - 0.8], [e * 1.42, v + 0.02, w + 0.1]], 0.15, CREAM, small ? 6 : 12) })
  slab(s, [[0.36, v + 1.1], [0.42, v + 1.95], [-0.42, v + 1.95], [-0.36, v + 1.1]], w - 0.4, w + 0.16, CREAM); dial(s)
  garland(s, Array.from({ length: small ? 9 : 19 }, (_, i): P3 => { const a = Math.PI * 0.56 + (i / (small ? 8 : 18)) * Math.PI * 0.88; return [Math.sin(a) * 1.12, v + Math.cos(a) * 1.12, w + 0.1] }), 0.085)
  // Two women in gold who sit on the wall, one to either side.
  both((e) => { const a = e * 0.62; on(s, Math.sin(a) * 2.72, Math.cos(a) * 2.72, a); carve(s, 'fortuna', 0, ATTIC, 0, 1.3) })
}
/** The bell of lead with its seams, and the garland at its neck. */
function hood(s: Shape) {
  on(s, 0, 0); const n = small ? 16 : 32; s.lathe(HOOD.slice(2), n, LEAD).lathe(HOOD.slice(0, 3), Math.round(n * 0.7), LEAD, 0, 0, 1, [0.9, 1.6]); ring(small ? 12 : 26, (a) => { const before = Math.cos(a) > 0.5; if (before && Math.abs(Math.sin(a)) < 0.4) return; for (let k = before ? 2 : 0; k + 1 < HOOD.length; k++) s.bar(at(a, HOOD[k][0] + 0.01, HOOD[k][1]), at(a, HOOD[k + 1][0] + 0.01, HOOD[k + 1][1]), 0.05, 0.05, SEAM, [Math.sin(a), 0, Math.cos(a)]) })
  const many = 8, m = small ? 4 : 8; ring(many, (a) => { garland(s, Array.from({ length: m + 1 }, (_, i): P3 => { const t = i / m, y = 32.55 - Math.sin(t * Math.PI) * 0.34; return at(a + (t / many) * Math.PI * 2, 2.1 + (32.55 - y) * 0.42, y) }), 0.07) })
}
/** The gallery on its brackets, a rail of iron, sprays that rise over it. */
function gallery(s: Shape) {
  const [v0, v1] = GALLERY, n = small ? 16 : 32; on(s, 0, 0)
  s.lathe([[1.9, v0], [1.98, v0 + 0.06], [1.98, v0 + 0.14], [1.92, v0 + 0.2], [1.98, v1 - 0.42], [2.1, v1 - 0.34]], n, DUSK).lathe([[2.1, v1 - 0.34], [2.42, v1 - 0.3], [2.44, v1 - 0.2], [2.5, v1 - 0.14], [2.5, v1 - 0.02], [2.46, v1], [1.2, v1 + 0.01]], n, RED)
  ring(small ? 12 : 20, (a) => { on(s, Math.sin(a) * 1.92, Math.cos(a) * 1.92, a); slab(s, [[0, v0 + 0.22], [0.12, v0 + 0.24], [0.2, v0 + 0.42], [0.46, v0 + 0.5], [0.5, v1 - 0.31], [0, v1 - 0.31]], -0.09, 0.09, RED, true); if (!small) block(s, -0.06, 0.06, v0 + 0.44, v0 + 0.56, 0.52, GOLD) }); on(s, 0, 0)
  const R = 2.38, m = small ? 40 : 72; for (const [v, t] of [[v1 + 0.08, 0.03], [FENCE - 0.24, 0.022], [FENCE, 0.045]]) s.lathe([[R - t, v - t], [R + t, v - t], [R + t, v + t], [R - t, v + t], [R - t, v - t]], n, IRON)
  ring(m, (a) => s.bar(at(a, R, v1), at(a, R, FENCE), 0.022, 0.022, IRON)); ring(8, (a) => {
    s.bar(at(a, R, v1), at(a, R, FENCE + 0.2), 0.06, 0.06, IRON); const q = (r: number, y: number) => at(a, r, y); stem(s, [q(R, FENCE + 0.15), q(R + 0.18, FENCE + 0.36), q(R + 0.1, FENCE + 0.68), q(R + 0.2, FENCE + 1), q(R + 0.42, FENCE + 1), q(R + 0.42, FENCE + 0.82)], [0.04, 0.055, 0.05, 0.035, 0.016])
    if (!small) { stem(s, [q(R + 0.04, v1 + 0.3), q(R + 0.28, v1 + 0.46), q(R + 0.42, v1 + 0.26), q(R + 0.28, v1 + 0.12)], [0.04, 0.045, 0.014]); stem(s, [q(R + 0.1, FENCE + 0.62), q(R + 0.32, FENCE + 0.58), q(R + 0.44, FENCE + 0.38), q(R + 0.32, FENCE + 0.28)], [0.04, 0.04, 0.012]); const [x, y, z] = q(R + 0.42, FENCE + 0.86); s.lathe([[0, y - 0.09], [0.075, y], [0, y + 0.09]], 5, IRON, x, z) }
  }, Math.PI / 8)
}
/** The drum, a balustrade, eight columns about a bell, a ledge, birds of gold, the ball of copper, the spire. */
function house(s: Shape) {
  const n = small ? 16 : 32, { foot, head, r } = LOGGIA; on(s, 0, 0)
  s.lathe([[1.78, 34.05], [1.72, 34.3], [1.6, 34.42], [1.55, 35.2]], n, DUSK).lathe([[1.55, 35.2], [1.68, 35.28], [1.68, 35.42], [1.56, 35.5], [1.5, 35.78], [1.62, 35.86], [1.62, 35.96], [1.1, 35.97]], n, RED)
  s.lathe([[1.3, foot - 0.12], [1.46, foot - 0.1], [1.48, foot], [1.0, foot + 0.01]], n, RED); ring(8, (a) => {
    on(s, Math.sin(a) * r, Math.cos(a) * r, a); block(s, -0.14, 0.14, 35.9, foot - 0.1, 0.16, RED, 'tb', -0.14); s.lathe([[0.15, foot], [0.15, foot + 0.1], [0.085, foot + 0.16], [0.08, foot + 0.5], [0.105, foot + 0.54], [0.08, foot + 0.6], [0.072, head - 0.28], [0.1, head - 0.24], [0.08, head - 0.18], [0.17, head]], small ? 5 : 9, DUSK)
    if (!small) { block(s, -0.16, 0.16, head - 0.02, head + 0.1, 0.18, RED, 't', -0.16); s.lathe([[0.115, foot + 0.1], [0.12, foot + 0.18]], 9, GOLD) }
  }); ring(small ? 16 : 40, (a, i) => { if (i % 5 === 0 && !small) return; on(s, Math.sin(a) * r, Math.cos(a) * r, a); s.lathe([[0.03, 35.95], [0.075, 36.12], [0.03, 36.34], [0.045, foot - 0.1]], 4, DUSK) })
  on(s, 0, 0); s.lathe([[0.02, 38.02], [0.05, 37.9], [0.16, 37.84], [0.26, 37.6], [0.3, 37.3], [0.42, 37.1], [0.4, 37.06]].reverse() as Spot[], small ? 8 : 16, DUSK)
  s.lathe([[1.08, head + 0.02], [1.42, head + 0.04], [1.44, head + 0.2], [1.52, head + 0.26], [1.66, head + 0.36], [1.68, head + 0.5], [1.6, head + 0.54], [1.0, head + 0.62], [0.92, BALL[0] + 0.2]], n, RED); s.flat(Array.from({ length: 16 }, (_, i): P3 => at(-(i / 16) * Math.PI * 2, 1.1, head + 0.02)), DUSK, true)
  if (!small) ring(24, (a) => { on(s, Math.sin(a) * 1.42, Math.cos(a) * 1.42, a); block(s, -0.05, 0.05, head + 0.06, head + 0.2, 0.09, GOLD) })
  // Birds that spread their wings on the ledge.
  ring(8, (a) => { on(s, Math.sin(a) * 1.34, Math.cos(a) * 1.34, a); const y = head + 0.54; s.lathe([[0.1, y], [0.15, y + 0.16], [0.12, y + 0.34], [0.05, y + 0.42], [0.07, y + 0.5], [0, y + 0.58]], small ? 4 : 7, GOLD); if (!small) both((e) => s.flat([[e * 0.05, y + 0.34, 0], [e * 0.34, y + 0.44, -0.08], [e * 0.4, y + 0.26, -0.1], [e * 0.2, y + 0.06, -0.04]], GOLD, true)) })
  on(s, 0, 0); const [b0, b1] = BALL, ball: Spot[] = [[0.9, b0 + 0.02], [1.08, b0 + 0.2], [1.19, b0 + 0.52], [1.17, b0 + 0.86], [1.02, b0 + 1.2], [0.76, b0 + 1.5], [0.46, b0 + 1.72], [0.22, b0 + 1.86], [0.15, b1]]; s.lathe(ball, small ? 16 : 36, COPPER); ring(8, (a) => { for (let k = 0; k + 1 < ball.length; k++) s.bar(at(a, ball[k][0] + 0.005, ball[k][1]), at(a, ball[k + 1][0] + 0.005, ball[k + 1][1]), 0.07, 0.05, RIB, [Math.sin(a), 0, Math.cos(a)]) }, Math.PI / 8)
  s.lathe([[0.15, b1 - 0.02], [0.13, b1 + 0.08], [0.25, b1 + 0.2], [0.27, b1 + 0.3], [0.12, b1 + 0.42], [0.08, b1 + 0.6], [0.11, b1 + 0.66], [0.06, b1 + 0.74]], small ? 6 : 12, COPPER).lathe([[0.055, b1 + 0.7], [0.03, SPIRE - 0.05], [0, SPIRE]], small ? 4 : 7, IRON)
}
/** All of it; in the evening lamps on the cornice shine up at the wall and the lead, others on the gallery at the small house. */
export function lantern(s: Shape) { const from = s.corners; face(s); hood(s); ledge(s, from, BASE, CORNICE[1] - 1.8); const over = s.corners; gallery(s); ledge(s, over, BASE, GALLERY[0] - 0.6); const up = s.corners; house(s); ledge(s, up, BASE, GALLERY[1]); on(s, 0, 0) }
