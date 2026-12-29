/** The church of the Descalzas, 1559 to 1564: its front of granite and brick set out like a drawing, two storeys of flat pillars with the arms of the foundress over a small doorway, a gable with a round window; behind it the chapel of three sides under slate, the high body of brick, the nave, the wall with the bell. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { dragged } from '../cibeles/masonry'
import { quad, teeth } from '../cortes/plan'
import { barred, bell, bow, DARK, fine, GOLD, IRON, LEAD, orb, SLATE } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { framed, moulding, reveal, strip } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { ridged, roofed, studded } from '../villa/brickwork'
import { HOUSES } from './places'
import { BLOCKS, block, both, BRICK, bricks, carve, GRANITE, OAK, on, PALE, wall } from './plan'

/** Half as wide as the front; its door; the niche of the arms; the round window; the point of the gable. */
export const HALF = 7.9, DOOR = [1.08, 4.09] as const, NICHE = [1.09, 7.06, 9.58] as const, EYE = { v: 11.75, r: 0.73, out: 1.08 } as const, TIP = 13.75, SPREAD = 8.35, CORNICE = 10.7
/** The three balls with a cross: how far from the middle, from where, how high the cross goes. */
export const BALLS = [[-7, 11.05, 14.9], [0, 13.62, 17.5], [7, 11.05, 14.9]] as const
/** The slate of the chapel, the eaves and the point of the high body, the ridge of the nave, the wall of the bell. */
export const CHAPEL = { eaves: 13.3, tip: 17 }, BODY = { eaves: 18, tip: 20.9, cross: 23.4 }, NAVE = { eaves: 14.6, ridge: 16.9 }, BELLS = { u: -7.6, w: -3.15, half: 1.45, deep: 0.5, sill: 14.2, top: 17.1, tip: 18.2, cross: 20.5 }

/** A cross of iron, thin, with curled ends. */
function iron(s: Shape, u: number, v: number, w: number, high: number) { const k = high * 0.3, m = v + high * 0.62; s.bar([u, v, w], [u, v + high, w], 0.05, 0.05, IRON, [0, 0, 1], true); s.bar([u - k, m, w], [u + k, m, w], 0.05, 0.05, IRON, [0, 1, 0], true); if (!small) for (const [a, b] of [[u - k, m], [u + k, m], [u, v + high]]) s.box(a - 0.06, b - 0.06, w - 0.03, a + 0.06, b + 0.06, w + 0.03, IRON) }
/** A ball of granite on a waisted foot, a cross of stone on top. */
function crowned(s: Shape, u: number, v: number, top: number) {
  const w = -0.2, h = top - v, r = 0.42; s.box(u - 0.95, v, w - 0.5, u + 0.95, v + h * 0.13, w + 0.5, GRANITE, 'b').box(u - 0.72, v + h * 0.13, w - 0.42, u + 0.72, v + h * 0.2, w + 0.42, GRANITE, 'b')
  const y = v + h * 0.2, n = v + h * 0.62; s.lathe([[0.62, y], [0.36, y + (n - y) * 0.16], [0.27, y + (n - y) * 0.42], [0.36, y + (n - y) * 0.52], [r, y + (n - y) * 0.7], [r * 0.96, y + (n - y) * 0.88], [0.22, n], [0.25, n + 0.05], [0.14, n + 0.14]], fine(14), GRANITE, u, w)
  const c = n + 0.1; s.box(u - 0.085, c, w - 0.08, u + 0.085, top, w + 0.08, GRANITE, 'b').box(u - 0.36, c + (top - c) * 0.58, w - 0.08, u + 0.36, c + (top - c) * 0.74, w + 0.08, GRANITE)
}
/** Flat pillars between two heights with a foot and a head, mirrored. */
const pillars = (s: Shape, rows: readonly (readonly [number, number])[], v0: number, v1: number, w = 0.3) => both((e) => { for (const [a, b] of rows) { block(s, e * a, e * b, v0, v1, w, GRANITE, 'ktb'); block(s, e * (a - 0.05), e * (b + 0.05), v0, v0 + 0.24, w + 0.06); block(s, e * (a - 0.03), e * (b + 0.03), v1 - 0.34, v1 - 0.27, w + 0.04); block(s, e * (a - 0.05), e * (b + 0.05), v1 - 0.17, v1, w + 0.07) } })

