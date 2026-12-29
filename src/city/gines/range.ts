/** What stands behind the fronts of San Ginés: the long house of brick and flint on the plazuela, the ochre houses along the Pasadizo de San Ginés, and over their roofs the nave, the arms and the crossing of the church with its spike of slate. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { fields } from '../descalzas/plan'
import { GOLD, LEAD, SLATE } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { plain, reveal } from '../oriente/opera/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { chimney, CLAY, light, shrunk, studded, tiled } from '../villa/brickwork'
import { slope } from '../villa/far'
import { arm } from '../villa/plan'
import { HOUSES, type Name } from './places'
import { ball, block, both, BRICK, caged, CREAM, DEEP, fan, footed, GRANITE, iron, OAK, OCHRE, OLD, on, perch, RED, wall } from './plan'

/** The windows of the long house, how far along it: those under its eaves and those below them, the narrow ones marked by how wide they are; its balcony over the door, how high that lies, the door's middle. */
const UPPER = [[0.5, 0.3], [2, 0.6], [4.65, 0.6], [10.3, 0.6], [13.3, 0.6], [16.4, 0.6], [19.6, 0.6], [22.8, 0.6], [25.9, 0.6]] as const, LOWER = [[0.5, 0.3], [2, 0.6], [4.65, 0.6], [10.1, 0.6], [13.1, 0.6], [16.1, 0.6], [17.65, 0.3], [19.3, 0.6], [22.5, 0.6], [25.6, 0.6]] as const
export const DOOR = { s: 7.25, half: 1.2, sill: 1.86, spring: 5.75, balcony: 11 } as const
/** The crossing over all: its eaves, where its slopes end, the foot and the point of its spike, the ball, the tip of the cross. */
export const SPIKE = { eaves: 25.7, slopes: 29.4, point: 32.25, ball: 32.5, cross: 35.1 } as const
/** The lantern in the passage: how far along the wall of the ochre house, how high. */
export const PASSAGE = { s: 9.6, v: 5.2 } as const

const ring = (n: Name) => HOUSES[n].ring as Spot[]
/** Slopes of tiles on all sides of a house up to a ridge or a point; ends: how far in from its sides, front, right, back, left, the slopes meet. */
function hipped(s: Shape, line: Spot[], v: number, rise: number, by: number[], out = 0.45, near = false) {
  on(s, 0, 0); const foot = shrunk(line, line.map(() => -out)), top = shrunk(line, by), p = (q: Spot, y: number): P3 => [q[0], y, q[1]], put = near ? tiled : slope
  line.forEach((_, i) => { const j = (i + 1) % line.length, [a, b, c, d] = [p(foot[i], v), p(foot[j], v), p(top[j], v + rise), p(top[i], v + rise)]; put(s, a, b, c, d); s.bar([a[0], v + 0.05, a[2]], [d[0], v + rise + 0.05, d[2]], 0.2, 0.13, CLAY); if (Math.hypot(c[0] - d[0], c[2] - d[2]) > 0.4) s.bar([d[0], v + rise + 0.05, d[2]], [c[0], v + rise + 0.05, c[2]], 0.22, 0.14, CLAY) })
  s.flat(top.map((q) => p(q, v + rise)), CLAY)
}
/** Two or three courses of brick that step out under a roof. */
const eaved = (s: Shape, line: Spot[], v: number, what = RED, closed = true) => run(s, line, [[0, v - 0.62], [0.08, v - 0.6], [0.08, v - 0.44], [0.18, v - 0.42], [0.18, v - 0.24], [0.32, v - 0.18], [0.36, v - 0.02], [0, v]], what, closed)

