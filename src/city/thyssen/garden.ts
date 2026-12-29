/** The side of the palace on its garden, where one goes in: a gable with a tablet and a crowned coat of arms over three doors, round trees in pots of clay on white paving, the gate of granite and the fence on the Paseo del Prado, and behind the garden the white wing of 2004. */
import { small } from '../../core/small'
import { along, quad, teeth } from '../cortes/plan'
import { DARK, fine, IRON } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { moulding, plain, reveal, strip } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { slope } from '../villa/far'
import { at, HOUSES } from './places'
import { BASE, block, BLOCKS, both, BRICK, carve, CLAY, CORNICE, DEEP, front, GLASS, GRANITE, METAL, on, wall, WHITE } from './plan'

const RING = HOUSES.palace.ring as Spot[]
/** Its windows from the Paseo del Prado on; the three in the middle stand in a front of granite. */
export const BAYS = [3.45, 8.2, 12.2, 16.2, 20.25, 24.5, 28.6, 32.7, 36.95, 41, 45, 49, 53.75], MIDDLE = [22, 35.2] as const, AXIS = 28.6
/** The gable: half as wide, its foot and tip, the tablet; the pedestal and how large the arms on it are. */
export const GABLE = { half: 6.75, foot: CORNICE, tip: 19.75, out: 0.5, stand: 20.4, arms: 1.55 } as const
type Ground = (x: number, z: number) => number
/** A place in the garden so far along the front there, so far before it. */
export const beside = (t: number, w: number): Spot => at(78.9 - (0.4 * t) / 57.2 + w, -t)
/** How high the paving lies along this side: it climbs away from the street. */
export const rising = (t: number) => (t < 28 ? 0.42 + (t / 28) * 0.18 : 0.6 + ((t - 28) / 28) * 0.83)
/** The pots with their trees: how far along the front, how far before it. */
export const POTS: Spot[] = [8.2, 14.2, 20.2, 37, 43, 49, 54].map((t): Spot => [t, 3.1]).concat([[5.8, 6.6], [12, 6.6], [46, 6.6], [52, 6.6]]), POT = { r: 0.46, high: 0.74, crown: 0.95, top: 3.1 } as const
/** The gate on the Paseo del Prado: its middle, half as wide as the way through, how high; the fence from there on, its second gate. */
export const GATE = { u: 82.6, half: 1.35, spring: 3.35, top: 5.2, deep: 0.8 } as const, FENCE = { from: 85.6, to: 119.9, w: 0.2, wall: 0.85, high: 2.5, gate: 114.5 } as const
/** The pavement along the fence. */
export const outside = (u: number) => (u < 90 ? 0.39 + ((u - 78) / 12) * 0.36 : 0.75 + ((u - 90) / 31) * 0.5)

