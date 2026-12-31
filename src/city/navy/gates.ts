/** The granite the Navy headquarters stands on, with its ways in: the gate on the Paseo del Prado under a shield with an anchor and a crown of towers, and the great portal in the Calle de Montalbán, deep under two arches between two round turrets, a canopy of iron before it. */
import { small } from '../../core/small'
import { arched, cell } from '../almudena/body'
import { jambs } from '../academia/plan'
import { coin, quad } from '../cortes/plan'
import { barred } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { soffit } from '../calatravas/plan'
import { moulding } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { ALARCON, MONTALBAN, PASEO, street } from './fronts'
import { block, both, bowed, carve, CORNER, DARK, fine, GAP, GILT, GLOW, GRANITE, hood, IRON, LEDGE, ledge, MIDDLE, PAVILION, PLUM, ROW, rustic, SMOOTH, STONE, STONED } from './plan'

/** The gate on the Paseo: half as wide, where its arch begins; the wide openings beside it: their middles, half as wide, how high; the pole over it. */
export const GATE = { half: 1.42, from: 3.33 }, SIDES = { u: [6.5, 10.72], half: 1.62, from: 3.1, rise: 0.72 }, POLE = { w: 1.05, foot: 8.6, top: 15.4 }
/** The portal: the round of its outer arch and of the inner one, the door in it, its floor; the turrets; the posts of the canopy. */
export const PORTAL = { outer: 4.1, high: 9.1, inner: 3.3, from: 8.2, door: 2.05, head: 7.2, floor: 3.1, deep: 0.9 }, TURRET = { u: 4.62, r: 0.95 }, CANOPY = { u: 1.95, w: 3.55, top: 8.3, mast: 13.2 }
/** How high the pavement lies along the Calle de Montalbán, so far from its left end. */
const climb = (u: number) => 4.25 - (u / 88.9) * 3.7

/** Stones of an arch set round it like a fan, every second one a little further out. */
function wedges(s: Shape, c: number, from: number, r: number, wide: number, w: number, many: number, start = 0) {
  for (let i = 0; i < many; i++) {
    const [a, b] = [i, i + 1].map((k) => start + ((Math.PI - 2 * start) * k) / many), e = 0.016, out = i % 2 ? 0.07 : 0.12, k = wide + (i % 2 ? 0 : 0.14), at = (t: number, d: number): Spot => [c - Math.cos(t) * d, from + Math.sin(t) * d]
    slab(s, [at(a + e, r), at(a + e, r + k), at(b - e, r + k), at(b - e, r)], w - 0.02, w + out, GRANITE, false, 'k')
  }
}
/** A leaf of iron with rows of gilt knobs on it. */
function knobs(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, within: (u: number, v: number) => boolean, gap = small ? 0.52 : 0.26) { for (let v = v0 + gap / 2, j = 0; v < v1; v += gap, j++) for (let u = u0 + (j % 2 ? gap : gap / 2); u < u1; u += gap) if (within(u, v)) coin(s, u, v, w, 0.045, GILT, 5) }
/** Two lanterns of iron on their arms. */
const bracketed = (s: Shape, u: number, v: number, w: number) => { s.tube([[u, v - 0.3, w], [u, v - 0.1, w + 0.26], [u, v, w + 0.34]], 0.025, IRON, 4); s.lathe([[0.08, v], [0.13, v + 0.05], [0.15, v + 0.09]], 4, IRON, u, w + 0.34).lathe([[0.13, v + 0.09], [0.21, v + 0.56]], 4, GLOW, u, w + 0.34).lathe([[0.23, v + 0.55], [0.25, v + 0.6], [0.12, v + 0.78], [0.05, v + 0.84], [0, v + 0.95]], 4, IRON, u, w + 0.34) }
/** A small window with a round head behind a cage, low in the granite. */
function peep(s: Shape, c: number, foot: number, top: number) { const h = 0.44; cell(s, c - 0.7, c + 0.7, foot - 0.15, top + 0.2, STONED, arched(c, h, foot, top - h), 0.45, GRANITE, GRANITE, fine(8)); quad(s, c - h, c + h, foot, top, STONED - 0.44, DARK); barred(s, [c - h, c + h, foot, top - 0.1], STONED - 0.12, 0.12); return [c - 0.7, c + 0.7, foot - 0.15, top + 0.2] }
/** The smooth foot of the granite between two places, with a bevel. */
function plinth(s: Shape, u0: number, u1: number, low: number, top: number) { const w = STONED + 0.08; moulding(s, u0, u1, [[w, low], [w, top - 0.1], [w - 0.02, top - 0.04], [STONED - 0.08, top]], GRANITE); if (!small) for (let u = u0 + 1.9; u < u1 - 0.8; u += 2.1) quad(s, u - 0.012, u + 0.012, low, top - 0.1, w + 0.003, GAP) }