function face(s: Shape) {
  on(s, 0, 0); const door = [-DOOR[0], DOOR[0], 0, DOOR[1]], [n, n0, n1] = NICHE, niche = [-n, n, n0, n1]
  bricks(s, -HALF, HALF, -0.6, CORNICE, [door, niche], 0.1); both((e) => s.flat(e > 0 ? [[HALF, -0.6, 0.1], [HALF, -0.6, -1], [HALF, CORNICE, -1], [HALF, CORNICE, 0.1]] : [[-HALF, -0.6, -1], [-HALF, -0.6, 0.1], [-HALF, CORNICE, 0.1], [-HALF, CORNICE, -1]], BRICK))
  // The foot in two steps, the lower storey: pillars in pairs with bricks between them, a great pale slab on either side of the door.
  both((e) => { s.box(Math.min(e * 1.7, e * 8.02), -0.6, 0, Math.max(e * 1.7, e * 8.02), 0.5, 0.46, BLOCKS, 'kb'); s.box(Math.min(e * 1.7, e * 7.97), 0.5, 0, Math.max(e * 1.7, e * 7.97), 0.85, 0.38, GRANITE, 'kb') })
  pillars(s, [[7.3, 7.9], [5.85, 6.8]], 0.85, 4.95); pillars(s, [[1.68, 2.09]], 0.5, 4.95, 0.36)
  both((e) => { block(s, e * 2.82, e * 5.12, 1.35, 4.15, 0.17, PALE); if (!small) framed(s, [Math.min(e * 2.82, e * 5.12), Math.max(e * 2.82, e * 5.12), 1.35, 4.15], 0.1, 0.05, 0.03, GRANITE) })
  // The door: two dark leaves with small panels, a frame, a ledge with a gable of its own.
  reveal(s, door, 0.1, 0.62, GRANITE); studded(s, door, -0.52, OAK); framed(s, door, 0.1, 0.36, 0.14, GRANITE); framed(s, [-1.44, 1.44, 0, 4.45], 0.1, 0.24, 0.06, GRANITE); s.box(-1.9, -0.5, 0, 1.9, 0.02, 0.62, BLOCKS, 'kb')
  block(s, -2.02, 2.02, 4.72, 5.02, 0.5); moulding(s, -2.12, 2.12, [[0.5, 5.02], [0.6, 5.1], [0.74, 5.22], [0.86, 5.26], [0.86, 5.4], [0, 5.42]], GRANITE); s.flat([[-2.2, 5.4, 0.46], [2.2, 5.4, 0.46], [0, 6.14, 0.46]], GRANITE); dragged(s, [[-2.36, 5.36], [0, 6.14], [2.36, 5.36]], [[0, 0.3], [0, 0.84], [0.11, 0.9], [0.13, 0.3]], GRANITE)
  // The beam over it, a frieze of bricks between blocks, a ledge.
  moulding(s, -HALF, HALF, [[0.34, 4.95], [0.34, 5.08], [0.27, 5.1], [0.27, 5.5], [0.36, 5.52], [0.46, 5.6], [0.46, 5.66], [0, 5.7]], GRANITE); both((e) => block(s, e * 5.87, e * HALF, 5.66, 6.53, 0.29, GRANITE, 'ktb')); block(s, -2.1, 2.1, 5.66, 6.53, 0.29, GRANITE, 'ktb'); both((e) => { block(s, e * 2.1, e * 5.87, 5.66, 5.83, 0.2, GRANITE, 'kb'); block(s, e * 2.1, e * 5.87, 6.33, 6.53, 0.2, GRANITE, 'kt') })
  moulding(s, -HALF - 0.02, HALF + 0.02, strip(6.53, 6.86, 0.46), GRANITE)
  // The upper storey: the same, narrower, and in the middle the arms between two pillars.
  pillars(s, [[7.3, 7.75], [5.8, 6.73], [1.3, 2.05]], 6.86, 9.75, 0.27); both((e) => block(s, e * 2.76, e * 5.06, 7.7, 9.16, 0.17, PALE)); reveal(s, niche, 0.1, 0.16, GRANITE); quad(s, -n, n, n0, n1, -0.06, GRANITE); framed(s, niche, 0.1, 0.2, 0.08, GRANITE); carve(s, 'blazon', 0, n0 + 0.06, -0.05, 1.22)
  moulding(s, -HALF, HALF, [[0, 9.75], [0.31, 9.75], [0.31, 9.95], [0.35, 9.97], [0.35, 10.08], [0.25, 10.1], [0.25, 10.32], [0.34, 10.36], [0.44, 10.44], [0.72, 10.5], [0.76, 10.64], [0.76, CORNICE], [-0.6, CORNICE + 0.03]], GRANITE, 0.5, 0.5); teeth(s, -HALF, HALF, 10.33, 10.42, 0.25, 0.42, 0.24, GRANITE)
}
/** The gable: bricks in a frame of granite, the round window that breaks a smaller gable under it. */
function gable(s: Shape) {
  on(s, 0, 0); const { v, r, out } = EYE, back = -0.9, slope = (x: number) => TIP - 0.32 - (Math.abs(x) / SPREAD) * (TIP - 0.32 - CORNICE), n = fine(28)
  // The field, left out where the window sits; its back is seen from the roofs.
  const ring = (i: number): Spot => { const a = Math.PI / 2 - (i / n) * Math.PI * 2; return [Math.cos(a) * r, v + Math.sin(a) * r] }, rim = (i: number): Spot => { const [x, y] = ring(i), dx = x / r, dy = (y - v) / r; if (dy > -0.05) { const t = (slope(0) - v) / (dy + Math.abs(dx) * ((slope(0) - CORNICE) / SPREAD)); return [dx * t, v + dy * t] } const t = (v - CORNICE) / -dy; return Math.abs(dx * t) > SPREAD ? [Math.sign(dx) * SPREAD, CORNICE] : [dx * t, CORNICE] }
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [ring(i), ring(i + 1), rim(i + 1), rim(i)]; s.flat([[a[0], a[1], 0.1], [b[0], b[1], 0.1], [c[0], c[1], 0.1], [d[0], d[1], 0.1]], BRICK) }
  both((e) => { const x = SPREAD; s.flat((e > 0 ? [[x, CORNICE, 0.1], [x, CORNICE, back], [0, slope(0), back], [0, slope(0), 0.1]] : [[-x, CORNICE, back], [-x, CORNICE, 0.1], [0, slope(0), 0.1], [0, slope(0), back]]) as P3[], GRANITE) }); s.flat([[SPREAD, CORNICE, back], [-SPREAD, CORNICE, back], [0, slope(0), back]], BRICK)
  dragged(s, [[-SPREAD - 0.12, CORNICE - 0.04], [0, TIP - 0.32], [SPREAD + 0.12, CORNICE - 0.04]], [[-0.2, 0.1], [-0.2, 0.34], [0, 0.42], [0.05, 0.7], [0.3, 0.8], [0.32, back]], GRANITE)
  const dark = Array.from({ length: n }, (_, i): P3 => { const [x, y] = ring(n - i); return [x, y, -0.25] }); s.flat(dark, DARK); for (let i = 0; i < n; i++) { const [a, b] = [ring(i), ring(i + 1)]; s.flat([[a[0], a[1], 0.14], [b[0], b[1], 0.14], [b[0], b[1], -0.25], [a[0], a[1], -0.25]], GRANITE) }
  hoop(s, 0, v, r, 0.1, out - r, 0.32, GRANITE, true, fine(28)); s.box(-0.045, v - r, -0.12, 0.045, v + r, -0.04, IRON, 'tb').box(-r, v - 0.045, -0.12, r, v + 0.045, -0.04, IRON, 'lr'); if (!small) hoop(s, 0, v, 0.2, -0.1, 0.05, 0.05, IRON, true, 12)
  both((e) => { const line: Spot[] = [[e * 2.25, CORNICE + 0.03], [e * 0.86, CORNICE + 0.5]]; dragged(s, e > 0 ? line.reverse() : line, [[0, 0.1], [0, 0.5], [0.16, 0.58], [0.18, 0.1]], GRANITE); s.flat((e > 0 ? [[0.7, CORNICE, 0.3], [2.1, CORNICE, 0.3], [0.7, CORNICE + 0.5, 0.3]] : [[-2.1, CORNICE, 0.3], [-0.7, CORNICE, 0.3], [-0.7, CORNICE + 0.5, 0.3]]) as P3[], GRANITE) })
  for (const [u, from, top] of BALLS) crowned(s, u, from, top)
}

