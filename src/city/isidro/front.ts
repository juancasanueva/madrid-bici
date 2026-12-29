/** The front of San Isidro on the Calle de Toledo: four great columns on blocks before three bays, pillars at the bays of the towers, doors behind bars up a flight of steps, the two saints in their niche over the middle one, a heavy beam and cornice on paired blocks, and a rail of turned posts between the towers. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { pediment, posts } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { balcony, bracket, opened, own } from '../espana/houses/plan'
import { lid, run } from '../espana/mould'
import { column, framed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { arm } from '../villa/plan'
import { BASE, BEAM, BLOCKS, carve, CORNICE, DARK, FLOOR, type Form, GRANITE, IRON, OAK, on, RAIL, SHADED, SMOOTH, WOOD } from './plan'

/** Half as wide as the front; how far the wall behind the columns lies back, and the one of the towers' bays; where the columns stand; the pillars at both ends of those bays; the middle of the side bays, and of the windows of the towers' bays. */
export const HALF = 15.72, BACK = -1.15, BAY = -0.35, COLUMNS = [-6.84, -2.78, 2.78, 6.84], PILLARS: Spot[] = [[7.9, 9.07], [14.42, HALF]], ASIDE = 4.82, OUTER = 11.72
/** The great arch in the middle, the niche over it, the doors beside it. */
export const GATE = { half: 1.98, spring: 6.86 }, NICHE = { half: 1.02, foot: 10.35, spring: 12.0 }, DOOR = [ASIDE - 1.02, ASIDE + 1.02, FLOOR, 5.55]
/** Lanterns on arms beside the inner pillars. */
export const FLAMES: Spot[] = [[-9.4, 6.9], [9.4, 6.9]], REACH = 0.95
const STEPS = 7

