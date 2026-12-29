/** The front of San Ginés on the Calle de Bordadores: brick between two wings that fall away in curves, a gable over it, and in a field of rubble the great doorway of granite, its arch of cut stones about a round window, the arms of a pope on the ledge over it. Beside it the tall house on the corner of the plazuela, brick and flint. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { dragged } from '../cibeles/masonry'
import { curl, quad } from '../cortes/plan'
import { fields } from '../descalzas/plan'
import { DARK, fine, IRON, orb } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { moulding, plain, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { light, roofed, studded } from '../villa/brickwork'
import { arm } from '../villa/plan'
import { HOUSES } from './places'
import { block, both, BLOCKS, BRICK, caged, carve, DEEP, fan, footed, gable, GRANITE, OAK, on, PALE, perch, RED, RUBBLE, SAND, wall } from './plan'

/** Along the front, from the corner of the tower on: its two ends, those of its high middle, the middle of the door. */
export const FROM: Spot = [24.4, -23.3], TO: Spot = [23.6, -45.1], LONG = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), MIDDLE = [4.4, 17.4] as const, DOOR = 10.9
/** The cornice of the wings, the top of their curves, the heads of the flat pillars; the gable. */
export const WING = 12.6, CURVE = 15.3, CAP = 17.45, PEAK = { half: 6.5, foot: 19.6, tip: 23.8, eye: 20.75, r: 0.46 } as const
/** The doorway: half as wide and how high the door is, from which height; the round window; the arch about both, how far its long and its short stones reach; the ledge over it. */
export const PORTAL = { half: 1.08, sill: 0.96, head: 3.92, ring: 5.6, glass: 0.96, arch: 1.49, spring: 5.65, long: 2.84, short: 2.5, field: 3.4, top: 9.7, ledge: 10.7 } as const
/** Lanterns: how far along this front, how high; the one on the plazuela along the corner house. */
export const FLAMES = [5.35, 16.45] as const, FLAME = 6.4, CORNER = { s: 5.95, v: 7.9 } as const
/** How far the middle stands out before the wings, how far the field of the door lies behind it. */
const OUT = 0.12, SUNK = -0.3

/** A stone whose face rises from its rim: to a point, or to a smaller face as far in as told. */
function gem(s: Shape, q: Spot[], w0: number, w1: number, inset: number, what: Paint = GRANITE) {
  const m: Spot = [q.reduce((a, p) => a + p[0], 0) / q.length, q.reduce((a, p) => a + p[1], 0) / q.length], base = w0 - SUNK, p = (a: Spot, w: number): P3 => [a[0], a[1], w], back = SUNK, inner = q.map(([u, v]): Spot => { const l = Math.hypot(m[0] - u, m[1] - v); return inset ? [u + ((m[0] - u) / l) * inset, v + ((m[1] - v) / l) * inset] : m })
  q.forEach((a, i) => { const j = (i + 1) % q.length, b = q[j]; if (base > 0) s.flat([p(a, back), p(b, back), p(b, w0), p(a, w0)].reverse(), what); s.flat(inset ? [p(a, w0), p(b, w0), p(inner[j], w1), p(inner[i], w1)] : [p(a, w0), p(b, w0), p(m, w1)], what) }); if (inset) s.flat(inner.map((a) => p(a, w1)), what)
}