/** The chapel of three sides behind the gable, bricks under a tent of slate with strips of lead. */
function chapel(s: Shape) {
  const { ring } = HOUSES.choir, { eaves, tip } = CHAPEL, top: Spot = [0, -6]; for (let i = 0; i < ring.length; i++) { const l = wall(s, ring[i], ring[(i + 1) % ring.length]); bricks(s, 0, l, 9, eaves) }
  on(s, 0, 0); run(s, ring as Spot[], [[0, eaves - 0.5], [0.08, eaves - 0.48], [0.08, eaves - 0.3], [0.2, eaves - 0.28], [0.2, eaves - 0.1], [0.34, eaves - 0.08], [0.34, eaves], [0, eaves + 0.02]], BRICK)
  const foot = ring.map(([u, w]): P3 => [u + Math.sign(u) * 0.36, eaves, w + (w > -5 ? 0.36 : -0.1)]), peak: P3 = [top[0], tip, top[1]]; foot.forEach((a, i) => { s.flat([a, foot[(i + 1) % foot.length], peak], SLATE); s.bar([a[0], a[1] + 0.03, a[2]], peak, 0.3, 0.05, LEAD) }); s.lathe([[0.26, tip - 0.1], [0.12, tip + 0.3], [0.05, tip + 0.4]], 8, LEAD, 0, -6); iron(s, 0, tip + 0.3, -6, 1.4)
}
/** The high body: eight sides of brick, not all alike wide, under tiles; four windows; three gilt balls and a cross on top. The nave behind it. */
function body(s: Shape) {
  const { ring } = HOUSES.church, { eaves, tip, cross } = BODY; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], l = wall(s, a, b), c = l / 2, holes = l > 6 && i !== 4 ? [[c - 0.75, c + 0.75, 15.2, 16.9]] : []; bricks(s, 0, l, 7, eaves, holes); for (const h of holes) { reveal(s, h, 0, 0.4, BRICK); quad(s, h[0], h[1], h[2], h[3], -0.4, DARK); barred(s, h, -0.2, 0.25) }; s.box(0, eaves - 1.5, 0, l, eaves - 1.32, 0.07, BRICK, 'klr') })
  on(s, 0, 0); run(s, ring as Spot[], [[0, eaves - 0.62], [0.08, eaves - 0.6], [0.08, eaves - 0.42], [0.2, eaves - 0.4], [0.2, eaves - 0.24], [0.34, eaves - 0.22], [0.34, eaves - 0.06], [0.46, eaves - 0.04], [0.46, eaves + 0.03], [0, eaves + 0.05]], BRICK)
  // Its sides meet in a short ridge.
  roofed(s, ring as Spot[], eaves + 0.03, tip - eaves, 6.2, 0.5); s.lathe([[0.3, tip - 0.1], [0.16, tip + 0.3], [0.1, tip + 0.45]], 8, LEAD, 0.2, -16.7); for (const [v, r] of [[0.62, 0.2], [0.98, 0.17], [1.28, 0.13]]) orb(s, 0.2, tip + v - r * 1.42, -16.7, r, GOLD); iron(s, 0.2, tip + 1.3, -16.7, cross - tip - 1.3)
  const [l0, r0, r1, l1] = HOUSES.nave.ring as Spot[], { eaves: e, ridge } = NAVE
  for (const [a, b] of [[r0, r1], [r1, l1], [l1, l0]] as [Spot, Spot][]) { const l = wall(s, a, b); bricks(s, 0, l, 5, e, l > 11.8 ? [] : [2.9, 8.2].map((c) => [c - 0.6, c + 0.6, 12.2, 13.7])); if (l < 11.8) for (const c of [2.9, 8.2]) { const h = [c - 0.6, c + 0.6, 12.2, 13.7]; reveal(s, h, 0, 0.35, BRICK); quad(s, h[0], h[1], h[2], h[3], -0.35, DARK) } s.box(0, e - 0.3, 0, l, e - 0.05, 0.2, BRICK, 'k') }
  on(s, 0, 0); ridged(s, [l0[0], r1[1], r0[0], r0[1] + 0.3], e, ridge, 'w', 0.35, [0.1, 0]); s.flat([[r1[0], e, r1[1]], [l0[0], e, r1[1]], [(l0[0] + r1[0]) / 2, ridge, r1[1]]], BRICK)
}
/** The wall of the bell stands across the front beside it: its arch looks along the plaza, a gable of tiles on top, a gilt ball and a cross. */
function belfry(s: Shape) {
  const { u, w, half, deep, sill, top, tip, cross } = BELLS, r = 0.62, spring = sill + 1.25
  for (const e of [1, -1]) {
    on(s, u + e * deep, w, (e * Math.PI) / 2); const n = fine(12), line = bow(0, spring, r, n, 0); quad(s, -half, -r, 9.5, top, 0, BRICK); quad(s, r, half, 9.5, top, 0, BRICK); quad(s, -r, r, 9.5, sill, 0, BRICK); for (let i = 0; i < n; i++) { const [a, b] = [line[i], line[i + 1]]; s.flat([a, b, [b[0], top, 0], [a[0], top, 0]], BRICK).flat([b, a, [a[0], a[1], -deep], [b[0], b[1], -deep]], BRICK) }
    for (const x of [-r, r]) s.flat((x < 0 ? [[x, sill, 0], [x, sill, -deep], [x, spring, -deep], [x, spring, 0]] : [[x, sill, -deep], [x, sill, 0], [x, spring, 0], [x, spring, -deep]]) as P3[], BRICK); s.flat([[-r, sill, 0], [r, sill, 0], [r, sill, -deep], [-r, sill, -deep]], BRICK)
    if (!small) for (const x of [-1, 1]) block(s, x * 0.98, x * 1.22, 12.6, 16.4, 0.06, BRICK, 'k'); s.flat([[-half, top + 0.24, 0], [half, top + 0.24, 0], [0, tip - 0.12, 0]], BRICK); moulding(s, -half - 0.16, half + 0.16, [[0, top - 0.02], [0.08, top], [0.08, top + 0.1], [0.18, top + 0.12], [0.18, top + 0.24], [0, top + 0.25]], BRICK)
    dragged(s, [[-half - 0.2, top + 0.24], [0, tip], [half + 0.2, top + 0.24]], [[-0.05, 0], [-0.05, 0.12], [0.06, 0.24], [0.12, 0.26], [0.14, -deep]], BRICK)
  }
  for (const e of [1, -1]) { on(s, u, w + e * half, e > 0 ? 0 : Math.PI); quad(s, -deep, deep, 9.5, top + 0.24, 0, BRICK) } on(s, u, w); bell(s, 0, spring - 1.02, 0, 0.72); s.box(-0.09, spring + 0.1, -r, 0.09, spring + 0.3, r, OAK, 'fk'); s.box(deep, sill - 0.42, -0.95, deep + 0.6, sill - 0.3, 0.95, LEAD); orb(s, 0, tip - 0.02, 0, 0.26, GOLD); iron(s, 0, tip + 0.6, 0, cross - tip - 0.6)
}
export function church(s: Shape) { face(s); gable(s); chapel(s); body(s); belfry(s); on(s, 0, 0) }
