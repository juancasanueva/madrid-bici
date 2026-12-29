/** What lies behind the front of the Descalzas: the wall along the lane with its fields of plaster the colour of sand, the cloister with its well, the houses round their courts, all under tiles; and the kitchen garden in the middle of the city, which one sees from the air only. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { brim, DARK, pipe } from '../encarnacion/plan'
import { opened, own } from '../espana/houses/plan'
import { grown, lid, run } from '../espana/mould'
import { clipped, hedge, LAUREL, leaf, YEW } from '../leafy'
import { reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { CLAY, light, RUBBLE, tiled } from '../villa/brickwork'
import { gabled as roof, slope } from '../villa/far'
import { arm } from '../villa/plan'
import { at, BED, BEDS, HEDGE, HOUSES, ISLE, POOL, WIDE, type Name, type Part } from './places'
import { BASE, BLOCKS, block, BRICK, bricks, EAVES, fields, GRANITE, on, ORANGE, RED, wall } from './plan'

export type Ground = (u: number, w: number) => number
const part = (name: Name): Part => HOUSES[name], mid = (a: Spot, b: Spot, t = 0.5): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** How high the wall by the plaza rises over the roof behind it: its shoulders, its point. */
export const STEP = { shoulder: 12.15, tip: 13.1, at: -4.8 }
/** The lantern on the lane: how far down it, how high. */
export const LAMP = [-1.5, 5.7] as const, REACH = 0.95

/** The outer and the inner slope of a roof that runs round a court, and the walls of that. */
function around(s: Shape, name: Name, ridge: number, fine: (i: number) => boolean, court: (l: number) => void) {
  const { ring, court: yard = [], eaves } = part(name), outer = grown(ring, 0.42), inner = [...yard].reverse(), near = ring.map((p) => inner.reduce((q, x) => (Math.hypot(x[0] - p[0], x[1] - p[1]) < Math.hypot(q[0] - p[0], q[1] - p[1]) ? x : q))), top = ring.map((p, i) => mid(p, near[i])), centre = mid(inner[0], inner[2]), into = near.map(([u, w]): Spot => [u + Math.sign(centre[0] - u) * 0.4, w + Math.sign(centre[1] - w) * 0.4])
  on(s, 0, 0); ring.forEach((_, i) => { const j = (i + 1) % ring.length, p = ([u, w]: Spot, v: number): P3 => [u, v, w]; (fine(i) ? tiled : slope)(s, p(outer[i], eaves - 0.05), p(outer[j], eaves - 0.05), p(top[j], ridge), p(top[i], ridge)); slope(s, p(into[j], eaves - 0.05), p(into[i], eaves - 0.05), p(top[i], ridge), p(top[j], ridge)); s.bar(p(top[i], ridge + 0.04), p(top[j], ridge + 0.04), 0.24, 0.16, CLAY) })
  inner.forEach((a, i) => { court(wall(s, a, inner[(i + 1) % inner.length])) })
}
/** A roof with two slopes in the axes of the house. */
const gabled = (s: Shape, ...of: Tail<typeof roof>) => { on(s, 0, 0); roof(s, ...of) }
type Tail<F> = F extends (s: Shape, ...rest: infer R) => void ? R : never

