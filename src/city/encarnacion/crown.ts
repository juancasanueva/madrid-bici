/** What rises behind the front: the nave under its tiles with white dormers, the arms, the drum with eight windows under a low point of slate, the gable with the great bell at the back, the little tower with a bell in an iron cage on the left. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { cross } from '../almudena/towers'
import { dragged } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { own, rounded } from '../espana/houses/plan'
import { lid, run } from '../espana/mould'
import { plain } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { CLAY, fanned, light, ridged, tiled } from '../villa/brickwork'
import { WOOD } from '../villa/plan'
import { ARCH, ARMED, BALL, bell, brim, DRUMMED, eight, fine, IRON, LEAD, NAVED, NEW, octagon, on, orb, sides, SLATE, SLATED, TIP, wall, WHITE } from './plan'
import { DRUM, EIGHT, NAVE } from './places'

/** From the middle of the drum to a side; half as wide as that side. */
const FAR = EIGHT * Math.cos(Math.PI / 8), SIDE = EIGHT * Math.sin(Math.PI / 8)
/** Where the great bell hangs, and the tower with the small one. */
export const GABLED: Spot = [5.45, -37.4], TURRET: Spot = [-7.35, -7.4]

function nave(s: Shape) {
  const [eaves, ridge] = NAVED, back = NAVE[3][1]
  for (const [a, b] of [[[5.75, -0.9], [5.75, back]], [[-5.75, back], [-5.75, -0.9]]] as [Spot, Spot][]) { const l = wall(s, a, b); quad(s, 0, l, 8.5, eaves, 0, NEW); for (let u = 2.6; u < l; u += 5.1) s.box(u - 0.45, 10, 0, u + 0.45, eaves - 0.8, 0.12, NEW, 'kb'); brim(s, [[0, 0], [l, 0]], eaves, false, NEW) }
  on(s, 0, 0); ridged(s, [-5.75, back, 5.75, -0.75], eaves, ridge, 'w', 0.5, [0.2, 0])
  // Three dormers look to the street, one to the cloister.
  for (const [e, w] of [[1, -5.6], [1, -12], [1, -18.4], [-1, -13]]) {
    on(s, e * 4.05, w, (e * Math.PI) / 2); const v = eaves + 0.55, h = 1.25; s.box(-0.62, v, -2.2, 0.62, v + h, 0, WHITE, 'kbt'); quad(s, -0.36, 0.36, v + 0.4, v + h - 0.2, 0.012, WOOD); s.box(-0.02, v + 0.4, 0.012, 0.02, v + h - 0.2, 0.03, WHITE, 'ktb')
    fanned(s, [-0.85, v + h, 0.32], [0.85, v + h, 0.32], [0.85, v + h + 0.62, -2.3], [-0.85, v + h + 0.62, -2.3]); s.box(-0.8, v + h - 0.06, 0, 0.8, v + h, 0.26, WOOD, 'k')
  }
}
function arms(s: Shape) {
  const [eaves, ridge] = ARMED, [u0, u1, w0, w1] = [NAVE[9][0], NAVE[4][0], NAVE[4][1], NAVE[3][1]], line: Spot[] = [[u0, w1], [u1, w1], [u1, w0], [u0, w0]]
  line.forEach((a, i) => { const b = line[(i + 1) % 4], l = wall(s, a, b), holes = i % 2 ? [[l / 2 - 0.8, l / 2 + 0.8, 12.4, 14.6]] : []; plain(s, 0, l, 8, eaves, holes, NEW); for (const h of holes) light(s, h, own(371, i), { arch: ARCH, bars: true, deep: 0.3, stone: NEW }); if (i % 2) for (const c of [0.6, l - 0.6]) s.box(c - 0.6, 8, 0, c + 0.6, eaves - 0.8, 0.12, NEW, 'kb') })
  on(s, 0, 0); brim(s, line, eaves, true, NEW)
  // Tiles from all four sides up to the drum.
  const o = 0.5, [d, m] = DRUM, r = FAR - 0.1, foot = [[u0 - o, w1 + o], [u1 + o, w1 + o], [u1 + o, w0 - o], [u0 - o, w0 - o]] as Spot[], top = [[d - r, m + r], [d + r, m + r], [d + r, m - r], [d - r, m - r]] as Spot[], p = ([u, w]: Spot, v: number): P3 => [u, v, w]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, v = eaves + 0.03; fanned(s, p(foot[i], v), p(foot[j], v), p(top[j], ridge), p(top[i], ridge)); s.bar(p(foot[i], v + 0.08), p(top[i], ridge + 0.08), 0.22, 0.14, CLAY) } lid(s, top, ridge, CLAY)
  // The choir behind them, lower.
  const [c0, c1, cb] = [NAVE[7][0], NAVE[6][0], NAVE[6][1]]; for (const [a, b] of [[[c1, w0], [c1, cb]], [[c1, cb], [c0, cb]], [[c0, cb], [c0, w0]]] as [Spot, Spot][]) { const l = wall(s, a, b); quad(s, 0, l, 6, eaves - 0.8, 0, NEW); brim(s, [[0, 0], [l, 0]], eaves - 0.8, false, NEW) }
  on(s, 0, 0); tiled(s, [c1 + 0.4, eaves - 0.75, cb - 0.5], [c0 - 0.4, eaves - 0.75, cb - 0.5], [c0 - 0.4, eaves + 0.9, w0 + 0.2], [c1 + 0.4, eaves + 0.9, w0 + 0.2])
}
function drum(s: Shape) {
  const [v0, v1] = DRUMMED, r = 0.82, foot = 20.75, spring = 22.95, [u, w] = DRUM
  eight(s, DRUM, FAR, (k) => {
    cell(s, -SIDE, SIDE, v0, v1, 0, arched(0, r, foot, spring), 0.35, NEW, NEW, fine(14)); rounded(s, 0, foot, spring, r, -0.35, own(373, k), WHITE, 4); hoop(s, 0, spring, r, 0, 0.24, 0.04, ARCH, false, fine(24)); s.box(-r - 0.2, foot - 0.16, 0, r + 0.2, foot, 0.12, NEW, 'k')
    for (const e of [-1, 1]) s.box(e * (SIDE - 0.3) - 0.3, v0, 0, e * (SIDE - 0.3) + 0.3, v1 - 0.9, 0.1, NEW, 'kbt')
  })
  on(s, u, w); run(s, octagon(FAR), [[0, 19.7], [0.12, 19.74], [0.12, 20], [0, 20.04]], NEW); brim(s, octagon(FAR), v1, true, NEW)
  // Slate, a rib on every edge, lead at its neck.
  const rim = octagon(1), rows: Spot[] = [[FAR + 0.5, v1 + 0.02], [FAR * 0.62, v1 + 0.98], [0.42, SLATED]], at = ([x, z]: Spot, [q, y]: Spot): P3 => [x * q, y, z * q]
  rim.forEach((a, i) => { const b = rim[(i + 1) % 8]; for (let j = 0; j + 1 < rows.length; j++) { s.flat([at(a, rows[j]), at(b, rows[j]), at(b, rows[j + 1]), at(a, rows[j + 1])], SLATE); s.bar(at(a, rows[j]), at(a, rows[j + 1]), 0.13, 0.07, LEAD) } })
  s.lathe([[0.5, SLATED - 0.12], [0.46, SLATED + 0.1], [0.24, SLATED + 0.3], [0.17, SLATED + 0.75], [0.28, SLATED + 0.9], [0.14, SLATED + 1.02], ...Array.from({ length: 9 }, (_, i): Spot => { const a = -1.2 + (i / 8) * (Math.PI / 2 + 1.2); return [Math.cos(a) * 0.36, BALL + Math.sin(a) * 0.36] })], fine(16), LEAD); cross(s, BALL + 0.34, TIP, 0.55, false)
}
/** The wall with an arch for the great bell, seen from behind the church and over the roofs of the street. */
function gable(s: Shape) {
  const half = 1.6, foot = 19.5, brow = 23, r = 0.62, spring = 21.7
  for (const e of [0, 1]) {
    on(s, ...GABLED, e ? 0 : Math.PI); quad(s, -half, half, 15, foot, 0.5, NEW); cell(s, -half, half, foot, brow, 0.5, arched(0, r, foot + 0.5, spring), 0.5, NEW, ARCH, fine(14)); s.flat([[-half, brow, 0.5], [half, brow, 0.5], [0, brow + 0.95, 0.5]], NEW); for (const x of [-1, 1]) s.box(x * (half - 0.35) - 0.35, foot, 0.5, x * (half - 0.35) + 0.35, brow - 0.3, 0.6, NEW, 'kb')
    dragged(s, [[-half - 0.28, brow], [0, brow + 0.98], [half + 0.28, brow]], [[0, 0], [0, 0.56], [0.08, 0.66], [0.16, 0.72], [0.2, 0.76], [0.22, 0]], ARCH)
  }
  on(s, ...GABLED); for (const e of [-1, 1]) s.flat(e > 0 ? [[half, 15, 0.5], [half, 15, -0.5], [half, brow, -0.5], [half, brow, 0.5]] : [[-half, 15, -0.5], [-half, 15, 0.5], [-half, brow, 0.5], [-half, brow, -0.5]], NEW)
  const line: Spot[] = [[-half, 0.5], [half, 0.5], [half, -0.5], [-half, -0.5]]; run(s, line, [[0, foot - 0.3], [0.14, foot - 0.24], [0.2, foot - 0.04], [0, foot]], ARCH); run(s, line, [[0, brow - 0.3], [0.12, brow - 0.24], [0.18, brow - 0.08], [0.3, brow], [0, brow + 0.02]], ARCH)
  bell(s, 0, foot + 0.95, 0, 0.72); s.box(-r, foot + 1.86, -0.07, r, foot + 2, 0.07, WOOD, ''); orb(s, 0, brow + 0.95, 0, 0.22, LEAD); for (const e of [-1, 1]) orb(s, e * (half - 0.1), brow + 0.1, 0, 0.17, LEAD); cross(s, brow + 1.45, 26.1, 0.45, false)
}
/** The little tower beside the front. */
function turret(s: Shape) {
  const h = 1.25, eaves = 14.6, floor = eaves + 0.28, cap = 16.35; sides(s, TURRET, h, (k) => { const hole = [-0.5, 0.5, 12.35, 13.7]; plain(s, -h, h, 9, eaves, k < 2 || k === 3 ? [hole] : [], NEW); if (k !== 2) light(s, hole, own(379, k), { bars: true, deep: 0.25, stone: NEW, cols: 1 }) })
  on(s, ...TURRET); const box = (r: number): Spot[] => [[-r, r], [r, r], [r, -r], [-r, -r]]; run(s, box(h), [[0, eaves - 0.45], [0.08, eaves - 0.42], [0.08, eaves - 0.2], [0.2, eaves - 0.14], [0.2, eaves], [0.34, eaves + 0.04], [0.34, eaves + 0.14], [-h, floor]], ARCH)
  // Four posts of iron, a rail, the bell, a small cap of slate.
  const r = 0.5; for (const [u, w] of box(r)) s.box(u - 0.035, floor - 0.1, w - 0.035, u + 0.035, cap, w + 0.035, IRON, 'tb'); box(r).forEach((a, i) => { const b = box(r)[(i + 1) % 4]; for (const v of [floor + 0.5, cap - 0.02]) s.bar([a[0], v, a[1]], [b[0], v, b[1]], 0.05, 0.05, IRON); if (!small) s.tube([[a[0], cap - 0.5, a[1]], [(a[0] + b[0]) / 2, cap - 0.08, (a[1] + b[1]) / 2], [b[0], cap - 0.5, b[1]]], 0.022, IRON, 4) })
  bell(s, 0, cap - 0.85, 0, 0.52); run(s, box(0.62), [[0.06, cap - 0.04], [0.1, cap + 0.06], [-0.2, cap + 0.24], [-0.5, cap + 0.42], [-0.6, cap + 0.72]], SLATE); orb(s, 0, cap + 0.62, 0, 0.13, LEAD); cross(s, cap + 0.95, 18, 0.32, false)
}
export function crown(s: Shape) { nave(s); arms(s); drum(s); gable(s); turret(s); on(s, 0, 0) }