/** Bars before an opening, thick ones, with flat ones across. */
function bars(s: Shape, [a, b, c, d]: number[], w: number, gap = 0.17, high: number[] = [0.04, 0.35, 0.66, 0.96], thick = 0.017) {
  along(a, b, gap, (u) => s.box(u - thick, c, w - thick, u + thick, d, w + thick, IRON, 'tb'))
  for (const q of high) { const v = c + (d - c) * q; s.box(a, v - 0.03, w - 0.03, b, v + 0.03, w + 0.03, IRON, 'lr') }
}
/** Two rows of leaves and a scroll at either end over a flat pillar. */
function leaves(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number) {
  const m = (u0 + u1) / 2, h = v1 - v0
  s.box(u0 - 0.06, v1 - h * 0.14, 0, u1 + 0.06, v1, w + 0.2, SMOOTH, 'kt').box(u0 - 0.03, v0, 0, u1 + 0.03, v0 + 0.07, w + 0.05, SMOOTH, 'k')
  if (small) { s.flat([[u0, v0, w], [u1, v0, w], [u1 + 0.05, v1 - h * 0.14, w + 0.16], [u0 - 0.05, v1 - h * 0.14, w + 0.16]], SMOOTH); return }
  for (const [n, from, tall, reach] of [[4, 0.05, 0.36, 0.13], [3, 0.32, 0.36, 0.19]] as const) for (let i = 0; i < n; i++) {
    const c = u0 + ((i + 0.5) * (u1 - u0)) / n, k = ((u1 - u0) / n) * 0.4, y0 = v0 + h * from, y1 = y0 + h * tall
    s.flat([[c - k, y0, w + 0.02], [c + k, y0, w + 0.02], [c + k, y1 * 0.75 + y0 * 0.25, w + reach * 0.55], [c - k, y1 * 0.75 + y0 * 0.25, w + reach * 0.55]], SMOOTH, true).flat([[c - k, y1 * 0.75 + y0 * 0.25, w + reach * 0.55], [c + k, y1 * 0.75 + y0 * 0.25, w + reach * 0.55], [c + k * 0.6, y1, w + reach], [c - k * 0.6, y1, w + reach]], SMOOTH, true)
  }
  for (const e of [-1, 1]) { const c = m + e * ((u1 - u0) / 2 - 0.02), v = v1 - h * 0.3; s.tube([[c, v, w - 0.05], [c, v, w + 0.2]], h * 0.13, SMOOTH, 8).flat(Array.from({ length: 8 }, (_, i): P3 => { const a = (i / 8) * Math.PI * 2; return [c + Math.cos(a) * h * 0.13, v + Math.sin(a) * h * 0.13, w + 0.2] }), SMOOTH) }
}
/** A flat pillar from its block up to the beam. */
function flat(s: Shape, u0: number, u1: number, w: number, out: number) {
  const o = w + out, top = BEAM - 1.45
  s.box(u0 - 0.14, 0, w, u1 + 0.14, BLOCKS - 0.3, o + 0.16, GRANITE, 'kbt'); run(s, [[u0 - 0.14, o + 0.16], [u1 + 0.14, o + 0.16]].map(([a, b]): Spot => [a, b]), [[0, BLOCKS - 0.32], [0.08, BLOCKS - 0.28], [0.1, BLOCKS - 0.1], [0, BLOCKS]], SMOOTH, false); s.flat([[u0 - 0.14, BLOCKS, o + 0.16], [u1 + 0.14, BLOCKS, o + 0.16], [u1 + 0.14, BLOCKS, w], [u0 - 0.14, BLOCKS, w]], SMOOTH)
  s.box(u0 - 0.1, BLOCKS, w, u1 + 0.1, BLOCKS + 0.22, o + 0.12, SMOOTH, 'kb').box(u0 - 0.05, BLOCKS + 0.22, w, u1 + 0.05, BLOCKS + 0.5, o + 0.06, SMOOTH, 'kb').box(u0, BLOCKS + 0.5, w, u1, top, o, GRANITE, 'ktb')
  s.box(u0, top, w, u1, BEAM, o, SMOOTH, 'ktb'); leaves(s, u0, u1, top, BEAM, o)
}
/** A window behind bars in a frame with a ledge on two blocks over it. */
function barred(s: Shape, hole: number[], w: number, seed: number, cap: number) {
  const [a, b, c, d] = hole; opened(s, hole, 0.45, seed, SHADED, WOOD, 2, [0.5]); bars(s, hole, -0.12); framed(s, hole, 0, 0.24, 0.09, SMOOTH, 0.18)
  s.box(a - 0.24, d + 0.24, 0, b + 0.24, d + 0.24 + cap * 0.45, 0.05, SMOOTH, 'kb').box(a - 0.42, d + 0.24 + cap * 0.45, 0, b + 0.42, d + 0.24 + cap, 0.34, SMOOTH, 'k'); for (const u of [a - 0.12, b + 0.12]) s.box(u - 0.09, d + 0.22, 0, u + 0.09, d + 0.24 + cap * 0.45, 0.24, SMOOTH, 'kt')
  if (w) s.box(a - 0.3, c - 0.42, 0, b + 0.3, c - 0.18, 0.04, SMOOTH, 'k')
}
/** The windows of the first floor: doors of brown wood out to a balcony, under a round pediment. */
function noble(s: Shape, c: number, foot: number, half: number, head: number, slab: boolean, seed: number) {
  const hole = [c - half, c + half, foot, head]; opened(s, hole, 0.45, seed, SHADED, WOOD, 2, [0.36, 0.72])
  framed(s, hole, 0, 0.26, 0.1, SMOOTH); s.box(c - half - 0.26, head + 0.26, 0, c + half + 0.26, head + 0.5, 0.06, SMOOTH, 'kb'); pediment(s, c, head + 0.5, half + 0.56, 0.86, 0.42, SMOOTH, true); for (const e of [-1, 1]) bracket(s, c + e * (half + 0.36), head + 0.5, 0.18, 0.5, 0.22, SMOOTH)
  if (slab) balcony(s, c, half + 0.62, foot, 0.78, SMOOTH, 1.02, 0.13)
  else { s.box(c - half - 0.5, foot - 0.3, 0, c + half + 0.5, foot, 0.36, SMOOTH, 'k'); for (const e of [-1, 1]) bracket(s, c + e * (half + 0.2), foot - 0.3, 0.2, 0.34, 0.26, SMOOTH); bars(s, [c - half - 0.02, c + half + 0.02, foot, foot + 1.02], 0.06, 0.13, [0.04, 0.98], 0.011) }
}