/** Field stones about the arch, as far as the middle of its shorter stones. */
function rubble(s: Shape) {
  const m = DOOR, P = PORTAL, r = 1.9, n = fine(16), top = P.top + 0.1; both((e) => quad(s, Math.min(m + e * r, m + e * P.field), Math.max(m + e * r, m + e * P.field), DEEP, top, SUNK, RUBBLE))
  for (let i = 0; i < n; i++) { const [a, b] = [Math.PI * (1 - i / n), Math.PI * (1 - (i + 1) / n)], [u0, u1, v0, v1] = [m + Math.cos(a) * r, m + Math.cos(b) * r, P.spring + Math.sin(a) * r, P.spring + Math.sin(b) * r]; s.flat([[u0, v0, SUNK], [u1, v1, SUNK], [u1, top, SUNK], [u0, top, SUNK]], RUBBLE) }
}
function doorway(s: Shape) {
  const m = DOOR, P = PORTAL, w = SUNK, rows = 8, from = 2.2, high = (P.spring - from) / rows, n = 11
  rubble(s); reveal(s, [m - P.field, m + P.field, DEEP, P.top], OUT, OUT - w, BRICK)
  both((e) => {
    const x = (a: number) => m + e * a, order = (a: number, b: number): [number, number] => (e > 0 ? [x(a), x(b)] : [x(b), x(a)]), [a, b] = order(P.arch, P.long); s.box(a - (e < 0 ? 0.06 : 0), DEEP, w, b + (e > 0 ? 0.06 : 0), 0.8, 0.2, GRANITE, 'kb'); gem(s, [[a, 0.8], [b, 0.8], [b, from], [a, from]], 0.04, 0.12, 0.1)
    for (let i = 0; i < rows; i++) { const wide = i % 2 ? P.long : P.short, [c, d] = order(P.arch, wide), v = from + i * high; gem(s, [[c, v], [d, v], [d, v + high], [c, v + high]], i % 2 ? 0.06 : 0, i % 2 ? 0.17 : 0.2, i % 2 ? 0.1 : 0) }
  })
  for (let i = 0; i < n; i++) { const far = i === 5 ? P.long + 0.12 : i % 2 ? P.long : P.short, [a, b] = [Math.PI * (1 - i / n), Math.PI * (1 - (i + 1) / n)], q = (r: number, t: number): Spot => [m + Math.cos(t) * r, P.spring + Math.sin(t) * r], mid = (a + b) / 2; gem(s, i % 2 ? [q(P.arch, a), q(P.arch, b), q(far, b), q(far, a)] : [q(P.arch, a), q(P.arch, b), q(far, b), q(far * 1.012, mid), q(far, a)], i % 2 ? 0.06 : 0, i % 2 ? 0.17 : 0.2, i % 2 ? 0.1 : 0) }
  // Within the arch: its inner side, a wall of granite with the round window, the frame of the door that swings round under it, the words.
  const back = w - 0.12, N = fine(20), bend = Array.from({ length: N + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / N); return [m + Math.cos(a) * P.arch, P.spring + Math.sin(a) * P.arch] }), hole = [m - P.half, m + P.half, P.sill, P.head]
  for (let i = 0; i < N; i++) { const [a, b] = [bend[i], bend[i + 1]]; s.flat([[a[0], a[1], back], [b[0], b[1], back], [b[0], b[1], 0.05], [a[0], a[1], 0.05]], GRANITE); s.flat([[a[0], P.spring, back], [b[0], P.spring, back], [b[0], b[1], back], [a[0], a[1], back]], GRANITE) }
  both((e) => { const x = m + e * P.arch; s.flat((e > 0 ? [[x, DEEP, back], [x, DEEP, 0.05], [x, P.spring, 0.05], [x, P.spring, back]] : [[x, DEEP, 0.05], [x, DEEP, back], [x, P.spring, back], [x, P.spring, 0.05]]) as P3[], GRANITE) }); plain(s, m - P.arch, m + P.arch, DEEP, P.spring, [hole], GRANITE, back)
  const R = P.glass, k = fine(32), disc = Array.from({ length: k }, (_, i): P3 => { const a = (i / k) * Math.PI * 2; return [m + Math.cos(a) * R, P.ring + Math.sin(a) * R, back + 0.02] }); s.flat(disc, paint([0.035, 0.03, 0.026], 'plain', { rough: 0.2, metal: 0.1 })); hoop(s, m, P.ring, R, back, 0.25, 0.2, PALE, true, k); hoop(s, m, P.ring, 0.13, back + 0.05, 0.05, 0.05, IRON, true, 12); if (!small) hoop(s, m, P.ring, 0.5, back + 0.05, 0.03, 0.03, IRON, true, 24)
  for (let i = 0; i < (small ? 10 : 20); i++) { const a = (i / (small ? 10 : 20)) * Math.PI * 2, at = (r: number): P3 => [m + Math.cos(a) * r, P.ring + Math.sin(a) * r, back + 0.07]; s.bar(at(0.15), at(R), 0.028, 0.028, IRON, [0, 0, 1]) }
  both((e) => block2(s, m + e * P.half, m + e * (P.half + 0.3), DEEP, 4.62, back, 0.13, PALE)); for (const e of [-1, 1]) block2(s, m + e * 0.86, m + e * (P.half + 0.3), 4.62, 4.8, back, 0.2, PALE); for (const [text, v] of [['PARROQVIA', 4.2], ['DE SAN GINES', 4]] as const) write(s, text, m, v, back + 0.012, 0.14, 0.02, DARK, 0.004)
  reveal(s, hole, back, 0.35, GRANITE); studded(s, hole, back - 0.3, OAK); s.box(m - 1.62, DEEP, back - 0.35, m + 1.62, P.sill, 0.42, GRANITE, 'kb').box(m - 2, DEEP, 0.42, m + 2, P.sill - 0.17, 0.8, GRANITE, 'kb')
  // The ledge on its brackets, two great ones and five small ones; on it a wall of sandstone with the arms, a ball before a half round at either side.
  both((e) => { curl(s, m + e * 2.8, P.top + 0.02, 1.25, 0.95, 0.46, w, GRANITE); if (!small) for (const t of [-0.13, 0, 0.13]) s.box(m + e * 2.8 + t - 0.03, 8.85, w + 0.3, m + e * 2.8 + t + 0.03, 9.2, w + 0.42, GRANITE, 'k') }); for (const u of [-1.75, -0.87, 0, 0.87, 1.75]) curl(s, m + u, P.top + 0.02, 0.55, 0.7, 0.34, w, GRANITE)
  moulding(s, m - 3.62, m + 3.62, [[SUNK, P.top], [0.46, P.top], [0.46, P.top + 0.34], [0.54, P.top + 0.38], [0.54, P.top + 0.44], [0.66, P.top + 0.56], [0.84, P.top + 0.72], [0.9, P.top + 0.82], [0.9, P.ledge], [0, P.ledge + 0.03]], GRANITE, 0.5, 0.5)
  const face = OUT + 0.1, half = (c: number, v: number, r: number) => s.flat(Array.from({ length: fine(14) + 1 }, (_, i): P3 => { const a = (i / fine(14)) * Math.PI; return [c + Math.cos(a) * r, v + Math.sin(a) * r, face] }), SAND); s.box(m - 3.72, P.ledge, 0, m + 3.72, P.ledge + 0.74, face, SAND, 'kb'); s.box(m - 1.78, P.ledge + 0.74, 0, m + 1.78, 12.92, face, SAND, 'kb'); half(m, 12.92, 1.08); hoop(s, m, 12.92, 1.06, OUT, 0.05, 0.1, SAND, false, fine(14)); both((e) => { half(m + e * 2.87, P.ledge + 0.74, 0.62); hoop(s, m + e * 2.87, P.ledge + 0.74, 0.6, OUT, 0.05, 0.1, SAND, false, fine(12)); orb(s, m + e * 2.87, P.ledge + 0.2, 0.55, 0.4, GRANITE); block(s, m + e * 2.87 - 0.36, m + e * 2.87 + 0.36, P.ledge, P.ledge + 0.2, 0.92) }); carve(s, 'papal', m, P.ledge + 0.06, face - 0.02, 1)
}
/** A block that begins at a depth of its own. */
const block2 = (s: Shape, a: number, b: number, v0: number, v1: number, w: number, out: number, what: Paint) => s.box(Math.min(a, b), v0, w, Math.max(a, b), v1, w + out, what, 'kb')