/** The gate on the Paseo between its two stout piers. */
function gate(s: Shape, c: number) {
  const { half: r, from } = GATE, w = STONED, deep = 1, low = -0.9, wide = 4.35, top = LEDGE[0] - 0.2
  cell(s, c - 2.1, c + 2.1, low, top, w, arched(c, r, low, from), deep, GRANITE, GRANITE, fine(16)); wedges(s, c, from, r, 0.95, w, 9)
  both((e) => { const span = [c + e * 2.1, c + e * wide].sort((a, b) => a - b); block(s, c + e * 4.1, c + e * 4.5, low, 1.05, w, GRANITE, 'k', w - 0.1); rustic(s, span[0], span[1], 1.05, top)
    // The pier: a high foot with a roll, a smooth shaft, a shelf on it; over that a flat strip of blocks.
    const at = (a: number, b: number, v0: number, v1: number, out: number) => block(s, c + e * a, c + e * b, v0, v1, w + out, GRANITE, 'k', w - 0.05)
    at(1.42, 4.2, low, 0.85, 0.12); at(2.15, 4, low, 0.95, 0.34); moulding(s, ...[c + e * 2.12, c + e * 4.03].sort((a, b) => a - b) as Spot, [[w + 0.34, 0.95], [w + 0.4, 1], [w + 0.4, 1.14], [w + 0.3, 1.24], [w + 0.18, 1.28]], GRANITE); at(1.42, 2.15, 0.85, 1.2, 0.2); at(2.3, 3.8, 1.2, 2.85, 0.2); at(1.42, 2.1, 1.2, 2.85, 0.06); at(1.4, 4.1, 2.85, 3.02, 0.26); at(1.38, 4.14, 3.02, 3.2, 0.36); if (!small) for (const u of [2.5, 3.05, 3.6]) at(u - 0.12, u + 0.12, 2.55, 2.85, 0.28)
    bracketed(s, c + e * 3.1, 4.1, w + 0.1); at(2.3, 3.9, 3.35, 6.1, 0.09)
    // Blocks on the ledge over it.
    block(s, c + e * 2.2, c + e * 3.05, LEDGE[1], 8.05, 0.5, GRANITE, 'k', -0.1); block(s, c + e * 2.14, c + e * 3.11, 8.05, 8.2, 0.56, GRANITE, 'k', -0.1); block(s, c + e * 2.38, c + e * 2.87, 7.1, 7.85, 0.54, GRANITE, 'k', 0.4) })
  // The ledge climbs over the shield in steps, with a little bow in the middle.
  const n = fine(8), crest: Spot[] = [[-2.2, 6.3], [2.2, 6.3], [2.2, 8.2], [1.15, 8.2], ...Array.from({ length: n + 1 }, (_, i): Spot => { const t = 1 - (2 * i) / n; return [t * 0.95, 8.25 + 0.42 * Math.cos((t * Math.PI) / 2)] }), [-1.15, 8.2], [-2.2, 8.2]]; slab(s, crest.map(([x, y]): Spot => [c + x, y]), -0.1, 0.46, GRANITE); hood(s, [[c - 2.24, 8.02], [c - 1.15, 8.02], ...Array.from({ length: n + 1 }, (_, i): Spot => { const t = -1 + (2 * i) / n; return [c + t * 0.95, 8.07 + 0.42 * Math.cos((t * Math.PI) / 2)] }), [c + 1.15, 8.02], [c + 2.24, 8.02]], 0.44, 0.22, 0.16, GRANITE)
  carve(s, 'ancla', c, 4.72, w + 0.12, 1.04)
  // Its leaves of iron, thick with gilt knobs, over them a round grille; behind them the dark of the court.
  const d = w - deep + 0.25; quad(s, c - r, c + r, low, from + r, w - deep + 0.02, DARK); for (const u of [-r + 0.05, -0.05, 0.05, r - 0.05]) s.box(c + u - 0.05, low, d, c + u + 0.05, from + (Math.abs(u) < 1 ? r - 0.05 : 0.2), d + 0.09, IRON, 'kt'); for (const v of [0.08, 0.95, 2.95, from + 0.04]) s.box(c - r, v - 0.05, d, c + r, v + 0.05, d + 0.08, IRON, 'klr')
  barred(s, [c - r, c + r, low, from], d + 0.02, 0.17); barred(s, [c - r * 0.7, c + r * 0.7, from, from + r * 0.7], d + 0.02, 0.17); knobs(s, c - r, c + r, 0.1, from + r, d + 0.085, (u, v) => (v < from || Math.hypot(u - c, v - from) < r - 0.1) && !(v > 1 && v < 2.9 && Math.abs(Math.abs(u - c) - 0.55) < 0.3), small ? 0.44 : 0.19); s.box(c - r, low, w - deep, c + r, 0.02, w + 0.1, GRANITE, 'kb')
  // The pole over it.
  s.lathe([[0.07, POLE.foot], [0.06, POLE.top], [0.1, POLE.top + 0.02], [0.1, POLE.top + 0.09], [0, POLE.top + 0.14]], small ? 5 : 8, SMOOTH, c, 0.2)
}
/** One of the wide openings beside it, closed with bars. */
function yard(s: Shape, c: number) {
  const { half: h, from, rise } = SIDES, low = -0.9, hole = [c - 2.05, c + 2.05, low, 4.95]; cell(s, hole[0], hole[1], low, hole[3], STONED, bowed(c, h, low, from, rise), 0.8, GRANITE, GRANITE, fine(12)); quad(s, c - h, c + h, low, from + rise, STONED - 0.78, DARK); barred(s, [c - h, c + h, low, from + 0.1], STONED - 0.4, 0.16); for (const v of [0.6, 0.9, 2.6]) block(s, c - h, c + h, v, v + 0.06, STONED - 0.35, IRON, '', STONED - 0.44); if (!small) knobs(s, c - h, c + h, 0.98, 2.6, STONED - 0.34, (_, v) => v < 1.25 || v > 2.35, 0.26)
  const r = (h * h + rise * rise) / (2 * rise), start = Math.acos(h / r); wedges(s, c, from + rise - r, r, 0.78, STONED, 7, start); both((e) => block(s, c + e * h, c + e * (h + 0.4), low, 1.05, STONED + 0.1, GRANITE, 'k', 0.1)); return hole
}