function side(s: Shape) {
  const l = wall(s, RING[1], RING[2]), [a, b] = MIDDLE, centre = [5, 6, 7], doors = centre
  front(s, l, { bays: BAYS, piers: [[0, 1.3], [5.7, 6.9], [50.3, 51.5], [l - 1.3, l]], hood: (i) => (i === 6 ? 'bow' : centre.includes(i) ? 'gable' : 'flat'), open: () => true, doors, ground: rising, blinds: true, seed: 53, low: doors.map((i) => [BAYS[i] - 0.9, BAYS[i] + 0.9, rising(BAYS[i]) + 0.05, 4.1]) })
  // The middle: granite on the ground floor and between the great windows, flat pillars at its ends, brick only in small fields.
  const floor = rising(AXIS) + 0.05, out = 0.12, holes = centre.flatMap((i) => [[BAYS[i] - 0.9, BAYS[i] + 0.9, floor, 4.1], [BAYS[i] - 1.02, BAYS[i] + 1.02, 6.03, 10.6]]); plain(s, a, b, DEEP, 11.16, holes, GRANITE, out); both((e) => { const x = e < 0 ? a : b; s.flat((e < 0 ? [[x, DEEP, 0], [x, DEEP, out], [x, 11.16, out], [x, 11.16, 0]] : [[x, DEEP, out], [x, DEEP, 0], [x, 11.16, 0], [x, 11.16, out]]) as P3[], GRANITE) }); for (const h of holes) reveal(s, h, out, out + (h[2] < 1 ? 0.35 : 0), GRANITE)
  moulding(s, a - 0.05, b + 0.05, [[out, 5.68], [out + 0.1, 5.74], [out + 0.12, 5.92], [out, 5.96]], GRANITE); moulding(s, a - 0.1, b + 0.1, strip(LEDGED, 11.5, out + 0.16), GRANITE, 0.5, 0.5); for (const u of [a + 0.65, (BAYS[5] + BAYS[6]) / 2, (BAYS[6] + BAYS[7]) / 2, b - 0.65]) { block(s, u - 0.5, u + 0.5, 11.5, 15.7, 0.1); block(s, u - 0.42, u + 0.42, DEEP, 5.7, out + 0.09); block(s, u - 0.42, u + 0.42, 6.05, 11.1, out + 0.07) } for (const i of centre) block(s, BAYS[i] - 0.95, BAYS[i] + 0.95, 4.45, 5.2, out + 0.02, BRICK)
  teeth(s, 0.1, l - 0.1, 16.14, 16.4, 0.14, 0.3, 0.34, GRANITE)
  // Porches of dark glass before the doors.
  for (const i of centre) { const c = BAYS[i], [x0, x1] = [c - 1.05, c + 1.05], high = floor + 2.9; s.box(x0, floor - 0.6, 0, x1, floor + 0.04, 1.5, BLOCKS, 'kb').box(x0, floor, 0, x1, high, 1.4, GLASS, 'kb').box(x0 - 0.06, high, 0, x1 + 0.06, high + 0.22, 1.5, METAL, 'k'); for (const u of [x0, c, x1]) s.box(u - 0.035, floor, 1.38, u + 0.035, high, 1.44, METAL, 'ktb'); both((e) => s.box(c + e * 0.14 - 0.02, floor + 0.9, 1.42, c + e * 0.14 + 0.02, floor + 1.5, 1.48, METAL)); quad(s, c - 0.9, c + 0.9, high + 0.2, 4.1, -0.3, GLASS) }
  gable(s)
}
const LEDGED = 11.16
/** The gable over the cornice: brick between slopes of granite, a tablet with lines cut into it, a pedestal in steps, the arms under their crown. */
function gable(s: Shape) {
  const { half, foot, tip, out, stand, arms } = GABLE, m = AXIS, x = half * 0.96, face = out - 0.12; s.flat([[m - x, foot, face], [m + x, foot, face], [m, tip, face]], BRICK)
  const n = 0.42; both((e) => { const [p, q]: P3[] = [[m + e * (half + 0.35), foot - 0.02, out - 0.1], [m, tip + 0.14, out - 0.1]]; s.bar([p[0], p[1] + n * 0.32, p[2]], [q[0], q[1] + n * 0.32, q[2]], 0.5, 0.2, GRANITE, [0, 1, 0]); s.bar([p[0], p[1] + n * 0.62, p[2] + 0.12], [q[0], q[1] + n * 0.62, q[2] + 0.12], 0.8, 0.14, GRANITE, [0, 1, 0]) }); s.box(m - half - 0.3, foot, face, m + half + 0.3, foot + 0.12, out + 0.02, GRANITE, 'kb')
  s.box(m - 1.75, foot + 0.32, face, m + 1.75, tip - 0.85, face + 0.12, GRANITE, 'k'); if (!small) for (const [k, text] of ['MDCCCV', 'RESTITVTVM', 'MCMXCII'].entries()) write(s, text, m, tip - 1.22 - k * 0.32, face + 0.125, 0.17, 0.028, DARK, 0.004)
  // Behind it a small roof of its own that runs back into the great one.
  const back = -6.2; slope(s, [m + half, foot, face], [m + half, foot, back], [m, tip, back], [m, tip, face]); slope(s, [m - half, foot, back], [m - half, foot, face], [m, tip, face], [m, tip, back])
  s.box(m - 0.95, tip - 0.35, -0.75, m + 0.95, tip + 0.25, out + 0.2, GRANITE, 'b').box(m - 0.72, tip + 0.25, -0.55, m + 0.72, stand, out + 0.1, GRANITE, 'b').box(m - 0.82, stand - 0.1, -0.62, m + 0.82, stand, out + 0.18, GRANITE); carve(s, 'blazon', m, stand - 0.02, 0.32, arms)
}