function middle(s: Shape) {
  on(s, 0, BACK); const { half, spring } = GATE, n = small ? 10 : 24
  cell(s, -2.2, 2.2, 0, 9.82, 0, arched(0, half, FLOOR, spring), 1.5, GRANITE, SMOOTH, n); cell(s, -2.2, 2.2, 9.82, BEAM, 0, arched(0, NICHE.half, NICHE.foot, NICHE.spring), 0.95, GRANITE, SHADED, small ? 8 : 16)
  // The great arch: a moulding all round it, a stone where it springs, a head over it; the fan of iron with two eagles behind a shield, and the open gate.
  hoop(s, 0, spring, half, 0, 0.42, 0.12, SMOOTH, false, n * 2); for (const e of [-1, 1]) s.box(e * (half + 0.1) - 0.32, spring - 0.42, -1.5, e * (half + 0.1) + 0.32, spring - 0.02, 0.16, SMOOTH, 'kt')
  s.box(-0.2, spring + half - 0.05, 0, 0.2, 9.5, 0.26, SMOOTH, 'k').box(-2.2, 9.5, 0, 2.2, 9.62, 0.2, SMOOTH, 'k').box(-2.2, 9.62, 0, 2.2, 9.9, 0.4, SMOOTH, 'k')
  const g = -0.95, hub: P3 = [0, spring + 0.12, g]; bars(s, [-half, half, spring - 0.22, spring + 0.1], g, 0.24, [0.02, 0.98], 0.014)
  for (let i = 1, m = small ? 8 : 18; i < m; i++) { const a = (i / m) * Math.PI; s.bar([Math.cos(a) * 0.72, hub[1] + Math.sin(a) * 0.72, g], [Math.cos(a) * half, spring + Math.sin(a) * half, g], 0.03, 0.03, IRON, [0, 0, 1]) }
  for (const r of [0.72, 1.32]) s.tube(Array.from({ length: n + 1 }, (_, i): P3 => { const a = (i / n) * Math.PI; return [Math.cos(a) * r, hub[1] + Math.sin(a) * r, g] }), 0.026, IRON, 4)
  s.box(-0.36, spring + 0.1, g - 0.03, 0.36, spring + 0.98, g + 0.05, IRON); s.lathe([[0.3, 0], [0.36, 0.1], [0.3, 0.2], [0.06, 0.34], [0, 0.44]].map(([r, y]) => [r, spring + 0.98 + y] as const), 8, IRON, 0, g, 0.4)
  for (const e of [-1, 1]) for (const [x, y] of [[0.62, 0.92], [0.78, 0.66], [0.7, 0.4]]) s.bar([e * 0.3, spring + y * 0.7, g], [e * x, spring + y + 0.1, g], 0.09, 0.03, IRON, [0, 0, 1])
  for (const e of [-1, 1]) { const x = e * (half - 0.03); for (let i = 0, m = small ? 5 : 10; i <= m; i++) { const w = g - 0.05 - (i / m) * 1.6; s.box(x - 0.016, FLOOR, w - 0.016, x + 0.016, spring - 0.25, w + 0.016, IRON, 'tb') } for (const v of [FLOOR + 0.2, 3.1, 4.9, spring - 0.3]) s.box(x - 0.025, v - 0.03, g - 1.65, x + 0.025, v + 0.03, g, IRON, 'kf') }
  // The porch behind it, and the doors into the church, one of them open.
  for (const e of [-1, 1]) s.flat(e < 0 ? [[-2.2, FLOOR, -1.5], [-2.2, FLOOR, -3], [-2.2, spring + half, -3], [-2.2, spring + half, -1.5]] : [[2.2, FLOOR, -3], [2.2, FLOOR, -1.5], [2.2, spring + half, -1.5], [2.2, spring + half, -3]], SHADED)
  s.flat([[-2.2, spring + half + 0.02, -3], [2.2, spring + half + 0.02, -3], [2.2, spring + half + 0.02, -1.5], [-2.2, spring + half + 0.02, -1.5]], SHADED).flat([[-2.2, FLOOR, 0], [2.2, FLOOR, 0], [2.2, FLOOR, -3], [-2.2, FLOOR, -3]], SMOOTH)
  quad(s, -2.2, 2.2, FLOOR, spring + half, -3, SHADED); s.box(-1.45, FLOOR, -3, 1.45, 5.2, -2.94, OAK, 'kb').box(-1.3, FLOOR, -2.94, 0, 5, -2.93, DARK, 'kb'); if (!small) for (const [y0, y1] of [[1.2, 2.1], [2.3, 3.5], [3.7, 4.9]]) s.box(0.16, y0, -2.94, 1.28, y1, -2.88, OAK, 'k')
  // The two saints: Isidro the ploughman, and María de la Cabeza, his wife.
  quad(s, -NICHE.half, NICHE.half, NICHE.foot, NICHE.spring + NICHE.half, -0.95, SHADED); hoop(s, 0, NICHE.spring, NICHE.half, 0, 0.24, 0.12, SMOOTH, false, small ? 10 : 20)
  for (const e of [-1, 1]) { const [a, b] = [e * NICHE.half, e * (NICHE.half + 0.24)].sort((x, y) => x - y); s.box(a, NICHE.foot, 0, b, NICHE.spring, 0.12, SMOOTH, 'kb').box(e * 1.42 - 0.12, NICHE.foot, 0, e * 1.42 + 0.12, 13.3, 0.08, SMOOTH, 'kb').box(e * 1.34 - 0.3, 13.3, 0, e * 1.34 + 0.3, 13.55, 0.22, SMOOTH, 'k') }
  s.box(-1.75, NICHE.foot - 0.28, 0, 1.75, NICHE.foot, 0.42, SMOOTH, 'k'); carve(s, 'saints', 0, NICHE.foot, -0.38)
  for (const e of [-1, 1]) {
    // The wall beside it with its three openings over one another: a door, a blind window, a window with a balcony.
    const near = 2.2, far = 7.95, c = e * ASIDE, door = [c - 1.02, c + 1.02, DOOR[2], DOOR[3]], blind = [c - 0.62, c + 0.62, 7.15, 9], tall = [c - 0.62, c + 0.62, 9.62, 12.35], [a, b] = [e * near, e * far].sort((x, y) => x - y)
    plain(s, a, b, 0, BEAM, [door, blind, tall], GRANITE)
    reveal(s, door, 0, 1.1, SMOOTH); s.flat([[door[0], FLOOR, 0], [door[1], FLOOR, 0], [door[1], FLOOR, -1.1], [door[0], FLOOR, -1.1]], SMOOTH); s.box(door[0], FLOOR, -1.16, door[1], door[3], -1.1, OAK, 'kb'); if (!small) for (const x of [-0.5, 0.5]) for (const [y0, y1] of [[1.2, 2.2], [2.4, 4], [4.2, 5.3]]) s.box(c + x - 0.38, y0, -1.1, c + x + 0.38, y1, -1.05, OAK, 'k')
    bars(s, door, -0.3, 0.15, [0.02, 0.27, 0.52, 0.77, 0.98]); framed(s, door, 0, 0.26, 0.1, SMOOTH); s.box(c - 1.28, door[3] + 0.26, 0, c + 1.28, 6.3, 0.06, SMOOTH, 'kb').box(c - 1.5, 6.3, 0, c + 1.5, 6.55, 0.4, SMOOTH, 'k'); for (const x of [-1.2, 1.2]) bracket(s, c + x, 6.3, 0.2, 0.44, 0.3, SMOOTH)
    reveal(s, blind, 0, 0.22, SMOOTH); quad(s, blind[0], blind[1], blind[2], blind[3], -0.22, GRANITE); framed(s, blind, 0, 0.2, 0.08, SMOOTH, 0.14)
    noble(s, c, tall[2], 0.62, tall[3], true, own(31, e))
  }
  // Steps between the blocks, up to all three doors.
  for (const [a, b] of [[-6.05, -3.5], [-2.02, 2.02], [3.5, 6.05]]) for (let i = 0; i < STEPS; i++) { const v = (FLOOR * (i + 1)) / STEPS, w = 1.72 - i * 0.29; s.box(a, i ? 0 : -0.4, -0.02, b, v, w, SMOOTH, 'kb') }
  if (!small) for (const u of [-3.62, 3.62]) for (const e of [1]) { const line: P3[] = [[u, 1.0, 1.55], [u, 1.9, 0.02]]; s.tube([[u, 0.1, 1.55], line[0], line[1], [u, 1, 0.02]], 0.02, IRON, e * 5) }
}