function face(s: Shape) {
  wall(s, FROM, TO); const l = LONG, [a, b] = MIDDLE, m = DOOR, P = PORTAL, high = [m - 0.92, m + 0.92, 14.95, 17]
  plain(s, a, b, DEEP, PEAK.foot, [[m - P.field, m + P.field, DEEP, P.top], high], BRICK, OUT); for (const [u, e] of [[a, -1], [b, 1]]) s.flat((e > 0 ? [[u, DEEP, OUT], [u, DEEP, -0.5], [u, PEAK.foot, -0.5], [u, PEAK.foot, OUT]] : [[u, DEEP, -0.5], [u, DEEP, OUT], [u, PEAK.foot, OUT], [u, PEAK.foot, -0.5]]) as P3[], BRICK)
  // Its foot, the window high up behind bars, flat pillars of brick at both ends, the cornice, the gable.
  for (const [u0, u1] of [[a - 0.05, m - P.field], [m + P.field, b + 0.05]]) s.box(u0, DEEP, 0, u1, 2.08, OUT + 0.12, BLOCKS, 'kb').box(u0, 2.08, 0, u1, 2.25, OUT + 0.17, GRANITE, 'kb')
  s.stand(...lifted(s, OUT)); light(s, high, 0.37, { cage: true, deep: 0.5, stone: BRICK, cols: 3 }); fan(s, high[0], high[1], high[3], 0.4, 0); for (const [u0, u1, v0, v1] of [[a, a + 1.35, 17.2, CAP], [b - 1.35, b, 17.2, CAP], [m - 1.55, m + 1.55, 17.55, 17.7], [m - 1.55, m - 1.4, 17.2, 17.55], [m + 1.4, m + 1.55, 17.2, 17.55], [a + 1.35, m - 1.4, 17.2, 17.33], [m + 1.4, b - 1.35, 17.2, 17.33]]) block(s, u0, u1, v0, v1, v1 === CAP ? 0.2 : 0.08, RED)
  wall(s, FROM, TO); moulding(s, a, b, [[OUT, 18], [OUT + 0.08, 18.02], [OUT + 0.08, 18.26], [OUT + 0.18, 18.32], [OUT + 0.18, 18.46], [OUT + 0.05, 18.48], [OUT + 0.05, 18.95], [OUT + 0.15, 18.98], [OUT + 0.15, 19.14], [OUT + 0.34, 19.3], [OUT + 0.42, 19.46], [OUT + 0.5, 19.48], [OUT + 0.5, PEAK.foot], [-0.5, PEAK.foot + 0.02]], RED, 1, 1); gable(s, (a + b) / 2, PEAK, false, OUT, 0.6)
  // The wings: two windows over one another between panels of flint, a cornice, over it the curve that climbs to the middle.
  for (const [u0, u1, e] of [[0, a, 1], [b, l, -1]]) {
    const c = e > 0 ? 1.95 : l - 2.05, low = [c - 0.72, c + 0.72, 4.15, 6.7], top = [c - 0.56, c + 0.56, 8.35, 10.4]; plain(s, u0, u1, DEEP, 12.1, [low, top], BRICK); footed(s, u0, u1, 2.25); caged(s, low, 71 + e, { rim: 0, arch: false }); caged(s, top, 74 + e, { rim: 0, arch: false }); fields(s, u0 + 0.12, u1 - 0.16, 3, 11.8, [low, top], { pitch: 0.98, away: 0.32, tooth: 0.16 })
    moulding(s, u0, u1, [[0, 12.1], [0.07, 12.12], [0.07, 12.24], [0.16, 12.28], [0.16, 12.4], [0.28, 12.48], [0.32, WING], [-0.4, WING + 0.02]], RED); const n = fine(14), line = Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n; return [e > 0 ? a * t : l - (l - b) * t, WING + 0.18 + (CURVE - WING - 0.18) * t ** 2.4] }); if (e < 0) line.reverse()
    for (let i = 0; i < n; i++) { const [p, q] = [line[i], line[i + 1]]; s.flat([[p[0], WING, 0], [q[0], WING, 0], [q[0], q[1], 0], [p[0], p[1], 0]], BRICK).flat([[q[0], WING, -0.4], [p[0], WING, -0.4], [p[0], p[1], -0.4], [q[0], q[1], -0.4]], BRICK) } dragged(s, line, [[-0.14, 0], [-0.14, 0.1], [0.02, 0.16], [0.08, 0.16], [0.1, -0.46]], RED); const at = e > 0 ? [a - 1.7, a - 0.2] : [b + 0.2, b + 1.7]; fields(s, at[0], at[1], WING + 0.12, 13.4, [], { pitch: 0.8 })
  }
  s.stand(...lifted(s, OUT)); doorway2(s); for (const u of FLAMES) arm(s, u, FLAME, 0, 0.95)
}
/** Where one stands who builds so far before the wall that was begun last. */
const lifted = (s: Shape, w: number): [number, number, number, number] => [...s.place([0, 0, w]), s.turn] as [number, number, number, number]
const doorway2 = (s: Shape) => { const [x, y, z, t] = lifted(s, -OUT); s.stand(x, y, z, t); doorway(s); s.stand(...lifted(s, OUT)) }

