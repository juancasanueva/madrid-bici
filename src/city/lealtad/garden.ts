/** The round garden about the memorial of the second of May: a black railing with open gates, clipped hedges about the lawns, young trees in the forecourt, benches and lanterns along the way of sand. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { IRON, rod } from '../alcala/retiro/plan'
import { hedge, leaf } from '../leafy'
import { HIGH as SEAT, LONG, wooden } from '../oriente/benches'
import { HIGH, lantern, post } from '../oriente/lamps'
import { row } from '../oriente/seating'
import { paint, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { BEDS, by, GATES, MONUMENT, ROUND } from './places'

type Ground = (x: number, z: number) => number
const KERB = paint([0.33, 0.325, 0.305], 'stone', { rough: 0.85 }), EARTH = paint([0.085, 0.058, 0.036], 'plain', { rough: 0.95 }), GREEN = leaf([0.075, 0.115, 0.032], 0.7)
const TONE: [number, number, number] = [0.62, 0.42, 0.19]
const WALL = 0.24, TOP = 1.72, STEP = small ? 0.28 : 0.14, STRETCH = 2.8

/** A place on the way round, so far from the middle; a: from the promenade to the right as one faces it. */
const round = (a: number, r: number): Spot => by(Math.sin(a) * r, Math.cos(a) * r)
/** The young trees of the forecourt, each in a pit with a kerb: the same as in tools/city/lealtad.py. */
export const PITS: Spot[] = [[800.2, 197], [802, 187.6], [800, 182.6], [791.6, 199.4], [789.8, 193.8], [793.4, 185.6]]
export const LANTERNS: Spot[] = [0.3, -0.34, 1.76, -1.74, 2.15, -2.12, 2.86, -2.84].map((a) => round(a, 30.9))
/** Benches along the railing that look over the hedges to the monument. */
const BENCHES = [1.25, -1.25, 1.94, -1.93, 2.4, -2.38, 2.62, -2.6]

/** The railing between two gates and the next, as lines on the map. */
export const RAILS: Spot[][] = (() => {
  const line = [...ROUND, ROUND[0]], at = [0]; for (let i = 0; i + 1 < line.length; i++) at.push(at[i] + Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]))
  const all = at[at.length - 1], place = (d: number): Spot => { const e = ((d % all) + all) % all, i = Math.max(at.findIndex((v) => v > e) - 1, 0), t = (e - at[i]) / (at[i + 1] - at[i]); return [line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t] }
  const cuts = GATES.map(({ at: [x, z], wide }) => { let best = Infinity, where = 0; for (let d = 0; d < all; d += 0.05) { const [a, b] = place(d), l = Math.hypot(a - x, b - z); if (l < best) { best = l; where = d } } return { where, wide } }).sort((a, b) => a.where - b.where)
  return cuts.map((c, i) => { const next = cuts[(i + 1) % cuts.length], from = c.where + c.wide / 2, to = next.where - next.wide / 2 + (i + 1 === cuts.length ? all : 0), n = Math.max(1, Math.round((to - from) / STRETCH)); return Array.from({ length: n + 1 }, (_, k) => place(from + ((to - from) * k) / n)) })
})()

/** An upright with a ball on it. */
const pier = (s: Shape, u: number, v: number, high: number, r: number) => { s.box(u - r, v - 0.3, -r, u + r, v + high, r, IRON, 'b').lathe([[r * 0.6, v + high], [r * 1.5, v + high + r], [r * 1.7, v + high + r * 2], [r * 1.2, v + high + r * 3.2], [0, v + high + r * 3.8]], small ? 5 : 8, IRON, u) }
/** From one place to the next on a low kerb, the ground rising by `lift`. */
function stretch(s: Shape, a: Spot, b: Spot, ground: Ground) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), y = ground(...a), lift = ground(...b) - y
  s.stand(a[0], y, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]))
  s.bar([0, WALL / 2 - 0.2, 0], [long, WALL / 2 - 0.2 + lift, 0], 0.3, WALL + 0.4, KERB)
  for (const v of [WALL + 0.12, TOP - 0.42, TOP - 0.16]) s.bar([0, v, 0], [long, v + lift, 0], 0.04, 0.026, IRON)
  pier(s, 0, 0, TOP + 0.12, 0.032)
  const n = Math.max(2, Math.round(long / STEP)); for (let i = 1; i < n; i++) { const v = (lift * i) / n; rod(s, (long * i) / n, WALL + v, TOP + v, 0.12, 0.0115, IRON, 2) }
}
/** A leaf of a gate stands open into the garden. */
function leafed(s: Shape, [x, z]: Spot, turn: number, wide: number, ground: Ground) {
  s.stand(x, ground(x, z), z, turn); pier(s, 0, 0, 2.15, 0.06)
  for (const v of [0.12, 0.72, TOP - 0.42, TOP - 0.02]) s.bar([0.06, v, 0], [wide, v, 0], 0.045, 0.045, IRON)
  s.box(wide - 0.045, 0.06, -0.022, wide, TOP + 0.1, 0.022, IRON); const n = Math.round(wide / STEP); for (let i = 1; i < n; i++) rod(s, (wide * i) / n, 0.12, TOP, 0.12, 0.0115, IRON, 2)
}