/** The portal in the Calle de Montalbán. */
function portal(s: Shape, c: number) {
  const { outer: R, high, inner: r, from, door, head, floor, deep } = PORTAL, low = 1.9, w = 0.18, n = fine(28)
  // The cream wall about the outer arch; the granite of that, a ring in blocks; what is under its feet.
  cell(s, c - MIDDLE, c + MIDDLE, LEDGE[1] - 0.03, ROW, 0, arched(c, R, LEDGE[1] - 0.03, high), 0.2, STONE, STONE, n)
  const ring = (d: number, v: number, z: number) => (i: number): P3 => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * d, v + Math.sin(a) * d, z] }, [out, into] = [ring(R, high, w), ring(r, from, w)]; for (let i = 0; i < n; i++) s.flat([into(i), into(i + 1), out(i + 1), out(i)], GRANITE)
  both((e) => { const [a, b] = [c + e * r, c + e * R].sort((x, y) => x - y), [p, q] = e < 0 ? [high, from] : [from, high]; s.flat([[a, low, w], [b, low, w], [b, q, w], [a, p, w]], GRANITE) }); soffit(s, c, r, from, w, deep, GRANITE); jambs(s, [c - r, c + r, low, from], w, deep, GRANITE)
  const arch = (d: number, v: number, foot: number): Spot[] => [[c - d, foot], ...Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * d, v + Math.sin(a) * d] }), [c + d, foot]]
  hood(s, arch(R, high, 7.4), 0, 0.24, w + 0.24, GRANITE); for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9; carve(s, 'fiera', c + Math.cos(a) * (R + 0.06), high + Math.sin(a) * (R + 0.06) - 0.34, w + 0.18, 0.66) }
  // A twisted rope about the inner arch, down to two coils.
  const line = arch(r + 0.2, from, 7.1), long: P3[] = []; for (let i = 0; i + 1 < line.length; i++) for (const t of small ? [0] : [0, 0.5]) long.push([line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t, w + 0.1]); s.tube(long, long.map((_, i) => (i % 2 ? 0.2 : 0.14)), GRANITE, small ? 5 : 7)
  // Teeth of stone that hang into the arch; the wall behind them with the door.
  for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9, at = (d: number, q: number): Spot => [c + Math.cos(a) * d - Math.sin(a) * q, from + Math.sin(a) * d + Math.cos(a) * q]; slab(s, [at(r, -0.42), at(r - 0.36, -0.28), at(r - 0.5, -0.2), at(r - 0.72, -0.13), at(r - 0.72, 0.13), at(r - 0.5, 0.2), at(r - 0.36, 0.28), at(r, 0.42)], w - 0.62, w - 0.1, GRANITE, false, 'k'); if (!small) coin(s, ...at(r - 0.32, 0), w - 0.09, 0.13, SMOOTH, 8) }
  cell(s, c - r, c + r, low, from + r + 0.05, w - deep, arched(c, door, low, head), 0.3, GRANITE, GRANITE, fine(20)); both((e) => { block(s, c + e * door, c + e * (door + 0.36), low, head - 0.3, w - deep + 0.2, GRANITE, 'k', w - deep); block(s, c + e * (door - 0.04), c + e * (door + 0.5), head - 0.3, head, w - deep + 0.32, GRANITE, 'k', w - deep); block(s, c + e * r, c + e * (R + 0.1), low, 3.6, w + 0.14, GRANITE, 'k', w - 0.05); block(s, c + e * r, c + e * (R + 0.06), 7, 7.35, w + 0.12, GRANITE, 'k', w - 0.05) })
  // The door itself.
  const d = w - deep - 0.28, leaf = (a: number, b: number, v0: number, v1: number, z: number) => s.box(c + a, v0, d, c + b, v1, d + z, IRON, 'kb'); quad(s, c - door, c + door, floor, head + door, d, IRON); for (const u of [-1.02, 1.02]) { quad(s, c + u - 0.42, c + u + 0.42, floor + 0.15, 6, d + 0.05, DARK); leaf(u - 0.52, u - 0.42, floor, 6.1, 0.12); leaf(u + 0.42, u + 0.52, floor, 6.1, 0.12); leaf(u - 0.52, u + 0.52, 6, 6.14, 0.12) } leaf(-0.1, 0.1, floor, head + door - 0.05, 0.14); leaf(-door, door, floor, floor + 0.16, 0.1); leaf(-door, door, head - 0.08, head + 0.08, 0.1)
  knobs(s, c - door, c + door, floor + 0.3, head + door, d + 0.02, (u, v) => (v < head || Math.hypot(u - c, v - head) < door - 0.12) && Math.abs(u - c) > 0.14 && !(v < 6.2 && Math.abs(Math.abs(u - c) - 1.02) < 0.56))
  s.flat([[c - r, floor, w - 0.1], [c + r, floor, w - 0.1], [c + r, floor, w - deep - 0.3], [c - r, floor, w - deep - 0.3]], GRANITE); for (let i = 0; i < 4; i++) s.box(c - 2.75, low, -0.5, c + 2.75, floor - i * 0.16, w + 0.2 + i * 0.32, GRANITE, 'kb')
  // The turrets: a corbel, a rope about them, slits, a cornice of small arches, a cap like a beehive; under each a narrow door.
  both((e) => {
    const m = c + e * TURRET.u, q = TURRET.r, [a, b] = [c + e * R, c + e * 5.75].sort((x, y) => x - y); cell(s, a, b, low, LEDGE[0] + 0.1, STONED, arched(m + e * 0.05, 0.46, 2.6, 5.25), 0.5, GRANITE, GRANITE, fine(10)); quad(s, a, b, LEDGE[0] + 0.05, 10, 0.02, GRANITE); const at = m + e * 0.05, z = STONED - 0.4; quad(s, at - 0.46, at + 0.46, 2.6, 5.75, z, IRON); if (!small) { barred(s, [at - 0.4, at + 0.4, 3.6, 5.2], z + 0.04, 0.12); knobs(s, at - 0.42, at + 0.42, 4.9, 5.15, z + 0.07, () => true, 0.16) } s.box(at - 0.46, low, z - 0.05, at + 0.46, 2.62, STONED + 0.1, GRANITE, 'kb')
    s.lathe([[0.62, 5.72], [0.66, 5.86], [0.8, 5.95], [0.94, 6.3], [q, 6.5], [q, 7.5], [q - 0.09, 7.52], [q - 0.09, 9.55], [q - 0.02, 9.65], [q + 0.1, 9.8], [q + 0.12, 10.05], [q - 0.04, 10.1], [q - 0.16, 10.5], [q - 0.36, 10.95], [q - 0.6, 11.25], [0.24, 11.32], [0.27, 11.42], [0.2, 11.62], [0, 11.72]].filter((_, i) => !small || ![1, 3, 6, 8, 11, 13, 16].includes(i)).map(([x, y]) => [x, y] as const), small ? 8 : 16, GRANITE, m, 0.05, 1, [0.5, 1])
    const round = Array.from({ length: fine(16) + 1 }, (_, i): P3 => { const t = Math.PI * (1 - i / fine(16)); return [m + Math.cos(t) * (q + 0.02), 7.52, 0.05 + Math.sin(t) * (q + 0.02)] }); s.tube(round, round.map((_, i) => (i % 2 ? 0.15 : 0.11)), GRANITE, small ? 4 : 6)
    for (const t of [-0.75, 0, 0.75]) { const o: P3 = [Math.sin(t), 0, Math.cos(t)], p = (x: number, v: number): P3 => [m + o[0] * (q - 0.075) + o[2] * x, v, 0.05 + o[2] * (q - 0.075) - o[0] * x]; s.flat([p(-0.075, 8.3), p(0.075, 8.3), p(0.075, 9.2), p(-0.075, 9.2)], DARK) }
  })
}
/** The canopy of iron before it, on two posts, a pole on its edge. */
export const VERDIGRIS = IRON
function canopy(s: Shape, c: number) {
  const { u, w, top, mast } = CANOPY, foot = 1.9
  both((e) => s.lathe([[0.24, foot], [0.24, 3.3], [0.17, 3.42], [0.14, 3.6], [0.12, 6.9], [0.17, 7], [0.17, 7.1], [0.12, 7.2], [0.12, top], [0.17, top + 0.1], [0.1, top + 0.2], [0.13, top + 0.34], [0, top + 0.46]], small ? 6 : 8, IRON, c + e * u, w))
  const n = fine(10), bow = Array.from({ length: n + 1 }, (_, i): Spot => { const t = -1 + (2 * i) / n; return [c + t * (u + 0.05), top - 0.12 + 0.34 * Math.cos((t * Math.PI) / 2)] }), foots: Spot = [top - 0.75, top - 0.6]
  for (const z of [w + 0.02, 0.4]) slab(s, [[c - u, foots[0]], [c + u, foots[0]], ...[...bow].reverse()], z - 0.1, z, IRON); for (let i = 0; i < n; i++) { const [a, b] = [bow[i], bow[i + 1]]; s.flat([[a[0], a[1], w], [b[0], b[1], w], [b[0], b[1], 0.2], [a[0], a[1], 0.2]], IRON); s.flat([[a[0], a[1] - 0.1, 0.2], [b[0], b[1] - 0.1, 0.2], [b[0], b[1] - 0.1, w], [a[0], a[1] - 0.1, w]], PLUM) }
  both((e) => s.box(c + e * u - 0.05, foots[0], 0.3, c + e * u + 0.05, top - 0.1, w, IRON, '')); moulding(s, c - u - 0.1, c + u + 0.1, [[w + 0.02, foots[0] - 0.05], [w + 0.1, foots[0]], [w + 0.1, foots[1]], [w + 0.02, foots[1] + 0.04]], IRON); hood(s, bow, w, 0.1, 0.12, IRON)
  s.lathe([[0.05, top + 0.1], [0.04, mast], [0.09, mast + 0.02], [0.09, mast + 0.08], [0, mast + 0.14]], small ? 5 : 8, IRON, c, w - 0.1)
}