/** The wall on the lane, from its far end to the plaza: bricks round fields of plaster, rubble at the foot as the lane climbs, small windows. */
function lane(s: Shape, ground: Ground) {
  /** Where a stretch of wall begins and ends, how high it goes, its windows by how far back they lie. */
  const stretch = (a: Spot, b: Spot, eaves: number, windows: number[][], stone: number) => {
    const l = wall(s, a, b), low = (u: number) => ground(...mid(a, b, u / l)) - BASE, back = (w: number) => ((w - a[1]) / (b[1] - a[1])) * l, holes = windows.map(([w, v, half, high]) => [back(w) - half, back(w) + half, v - high / 2, v + high / 2]), top = Math.max(low(0), low(l)) + 1.2
    bricks(s, 0, l, Math.min(low(0), low(l)) - 0.6, eaves, holes); for (const [i, h] of holes.entries()) light(s, h, own(541, i + l), { bars: true, sill: true, stone: BRICK, cols: 2, deep: 0.3 })
    // The foot of field stones follows the lane, cut to its slope.
    s.flat([[0, low(0) - 0.6, 0.05], [l, low(l) - 0.6, 0.05], [l, low(l) + 1.1, 0.05], [0, low(0) + 1.1, 0.05]], RUBBLE).flat([[0, low(0) + 1.1, 0.05], [l, low(l) + 1.1, 0.05], [l, low(l) + 1.13, 0], [0, low(0) + 1.13, 0]], RUBBLE)
    const n = Math.max(1, Math.round((l - stone) / 4.3)), long = (l - stone) / n; for (let i = 0; i < n; i++) fields(s, i * long + 0.45, (i + 1) * long - 0.45, top + 0.1, eaves - 0.7, holes, { ochre: 0, plaster: ORANGE, pitch: 0.96, away: 0.3 })
    return { l, low, back }
  }
  const { ring } = part('left'), [near, far] = [ring[0], ring[3]], { l, back } = stretch(far, near, EAVES, [[-5, 9, 0.38, 0.9], [-7.9, 3.5, 0.3, 0.7], [-8.5, 6, 0.42, 1]], 4.9)
  // By the plaza bricks, a strip of flint and bricks again; over the roof the wall goes up to a low point, stone on its edge, a cross of iron on it.
  fields(s, l - 3.4, l - 1.5, 1.6, EAVES - 0.4); s.box(l - 0.85, -0.6, 0, l + 0.05, 1.1, 0.12, BLOCKS, 'kb'); arm(s, back(LAMP[0]), LAMP[1], 0, REACH)
  const { shoulder, tip } = STEP, m = back(STEP.at), eye = [back(-3.7) - 0.3, back(-3.7) + 0.3, 10.8, 11.4]; bricks(s, 0, l, EAVES, shoulder, [eye]); reveal(s, eye, 0, 0.3, BRICK); quad(s, eye[0], eye[1], eye[2], eye[3], -0.3, DARK); s.flat([[0, shoulder, 0], [l, shoulder, 0], [m, tip, 0]], BRICK).flat([[l, EAVES, -0.5], [0, EAVES, -0.5], [0, shoulder, -0.5], [m, tip, -0.5], [l, shoulder, -0.5]], BRICK); s.flat([[l, EAVES, 0], [l, EAVES, -0.5], [l, shoulder, -0.5], [l, shoulder, 0]], BRICK).flat([[0, EAVES, -0.5], [0, EAVES, 0], [0, shoulder, 0], [0, shoulder, -0.5]], BRICK)
  s.bar([-0.12, shoulder + 0.03, -0.25], [m, tip + 0.05, -0.25], 0.72, 0.12, GRANITE, [0, 1, 0], true); s.bar([m, tip + 0.05, -0.25], [l + 0.12, shoulder + 0.03, -0.25], 0.72, 0.12, GRANITE, [0, 1, 0], true); s.bar([m, tip, -0.25], [m, tip + 1.1, -0.25], 0.05, 0.05, DARK, [0, 0, 1], true); s.bar([m - 0.32, tip + 0.72, -0.25], [m + 0.32, tip + 0.72, -0.25], 0.05, 0.05, DARK, [0, 1, 0], true)
  const cloister = part('cloister').ring, west = part('west').ring, gate = part('gate').ring, high = part('lane')
  const c = stretch(cloister[3], cloister[0], EAVES, [[-15.6, 3.2, 0.32, 0.75], [-22, 8.6, 0.42, 1], [-27.9, 9, 0.42, 1]], 0); pipe(s, c.back(-19.5), 1, EAVES)
  stretch(west[6], west[0], EAVES, [[-33.7, 5.6, 0.36, 0.8], [-38, 8.8, 0.42, 1], [-43, 8.8, 0.42, 1]], 0); stretch(west[5], west[6], EAVES, [[-50, 8.8, 0.42, 1], [-55.5, 8.8, 0.42, 1]], 0)
  const g = stretch(gate[3], gate[0], part('gate').eaves, [], 0), door = [g.l / 2 - 1.3, g.l / 2 + 1.3], v = g.low(g.l / 2); quad(s, door[0], door[1], v - 0.4, v + 3, 0.07, RED); for (const [a, b] of [[door[0] - 0.3, door[0]], [door[1], door[1] + 0.3]]) block(s, a, b, v - 0.4, v + 3, 0.12); block(s, door[0] - 0.3, door[1] + 0.3, v + 3, v + 3.35, 0.14)
  stretch(high.ring[3], high.ring[0], high.eaves, [[-68, 7.6, 0.5, 1.2], [-73, 7.6, 0.5, 1.2], [-78, 7.6, 0.5, 1.2], [-68, 10.7, 0.5, 1.2], [-73, 10.7, 0.5, 1.2], [-78, 10.7, 0.5, 1.2]], 0)
  on(s, 0, 0); brim(s, [cloister[3], cloister[0]], EAVES, false, BRICK); brim(s, [west[5], west[6], west[0]], EAVES, false, BRICK); brim(s, [high.ring[3], high.ring[0]], high.eaves, false, BRICK)
}