/** The long house on the plazuela: panels of flint between posts of brick, windows in two rows, a door in an arch of cut stones under a balcony. */
function long(s: Shape) {
  const r = ring('range'), top = HOUSES.range.eaves, eaves = top + 0.95, l = wall(s, r[2], r[3]), { s: c, half, sill, spring, balcony: floor } = DOOR
  const high = UPPER.map(([u, h]) => [u - h, u + h, 15, 16.3]), mid = LOWER.map(([u, h]) => [u - h, u + h, 12.1, 13.5]), way = [c - 0.62, c + 0.62, floor + 0.04, 13.4], cage = [1.4, 2.9, 7.35, 8.75], door = [c - half, c + half, sill, spring + half], free = [...high, ...mid, way, cage, [c - 2.6, c + 2.6, 0, 8.6]]
  plain(s, 0, l, DEEP, top, [...high, ...mid, way, cage, door], BRICK); footed(s, 0, l, 3.25, [[c - 2.5, c + 2.5]]); fields(s, 0.25, l - 0.3, 3.5, top - 0.35, free, { pitch: 1, away: 0.3, tooth: 0.13 })
  high.forEach((h, i) => light(s, h, 0.13 + i * 0.29, { deep: 0.3, stone: BRICK, sill: i % 2 === 0 })); mid.forEach((h, i) => light(s, h, 0.41 + i * 0.23, { deep: 0.3, stone: BRICK, bars: i === 2 || i === 5 })); light(s, way, 0.6, { deep: 0.34, stone: BRICK }); perch(s, c, floor, 1.35, 0.7); fan(s, way[0], way[1], way[3], 0.34, 0.08); caged(s, cage, 91, { rim: 0 })
  // The door: rows of stones that are long and short by turns, the wedges of its arch, two leaves with studs.
  const n = small ? 8 : 14, bend = Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * half, spring + Math.sin(a) * half] }), rows = 7, tall = (spring - DEEP) / (rows + 2)
  for (let i = 0; i < n; i++) { const [a, b] = [bend[i], bend[i + 1]]; s.flat([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], spring + half, 0], [a[0], spring + half, 0]], GRANITE); s.flat([[a[0], a[1], -0.45], [b[0], b[1], -0.45], [b[0], b[1], 0], [a[0], a[1], 0]], GRANITE); quad(s, a[0], b[0], spring, Math.max(a[1], b[1]), -0.42, OAK) }
  reveal(s, [door[0], door[1], sill, spring], 0, 0.45, GRANITE); studded(s, [door[0], door[1], sill, spring], -0.42, OAK); both((e) => { for (let i = 0; i < rows + 2; i++) { const far = i % 2 ? 2.35 : 1.95; block(s, c + e * half, c + e * far, DEEP + i * tall + 0.02, DEEP + (i + 1) * tall - 0.02, i % 2 ? 0.2 : 0.14) } })
  const wedges = 9; for (let i = 0; i < wedges; i++) { const [a, b] = [Math.PI * (1 - (i + 0.02) / wedges), Math.PI * (1 - (i + 0.98) / wedges)], far = i % 2 ? 2.1 : 2.55, w = i % 2 ? 0.14 : 0.2, q = (k: number, t: number, out: number): P3 => [c + Math.cos(t) * k, spring + Math.sin(t) * k, out], ps = [[half, a], [half, b], [far, b], [far, a]] as const; s.flat(ps.map(([k, t]) => q(k, t, w)), GRANITE); ps.forEach(([k, t], j) => { const [k1, t1] = ps[(j + 1) % 4]; s.flat([q(k, t, 0), q(k1, t1, 0), q(k1, t1, w), q(k, t, w)], GRANITE) }) }
  s.box(c - 1.7, DEEP, 0, c + 1.7, sill, 0.35, GRANITE, 'kb'); on(s, 0, 0)
  // Behind it the walls that nobody sees from the street, its eaves, a roof with two slopes that ends against the corner house and in a hip.
  const [a, b] = [r[0], r[1]]; quadOf(s, a, b, 12, top); quadOf(s, r[3], a, 12, top); quadOf(s, b, r[2], 12, top); eaved(s, [r[2], r[3], a], eaves, RED, false); on(s, 0, 0); hipped(s, r, eaves, 1.9, [3.1, 0.2, 3.1, 3], 0.5); chimney(s, 9, -46.6, eaves + 0.4, 1.7); chimney(s, -3.4, -48.9, eaves + 0.4, 1.7)
}
const quadOf = (s: Shape, a: Spot, b: Spot, v0: number, v1: number, what: Paint = OLD) => { const l = wall(s, a, b); quad(s, 0, l, v0, v1, 0, what); on(s, 0, 0) }

