/** The round tower of the Palacio Longoria on the corner: a door with a round head, a balcony all about it, windows under fields of ribbons, women with long hair before shells like wings, and a crown of stone. */
import { hoop } from '../almudena/body'
import { lid, run } from '../espana/mould'
import { glazed, ledge } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { ROUND } from './places'
import { about, BASE, carve, CROWN, DEEP, drum, FLAT, FLOOR, FRAME, HEAD, loops, on, own, reveal, rib, ring, SHADED, small, STONE, sunk, window_ } from './plan'

/** Which way its windows look, and the fields between them, in the round: the first to the crossing. */
export const STEP = (55 * Math.PI) / 180, WINDOWS = [-1, 0, 1].map((k) => k * STEP), FIELDS = [-1.5, -0.5, 0.5, 1.5].map((k) => k * STEP)
/** As far as this it stands free of the two fronts; how far out its balcony goes. */
export const FREE = 2.1, OUT = 1.02
/** The windows of both floors and the doors under them: half as wide, foot, head. */
export const TALL = [0.72, FLOOR[1], HEAD] as const, TWIN = [0.62, 11.5, 12.85] as const, ARCH = { half: 1.2, foot: 0.25, spring: 2.62 } as const

/** Up to here the fronts stand against it. */
const MEET = 11.2
const lay = about(ROUND)
/** The wall about a door, which has a round head. */
function door(s: Shape, a: number, u0: number, u1: number, v1: number) {
  const { half, foot, spring } = ARCH, c = a * ROUND, n = small ? 10 : 22, deep = 0.42, way = (u: number): P3 => [Math.sin(u / ROUND), 0, Math.cos(u / ROUND)], put = (p: [number, number][]) => { const k = p.map(([u, v]) => s.corner(lay(u, v, 0), way(u), STONE)); for (let i = 1; i + 1 < k.length; i++) s.idx.push(k[0], k[i], k[i + 1]) }
  drum(s, ROUND, u0, c - half, DEEP, v1, [], STONE); drum(s, ROUND, c + half, u1, DEEP, v1, [], STONE); drum(s, ROUND, c - half, c + half, DEEP, foot, [], STONE)
  const xs = Array.from({ length: n + 1 }, (_, i) => -Math.cos((i / n) * Math.PI) * half), high = (x: number) => spring + Math.sqrt(Math.max(half * half - x * x, 0))
  for (let i = 0; i < n; i++) { const [x, y] = [xs[i], xs[i + 1]]; put([[c + x, high(x)], [c + y, high(y)], [c + y, v1], [c + x, v1]]); s.flat([lay(c + x, high(x), -deep), lay(c + y, high(y), -deep), lay(c + y, high(y), 0), lay(c + x, high(x), 0)], SHADED) }
  for (const e of [-1, 1]) { const p: P3[] = [lay(c + e * half, foot, 0), lay(c + e * half, foot, -deep), lay(c + e * half, spring, -deep), lay(c + e * half, spring, 0)]; s.flat(e < 0 ? p : p.reverse(), SHADED) }
  // Its leaves, a round light over them, whips of stone about it that run into the balcony.
  const r = ROUND - deep + 0.02; on(s, Math.sin(a) * r, Math.cos(a) * r, a); glazed(s, [-half, half, foot, spring + half], -sunk(half, r), own(a, 5), 4, [0.36, 0.64], 0.07, FRAME); hoop(s, 0, spring + 0.12, 0.72, -sunk(half, r) + 0.05, 0.1, 0.06, FRAME); on(s, 0, 0)
  for (const e of [-1, 1]) { rib(s, lay, [[c + e * (half + 0.1), 0.1, 0], [c + e * (half + 0.1), spring, 0.05], [c + e * (half * 0.75 + 0.07), spring + half * 0.72, 0.08], [c, spring + half + 0.13, 0.1]], 0.085); rib(s, lay, [[c + e * (half + 0.42), 0.6, 0], [c + e * (half + 0.36), spring + 0.3, 0.05], [c + e * (half + 0.02), spring + half * 0.95, 0.1], [c + e * 0.5, spring + half + 0.42, 0.24], [c + e * 0.1, spring + half + 0.75, 0.5]], 0.075) }
}
/** A post of the balcony: a stem that swings out, rolled over at its head. */
function post(s: Shape, a: number) {
  const r = ROUND + OUT - 0.12; on(s, Math.sin(a) * r, Math.cos(a) * r, a)
  const p: P3[] = [[0, 4.6, 0.06], [0, 4.92, 0.24], [0, 5.35, 0.16], [0, 5.85, 0.13], [0, 6.12, 0.2], [0, 6.2, 0.12]], q = [0.1, 0.16, 0.12, 0.12, 0.15, 0.09]
  for (const e of small ? [0] : [-0.09, 0, 0.09]) s.tube(p.map(([u, v, w]): P3 => [u + e, v, w + (e ? 0 : 0.03)]), q, STONE, small ? 5 : 7)
}