/** One of the bays under the towers. */
function bay(s: Shape, e: 1 | -1) {
  on(s, 0, BAY); const [a, b] = [e * 7.9, e * HALF].sort((x, y) => x - y), c = e * OUTER, low = [c - 0.7, c + 0.7, 2.9, 5.3], mid = [c - 0.53, c + 0.53, 7.3, 9.3], tall = [c - 0.62, c + 0.62, 10.2, 12.9]
  plain(s, a, b, BLOCKS - 0.05, BEAM, [low, mid, tall], GRANITE); barred(s, low, 0, own(41, e), 0.55); barred(s, mid, 1, own(43, e), 0.32); noble(s, c, tall[2], 0.62, tall[3], false, own(47, e))
  // Its end towards the middle, where that wall lies further back.
  s.flat(e > 0 ? [[7.9, 0, BACK - BAY], [7.9, 0, 0], [7.9, BEAM, 0], [7.9, BEAM, BACK - BAY]] : [[-7.9, 0, 0], [-7.9, 0, BACK - BAY], [-7.9, BEAM, BACK - BAY], [-7.9, BEAM, 0]], GRANITE)
  // The foot of the wall, a step before the rest; two courses across.
  s.box(a, -0.6, 0, b, BLOCKS - 0.14, 0.1, GRANITE, 'kblr').box(a, BLOCKS - 0.14, 0, b, BLOCKS, 0.16, SMOOTH, 'klr')
  const [x0, x1] = [e * PILLARS[0][1], e * PILLARS[1][0]].sort((x, y) => x - y); for (const [v, p, q] of [[6.5, x0, x1], [10.05, x0, x1]]) for (const [k, l] of [[p, c - 0.98], [c + 0.98, q]]) s.box(k, v - 0.09, 0, l, v, 0.05, SMOOTH, 'klr')
  for (const [k, l] of PILLARS) { const [p, q] = [e * k, e * l].sort((x, y) => x - y); flat(s, p, q, 0, -BAY) }
}