/** The houses along the passage, plaster the colour of ochre over a foot of granite: two floors, three about the end of the church, a corner of brick. */
function passage(s: Shape) {
  const lane = ring('lane'), apse = ring('apse'), end = ring('end')
  // Beside the stall two floors, windows with green slats behind iron, a small door, a lantern.
  let l = wall(s, lane[5], lane[0]), top = HOUSES.lane.eaves; const cs = [2.1, 5.2, 8.3, 11.4], up = cs.map((c) => [c - 0.55, c + 0.55, 8.9, 11.2]), low = [cs[0], cs[1], cs[3]].map((c) => [c - 0.6, c + 0.6, 3.4, 5.4]), door = [cs[2] - 0.65, cs[2] + 0.65, 1.62, 4.2]
  plain(s, 0, l, DEEP, top - 0.55, [...up, ...low, door], OCHRE); up.forEach((h, i) => { light(s, h, 0.2 + i * 0.27, { rail: true, deep: 0.3, stone: OCHRE }); trim(s, h) }); low.forEach((h, i) => { light(s, h, 0.7 + i * 0.13, { bars: true, deep: 0.3, stone: OCHRE }); trim(s, h) }); footed(s, 0, l, 2.75, [[door[0] - 0.22, door[1] + 0.22]]); reveal(s, door, 0, 0.35, GRANITE); studded(s, door, -0.33, OAK); both((e) => { const x = e < 0 ? door[0] : door[1]; block(s, x, x + e * 0.24, DEEP, 4.44, 0.1) }); block(s, door[0], door[1], 4.2, 4.44, 0.1); s.box(door[0], DEEP, 0, door[1], door[2], 0.06, GRANITE, 'kb'); block(s, 0, l, 7.35, 7.55, 0.07, GRANITE); arm(s, PASSAGE.s + 0.1, PASSAGE.v, 0, 0.95)
  // The wall behind the stall, that over the roof of the neighbour.
  quadOf(s, lane[0], [-14.9, -10.7], DEEP, top, OCHRE); quadOf(s, [-14.9, -10.7], lane[1], 12, top, OCHRE); eaved(s, [lane[5], lane[0], lane[1]], top, OCHRE, false); on(s, 0, 0); for (const [a, b, c, d] of [[[-18.95, -26.4], [-18.25, -10.4], [-13.6, -13.4], [-14, -26.4]], [[-18.25, -10.4], [-7.1, -10.5], [-13.6, -13.4], [-13.6, -13.4]], [[-7.1, -10.5], [-9.4, -26.8], [-14, -26.4], [-13.6, -13.4]]] as Spot[][]) slope(s, [a[0], top, a[1]], [b[0], top, b[1]], [c[0], top + 1.7, c[1]], [d[0], top + 1.7, d[1]])
  // About the apse three floors over the foot, over them only small windows.
  l = wall(s, apse[3], apse[0]); top = HOUSES.apse.eaves; const at = [1.9, 5, 8.1, 10.6], rows = [[4.3, 6.2], [8.6, 10.6], [12.5, 14.1], [15.2, 16.3]], holes = rows.flatMap(([v0, v1], j) => at.map((c) => [c - (j === 3 ? 0.42 : 0.52), c + (j === 3 ? 0.42 : 0.52), v0, v1])); plain(s, 0, l, DEEP, top - 0.55, holes, OCHRE); holes.forEach((h, i) => { light(s, h, 0.11 + i * 0.17, { deep: 0.28, stone: OCHRE, bars: i < 4, rail: i >= 4 && i < 8 }); if (i < 12) trim(s, h) }); footed(s, 0, l, 3.2); block(s, 0, l, 7.35, 7.5, 0.06, GRANITE)
  quadOf(s, apse[0], apse[1], 12, top, OCHRE); quadOf(s, apse[2], apse[3], 12, top, OCHRE); eaved(s, [apse[2], apse[3], apse[0], apse[1]], top, OCHRE, false); hipped(s, apse, top, 1.9, [3.4, 0.2, 3.4, 3.4])
  // The end, brick and flint again, where the passage turns into the plazuela.
  top = HOUSES.end.eaves; for (const [i, many] of [[3, 2], [4, 2]] as const) { const p = wall(s, end[i], end[(i + 1) % 5]), us = Array.from({ length: many }, (_, k) => ((k + 0.5) * p) / many), hs = [[8, 9.9], [11.6, 13.2]].flatMap(([v0, v1]) => us.map((c) => [c - 0.55, c + 0.55, v0, v1])), bars = us.map((c) => [c - 0.6, c + 0.6, 4.6, 6.2]); plain(s, 0, p, DEEP, top - 0.55, [...hs, ...bars], BRICK); footed(s, 0, p, 3.4); hs.forEach((h, k) => light(s, h, 0.3 + k * 0.21, { deep: 0.3, stone: BRICK, rail: k < 2 })); bars.forEach((h, k) => caged(s, h, 95 + k + i, { rim: 0 })); fields(s, 0.5, p - 0.5, 3.7, top - 0.8, [...hs, ...bars], { pitch: 1, away: 0.3, tooth: 0.13 }) }
  on(s, 0, 0); eaved(s, [end[3], end[4], end[0]], top, RED, false); on(s, 0, 0); const tip: Spot = [-12.2, -42.4], o = ([u, w]: Spot): Spot => { const [x, y] = [u - tip[0], w - tip[1]], k = 1 + 0.5 / Math.hypot(x, y); return [tip[0] + x * k, tip[1] + y * k] }, [e0, e3, e4] = [o(end[0]), o(end[3]), o(end[4])], up_: P3 = [tip[0], top + 1.9, tip[1]], p = ([u, w]: Spot): P3 => [u, top, w]
  slope(s, p(e3), p(e4), up_, up_); slope(s, p(e4), p(e0), up_, up_); s.flat([p(e0), p([-10.3, -38.2]), up_], CLAY, true); s.flat([p([-11.2, -44.3]), p(e3), up_], CLAY, true); s.flat([p([-10.3, -38.2]), p([-11.2, -44.3]), up_], CLAY, true)
}
/** A flat frame of pale plaster about a window. */
function trim(s: Shape, [a, b, c, d]: number[]) { for (const [u0, u1, v0, v1] of [[a - 0.16, a, c, d + 0.16], [b, b + 0.16, c, d + 0.16], [a, b, d, d + 0.16]]) block(s, u0, u1, v0, v1, 0.04, CREAM) }