export function tower(s: Shape) {
  on(s, 0, 0); const end = FREE * ROUND
  // The ground floor: three doors.
  const cuts = [-end, ...WINDOWS.slice(0, -1).map((a, i) => ((a + WINDOWS[i + 1]) / 2) * ROUND), end]; WINDOWS.forEach((a, i) => { on(s, 0, 0); door(s, a, cuts[i], cuts[i + 1], FLOOR[0] + 0.1) })
  // The balcony swells out of the wall like a bowl; leaves under every field.
  on(s, 0, 0); const line = ring(ROUND, -1.75 * ROUND, 1.75 * ROUND, small ? 24 : 56)
  run(s, line, [[0, 3.98], [0.08, 4.12], [0.24, 4.34], [0.52, 4.55], [0.84, 4.68], [0.98, 4.72], [1.05, 4.78], [1.06, 4.93], [OUT, FLOOR[1]], [-0.05, FLOOR[1] + 0.01]], STONE, false)
  for (const a of FIELDS) { on(s, Math.sin(a) * (ROUND - 0.03), Math.cos(a) * (ROUND - 0.03), a); carve(s, 'hojas', 0, 4.88, 0, 1.3) } for (const a of WINDOWS) { const r = ROUND + 0.62; on(s, Math.sin(a) * r, Math.cos(a) * r, a); carve(s, 'flor', 0, 4.42, 0, 0.75) }
  on(s, 0, 0); const from = s.corners, holes = [...WINDOWS.map((a) => [a * ROUND - TALL[0], a * ROUND + TALL[0], TALL[1], TALL[2]]), ...WINDOWS.map((a) => [a * ROUND - TWIN[0], a * ROUND + TWIN[0], TWIN[1], TWIN[2]])]
  drum(s, ROUND, -end, end, FLOOR[0], MEET, holes, STONE); drum(s, ROUND, -Math.PI * ROUND, Math.PI * ROUND, MEET, CROWN[0] + 0.1, holes, STONE)
  // Posts in pairs before the fields, iron between them.
  const posts = FIELDS.flatMap((a) => [a - 0.115, a + 0.115]).filter((a) => Math.abs(a) < 1.6), rail = about(ROUND + OUT - 0.1), R = ROUND + OUT - 0.1; for (const a of posts) post(s, a)
  on(s, 0, 0); const ends = [-1.62, ...posts, 1.62]; for (let i = 0; i + 1 < ends.length; i++) loops(s, rail, ends[i] * R + 0.13, ends[i + 1] * R - 0.13, FLOOR[1] + 0.1, FLOOR[1] + 0.94)
  WINDOWS.forEach((a, i) => {
    const r = ROUND - sunk(TALL[0]); on(s, Math.sin(a) * r, Math.cos(a) * r, a); window_(s, 0, ...TALL, own(i, 3), [0.35, 0.62, 0.3][i])
    s.box(-TALL[0] - 0.02, TALL[2], -0.42, TALL[0] + 0.02, TALL[2] + 0.12, 0.09, STONE, 'k')
    // Over it a field of ribbons, a sill that swells out, and flowers under the pair of windows above.
    const out = sunk(TALL[0]); carve(s, 'corona', 0, TALL[2] + 0.08, out - 0.1, 0.84); s.tube([[-0.95, 10.18, 0], [-0.6, 10.24, 0.16], [0, 10.26, 0.22], [0.6, 10.24, 0.16], [0.95, 10.18, 0]], [0.07, 0.12, 0.14, 0.12, 0.07], STONE, small ? 5 : 8); carve(s, 'friso', 0, 10.86, out - 0.05, 0.72); for (const e of [-1, 1]) carve(s, 'flor', e * 0.98, 11.3, -0.08, 0.72)
    // The pair: a small column between them.
    const q = ROUND - sunk(TWIN[0]); on(s, Math.sin(a) * q, Math.cos(a) * q, a); const hole = [-TWIN[0], TWIN[0], TWIN[1], TWIN[2]]; reveal(s, hole, 0, 0.4, STONE); glazed(s, hole, -0.4, own(i, 9), 2, [], 0.05, FRAME); s.lathe([[0.1, TWIN[1]], [0.1, TWIN[1] + 0.08], [0.065, TWIN[1] + 0.13], [0.06, TWIN[2] - 0.22], [0.1, TWIN[2] - 0.12], [0.13, TWIN[2]]], small ? 6 : 12, STONE, 0, -0.1)
    s.tube([[-0.8, TWIN[1] - 0.06, 0], [0, TWIN[1] - 0.05, 0.14], [0.8, TWIN[1] - 0.06, 0]], 0.08, STONE, 6)
  })
  for (const a of FIELDS) {
    on(s, Math.sin(a) * ROUND, Math.cos(a) * ROUND, a); carve(s, 'dama', 0, 11.75, 0); carve(s, 'stem', 0, 10.35, 0.02, 1.2)
    on(s, 0, 0); const c = a * ROUND; for (const e of [-1, 1]) { rib(s, lay, [[c + e * 1.12, FLOOR[1], 0], [c + e * 1.12, 7.4, 0.02], [c + e * 1.12, 10, 0.03], [c + e * 0.98, 10.62, 0.05], [c + e * 0.62, 10.92, 0.06], [c + e * 0.14, 10.75, 0.07]], 0.06); if (!small) rib(s, lay, [[c + e * 0.94, FLOOR[1], 0], [c + e * 0.94, 9.9, 0.02], [c + e * 0.8, 10.45, 0.03], [c + e * 0.52, 10.68, 0.03], [c + e * 0.16, 10.4, 0.03]], 0.035) }
  }
  // The frieze under the cornice, all round as far as one sees it.
  for (let k = -5; k <= 5; k++) { const a = (k * STEP) / 2.5; on(s, Math.sin(a) * (ROUND - 0.03), Math.cos(a) * (ROUND - 0.03), a); carve(s, 'friso', 0, 13.32, 0, 0.62) }
  on(s, 0, 0); const round = ring(ROUND, -Math.PI * ROUND, Math.PI * ROUND, small ? 32 : 64).slice(0, -1)
  run(s, round, [[0, CROWN[0]], [0.07, CROWN[0] + 0.05], [0.1, CROWN[0] + 0.22], [0.24, CROWN[0] + 0.4], [0.44, CROWN[0] + 0.55], [0.56, CROWN[0] + 0.62], [0.6, CROWN[0] + 0.72], [0.6, CROWN[1] - 0.05], [0.55, CROWN[1]], [-0.02, CROWN[1] + 0.02]], STONE); lid(s, ring(ROUND, -Math.PI * ROUND, Math.PI * ROUND, 24).slice(0, -1), CROWN[1] + 0.02, FLAT)
  ledge(s, from, BASE, FLOOR[1] + 0.05)
  for (let k = 0; k < 8; k++) { const a = STEP / 2 + (k * Math.PI) / 4; on(s, Math.sin(a) * 4.95, Math.cos(a) * 4.95, a); carve(s, 'cresta', 0, CROWN[1] - 0.02, 0) }
  on(s, 0, 0)
}
