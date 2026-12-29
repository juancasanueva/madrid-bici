/** San Isidro on the Calle de la Colegiata: the ochre house of its chapels, with a room that hangs out over the pavement behind a tall grille, the high house with a door, the wing behind the choir; and over them the chapel with eight sides under a point of slate. The street climbs a metre and a half along it. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { along, quad } from '../cortes/plan'
import { opened, own } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { framed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { CLAY, light, PIPE, studded } from '../villa/brickwork'
import { arm } from '../villa/plan'
import { COPPER, DARK, EDGE, eight, EIGHTS, GRANITE, HOUSED, IRON, LEAD, LOW, MORTAR, OAK, OCHRE, octagon, on, PALE, RIB, SHADED, SLATE, SMOOTH, wall, WOOD, WORN, ZINC } from './plan'
import { CHAPEL, CHAPELS, EIGHT, LOW_END, SIDE } from './places'

const [WEST, EAST, FAR, END] = SIDE, LONG = Math.hypot(EAST[0] - WEST[0], EAST[1] - WEST[1])
/** How high the pavement lies at the wall, over that of the Calle de Toledo, so many metres from its western end. */
export const slope = (t: number) => 0.54 + 0.0402 * t
/** A place on that wall, or so far behind it. */
const spot = (t: number, back = 0): Spot => { const k = t / LONG, [x, y] = [(EAST[0] - WEST[0]) / LONG, (EAST[1] - WEST[1]) / LONG]; return [WEST[0] + (EAST[0] - WEST[0]) * k - y * back, WEST[1] + (EAST[1] - WEST[1]) * k + x * back] }
/** On the wall itself: u counts from its eastern end, which is the left one as one sees it from the street. */
const street = (s: Shape, out = 0) => { const [x, z] = spot(0, -out), [p, q] = spot(LONG, -out); wall(s, [p, q], [x, z]) }
const T = (t: number) => LONG - t, hole = (t: number, half: number, v0: number, v1: number) => [T(t) - half, T(t) + half, v0, v1]
/** The lanterns on the high house. */
export const LIT = [21, 40].map((t) => ({ t, v: slope(t) + 4.3 })), lit = (t: number, out: number) => spot(t, -out)

/** The foot of granite, which climbs with the street. */
function foot(s: Shape, t0: number, t1: number, out: number, high = 0.85) {
  const p = (t: number, y: number, w = out): P3 => [T(t), slope(t) + y, w]
  s.flat([p(t1, -0.6), p(t0, -0.6), p(t0, high), p(t1, high)], GRANITE).flat([p(t1, high), p(t0, high), p(t0, high + 0.05, 0), p(t1, high + 0.05, 0)], SMOOTH)
}
const caged = (s: Shape, h: number[], seed: number) => { light(s, h, seed, { bars: true, deep: 0.35, cols: 2, stone: SHADED }); if (!small) for (let v = h[2] + 0.22; v < h[3]; v += 0.24) s.box(h[0] - 0.04, v - 0.012, 0.03, h[1] + 0.04, v + 0.012, 0.055, IRON, 'k') }
const pipe = (s: Shape, t: number, top: number) => s.tube([[T(t), slope(t) + 0.2, 0.09], [T(t), top - 0.4, 0.09], [T(t), top - 0.1, 0.2]], 0.055, PIPE, 6)