/** The pots of clay in two rows, low benches of stone between them. */
function pots(s: Shape, ground: Ground) {
  wall(s, RING[1], RING[2]); const n = small ? 9 : 18; for (const [t, w] of POTS) { const v = ground(...beside(t, w)) - BASE, { r, high } = POT; s.lathe([[r * 0.68, v - 0.3], [r * 0.7, v + 0.04], [r * 0.92, v + high * 0.7], [r * 0.98, v + high * 0.86], [r * 1.1, v + high * 0.88], [r * 1.1, v + high], [r * 0.95, v + high], [r * 0.93, v + high - 0.08], [0.01, v + high - 0.07]], n, CLAY, t, w); s.tube([[t, v + high - 0.1, w], [t + 0.03, v + 1.3, w + 0.02], [t, v + 2.1, w]], [0.05, 0.042, 0.035], BARK, 6) }
  for (const t of [17.2, 40]) { const v = ground(...beside(t, 6.1)) - BASE; s.box(t - 1.1, v - 0.35, 5.9, t + 1.1, v + 0.36, 6.4, BLOCKS, 'b').box(t - 1.18, v + 0.36, 5.84, t + 1.18, v + 0.46, 6.46, GRANITE) }
}
const BARK = { ...CLAY, tone: [0.13, 0.1, 0.075] }