/** Every wall of the houses that no street sees: bricks under a small ledge, windows in rows to the courts and the garden. */
function walls(s: Shape, ground: Ground) {
  const seen = new Set(['left:0', 'left:3', 'cloister:3', 'west:5', 'west:6', 'gate:3', 'lane:3', 'right:0']), views: Record<string, [number, number[]]> = { 'long:2': [3.4, [5.4, 8.6]], 'long:3': [3.4, [5.4, 8.6]], 'east:3': [3.2, [3, 6.2, 8.8]], 'right:2': [3.4, [2.6, 6, 8.8]], 'back:0': [3, [2.6, 5.4, 7.9]], 'bridge:1': [3.2, [5.6, 8.6]], 'cells:1': [3.6, [9.6]], 'end:1': [3.2, [6.6, 9]], 'last:1': [3.6, [6.8, 9]] }
  for (const name of Object.keys(HOUSES) as Name[]) if (name !== 'church' && name !== 'choir' && name !== 'nave') part(name).ring.forEach((a, i, ring) => {
    const id = `${name}:${i}`, b = ring[(i + 1) % ring.length]; if (seen.has(id)) return; const { eaves } = part(name), low = Math.min(ground(...a), ground(...b)) - BASE - 0.6, l = wall(s, a, b), [gap, rows] = views[id] ?? [0, []]
    const n = gap ? Math.floor((l - 1) / gap) : 0, holes = Array.from({ length: n }, (_, k) => rows.map((v) => { const c = l / 2 + (k - (n - 1) / 2) * gap; return [c - 0.5, c + 0.5, v - 0.75, v + 0.75] })).flat(); bricks(s, 0, l, low, eaves, holes); for (const [k, h] of holes.entries()) opened(s, h, 0.25, own(551 + i, k), BRICK, RED, 2, [0.7]); s.box(0, eaves - 0.3, 0, l, eaves - 0.04, 0.16, BRICK, 'k')
  })
}
function roofs(s: Shape, ground: Ground) {
  // The cloister: two storeys of arches, those below open, those above glazed; a well in the middle of its garden.
  around(s, 'cloister', 12.5, (i) => i === 3, (l) => {
    const n = 5, gap = l / n, low = 1.2; bricks(s, 0, l, -0.6, EAVES); for (const [v, high] of [[low, 3.1], [low + 4.6, 2.7]]) for (let k = 0; k < n; k++) { const c = (k + 0.5) * gap, r = gap / 2 - 0.42, m = small ? 6 : 10; s.flat([[c - r, v, 0.03], [c + r, v, 0.03], ...Array.from({ length: m + 1 }, (_, j): P3 => { const a = (j / m) * Math.PI; return [c + Math.cos(a) * r, v + high - r + Math.sin(a) * r, 0.03] })], DARK) } for (let k = 0; k <= n; k++) s.box(k * gap - 0.24, low, 0, k * gap + 0.24, low + 3.4, 0.14, GRANITE, 'k'); s.box(0, low + 3.6, 0, l, low + 3.9, 0.18, GRANITE, 'k')
  })
  const y = ground(-18.9, -21.3) - BASE; on(s, -18.9, -21.3); s.lathe([[1.5, y - 0.3], [1.5, y + 0.55], [1.62, y + 0.6], [1.62, y + 0.72], [1.3, y + 0.72], [1.3, y + 0.3], [0.2, y + 0.3], [0.16, y + 1.3], [0.6, y + 1.45], [0.62, y + 1.52], [0, y + 1.56]], small ? 8 : 16, GRANITE)
  around(s, 'north', 13.6, () => false, (l) => { bricks(s, 0, l, 3, 11.8); s.box(0, 11.5, 0, l, 11.76, 0.16, BRICK, 'k') })
  const cells = part('cells'); (cells.court ?? []).slice().reverse().forEach((a, i, all) => { const l = wall(s, a, all[(i + 1) % all.length]); bricks(s, 0, l, 2, cells.eaves) })
  // The range on the lane bends with it.
  on(s, 0, 0); const line: Spot[] = [[-36.4, -31.6], [-36.5, -46.3], [-35.4, -59.5]], high = 12.2, crest = (q: Spot) => q[0] + 3.6, p = (u: number, v: number, w: number): P3 => [u, v, w]; for (const i of [0, 1]) { const [a, b] = [line[i], line[i + 1]]; tiled(s, p(b[0], EAVES, b[1]), p(a[0], EAVES, a[1]), p(crest(a), high, a[1]), p(crest(b), high, b[1])); slope(s, p(-29, EAVES, a[1]), p(-29, EAVES, b[1]), p(crest(b), high, b[1]), p(crest(a), high, a[1])); s.bar(p(crest(a), high + 0.04, a[1]), p(crest(b), high + 0.04, b[1]), 0.24, 0.16, CLAY) } s.flat([p(-35, EAVES - 0.3, -59.5), p(-29.4, EAVES - 0.3, -59.5), p(crest(line[2]), high, -59.5)], BRICK, true);
  tiled(s, p(-33.3, 12.4, -81.6), p(-35, 12.4, -64.6), p(-32.3, 14, -64.6), p(-30.6, 14, -81.6)); slope(s, p(-27.9, 12.4, -64.6), p(-27.6, 12.4, -81.6), p(-30.6, 14, -81.6), p(-32.3, 14, -64.6)); for (const [a, b, m, w] of [[-34.6, -28.3, -32.3, -64.6], [-32.9, -28, -30.6, -81.5]]) s.flat([p(a, 12, w), p(b, 12, w), p(m, 14, w)], BRICK, true); on(s, 0, 0); lid(s, part('gate').ring, 8.6, CLAY)
  gabled(s, [28.4, -34.5, 31.7, -4.3], EAVES, 11.6, 'w'); gabled(s, [13.3, -34.5, 28.3, -24], 9.6, 11.8, 'u'); on(s, 0, 0); { const line: Spot[] = [[11.7, -4.3], [13.3, -24], [13.3, -34.5]], q = (u: number, v: number, w: number): P3 => [u, v, w]; for (const i of [0, 1]) { const [a, b] = [line[i], line[i + 1]]; slope(s, q(a[0] + 0.3, 9, a[1]), q(b[0] + 0.3, 9, b[1]), q(b[0] - 2, 10.1, b[1]), q(a[0] - 2, 10.1, a[1])); slope(s, q(8.3, 9, b[1]), q(8.3, 9, a[1]), q(a[0] - 2, 10.1, a[1]), q(b[0] - 2, 10.1, b[1])) } } for (const box of [[[6.1, -4.3], [8.4, -4.3], [8.4, -13.6], [6.1, -11.3]], [[6.1, -23.6], [8.4, -21.4], [8.4, -34.5], [6.1, -34.5]]] as Spot[][]) lid(s, box, 9.05, CLAY)
  { on(s, 0, 0); const line: Spot[] = [[31.8, -41.1], [22.5, -42.3], [-8, -43.4]], q = (u: number, v: number, w: number): P3 => [u, v, w], m = -38.4; for (const i of [0, 1]) { const [a, b] = [line[i], line[i + 1]]; slope(s, q(a[0], 11, a[1] - 0.4), q(b[0], 11, b[1] - 0.4), q(b[0], 13.3, m), q(a[0], 13.3, m)) } slope(s, q(-8, 11, -34.1), q(31.8, 11, -34.1), q(31.8, 13.3, m), q(-8, 13.3, m)); s.bar(q(-8, 13.34, m), q(31.8, 13.34, m), 0.24, 0.16, CLAY); for (const [u, w] of [[31.8, -41.1], [-8, -43.4]]) s.flat([q(u, 10.7, w), q(u, 10.7, -34.5), q(u, 13.3, m)], BRICK, true) } gabled(s, [-15, -61.8, -7.5, -51.1], 10.8, 12.4, 'w'); gabled(s, [-14.3, -94.5, -6, -84.4], 11, 12.6, 'w'); gabled(s, [-13.2, -115.2, -5.6, -94.5], 10.6, 12.2, 'w')
  // The cells of the nuns under their many small roofs, side by side.
  for (let k = 0; k < 6; k++) gabled(s, [-19.6, -84.3 + k * 3.76, -6.7, -84.3 + (k + 1) * 3.76], 11.6, 12.7, 'u', false, 0); gabled(s, [-28.2, -67.4, -19.6, -61.8], 11.6, 12.7, 'u'); gabled(s, [-28.2, -81.1, -19.6, -75.8], 11.6, 12.7, 'u')
  on(s, 0, 0); const { ring } = part('gallery'), g = (u: number, v: number, w: number): P3 => [u, v, w]; slope(s, g(ring[2][0] + 0.35, 6.5, ring[2][1]), g(ring[1][0] + 0.35, 6.5, ring[1][1]), g(ring[0][0], 7.9, ring[0][1]), g(ring[3][0], 7.9, ring[3][1]))
}