/** From the left end of the front to the right one, as beam and cornice go: a little back between the bays of the towers; and round both ends. */
const LINE: Spot[] = [[-HALF, -8.8], [-HALF, 0.02], [-7.86, 0.02], [-7.86, -0.14], [7.86, -0.14], [7.86, 0.02], [HALF, 0.02], [HALF, -8.1]]
const BEAMED: Form = [[-1.1, BEAM], [0.03, BEAM], [0.03, BEAM + 0.24], [0.08, BEAM + 0.26], [0.08, BEAM + 0.52], [0.16, BEAM + 0.6], [0.2, BEAM + 0.74], [0.02, BEAM + 0.78], [0.02, CORNICE[0] - 0.24], [0.12, CORNICE[0] - 0.16], [0.16, CORNICE[0]]]
const TOPPED: Form = [[0.16, CORNICE[0]], [0.16, CORNICE[0] + 0.42], [0.92, CORNICE[0] + 0.46], [0.96, CORNICE[0] + 0.82], [1.06, CORNICE[0] + 0.88], [1.2, CORNICE[0] + 1.1], [1.26, CORNICE[0] + 1.28], [1.26, CORNICE[1]], [-0.6, CORNICE[1] + 0.06]]
function beam(s: Shape) {
  on(s, 0, 0); run(s, LINE, BEAMED, SMOOTH, false); run(s, LINE, TOPPED, SMOOTH, false)
  // Blocks in pairs under the cornice, and under each of them two flat ones on the frieze.
  const pairs = (a: number, b: number, w: number) => { const n = Math.round((b - a) / 1.36), d = (b - a) / n; for (let i = 0; i < n; i++) for (const e of [-0.2, 0.2]) { const u = a + (i + 0.5) * d + e; s.box(u - 0.13, CORNICE[0] + 0.12, w + 0.14, u + 0.13, CORNICE[0] + 0.45, w + 0.88, SMOOTH, 'kt'); if (!small) s.box(u - 0.12, BEAM + 0.86, w + 0.02, u + 0.12, CORNICE[0] - 0.2, w + 0.14, SMOOTH, 'k').box(u - 0.09, CORNICE[0] + 0.02, w + 0.1, u + 0.09, CORNICE[0] + 0.12, w + 0.5, SMOOTH, 'kt') } }
  pairs(-HALF, -7.86, 0.02); pairs(-7.86, 7.86, -0.14); pairs(7.86, HALF, 0.02)
}
/** The rail between the towers, and the plinths they stand on. */
function rail(s: Shape) {
  on(s, 0, 0); const v = CORNICE[1] + 0.02, w = -0.55
  for (const [a, b] of [[-7.1, -3.5], [-2.2, 2.2], [3.5, 7.1]]) posts(s, [[a, w], [b, w]], v, RAIL - v, SMOOTH, small ? 0.62 : 0.36, 0.17)
  for (const c of [-2.85, 2.85]) s.box(c - 0.65, v, w - 0.36, c + 0.65, RAIL - 0.2, w + 0.32, SMOOTH, 'b').box(c - 0.73, RAIL - 0.2, w - 0.44, c + 0.73, RAIL + 0.02, w + 0.4, SMOOTH, '')
  // What lies behind it: a flat roof in front of the gable of the nave.
  lid(s, [[-7.3, -0.2], [7.4, -0.2], [7.4, -8.4], [-7.3, -8.4]], CORNICE[1] + 0.04, SHADED)
}