/** The portal on the Paseo del Prado and the fence beside it. */
function gate(s: Shape) {
  on(s, 0, 0); const { u: m, half, spring, top, deep } = GATE, g = outside(m), far = 2.55, n = fine(14), arch = Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [m + Math.cos(a) * half, g + spring - 0.35 + Math.sin(a) * half * 0.42] })
  // A block of granite with a flat arch, a flat pillar to either side, a name over it, a cornice and two balls.
  for (const [w, back] of [[0.4, false], [0.4 - deep, true]] as const) { const put = (p: Spot[]) => s.flat((back ? [...p].reverse() : p).map(([x, y]): P3 => [x, y, w]), GRANITE); put([[m - far, DEEP], [m - half, DEEP], [m - half, g + top - 0.4], [m - far, g + top - 0.4]]); put([[m + half, DEEP], [m + far, DEEP], [m + far, g + top - 0.4], [m + half, g + top - 0.4]]); for (let i = 0; i < n; i++) put([arch[i], arch[i + 1], [arch[i + 1][0], g + top - 0.4], [arch[i][0], g + top - 0.4]]) }
  for (let i = 0; i < n; i++) { const [a, b] = [arch[i], arch[i + 1]]; s.flat([[a[0], a[1], 0.4 - deep], [b[0], b[1], 0.4 - deep], [b[0], b[1], 0.4], [a[0], a[1], 0.4]], GRANITE) } both((e) => { for (const [x, k] of [[m + e * half, -e], [m + e * far, e]]) { const p: P3[] = [[x, DEEP, 0.4], [x, DEEP, 0.4 - deep], [x, g + top - 0.4, 0.4 - deep], [x, g + top - 0.4, 0.4]]; s.flat(k > 0 ? p : p.reverse(), GRANITE) } })
  both((e) => { const u = m + e * 1.98; for (const [w0, w1] of [[0.4, 0.52], [0.28 - deep, 0.4 - deep]]) { s.box(u - 0.34, DEEP, w0, u + 0.34, g + spring + 0.35, w1, GRANITE); s.box(u - 0.4, DEEP, w0, u + 0.4, g + 0.6, w1 + (w0 > 0 ? 0.05 : 0), GRANITE); s.box(u - 0.42, g + spring + 0.12, w0, u + 0.42, g + spring + 0.35, w1 + (w0 > 0 ? 0.06 : 0), GRANITE) } })
  const v = g + top - 0.4; run(s, [[m - far, 0.4 - deep], [m - far, 0.4], [m + far, 0.4], [m + far, 0.4 - deep]] as Spot[], [[0, v - 0.62], [0.08, v - 0.6], [0.08, v - 0.5], [0, v - 0.48], [0, v], [0.1, v + 0.06], [0.24, v + 0.2], [0.28, v + 0.34], [-0.38, v + 0.42]], GRANITE); s.box(m - 1.25, v - 0.44, 0.4, m + 1.25, v - 0.05, 0.45, GRANITE, 'k'); write(s, 'MUSEO', m, v - 0.36, 0.455, 0.26, 0.042, DARK, 0.012); both((e) => s.lathe([[0.2, v + 0.4], [0.16, v + 0.5], [0.12, v + 0.56], [0.25, v + 0.72], [0.28, v + 0.88], [0.2, v + 1.05], [0.01, v + 1.12]], fine(14), GRANITE, m + e * 1.98, 0))
  // Its two leaves stand open into the garden.
  both((e) => { const x = m + e * (half - 0.06), w0 = -0.42, w1 = w0 - half + 0.08, y0 = g + 0.08, y1 = g + spring - 0.45, k = small ? 4 : 9; for (const w of [w0, w1]) s.box(x - 0.03, y0, w - 0.03, x + 0.03, y1 + 0.1, w + 0.03, IRON); for (const y of [y0 + 0.05, y0 + 1.05, y1 - 0.45, y1]) s.box(x - 0.018, y - 0.02, w1, x + 0.018, y + 0.02, w0, IRON); for (let i = 1; i < k; i++) { const w = w0 + ((w1 - w0) * i) / k; s.box(x - 0.012, y0, w - 0.012, x + 0.012, y1 + 0.22, w + 0.012, IRON) } if (!small) for (const [w, y] of [[(w0 + w1) / 2 - 0.28, y0 + 0.55], [(w0 + w1) / 2 + 0.28, y0 + 0.55]]) s.tube(Array.from({ length: 11 }, (_, i): P3 => { const a = (i / 10) * Math.PI * 2; return [x, y + Math.sin(a) * 0.24, w + Math.cos(a) * 0.24] }), 0.014, IRON, 4) })
  // The fence: a low wall in steps, bars with points, posts of granite.
  const { from, to, w, wall: low, high, gate: small_ } = FENCE, posts = [from, 91.5, 97.6, 103.7, 109.6, small_ - 1.25, small_ + 1.25, to]; for (let i = 0; i + 1 < posts.length; i++) {
    const [a, b] = [posts[i], posts[i + 1]], y = outside((a + b) / 2), way = b - a < 3, foot = y + (way ? 0.1 : low); if (!way) s.box(a, DEEP, w - 0.2, b, foot - 0.12, w + 0.2, BLOCKS, 'b').box(a, foot - 0.12, w - 0.25, b, foot, w + 0.25, GRANITE)
    for (const v of [foot + 0.1, foot + 0.55, y + high - 0.18]) s.box(a + 0.2, v - 0.022, w - 0.022, b - 0.2, v + 0.022, w + 0.022, IRON); along(a + 0.2, b - 0.2, 0.14, (u, k) => { const t = y + high + (way ? 0.25 * Math.sin((Math.PI * (u - a)) / (b - a)) : 0); s.box(u - 0.012, foot, w - 0.012, u + 0.012, t, w + 0.012, IRON, 'tb'); if (!small && k % 2 === 0) s.lathe([[0.032, t], [0, t + 0.14]], 4, IRON, u, w) })
  }
  for (const u of posts) { const y = outside(u); s.box(u - 0.24, DEEP, w - 0.24, u + 0.24, y + high - 0.1, w + 0.24, GRANITE, 'b').box(u - 0.31, y + high - 0.1, w - 0.31, u + 0.31, y + high + 0.06, w + 0.31, GRANITE); const tip: P3 = [u, y + high + 0.32, w], q = ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as Spot[]).map(([i, j]): P3 => [u + i * 0.26, y + high + 0.06, w + j * 0.26]); q.forEach((p, i) => s.flat([p, q[(i + 1) % 4], tip], GRANITE)) }
}