/** The beds on the plaza: a low wall of granite round each. */
export function beds(s: Shape, ground: Ground) {
  s.stand(0, 0, 0); const low = (x: number, z: number) => ground(...back(x, z)); for (const line of [ISLE, BED]) run(s, line.map(([u, w]) => at(u, w)), [[0, -0.4], [0, 0.39], [-0.03, 0.42], [-0.42, 0.42], [-0.42, -0.3]], GRANITE, true, low)
}
const back = (x: number, z: number): Spot => { const o = at(0, 0), a = at(1, 0), [c, n] = [a[0] - o[0], a[1] - o[1]], [dx, dz] = [x - o[0], z - o[1]]; return [dx * c + dz * n, -dx * n + dz * c] }
/** The eight-sided pool of the garden. */
function pool(s: Shape, ground: Ground) {
  const y = ground(...POOL) - BASE, ring = (r: number): Spot[] => Array.from({ length: 8 }, (_, k): Spot => { const a = -(k * Math.PI) / 4; return [Math.sin(a) * -r, Math.cos(a) * r] }); on(s, ...POOL); run(s, ring(WIDE - 0.5), [[-0.4, y + 0.1], [-0.4, y + 0.5], [0, y + 0.5], [0, y - 0.4]].reverse() as [number, number][], GRANITE); lid(s, ring(WIDE - 0.8), y + 0.3, DARK); s.box(-1.1, y, -1.1, 1.1, y + 0.8, 1.1, RUBBLE, 'b')
}
export function behind(s: Shape, ground: Ground) { lane(s, ground); walls(s, ground); roofs(s, ground); pool(s, ground); on(s, 0, 0) }