/** The leaves of all gates: their hinge, which way they stand, how wide. */
const nearest = ([x, z]: Spot) => GATES.reduce((a, b) => (Math.hypot(a.at[0] - x, a.at[1] - z) < Math.hypot(b.at[0] - x, b.at[1] - z) ? a : b)), inward = ([x, z]: Spot) => Math.atan2(MONUMENT.z - z, MONUMENT.x - x)
const leaves = RAILS.flatMap((line) => [[line[0], 0.12], [line[line.length - 1], -0.12]] as [Spot, number][]).map(([at, aside]) => ({ at, turn: inward(at) + aside, wide: nearest(at).wide / 2 - 0.08 }))
const end = ({ at: [x, z], turn, wide }: { at: Spot; turn: number; wide: number }): Spot => [x + Math.cos(turn) * wide, z + Math.sin(turn) * wide]
/** Half a metre in from the edge of a lawn: the middle of its hedge. */
const lines = BEDS.map((bed) => bed.map(([x, z], i): Spot => { const [a, b] = [bed[(i + bed.length - 1) % bed.length], bed[(i + 1) % bed.length]], out = (p: Spot, q: Spot): Spot => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] }, n = out(a, [x, z]), m = out([x, z], b), k = 1 / Math.max(1 + n[0] * m[0] + n[1] * m[1], 0.4), area = bed.reduce((s, p, j) => { const q = bed[(j + 1) % bed.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0), d = 0.48 * Math.sign(area); return [x + (n[0] + m[0]) * k * d, z + (n[1] + m[1]) * k * d] }))

export const garden: Thing = {
  name: 'garden of the memorial', holes: [],
  posts: [...RAILS.flatMap((line) => fence(line, 0.24)), ...leaves.flatMap((l) => fence([l.at, end(l)], 0.12)), ...lines.flatMap((line) => fence(line, 0.42, true)), ...LANTERNS.map(([x, z]) => ({ x, z, r: 0.27 })), ...PITS.map(([x, z]) => ({ x, z, r: 0.5 })), ...BENCHES.flatMap((a) => fence([-1, 1].map((d): Spot => { const [x, z] = round(a, 30.7), t = MONUMENT.turn + Math.PI - a; return [x + Math.cos(t) * LONG * d, z + Math.sin(t) * LONG * d] }), 0.34))],
  shut: BEDS, room: [...LANTERNS.map(([x, z]) => ({ x, z, r: 1 })), ...BENCHES.map((a) => { const [x, z] = round(a, 30.7); return { x, z, r: 1.3 } }), ...RAILS.flatMap((line) => fence(line, 0.7)), ...leaves.map((l) => ({ x: (l.at[0] + end(l)[0]) / 2, z: (l.at[1] + end(l)[1]) / 2, r: 1.2 }))],
  lamps: LANTERNS.map(([x, z]): Lamp => ({ x, z, high: HIGH + 0.2, power: 0.7, tone: [1, 0.78, 0.5], reach: 20 })),
  halos: [],
  seats: (ground) => BENCHES.flatMap((a) => row(ground, Math.sin(a) * 30.7, Math.cos(a) * 30.7, Math.PI - a, LONG * 2, SEAT, { back: 0.02, from: MONUMENT, of: 'bench' })),
  build(s, ground) {
    for (const line of RAILS) for (let i = 0; i + 1 < line.length; i++) stretch(s, line[i], line[i + 1], ground)
    for (const l of leaves) leafed(s, l.at, l.turn, l.wide, ground)
    for (const [x, z] of LANTERNS) { s.stand(x, ground(x, z), z, MONUMENT.turn); post(s, HIGH, 1); lantern(s, 0, HIGH, 0) }
    for (const [x, z] of PITS) s.stand(x, ground(x, z), z, MONUMENT.turn + Math.PI / 8).lathe([[1.22, -0.2], [1.22, 0.1], [1.19, 0.13], [1.0, 0.13], [0.98, 0.11], [0.98, 0.04]], 8, KERB).lathe([[0.99, 0.045], [0.3, 0.09], [0, 0.1]], 8, EARTH)
    for (const a of BENCHES) { const [x, z] = round(a, 30.7); s.stand(x, ground(x, z), z, MONUMENT.turn + Math.PI - a); wooden(s) }
    s.stand(0, 0, 0)
  },
  leafy(s, ground) { for (const line of lines) hedge(s, divided(line, 6), (x, z) => ground(x, z) - 0.03, 0.86, 0.92, GREEN, { closed: true, step: small ? 1.6 : 0.62 }) },
}
/** The glow about each lantern. */
export const glowing = (ground: Ground): Thing['halos'] => LANTERNS.map(([x, z]) => ({ x, y: ground(x, z) + HIGH + 0.26, z, r: 0.75, tone: TONE }))