/** The house on the corner of the plazuela, four floors, panels of flint between corners of brick, a roof of tiles. */
function corner(s: Shape) {
  const ring = HOUSES.corner.ring as Spot[], top = HOUSES.corner.eaves
  ring.forEach((p, i) => {
    const l = wall(s, p, ring[(i + 1) % 4]), west = i === 1, south = i === 2, c = west ? 3.4 : 3.45, holes = west ? [[c - 0.5, c + 0.5, 15.1, 16.5], [c - 0.52, c + 0.52, 11.9, 13.3], [c - 0.66, c + 0.66, 4.72, 6.3]] : south ? [[c - 0.6, c + 0.6, 15, 16.4], [c - 0.62, c + 0.62, 11.04, 13.35], [c - 0.74, c + 0.74, 7.12, 8.7]] : []
    plain(s, 0, l, west || south ? DEEP : 11.5, top, holes, BRICK); fields(s, 0.95, l - 0.95, west || south ? 3.85 : 13.2, top - 0.55, holes, { pitch: 1, away: 0.42, tooth: 0.14 }); holes.forEach((h, k) => (k === 2 ? caged(s, h, 80 + i, { rim: 0 }) : light(s, h, 0.23 + 0.31 * k + i * 0.11, { deep: 0.34, stone: BRICK }))); if (south) { perch(s, c, 11, 1.5, 0.75); arm(s, CORNER.s, CORNER.v, 0, 0.95) } if (west || south) footed(s, -0.1, l + 0.1, 3.2)
  })
  on(s, 0, 0); const v = top; run(s, ring, [[0, v - 0.02], [0.08, v], [0.08, v + 0.14], [0.2, v + 0.18], [0.2, v + 0.5], [0.3, v + 0.54], [0.38, v + 0.66], [0.5, v + 0.78], [0.54, v + 0.94], [0, v + 0.96]], RED); if (!small) ring.forEach((p, i) => { const l = wall(s, p, ring[(i + 1) % 4]), n = Math.round(l / 0.26); for (let k = 0; k < n; k++) { const u = ((k + 0.5) * l) / n; s.box(u - 0.06, v + 0.22, 0.18, u + 0.06, v + 0.48, 0.3, BRICK, 'k') } }); on(s, 0, 0); roofed(s, ring, v + 0.96, 1.9, 3.1, 0.68)
}
export function west(s: Shape) { face(s); corner(s); on(s, 0, 0) }