function low(s: Shape) {
  street(s); const top = HOUSED.low, under = [hole(12.1, 0.52, 1.95, 3.2), hole(13.9, 0.52, 1.95, 3.2), hole(17, 0.52, 2, 3.25), hole(3.15, 0.32, 1.75, 2.35), hole(9.8, 0.32, 1.85, 2.45), hole(0.95, 0.32, 3.45, 4.2)], over = [hole(12.1, 0.5, 4.2, 5.55), hole(13.9, 0.5, 4.2, 5.55), hole(17, 0.5, 4.2, 5.55), hole(0.95, 0.32, 4.95, 5.6)]
  plain(s, T(LOW_END), LONG, 0, 3.7, [...under.slice(0, 5), [under[5][0], under[5][1], under[5][2], 3.7]], WORN); plain(s, T(LOW_END), LONG, 3.7, top, [...over, [under[5][0], under[5][1], 3.7, under[5][3]]], OCHRE)
  for (const [i, h] of [...under, ...over].entries()) caged(s, h, own(101, i)); foot(s, 0, LOW_END, 0.07)
  run(s, [[T(LOW_END), 0], [LONG, 0]], [[0, top - 0.95], [0.06, top - 0.9], [0.06, top - 0.78], [0.02, top - 0.74], [0.02, top - 0.42], [0.1, top - 0.34], [0.12, top - 0.2], [0.34, top - 0.08], [0.38, top + 0.04], [-0.3, top + 0.1]], EDGE, false)
  for (const t of [2.35, 11.2, 15.6]) pipe(s, t, top)
  // Where the plaster has come off.
  for (const [i, [t, v, r]] of [[1.6, 2.1, 0.5], [4.7, 2, 0.42], [8.2, 1.55, 0.5], [10.6, 2.15, 0.62], [12.9, 1.75, 0.34], [15.1, 2.4, 0.55], [18.6, 2.1, 0.7], [19.4, 3.3, 0.3]].entries()) { const n = 9, line = Array.from({ length: n }, (_, k): P3 => { const a = (k / n) * Math.PI * 2, d = r * (0.55 + own(i, k) * 0.45); return [T(t) + Math.cos(a) * d * 1.3, v + Math.sin(a) * d * 0.6, 0.008] }); s.flat(line, MORTAR) }
  // A cellar's grating in the foot.
  s.box(T(6.6) - 0.85, slope(6.6) - 0.1, 0, T(6.6) + 0.85, slope(6.6) + 1.12, 0.09, SMOOTH, 'kb'); quad(s, T(6.6) - 0.55, T(6.6) + 0.55, slope(6.6) + 0.12, slope(6.6) + 0.66, 0.095, DARK); for (const v of [0.2, 0.34, 0.48, 0.6]) s.box(T(6.6) - 0.55, slope(6.6) + v - 0.02, 0.09, T(6.6) + 0.55, slope(6.6) + v + 0.02, 0.12, IRON, 'k')
  // The room that hangs out: plaster on a curved foot, a roof of lead, in its middle the tall grille on struts under a little roof of its own.
  const [b0, b1, c, half, out, v0, v1] = [T(10.9), T(2.6), T(6.62), 0.9, 0.95, 2.86, 4.6]
  for (const [a, b, e] of [[b0, c - half, -1], [c + half, b1, 1]]) {
    s.box(a, v0, 0, b, v1, out, OCHRE, 'kbt').box(a - (e < 0 ? 0.06 : 0), v0 - 0.02, 0, b + (e > 0 ? 0.06 : 0), v0 + 0.1, out + 0.07, EDGE, 'k'); slab(s, [[0, v0 - 0.62], [0.12, v0 - 0.6], [0.42, v0 - 0.46], [0.72, v0 - 0.24], [out - 0.08, v0], [0, v0]], a + 0.02, b - 0.02, OCHRE, true)
    // Lead that slopes down to the street and to its end.
    const q = e < 0 ? a : b, n = e < 0 ? b : a, p = (u: number, y: number, w: number): P3 => [u, y, w], rim = v1 + 0.04, crown = v1 + 0.62, by = e * 0.12
    s.box(Math.min(a, b) - (e < 0 ? 0.12 : 0), v1 - 0.08, 0, Math.max(a, b) + (e > 0 ? 0.12 : 0), rim, out + 0.13, EDGE, 'k')
    if (e < 0) s.flat([p(q + by, rim, out + 0.13), p(n, rim, out + 0.13), p(n, crown, 0), p(q + 0.75, crown, 0)], ZINC).flat([p(q + by, rim, 0), p(q + by, rim, out + 0.13), p(q + 0.75, crown, 0)], ZINC); else s.flat([p(n, rim, out + 0.13), p(q + by, rim, out + 0.13), p(q - 0.75, crown, 0), p(n, crown, 0)], ZINC).flat([p(q + by, rim, out + 0.13), p(q + by, rim, 0), p(q - 0.75, crown, 0)], ZINC)
    if (!small) along(Math.min(a, b) + 0.4, Math.max(a, b) - 0.4, 0.6, (u) => s.bar([u, rim + 0.02, out + 0.1], [u, crown, 0.02], 0.04, 0.03, RIB))
  }
  const high = 5.12, d = out + 0.1; s.box(c - half, v0 + 0.1, 0, c + half, high, out - 0.25, DARK, 'kbt').box(c - half, v0 - 0.06, 0, c + half, v0 + 0.06, d, IRON, 'k'); for (const e of [-1, 1]) s.box(c + e * half - 0.06, v0, 0, c + e * half + 0.06, high, out, EDGE, 'k')
  along(c - half, c + half, 0.155, (u) => { s.box(u - 0.018, v0, d - 0.018, u + 0.018, high, d + 0.018, IRON, 'tb'); if (!small) for (const v of [0.35, 1.05, 1.75]) s.lathe([[0.018, v0 + v - 0.12], [0.036, v0 + v], [0.018, v0 + v + 0.12]], 5, IRON, u, d) }); for (const v of [0.7, 1.4]) s.box(c - half, v0 + v - 0.02, d - 0.03, c + half, v0 + v + 0.02, d + 0.03, IRON, '')
  for (const e of [-1, 1]) along(0.1, d, 0.2, (w) => s.box(c + e * half - 0.016, v0, w - 0.016, c + e * half + 0.016, high, w + 0.016, IRON, 'tb'))
  s.box(c - half - 0.12, high, 0, c + half + 0.12, high + 0.2, d + 0.12, EDGE, 'k'); const r = d + 0.24, x = half + 0.24, y = high + 0.2; s.flat([[c - x, y, r], [c + x, y, r], [c, y + 0.62, 0]], ZINC).flat([[c - x, y, 0], [c - x, y, r], [c, y + 0.62, 0]], ZINC).flat([[c + x, y, r], [c + x, y, 0], [c, y + 0.62, 0]], ZINC)
  for (const u of [-0.8, -0.27, 0.27, 0.8]) s.tube([[c + u, v0 - 0.02, d - 0.1], [c + u * 1.02, v0 - 0.5, 0.3], [c + u * 1.04, v0 - 0.72, 0.02]], 0.022, IRON, 5)
  const [e0, e1] = [WEST, [CHAPELS[0][0], WEST[1] + 0.7] as Spot], l = wall(s, e0, e1); s.flat([[0, 0, 0], [l, 0, 0], [l, LOW[0] - 0.8, 0], [0, top, 0]], OCHRE); street(s)
  // A gate of iron at the western end.
  if (!small) along(T(2.2), LONG, 0.13, (u) => s.box(u - 0.011, slope(0), 0.3, u + 0.011, slope(0) + 2.15, 0.322, IRON, 'tb')); for (const v of [0.3, 1.2, 2]) s.box(T(2.2), slope(1) + v, 0.29, LONG, slope(1) + v + 0.05, 0.33, IRON, 'k')
}