/** The church itself: aisles under leaning roofs, the nave between them, arms to both sides, and over their middle the crossing. */
function church(s: Shape) {
  const [nave, north, arms, mid] = (['nave', 'north', 'arm', 'crossing'] as const).map(ring), high = HOUSES.nave.eaves
  // The nave, its small windows between flat posts, two slopes of tiles up to the gable of the front.
  for (const [a, b] of [[nave[2], nave[3]], [nave[0], nave[1]]]) { const l = wall(s, a, b), hs = [0.2, 0.45, 0.7, 0.92].map((t) => [l * t - 0.75, l * t + 0.75, 16.4, 17.9]); plain(s, 0, l, 12, high, hs, OLD); hs.forEach((h, i) => light(s, h, 0.2 * i, { deep: 0.4, stone: OLD })); if (!small) for (const t of [0.075, 0.325, 0.575, 0.81]) block(s, l * t - 0.3, l * t + 0.3, 12, high - 0.6, 0.14, OLD) }
  quadOf(s, nave[1], nave[2], 12, high); on(s, 0, 0); const tip = 23.2, e = 0.45, x = 23.25, y = 1.3; eaved(s, [nave[0], nave[1]], high, RED, false); on(s, 0, 0); eaved(s, [nave[2], nave[3]], high, RED, false); on(s, 0, 0)
  slope(s, [y, high, -27 + e], [x, high, -27.75 + e], [x, tip, -34.1], [y, tip, -33.3]); slope(s, [x, high, -40.45 - e], [y, high, -39.5 - e], [y, tip, -33.3], [x, tip, -34.1]); s.bar([y, tip + 0.05, -33.3], [x, tip + 0.05, -34.1], 0.26, 0.16, CLAY); s.flat([[x, high - 0.3, -27.75], [x, high - 0.3, -40.45], [x, tip, -34.1]], OLD, true)
  // Aisles and the low house behind the porch: they lean against the nave.
  const rise = (a: Spot, b: Spot, c: Spot, d: Spot, v0: number, v1: number) => slope(s, [a[0], v0, a[1]], [b[0], v0, b[1]], [c[0], v1, c[1]], [d[0], v1, d[1]]); slope(s, [2.4, 12.8, -21.9], [23.9, 12.4, -23.2], [23.9, 13.2, -27.7], [2.4, 14.9, -27]); slope(s, [23.2, 12.4, -45], [1, 12.8, -44.4], [1.2, 14.9, -39.5], [23.2, 13.2, -40.5])
  rise([17.6, -23.1], [2.5, -21.9], [2.5, -18.717], [17.6, -19.4], 13, 14.6); rise([-7.4, -15.5], [17.6, -15.9], [17.6, -19.4], [-4.5, -18.4], 13, 14.6); rise([2.5, -21.9], [-7.6, -20.8], [-4.5, -18.4], [2.5, -18.717], 13, 14.6); rise([-7.6, -20.8], [-7.4, -15.5], [-4.5, -18.4], [-4.5, -18.4], 13, 14.6)
  // The arms: cream plaster, one window high up at their end, hips of tiles.
  for (const [r, i, by] of [[north, 0, [3.2, 6, 0.2, 6]], [arms, 2, [0.2, 6, 2.7, 6]]] as [Spot[], number, number[]][]) { const top = HOUSES.north.eaves; r.forEach((a, k) => { const l = wall(s, a, r[(k + 1) % 4]), h = [l / 2 - 0.95, l / 2 + 0.95, 17, 19.2]; plain(s, 0, l, 12, top, k === i ? [h] : [], CREAM); if (k === i) { light(s, h, 0.5, { deep: 0.4, stone: CREAM }); fan(s, h[0], h[1], h[3], 0.4, 0.05) } }); on(s, 0, 0); eaved(s, r, top, CREAM); hipped(s, r, top, 2.4, [by[0], 5.6, by[2], 5.6]) }
  // The crossing: a square tower of cream plaster, four slopes, a spike of slate with a ball and a cross.
  const { eaves, slopes, point, ball: up, cross } = SPIKE, [u, w] = [mid.reduce((a, p) => a + p[0], 0) / 4, mid.reduce((a, p) => a + p[1], 0) / 4]; mid.forEach((a, k) => { const l = wall(s, a, mid[(k + 1) % 4]), h = [l / 2 - 0.85, l / 2 + 0.85, 22.6, 24.4]; plain(s, 0, l, 12, eaves, k % 2 ? [] : [h], CREAM); if (k % 2 === 0) light(s, h, 0.3 + k, { deep: 0.4, stone: CREAM }); both((e) => { const c = e < 0 ? 0.35 : l - 0.35; block(s, c - 0.35, c + 0.35, 19, eaves - 0.62, 0.08, CREAM) }) })
  on(s, 0, 0); eaved(s, mid, eaves, CREAM); hipped(s, mid, eaves, slopes - eaves, [5.2, 5.2, 5.2, 5.2]); s.lathe([[0.95, slopes - 0.35], [0.8, slopes - 0.1], [0.42, slopes + 0.35], [0.05, point]], small ? 8 : 12, SLATE, u, w); s.lathe([[1, slopes - 0.4], [1.05, slopes - 0.3], [0.8, slopes - 0.1]], small ? 8 : 12, LEAD, u, w); ball(s, u, up, w, 0.27, GOLD); iron(s, u, up + 0.2, w, cross - up - 0.2)
}
export function range(s: Shape) { long(s); passage(s); church(s); on(s, 0, 0) }
