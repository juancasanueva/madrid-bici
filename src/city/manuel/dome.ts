/** The dome of San Manuel y San Benito: a round wall with a band of leaves, a drum of sixteen sides with twin pointed windows, a shell of red copper with ribs that cross one another near its top, a green cap, a slender lantern with a cross; and about it eight turrets like minarets. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { run } from '../espana/mould'
import { DARK, LIVELY, moulding } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { DOME } from './places'
import { BLUE, brim, CORNICE, CROWN, DEEP, DOWN, edge, eightfold, fine, glass, GRANITE, hood, IRON, leaf, LIGHT, MARBLE, on, panel, PATINA, pinnacle, PLINTH, pointed, quad, RED, RIB, ringed, risen, SEAM, SMOOTH, star, STONE, TURRETS, type Lancet } from './plan'

/** The round wall, up to where the drum begins; how far out the sides of the drum stand, its windows, its edge; the shell from there to the cap. */
const WALL = { r: 9.1, top: 21.7 }, DRUM = { far: 8.3, top: 23.95 }, LIGHTS: Lancet = { c: 0.42, half: 0.32, sill: 22.1, from: 23.55, rise: 0.66 }
const SHELL: Spot[] = [[7.85, 23.8], [7.9, 24.3], [8.08, 24.95], [7.95, 25.9], [7.5, 27.3], [7.12, 28.25], [6.7, 29.1], [5.9, 29.9]], CAP: Spot[] = [[5.96, 29.9], [5.9, 30.02], [4.9, 30.6], [3.6, 31.25], [2.1, 31.78], [1.9, 31.84]]
const WAYS = 16, STEP = (Math.PI * 2) / WAYS, over = (a: number, r: number, v: number): P3 => [Math.sin(a) * r, v, Math.cos(a) * r]
/** The corners of sixteen sides, so far out to a side. */
const sixteen = (far: number): Spot[] => Array.from({ length: WAYS }, (_, k): Spot => { const a = (k - 0.5) * STEP, r = far / Math.cos(STEP / 2); return [Math.sin(a) * r, Math.cos(a) * r] })
/** How far out the shell lies at a height. */
const bulge = (v: number) => { const i = Math.max(1, SHELL.findIndex(([, y]) => y >= v)), [r0, v0] = SHELL[i - 1], [r1, v1] = SHELL[i]; return r0 + ((r1 - r0) * (v - v0)) / (v1 - v0) }
/** Goes round the axis with something: how many times, so far out. */
const about = (s: Shape, n: number, far: number, put: (k: number) => void, from = 0) => { for (let k = 0; k < n; k++) { const a = from + (k / n) * Math.PI * 2; on(s, DOME[0] + Math.sin(a) * far, DOME[1] + Math.cos(a) * far, a); put(k) } }