function high(s: Shape) {
  const top = HOUSED.high, out = 0.22; street(s, out); const from = T(LONG), to = T(LOW_END), door = hole(22.6, 0.92, 1.35, 4), rows = [...[23.6, 28.3, 33.9, 38.7].map((t) => hole(t, 0.42, 5.75, 6.5)), ...[23.2, 29, 34.6, 39.1].map((t) => hole(t, 0.52, 7.7, 9.1))]
  plain(s, from, to, 0, 4.95, [door], WORN); plain(s, from, to, 4.95, top, rows, OCHRE); for (const [i, h] of rows.entries()) light(s, h, own(107, i), { deep: 0.3, bars: i < 4, cols: 2, stone: EDGE })
  foot(s, LOW_END, 21.3, 0.07); foot(s, 23.9, LONG, 0.07)
  // Flat pillars, a belt, the cornice.
  for (const t of [20.98, 25.9, 31.2, 36.5, 41.05]) s.box(T(t) - 0.38, 0, 0, T(t) + 0.38, top - 0.7, 0.06, EDGE, 'kb'); s.box(from, 4.95, 0, to, 5.16, 0.09, EDGE, 'k')
  run(s, [[from, 0], [to, 0]], [[0, top - 0.8], [0.08, top - 0.74], [0.08, top - 0.44], [0.2, top - 0.34], [0.24, top - 0.16], [0.42, top - 0.04], [0.46, top + 0.08], [-0.2, top + 0.12]], EDGE, false)
  // The door, up a step, in a flat frame under a ledge.
  studded(s, door, -0.42, OAK); s.flat([[door[0], 1.35, 0.16], [door[1], 1.35, 0.16], [door[1], 1.35, -0.42], [door[0], 1.35, -0.42]], SMOOTH); reveal(s, door, 0, 0.42, SHADED)
  framed(s, door, 0, 0.42, 0.12, SMOOTH); s.box(door[0] - 0.42, door[3] + 0.42, 0, door[1] + 0.42, door[3] + 0.6, 0.1, SMOOTH, 'k').box(door[0] - 0.62, door[3] + 0.6, 0, door[1] + 0.62, door[3] + 0.8, 0.36, SMOOTH, 'k').box(door[0] - 0.4, 0.8, 0, door[1] + 0.4, 1.35, 0.34, SMOOTH, 'kb')
  pipe(s, 25.35, top); pipe(s, 41.25, top); for (const { t, v } of LIT) arm(s, T(t), v, 0)
  // Its western end looks over the low house.
  const a = spot(LOW_END, -out), b: Spot = [CHAPELS[0][0], spot(LOW_END)[1]], l = wall(s, a, b); s.flat([[0, 3, 0], [l, 3, 0], [l, top + 1.5, 0], [0, top, 0]], OCHRE)
}
/** Tiles between two lines that are not alike long: every row runs from the eaves a–b up to its place on d–c. */
function fanned(s: Shape, a: P3, b: P3, c: P3, d: P3) {
  const mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (small ? 0.6 : 0.29)), form: Spot[] = small ? [[0, 0], [0.4, 0.09], [0.8, 0]] : [[0, 0], [0.14, 0.055], [0.38, 0.085], [0.62, 0.055], [0.76, 0]]
  for (let i = 0; i < n; i++) {
    const k = own(i, a[0]), aged = own(i * 3, a[2]), tone = CLAY.tone.map((x, j) => x * (0.72 + k * 0.5) * (1 - aged * aged * 0.42) + [0.14, 0.125, 0.09][j] * aged * aged * 0.42) as [number, number, number], row = [...form, [1, 0]].map(([t, h]): [P3, P3] => { const q = (i + t) / n, up = (p: P3): P3 => [p[0], p[1] + h, p[2]]; return [up(mix(a, b, q)), up(mix(d, c, q))] })
    for (let j = 0; j + 1 < row.length; j++) s.flat([row[j][0], row[j + 1][0], row[j + 1][1], row[j][1]], { tone, feel: CLAY.feel })
  }
}
/** Old tiles over all three parts, up to the walls of the church behind them. */
function roofs(s: Shape) {
  const [u, w0, , w1] = CHAPELS[0], p = ([x, z]: Spot, y: number): P3 => [x, y, z], { low: l, high: h, wing: g } = HOUSED; on(s, 0, 0)
  fanned(s, p(spot(LOW_END, 0.25), l + 0.06), p(spot(0, 0.25), l + 0.06), [u, LOW[0] - 0.8, w1 - 5.6], [u, LOW[0] - 0.8, w0 + 0.4])
  fanned(s, p(spot(LONG, -0.5), h + 0.06), p(spot(LOW_END - 0.2, -0.5), h + 0.06), [-15.6, h + 1.5, w0 + 0.6], [-15.6, h + 0.3, EAST[1] + 0.2])
  fanned(s, p(FAR, g + 0.04), p([EAST[0] - 0.4, EAST[1]], g + 0.04), [-9, g + 2, -56], [-6.9, g + 1.6, -71.9]); fanned(s, p([END[0] - 0.3, END[1]], g + 0.04), p([FAR[0] - 0.3, FAR[1]], g + 0.04), [-6.9, g + 1.6, -71.9], [-2.6, g + 1.6, -83.5]); fanned(s, [-3.6, g + 0.04, -66.2], [1.2, g + 0.04, -82.4], [-2.6, g + 1.6, -83.5], [-6.9, g + 1.6, -71.9]); s.flat([[-9, g + 2, -56], [-9, g + 0.04, -66], [-3.6, g + 0.04, -66.2], [-6.9, g + 1.6, -71.9]], SLATE)
}
/** The wing behind the choir, on to the Calle del Duque de Alba. */
function wing(s: Shape) {
  const top = HOUSED.wing, trim = (l: number) => run(s, [[0, 0], [l, 0]], [[0, top - 0.7], [0.08, top - 0.64], [0.08, top - 0.4], [0.26, top - 0.22], [0.3, top - 0.08], [0.42, top + 0.04]], EDGE, false)
  for (const [i, [a, b, windows]] of ([[FAR, EAST, [2.4, 6.2, 10, 13.8, 17.2]], [END, FAR, [2, 5.4, 8.8]]] as [Spot, Spot, number[]][]).entries()) {
    const l = wall(s, a, b), holes = windows.flatMap((u) => [[u - 0.55, u + 0.55, 6.6, 8.6], [u - 0.5, u + 0.5, 3.95, 5.35]]); plain(s, 0, l, 0, top, holes, i ? PALE : OCHRE)
    for (const [k, h] of holes.entries()) light(s, h, own(113 + i, k), { deep: 0.3, bars: k % 2 > 0, cols: 2, stone: EDGE, rail: !(k % 2) && !!i }); trim(l); s.box(0, 1, 0, l, 3.3 + i * 0.55, 0.06, GRANITE, 'kblr').box(0, 5.8, 0, l, 5.98, 0.07, EDGE, 'k')
  }
  for (const [a, b] of [[[-3.9, -66.31], [0.94, -82.42]], [[0.94, -82.42], END], [[-9, -65.9], [-3.9, -66.31]]] as [Spot, Spot][]) { const l = wall(s, a, b); quad(s, 0, l, 0, top, 0, PALE) }
}