export function front(s: Shape) {
  middle(s); for (const e of [-1, 1] as const) bay(s, e)
  on(s, 0, 0); for (const u of COLUMNS) {
    // A block, a column that stands three parts out of the wall, and a flat strip behind it.
    s.box(u - 0.84, -0.5, BACK, u + 0.84, BLOCKS - 0.32, 0.26, GRANITE, 'kb').box(u - 0.92, BLOCKS - 0.32, BACK, u + 0.92, BLOCKS - 0.05, 0.34, SMOOTH, 'k').box(u - 0.9, 0, BACK, u + 0.9, 0.34, 0.32, SMOOTH, 'kb')
    s.box(u - 0.56, BLOCKS - 0.05, BACK, u + 0.56, BEAM, -0.6, GRANITE, 'kbt'); column(s, u, -0.58, BLOCKS - 0.05, BEAM, 0.6, 'leaves', SMOOTH, small ? 9 : 16)
    // The joints between its drums.
    if (!small) for (let v = BLOCKS + 1.3; v < BEAM - 1.8; v += 0.94) { const t = (v - BLOCKS - 0.5) / (BEAM - BLOCKS - 2), r = 0.6 * (t < 0.34 ? 1 : t < 0.68 ? 1 - ((t - 0.34) / 0.34) * 0.05 : 0.95 - ((t - 0.68) / 0.32) * 0.09) + 0.005; s.lathe([[r, v], [r, v + 0.02]], 16, SHADED, u, -0.58, 1, [0.5, 1]) }
  }
  beam(s); rail(s); on(s, 0, BAY); for (const [u, v] of FLAMES) arm(s, u, v, 0.36, REACH)
  return BASE
}