function drum(s: Shape) {
  on(s, ...DOME); const n = small ? 28 : 56; s.lathe([[WALL.r, CORNICE[1] - 0.3], [WALL.r, WALL.top - 0.25]], n, SMOOTH).lathe([[WALL.r, 14.9], [WALL.r + 0.16, 15], [WALL.r + 0.16, 15.3], [WALL.r, 15.45]], n, LIGHT)
  s.lathe([[WALL.r, 19.5], [WALL.r + 0.1, 19.55], [WALL.r + 0.1, 19.85], [WALL.r, 19.95]], n, LIGHT).lathe([[WALL.r, WALL.top - 0.34], [WALL.r + 0.18, WALL.top - 0.24], [WALL.r + 0.22, WALL.top - 0.04], [DRUM.far - 0.2, WALL.top + 0.16]], n, LIGHT)
  about(s, small ? 40 : 84, WALL.r, () => leaf(s, 0, 19.92, 0.58, 0.86, -0.02, 0.09, LIGHT, 'k'))
  on(s, ...DOME); run(s, sixteen(DRUM.far), [[0.1, WALL.top + 0.05], [0.1, WALL.top + 0.22], [0, WALL.top + 0.28]], LIGHT)
  const half = DRUM.far * Math.tan(STEP / 2); about(s, WAYS, DRUM.far, (k) => {
    const gable = (u: number) => Math.max(DRUM.top, 25.45 - Math.abs(u) * 1.42), lit = k % 5 === 2 ? LIVELY : DARK
    risen(s, -half, 0, WALL.top, gable, 0, STONE, pointed({ ...LIGHTS, c: -LIGHTS.c }), 0.3, DEEP, 2, [-1.06]); risen(s, 0, half, WALL.top, gable, 0, STONE, pointed(LIGHTS), 0.3, DEEP, 2, [1.06])
    for (const e of [-1, 1]) { const l = { ...LIGHTS, c: e * LIGHTS.c }; glass(s, l, -0.3, lit, 0.5); hood(s, edge(l, small ? 4 : 8), 0.09, 0, 0.07) }
    // The ledge of the drum runs from corner to gable.
    for (const e of [-1, 1]) { const [a, b] = [e * 1.06, e * (half + 0.02)].sort((x, y) => x - y); moulding(s, a, b, brim([DRUM.top - 0.28, DRUM.top], 0.16, 0.3), LIGHT) }
    // A steep gable over both, back to the shell.
    hood(s, [[-1.12, 23.9], [0, 25.46], [1.12, 23.9]], 0.17, -0.5, 0.16, LIGHT, true); pinnacle(s, 0, 25.6, -0.1, 0.55, 0.07); if (!small) { star(s, 0, 24.62, 0.17); for (const e of [-1, 1]) { panel(s, e * 1.27 - 0.25, e * 1.27 + 0.25, 22.15, 23.5); star(s, e * 1.27, 22.82, 0.15, 0.01) } }
  })
  about(s, WAYS, DRUM.far / Math.cos(STEP / 2), () => pinnacle(s, 0, DRUM.top - 0.05, -0.02, 0.85, 0.11), STEP / 2)
}
function shell(s: Shape) {
  on(s, ...DOME); const each = small ? 2 : 4, line = small ? SHELL.filter((_, i) => !(i % 2)) : SHELL, ring = (r: number, v: number): P3[] => Array.from({ length: WAYS * each }, (_, i) => { const t = (i / each) % 1, a = (i / each - 0.5) * STEP; return over(a, r * (1 - 0.016 * Math.sin(Math.PI * t)), v) })
  s.skin(line.map(([r, v]) => ring(r, v)), RED); s.skin(CAP.map(([r, v]) => ring(r, v)), PATINA)
  for (let k = 0; k < WAYS; k++) {
    const a = (k - 0.5) * STEP; s.tube(line.map(([r, v]) => over(a, r + 0.03, v)), 0.075, RIB, 5); s.tube(CAP.slice(1, 5).map(([r, v]) => over(a, r + 0.02, v)), 0.055, SEAM, 4)
    // Each rib parts in two and crosses its neighbours, so that pointed arches stand all round; an iron hook over it.
    if (!small) for (const e of [-1, 1]) s.tube(Array.from({ length: 8 }, (_, i) => { const t = i / 7, v = 26.3 + 3.35 * t; return over(a + e * STEP * 1.25 * t ** 1.7, bulge(v) + 0.03, v) }), 0.04, RIB, 4)
    s.tube([over(a, 6.7, 29.1), over(a, 7, 29.4), over(a, 7.02, 29.68)], 0.035, IRON, 4)
  }
  const wire = Array.from({ length: (small ? 1 : 2) * WAYS + 1 }, (_, i) => over((i / (small ? 1 : 2) - 0.5) * STEP, 7, 29.5)); s.tube(wire, 0.014, IRON, 3)
}
function lantern(s: Shape) {
  on(s, ...DOME); const n = fine(24); s.lathe([[2.2, 31.7], [2.16, 31.9], [1.86, 31.98], [1.8, 32.2], [1.42, 32.34], [1.3, 32.56], [1, 32.72], [0.92, 32.98]], n, PATINA)
  s.lathe([[0.92, 32.95], [1.36, 33.2], [1.45, 33.6], [1.34, 34], [0.92, 34.28], [0.8, 34.4]], n, LIGHT); for (const v of [33.14, 34.1]) s.lathe([[1.16, v - 0.06], [1.3, v], [1.16, v + 0.06]], n, LIGHT)
  s.lathe([[0.7, 34.3], [0.7, 36.7], [0.95, 36.9], [1.02, 37], [1.02, 37.16], [0.6, 37.2]], n, STONE)
  about(s, 8, 0.7, () => { const l: Lancet = { c: 0, half: 0.14, sill: 34.85, from: 35.9, rise: 0.36 }; hood(s, edge(l, small ? 4 : 6), 0.06, -0.06, 0.07); s.flat([...edge(l, 6)].reverse().map(([u, v]) => [u, v, 0.012]), IRON) }); about(s, 8, 0.72, () => s.lathe([[0.05, 34.4], [0.05, 36.7]], 5, LIGHT), Math.PI / 8); about(s, 8, 0.98, () => leaf(s, 0, 37.1, 0.56, 0.5, -0.08, 0.02))
  on(s, ...DOME); s.lathe([[0.86, 37.1], [0.66, 37.7], [0.4, 38.5], [0.22, 39.2], [0.2, 39.3], [0.34, 39.42], [0.34, 39.54], [0.16, 39.7], [0.12, 39.98]], n, RIB).lathe([[0, 39.9], [0.26, 40.02], [0.36, 40.34], [0.26, 40.64], [0.08, 40.74], [0.05, 40.8]], n, IRON); cross(s, 40.7, CROWN, 0.9, false)
}
/** One of the eight turrets: a pier up to the cornice, a shaft with panels of marble, a ring of little gables, a niche for every side, a ribbed cupola. */
function turret(s: Shape, u: number, w: number) {
  on(s, u, w); eightfold(s, 1.28, [[0.14, DOWN], [0.14, PLINTH - 0.1], [0.03, PLINTH + 0.02]], GRANITE); eightfold(s, 1.28, [[0, PLINTH], [0, CORNICE[0]]], STONE); eightfold(s, 1.28, [...brim([CORNICE[0] - 0.05, CORNICE[1]], 0.3)], LIGHT); eightfold(s, 1.28, [[0, CORNICE[1]], [-0.1, 14.7], [-0.2, 14.78]], LIGHT); for (const v of [LOWER_, 9.2]) eightfold(s, 1.28, brim([v - 0.16, v + 0.16], 0.13), LIGHT)
  eightfold(s, 1.08, [[0, 14.7], [0, 20]], STONE); eightfold(s, 1.08, brim([16.35, 16.5], 0.07), LIGHT); eightfold(s, 1.08, brim([17.55, 17.7], 0.07), LIGHT); eightfold(s, 1.08, [...brim([19.85, 20.3], 0.26, 0.2)], LIGHT)
  s.lathe([[0.98, 20.2], [0.98, 21.66], [1.08, 21.72], [1.1, 21.84], [0.99, 21.9], [0.99, 22.42], [1.1, 22.48], [1.12, 22.62], [0.92, 22.66], [0.92, 23.9], [1.06, 24.02], [1.06, 24.14], [0.94, 24.2]], fine(18), STONE)
  const ribs = Array.from({ length: fine(8) + 1 }, (_, i): Spot => { const a = (i / fine(8)) * Math.PI * 0.5; return [0.96 * Math.cos(a) ** 0.8, 24.16 + Math.sin(a) * 1.2] }); s.lathe(ribs, fine(18), LIGHT).lathe([[0.26, 25.26], [0.3, 25.4], [0.14, 25.52], [0.24, 25.68], [0.22, 25.86], [0.08, 26.02], [0.03, 26.2]], 8, LIGHT); s.lathe([[0.018, 26], [0.008, 28]], 4, IRON)
  const half = 1.08 * Math.tan(Math.PI / 8), eight = (far: number, put: () => void) => { for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; on(s, u + Math.sin(a) * far, w + Math.cos(a) * far, a); put() } }
  eight(1.08, () => { const k = half - 0.07; if (small) { quad(s, -k, k, 14.95, 16.2, 0.018, MARBLE); quad(s, -k, k, 17.85, 19.7, 0.018, MARBLE); return } panel(s, -k, k, 14.95, 16.2); panel(s, -k, k, 17.85, 19.7); quad(s, -half, half, 16.52, 17.53, 0.018, MARBLE); star(s, 0, 17.02, 0.36); leaf(s, 0, 20.24, 0.72, 0.68, 0.02, 0.18) })
  const l: Lancet = { c: 0, half: 0.2, sill: 22.78, from: 23.28, rise: 0.4 }; eight(0.9, () => { s.flat([...edge(l, 6)].reverse().map(([a, v]) => [a, v, 0.028]), DEEP); if (!small) hood(s, edge(l, 8), 0.08, 0, 0.13) }); if (!small) { eight(0.98, () => ringed(s, [[-0.3, 22.16], [0, 21.98], [0.3, 22.16], [0, 22.34]], 0.03, 0.03, BLUE)); for (let k = 0; k < 8; k++) { const a = ((k + 0.5) * Math.PI) / 4; on(s, u, w); s.tube(ribs.slice(0, -1).map(([r, v]) => over(a, r + 0.01, v)), 0.05, LIGHT, 4) } }
}
const LOWER_ = 6.76
export function dome(s: Shape) { drum(s); shell(s); lantern(s); for (const [u, w] of TURRETS) turret(s, u, w) }