/** Bushes with leaves of dark red between the green ones, as wide as they are high. */
const BARBERRY = leaf([0.1, 0.03, 0.036], 0.45), bush = (r: number, high: number): Spot[] => [[r * 0.7, 0], [r * 0.95, high * 0.28], [r, high * 0.5], [r * 0.82, high * 0.76], [r * 0.45, high * 0.95], [0.01, high]]
/** What grows there: rows in the beds, the hedge across the garden, box along the rim of the bed on the plaza. */
export function growth(s: Shape, ground: Ground) {
  s.stand(0, 0, 0); const low = (x: number, z: number) => ground(...back(x, z)), [a, b, c, d] = HEDGE; hedge(s, [at(...mid(a, b)), at(...mid(c, d))], low, 2.1, 1.7, LAUREL, { step: small ? 2 : 1 })
  for (const [i, bed] of BEDS.entries()) { if (small && i % 2) continue; const n = Math.round((bed[2][1] - bed[1][1]) / 1.5); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, p = mid(bed[0], bed[3], t), q = mid(bed[1], bed[2], t); hedge(s, [at(p[0] + 0.3, p[1]), at(q[0] - 0.3, q[1])], low, 0.55, 0.25 + 0.4 * own(i, 3), own(i, 1) > 0.5 ? LAUREL : YEW, { step: 2.2 }) } }
  for (const [i, [u, w, r, h]] of [[-33.4, 9.6, 0.5, 1], [-32, 13, 0.55, 1.1], [-28.4, 11.4, 0.6, 1.2], [-25.6, 8.6, 0.5, 0.9], [-19, 7, 0.45, 0.8], [-15.6, 6.4, 0.4, 0.7], [-12.6, 6.1, 0.35, 0.6], [-27, 13.8, 0.45, 0.9], [-21, 21.4, 0.6, 1], [-18.6, 18, 0.7, 1.3], [-16, 15, 0.55, 0.9], [-15.2, 18.6, 0.6, 1.1], [-19.6, 16.4, 0.5, 0.8], [-34.6, 11.6, 0.6, 1.1], [-30.2, 14.6, 0.65, 1.2], [-24, 10.6, 0.5, 0.8], [-20.4, 21.6, 0.65, 1.1], [-14.4, 16.4, 0.6, 1], [-17.4, 20, 0.7, 1.2], [-18.8, 14.6, 0.5, 0.9]].entries()) { const [x, z] = at(u, w); clipped(s, x, z, low(x, z) - 0.05, bush(r * 1.25, h), i % 3 === 1 ? LAUREL : BARBERRY, { n: 11, turn: i }) }
}