/** The white wing: smooth walls with narrow strips of glass, one square window, a storey of pale glass set back under a roof of grey metal. */
export const WING = { glass: 20.6, roof: 22.9, back: 1.6 } as const
function wing(s: Shape) {
  const low = HOUSES.low, high = HOUSES.wing, a = low.ring as Spot[], b = high.ring as Spot[]; let l = wall(s, a[0], a[1]); const strips = (us: readonly (readonly [number, number, number, number])[]) => us.map((h) => [...h]), g = (hs: number[][]) => hs.forEach((h) => { reveal(s, h, 0, 0.22, WHITE); quad(s, h[0], h[1], h[2], h[3], -0.22, GLASS); if (h[1] - h[0] > 0.8 && !small) for (let v = h[2] + 1.5; v < h[3] - 0.5; v += 1.5) s.box(h[0], v - 0.03, -0.22, h[1], v + 0.03, -0.16, METAL, 'k') })
  let hs = strips([[1.4, 2, 2.2, 12.6], [3.1, 3.7, 2.2, 12.6], [5.6, 8.8, 2.1, 5.2]]); plain(s, 0, l, DEEP, low.eaves, hs, WHITE); g(hs)
  l = wall(s, b[0], b[1]); hs = strips([[1.2, 1.75, 2.6, 16.2], [6.6, 7.15, 2.6, 16.2], [9.4, 12.3, 8.6, 11.5], [15.2, 15.75, 2.6, 16.2], [20.4, 20.95, 2.6, 16.2], [22.1, 22.65, 2.6, 16.2], [10.1, 13.6, 2.4, 5]]); plain(s, 0, l, DEEP, high.eaves, hs, WHITE); g(hs)
  l = wall(s, b[1], b[2]); quad(s, 0, l, DEEP, high.eaves, 0, WHITE); l = wall(s, b[2], b[3]); quad(s, 0, l, 0, high.eaves, 0, WHITE); l = wall(s, b[3], b[0]); quad(s, 0, l, low.eaves - 0.2, high.eaves, 0, WHITE); l = wall(s, a[2], a[3]); quad(s, 0, l, 0, low.eaves, 0, WHITE); l = wall(s, a[3], a[0]); quad(s, 0, l, DEEP, low.eaves, 0, WHITE)
  on(s, 0, 0); const flat = (r: Spot[], v: number) => { s.flat(r.map(([u, w]): P3 => [u, v, w]), METAL); run(s, r, [[0, v - 0.05], [0.04, v], [0.04, v + 0.16], [-0.3, v + 0.18], [-0.3, v - 0.02]], WHITE) }; flat(a, low.eaves); flat(b, high.eaves)
  const { glass, roof, back } = WING, [x0, x1, y0, y1] = [90.6, 113.2, -64.5, -58.2 - back], up: Spot[] = [[x0, y1], [x1, y1], [x1, y0], [x0, y0]]; up.forEach((p, i) => { const m = wall(s, p, up[(i + 1) % 4]); quad(s, 0, m, high.eaves, glass, 0, GLASS); along(0, m, 1.25, (u) => s.box(u - 0.03, high.eaves, 0, u + 0.03, glass, 0.06, METAL, 'ktb')); s.box(0, glass - 0.12, 0, m, glass + 0.06, 0.25, METAL, 'k') }); on(s, 0, 0); const n = fine(8), bow = Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n; return [y1 + 0.3 + (y0 - y1 - 0.3) * t, glass + 0.06 + (roof - glass) * Math.sin(Math.PI * (0.08 + 0.46 * t))] })
  for (let i = 0; i < n; i++) { const [p, q] = [bow[i], bow[i + 1]]; s.flat([[x0 - 0.3, p[1], p[0]], [x1 + 0.3, p[1], p[0]], [x1 + 0.3, q[1], q[0]], [x0 - 0.3, q[1], q[0]]], METAL); for (const [x, e] of [[x0 - 0.3, -1], [x1 + 0.3, 1]]) { const r: P3[] = [[x, glass, p[0]], [x, glass, q[0]], [x, q[1], q[0]], [x, p[1], p[0]]]; s.flat(e > 0 ? r : r.reverse(), METAL) } } s.flat([[x1 + 0.3, glass, y0], [x0 - 0.3, glass, y0], [x0 - 0.3, bow[n][1], y0], [x1 + 0.3, bow[n][1], y0]], METAL)
}
export function garden(s: Shape, ground: Ground) { side(s); pots(s, ground); gate(s); wing(s); on(s, 0, 0) }