/** The granite along the three streets. */
export function granite(s: Shape) {
  const top = LEDGE[0] - 0.2, turn = STONED + 0.08
  // The Paseo: the gate, two wide openings on either side of it, a caged window in each pavilion.
  let long = street(s, PASEO), c = long / 2; gate(s, c); const holes = [...SIDES.u.flatMap((u) => [yard(s, c - u), yard(s, c + u)]), peep(s, CORNER / 2, 3.35, 5.35), peep(s, long - CORNER / 2, 3.35, 5.35), [c - 4.35, c + 4.35, -2, 9]]
  const edges = [-turn * 0.94, c - 12.8, c + 12.8, long]; rustic(s, edges[0], edges[3], 1.05, top, holes); plinth(s, edges[0], edges[1], -0.9, 1.05); plinth(s, edges[2], edges[3], -0.9, 1.05); both((e) => { const [a, b] = [c + e * 8.12, c + e * 9.1].sort((x, y) => x - y); plinth(s, a, b, -0.9, 1.05) }); ledge(s, 0, c - 2.2, 0.942, 0); ledge(s, c + 2.2, long)
  // The Calle de Montalbán, which climbs: its foot goes up in steps.
  long = street(s, MONTALBAN); c = long / 2; portal(s, c); canopy(s, c); const reach = 5.75
  for (const [from, to, many] of [[-turn * 0.916, c - reach, 5], [c + reach, long + turn * 0.942, 5]] as const) {
    const step = (to - from) / many, right = from > c
    for (let i = 0; i < many; i++) {
      const [a, b] = [from + i * step, from + (i + 1) * step], foot = climb(Math.min(b, long)) - 0.7, high = right ? 3.35 : climb(Math.max(a, 0)) + 0.85, m = (a + b) / 2, windows = high < 4 ? [m - 2.18, m + 2.18].map((u) => peep(s, u, 4.3, 5.75)) : []
      plinth(s, a, b, foot, high); rustic(s, a, b, high, top, windows); if (right) for (const u of [m - 2.18, m + 2.18]) { const v = climb(u) + 0.45; quad(s, u - 0.55, u + 0.55, v, v + 0.8, STONED + 0.084, DARK); barred(s, [u - 0.55, u + 0.55, v, v + 0.8], STONED + 0.1, 0.12) }
    }
  }
  ledge(s, 0, c - 5.3, 0.916, 0); ledge(s, c + 5.3, long, 0, 0.942)
  // The Calle de Ruiz de Alarcón lies high: little of it is seen.
  long = street(s, ALARCON); plinth(s, 0, long + turn * 0.916, 3.2, 5.05); rustic(s, 0, long + turn * 0.916, 5.05, top); ledge(s, 0, long, 0, 0.916)
}
export { PAVILION }