/** The chapel's octagon: a wide course of ochre with a window on every side, a small one between scrolls, a point of slate with little gables at its foot, a ball of copper and a cross. */
function chapel(s: Shape) {
  const far = EIGHT * Math.cos(Math.PI / 8), half = EIGHT * Math.sin(Math.PI / 8), { cornice: [c0, c1], second: [t0, t1], cone, ball, cross: point } = EIGHTS, up = 2.15, mini = up * Math.tan(Math.PI / 8), [u, w] = CHAPEL
  eight(s, CHAPEL, far, (k) => {
    const h = [-0.55, 0.55, 10.55, 11.95]; plain(s, -half, half, 5.5, c0, [h], OCHRE); opened(s, h, 0.3, own(121, k), EDGE, WOOD, 2, [0.5]); framed(s, h, 0, 0.2, 0.07, EDGE, 0.12)
    for (const e of [-1, 1]) s.box(e * (half - 0.26) - 0.26, 5.5, 0, e * (half - 0.26) + 0.26, c0, 0.09, EDGE, 'kbt'); s.box(-half + 0.5, 12.7, 0, half - 0.5, 12.78, 0.05, EDGE, 'k').box(-half + 0.5, 9.7, 0, half - 0.5, 9.85, 0.07, EDGE, 'k')
  })
  on(s, u, w); run(s, octagon(far), [[0, c0 - 0.1], [0.12, c0 - 0.04], [0.14, c0 + 0.18], [0.36, c0 + 0.36], [0.4, c1 - 0.1], [0.52, c1], [-0.9, c1 + 0.3]], EDGE); lid(s, octagon(far - 0.6), c1 + 0.28, SHADED)
  eight(s, CHAPEL, up, (k) => { const h = [-0.36, 0.36, 15.3, 16.35]; plain(s, -mini, mini, c1, t0, [h], OCHRE); opened(s, h, 0.2, own(123, k), EDGE, WOOD, 1, [0.5]); framed(s, h, 0, 0.12, 0.05, EDGE) })
  eight(s, CHAPEL, up / Math.cos(Math.PI / 8), () => { slab(s, [[-0.15, c1], [1.02, c1], [1.1, c1 + 0.34], [0.92, c1 + 0.62], [0.6, c1 + 0.7], [0.36, c1 + 1.05], [0.28, c1 + 1.7], [0.36, c1 + 2.05], [0.2, t0 - 0.05], [-0.15, t0 - 0.05]], -0.2, 0.2, EDGE, true) }, Math.PI / 8)
  on(s, u, w); run(s, octagon(up), [[0, t0 - 0.16], [0.16, t0 - 0.1], [0.18, t0 + 0.08], [0.42, t0 + 0.26], [0.48, t1 - 0.08], [0.4, t1], [-0.9, t1 + 0.12]], EDGE)
  // The point: slate, flared at its foot, ribs on the edges; a small window of lead on every other side.
  const rim = octagon(1), rows: Spot[] = [[1.42, t1 + 0.08], [1.14, t1 + 0.5], [0.98, t1 + 1.3], [0.52, cone]], at = ([x, z]: Spot, [r, y]: Spot): P3 => [x * r, y, z * r]
  rim.forEach((a, i) => { const b = rim[(i + 1) % 8]; for (let j = 0; j + 1 < rows.length; j++) { s.flat([at(a, rows[j]), at(b, rows[j]), at(b, rows[j + 1]), at(a, rows[j + 1])], SLATE); s.bar(at(a, rows[j]), at(a, rows[j + 1]), 0.1, 0.05, RIB) } })
  eight(s, CHAPEL, 1.12, (k) => { if (k % 2) return; s.box(-0.17, t1 + 0.42, -0.2, 0.17, t1 + 0.95, 0.1, LEAD, 'kb'); quad(s, -0.09, 0.09, t1 + 0.5, t1 + 0.88, 0.11, DARK); s.flat([[-0.24, t1 + 0.95, 0.14], [0.24, t1 + 0.95, 0.14], [0, t1 + 1.2, 0.14]], LEAD).flat([[0.24, t1 + 0.95, 0.14], [0.24, t1 + 0.95, -0.25], [0, t1 + 1.2, -0.25], [0, t1 + 1.2, 0.14]], LEAD).flat([[-0.24, t1 + 0.95, -0.25], [-0.24, t1 + 0.95, 0.14], [0, t1 + 1.2, 0.14], [0, t1 + 1.2, -0.25]], LEAD) })
  on(s, u, w); run(s, octagon(0.5), [[0.02, cone - 0.12], [0.16, cone], [0.18, cone + 0.2], [0.02, cone + 0.3], [-0.12, cone + 0.7], [-0.3, cone + 1.05], [-0.4, cone + 1.3]], LEAD)
  s.lathe(Array.from({ length: 9 }, (_, i): Spot => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 0.34, ball + Math.sin(a) * 0.34] }), small ? 8 : 14, COPPER); cross(s, ball + 0.34, point, 0.42, false)
}
export function side(s: Shape) { low(s); high(s); wing(s); roofs(s); chapel(s) }
