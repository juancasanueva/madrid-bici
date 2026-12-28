/** The front of the cathedral between its towers: steps, two porches one over the other, the doors of bronze, and the gable with the Virgin in its arch. */
import { small } from '../../core/small'
import { dragged } from '../cibeles/masonry'
import { lid, slab } from '../espana/mould'
import { along, whorl } from '../armeria/iron'
import { edged } from '../armeria/walls'
import { balusters, framed, grille, ledge, pane, reveal, ring, strip } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { beam, BRONZE, carved, CROWN, facing, FIRST, FLOOR, FRONT, GOLD, GREY, HEAD, IRON, LEDGE, PALE, PARAPET, pillar, PLAIN, quad, rusticated, scenes, SECOND, SHADOW, STEPS, TOWER } from './plan'

/** The columns, from the middle; how far behind the towers' front they stand, and the wall behind them; the inner sides of the towers. */
export const COLUMNS = [-10.7, -6.4, -2.4, 2.4, 6.4, 10.7]
const LINE = -0.95, BACK = -4.5, SIDE = TOWER.u - TOWER.half, EDGE = LINE + 0.78
/** The steps: how many, how deep; how much wider and further out the lowest is than the highest. */
export const STAIR = { many: 16, deep: 0.36, out: 0.35, half: 13.2, aside: 0.4 }
const STONE = paint([0.31, 0.315, 0.31], 'stone', { rough: 0.85 })

function steps(s: Shape) {
  const { many, deep, out, half, aside } = STAIR, h = STEPS / many
  for (let i = 0; i < many; i++) {
    const v = (i + 1) * h, k = many - 1 - i, x = half + k * aside, z = out + k * deep, low = i ? v - h : -0.3, in_ = i + 1 < many ? deep + 0.05 : z
    s.flat([[-x, low, z], [x, low, z], [x, v, z], [-x, v, z]], STONE).flat([[-x, v, z], [x, v, z], [x, v, z - in_], [-x, v, z - in_]], STONE)
    for (const e of [-1, 1]) { const f: P3[] = [[e * x, low, z], [e * x, low, 0], [e * x, v, 0], [e * x, v, z]], g: P3[] = [[e * x, v, z], [e * x, v, 0], [e * (x - aside - 0.05), v, 0], [e * (x - aside - 0.05), v, z]]; s.flat(e > 0 ? f : f.reverse(), STONE); if (i + 1 < many) s.flat(e > 0 ? g : g.reverse(), STONE) }
  }
  s.flat([[-SIDE, STEPS, out], [SIDE, STEPS, out], [SIDE, STEPS, BACK], [-SIDE, STEPS, BACK]], GREY)
}
/** A door of bronze: scenes in relief, row over row, in a frame with buds. */
function door(s: Shape, c: number, half: number, top: number, cols: number, rows: number) {
  const w = BACK, back = w - 0.35, hole = [c - half, c + half, STEPS, top]
  reveal(s, hole, w, 0.35, PALE); framed(s, hole, w, 0.42, 0.16, PALE)
  edged(s, c - half - 0.56, c + half + 0.56, w, [[0.16, top + 0.42], [0.2, top + 0.48], [0.4, top + 0.66], [0.44, top + 0.82], [0, top + 0.92]], PALE)
  quad(s, hole[0], hole[1], hole[2], hole[3], back, BRONZE)
  const wide = (half * 2) / cols, high = (top - STEPS) / rows
  for (let i = 0; i <= cols; i++) { const u = hole[0] + i * wide, k = i === cols / 2 ? 0.07 : 0.05; s.box(u - k, STEPS, back, u + k, top, back + 0.09, BRONZE, 'ktb') }
  for (let j = 0; j <= rows; j++) { const v = STEPS + j * high; s.box(hole[0], v - 0.05, back, hole[1], v + 0.05, back + 0.08, BRONZE, 'klr') }
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) scenes.put(s, (i + j) % 2 ? 'relief_a' : 'relief_b', hole[0] + (i + 0.5) * wide, STEPS + (j + 0.5) * high - 0.44 * Math.min(wide / 1.75, high / 1.1), back + 0.01, Math.min(wide / 1.75, high / 1.1))
}
function lower(s: Shape) {
  const sides = [-8.55, 8.55], doors = [[0, 1.85, 9.6], [-8.55, 1.15, 8.3], [8.55, 1.15, 8.3]], fields = [[0, 1.95], [-4.4, 1.35], [4.4, 1.35], [-8.55, 1.35], [8.55, 1.35]]
  rusticated(s, -SIDE, SIDE, STEPS, 10.4, BACK, (v0, v1) => doors.flatMap(([c, half, top]): [number, number][] => (v1 > STEPS && v0 < top + 0.4 ? [[c - half - 0.1, c + half + 0.1]] : [])))
  rusticated(s, -SIDE, SIDE, 10.75, FIRST + 0.2, BACK, (_, v1) => (v1 > 11 ? fields.map(([c, h]): [number, number] => [c - h + 0.05, c + h - 0.05]) : []))
  edged(s, -SIDE, SIDE, BACK, strip(10.4, 10.75, 0.16), PALE); quad(s, -SIDE, SIDE, 10.35, FIRST + 0.22, BACK - 0.05, PLAIN)
  door(s, 0, 1.85, 9.6, 4, 6); for (const c of sides) door(s, c, 1.15, 8.3, 2, 5)
  // Scenes of bronze over the doors and between them.
  for (const [i, [c, h]] of fields.entries()) { const o = [c - h, c + h, 11.1, 13.15]; framed(s, o, BACK, 0.1, 0.1, PALE); quad(s, o[0], o[1], o[2], o[3], BACK + 0.02, BRONZE); for (const e of h > 1.5 ? [-1, 0, 1] : [-0.5, 0.5]) scenes.put(s, (i + Math.round(e)) % 2 ? 'relief_a' : 'relief_b', c + e * (h > 1.5 ? 1.24 : 1.28), 11.28, BACK + 0.04, h > 1.5 ? 0.82 : 0.86) }
  hall(s, STEPS, FIRST)
  for (const u of COLUMNS) pillar(s, u, LINE, STEPS, FIRST, 0.7, false, 20)
  // Iron between the columns, open before the doors.
  for (const [a, b] of [[-5.6, -3.2], [3.2, 5.6], [-12.2, -11.5], [11.5, 12.2]]) grille(s, a, b, STEPS + 0.08, STEPS + 1.9, LINE - 0.1, 0.13)
}
/** The sides of a porch, its ceiling with beams that run back from the columns. */
function hall(s: Shape, v0: number, v1: number) {
  for (const e of [-1, 1]) {
    const f = (a: number, b: number, d: number): P3[] => { const p: P3[] = [[e * (SIDE - d), v0, a], [e * (SIDE - d), v0, b], [e * (SIDE - d), v1 + 0.2, b], [e * (SIDE - d), v1 + 0.2, a]]; return e < 0 ? p : p.reverse() }
    s.flat(f(0, BACK, 0), GREY)
    // A flat pier at the front and one at the back.
    for (const [a, b] of [[EDGE, LINE - 0.7], [BACK + 1.1, BACK]]) { const [l, r] = [e * SIDE, e * (SIDE - 0.3)].sort((p, q) => p - q); s.box(l, v0, b, r, v1, a, PLAIN, e < 0 ? 'ltbk' : 'rtbk').box(l, v1 - 0.55, b, r + (e < 0 ? 0.08 : 0), v1, a + 0.05, PALE, 'k').box(l, v0, b, r + (e < 0 ? 0.08 : 0), v0 + 0.5, a + 0.05, PALE, 'kb') }
  }
  s.flat([[-SIDE, v1 + 0.2, BACK], [SIDE, v1 + 0.2, BACK], [SIDE, v1 + 0.2, EDGE], [-SIDE, v1 + 0.2, EDGE]], SHADOW)
  for (const u of COLUMNS) s.box(u - 0.45, v1 - 0.02, BACK, u + 0.45, v1 + 0.2, LINE - 0.55, PALE, 'tk')
  s.box(-SIDE, v1, LINE - 0.6, SIDE, v1 + 0.25, EDGE, PALE, 'tlr')
}
/** A round-headed niche, sunk so deep; its middle, half as wide, from where its round begins. */
function niche(s: Shape, c: number, half: number, foot: number, from: number, w: number, deep: number) {
  const n = small ? 6 : 10, rim = (r: number): Spot[] => [[c - r, foot], ...along(n, (t): Spot => [c - Math.cos(t * Math.PI) * r, from + Math.sin(t * Math.PI) * r]), [c + r, foot]], line = rim(half), back = rim(half * 0.8)
  for (let i = 0; i + 1 < line.length; i++) s.flat([[...line[i], w], [...back[i], w - deep], [...back[i + 1], w - deep], [...line[i + 1], w]].map((p) => p as unknown as P3), SHADOW)
  s.flat(back.map(([u, v]): P3 => [u, v, w - deep]).reverse(), SHADOW).flat([[c - half, foot, w], [c + half, foot, w], [c + half * 0.8, foot, w - deep], [c - half * 0.8, foot, w - deep]], PALE)
  for (let i = 0; i + 1 < line.length; i++) { const [a, b, p, q] = [line[i], line[i + 1], rim(half + 0.12)[i], rim(half + 0.12)[i + 1]]; s.flat([[...a, w + 0.05], [...b, w + 0.05], [...q, w + 0.05], [...p, w + 0.05]].map((x) => x as unknown as P3), PALE) }
}
/** A wall with niches in it: what of it is left between them. */
function pierced(s: Shape, v0: number, v1: number, w: number, niches: number[], half: number, foot: number, from: number, hole: number[]) {
  const n = small ? 6 : 10, step = 2.0, cells = niches.map((c) => [c - step / 2, c + step / 2])
  let at = -SIDE; for (const [a, b] of [...cells, [hole[0], hole[1]]].sort((p, q) => p[0] - q[0])) { if (a > at) quad(s, at, a, v0, v1, w); at = b } quad(s, at, SIDE, v0, v1, w)
  if (hole[3] < v1) quad(s, hole[0], hole[1], hole[3], v1, w)
  for (const c of niches) {
    const a = c - step / 2, b = c + step / 2, top = from + half; quad(s, a, b, v0, foot, w); quad(s, a, c - half, foot, from, w); quad(s, c + half, b, foot, from, w); quad(s, a, b, top, v1, w)
    const p = along(n, (t): Spot => [c - Math.cos(t * Math.PI) * half, from + Math.sin(t * Math.PI) * half]); for (let i = 0; i < n; i++) s.flat([[...p[i], w], [...p[i + 1], w], [p[i + 1][0], top, w], [p[i][0], top, w]], GREY)
    quad(s, a, c - half, from, top, w); quad(s, c + half, b, from, top, w)
  }
}
/** Glass in many colours, dark from outside. */
function stained(s: Shape, [a, b, c, d]: number[], w: number, own: number, cols: number, rows: number) {
  const hues = [[0.012, 0.024, 0.045], [0.02, 0.028, 0.032], [0.034, 0.016, 0.012], [0.012, 0.026, 0.024], [0.03, 0.027, 0.015]]
  pane(s, [a, b, c, d], w - 0.03, own)
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const u0 = a + ((b - a) * i) / cols, u1 = a + ((b - a) * (i + 1)) / cols, v0 = c + ((d - c) * j) / rows, v1 = c + ((d - c) * (j + 1)) / rows; quad(s, u0, u1, v0, v1, w, paint(hues[(i * 3 + j * 2 + Math.floor(own * 9)) % 5], 'plain', { rough: 0.12 })) }
  for (let i = 0; i <= cols; i++) { const u = a + ((b - a) * i) / cols; s.box(u - 0.03, c, w, u + 0.03, d, w + 0.05, IRON, 'ktb') }
  for (let j = 0; j <= rows; j++) { const v = c + ((d - c) * j) / rows; s.box(a, v - 0.03, w, b, v + 0.03, w + 0.045, IRON, 'klr') }
}
export { stained }
function upper(s: Shape) {
  const window = [-1.15, 1.15, SECOND, 22.5], niches = [-7.95, -4.05, 4.05, 7.95], w = BACK
  pierced(s, LEDGE, 23.5, w, niches, 0.62, 19.6, 22.05, window); quad(s, -SIDE, SIDE, 23.5, HEAD + 0.2, w)
  reveal(s, window, w, 0.35, PALE); stained(s, window, w - 0.3, 0.62, 3, 4); framed(s, window, w, 0.42, 0.14, PALE); edged(s, -1.75, 1.75, w, [[0.14, 22.92], [0.2, 23], [0.42, 23.18], [0.46, 23.32], [0, 23.42]], PALE)
  edged(s, -SIDE, SIDE, w, strip(23.5, 23.78, 0.14), PALE)
  for (const [i, c] of niches.entries()) { niche(s, c, 0.62, 19.6, 22.05, w, 0.62); carved.put(s, (['seated_a', 'king_f', 'king_d', 'seated_c'] as const)[i], c, 19.72, w - 0.16, i % 3 ? 0.8 : 0.86); s.box(c - 0.8, 19.42, w, c + 0.8, 19.6, w + 0.24, PALE, 'k') }
  // White scenes over the niches, and over the window one with a round head.
  for (const [i, c] of [-8.55, -4.4, 4.4, 8.55].entries()) { const o = [c - 1.3, c + 1.3, 24.15, 26]; framed(s, o, w, 0.12, 0.1, PALE); quad(s, o[0], o[1], o[2], o[3], w + 0.03, PALE); for (const e of [-1, 1]) carved.put(s, i % 2 === (e + 1) / 2 ? 'relief_a' : 'relief_b', c + e * 0.62, 24.3, w + 0.05, 0.78) }
  ring(s, 0, 1.3, 24.95, 0.16, w, 0.14, PALE, small ? 10 : 18, 1.15); s.flat([[-1.3, 23.78, w + 0.04], [1.3, 23.78, w + 0.04], [1.3, 24.95, w + 0.04], ...along(12, (t): P3 => [Math.cos(t * Math.PI) * 1.3, 24.95 + Math.sin(t * Math.PI) * 1.15, w + 0.04])], PALE); carved.put(s, 'seated_b', 0, 24.35, w + 0.05, 0.72)
  hall(s, SECOND, HEAD)
  for (const u of COLUMNS) pillar(s, u, LINE, SECOND, HEAD, 0.56, true, 18)
}
/** Blocks under the columns with short balustrades between them, on the cornice of the lower porch; the same on the roof, where the gable stands on it. */
function ledges(s: Shape) {
  const line = LINE + 0.1
  lid(s, [[-SIDE, EDGE + 1.3], [SIDE, EDGE + 1.3], [SIDE, BACK], [-SIDE, BACK]], LEDGE + 0.02, PALE); lid(s, [[-SIDE, EDGE + 1.2], [SIDE, EDGE + 1.2], [SIDE, -7], [-SIDE, -7]], CROWN + 0.02, PALE)
  for (const [v0, v1, half, gaps] of [[LEDGE, SECOND, 0.8, [[-9.4, -7.7], [-5.1, -3.7], [-1.1, 1.1], [3.7, 5.1], [7.7, 9.4]]], [CROWN, PARAPET, 0.62, [[-9.65, -7.15], [7.15, 9.65]]]] as const) {
    let at = -SIDE; for (const [a, b] of gaps) { wall(at, a); balusters(s, a, b, v0 + 0.32, line, v1 - v0 - 0.32, PALE); s.box(a, v0, line - 0.3, b, v0 + 0.32, line + 0.3, PALE, 'lrb'); at = b } wall(at, SIDE)
    function wall(a: number, b: number) { s.box(a, v0, line - 0.34, b, v1 - 0.24, line + 0.34, PLAIN, 'bt').box(a, v0, line - 0.4, b, v0 + 0.3, line + 0.4, PALE, 'b').box(a, v1 - 0.24, line - 0.42, b, v1, line + 0.42, PALE, 'b') }
    for (const u of COLUMNS) s.box(u - half, v0, line - 0.72, u + half, v1, line + 0.52, PALE, 'b')
  }
}
/** The gable: two shoulders that swing in, an arch with the Virgin in it, a low roof, and over that a smaller arch between balls of stone. */
function gable(s: Shape) {
  const front = LINE + 0.35, back = LINE - 0.85, foot = PARAPET - 0.35, r = 1.35, from = 33.45, n = small ? 7 : 12
  s.box(-6, CROWN, back - 0.15, 6, foot, front + 0.12, PALE, 'b')
  for (const e of [-1, 1]) {
    const curve = along(small ? 6 : 11, (t): Spot => { const a = (t * Math.PI) / 2; return [5.75 - Math.sin(a) * 2.5, foot + (1 - Math.cos(a)) * 4.1] }), arc = along(n, (t): Spot => [Math.sin(t * Math.PI / 2) * r, from + Math.cos(t * Math.PI / 2) * r])
    const half: Spot[] = [[r, foot], ...curve, [3.25, 35.5], [0, 35.5], ...arc]
    slab(s, half.map(([u, v]): Spot => [u * e, v]), back, front, GREY, false)
    dragged(s, (e > 0 ? curve : curve.map(([u, v]): Spot => [-u, v]).reverse()), [[0, back - 0.05], [0, front + 0.12], [0.22, front + 0.12], [0.22, back - 0.05]].map(([a, b]) => [e > 0 ? -a + 0.12 : -a + 0.12, b] as const).reverse(), PALE)
    // Flat piers beside the arch, brackets under the cornice.
    s.box(e > 0 ? 1.62 : -2.5, foot, front, e > 0 ? 2.5 : -1.62, 34.6, front + 0.16, PLAIN, 'kb')
    for (const u of [2.06, 2.95]) { s.box(e * u - 0.2, 34.2, front, e * u + 0.2, 35.5, front + 0.34, PALE, 'k'); if (!small) whorl(s, e * u, 34.36, front + 0.34, 0.16, 0, 1.4, 0.05, PALE) }
  }
  ring(s, 0, r, from, 0.24, front, 0.16, PALE, n * 2); for (const e of [-1, 1]) s.box(Math.min(e * r, e * (r + 0.24)), foot, front, Math.max(e * r, e * (r + 0.24)), from, front + 0.16, PALE, 'kb')
  const roof = (y: number): Spot[] => [[-3.55, y], [-1.9, y], [-0.5, y + 0.72], [0.5, y + 0.72], [1.9, y], [3.55, y]], form: [number, number][] = [[0, 0], [0, 0.2], [0.12, 0.24], [0.2, 0.42], [0.4, 0.5], [0.46, 0.5]]
  slab(s, [[-1.9, 35.5], [1.9, 35.5], [0.5, 36.22], [-0.5, 36.22]], back, front, GREY)
  dragged(s, roof(35.5), [...form.map(([a, b]) => [a, front + b] as const), ...[...form].reverse().map(([a, b]) => [a, back - b] as const)], PALE)
  // The little arch on top.
  const y = 36.6, low = along(small ? 6 : 10, (t): Spot => [Math.cos(t * Math.PI) * 0.92, y + 0.45 + Math.sin(t * Math.PI) * 0.62])
  for (const e of [-1, 1]) slab(s, ([[0.92, y - 0.3], [1.95, y - 0.55], [1.7, y + 0.25], [1.55, y + 0.8], [1.6, y + 1.5], [0, y + 1.95], ...low.slice(0, Math.ceil(low.length / 2)).reverse()] as Spot[]).map(([u, v]): Spot => [u * e, v]), back + 0.15, front - 0.1, PALE)
  dragged(s, [[-2.05, y + 1.5], [-1.25, y + 1.5], [-0.7, y + 1.95], [0, y + 2.15], [0.7, y + 1.95], [1.25, y + 1.5], [2.05, y + 1.5]], [[0, back - 0.1], [0, front + 0.18], [0.22, front + 0.3], [0.32, front + 0.3], [0.32, back - 0.2], [0, back - 0.1]].map(([a, b]) => [a, b] as const), PALE)
  const ball = (u: number, v: number, q: number) => s.lathe([[q * 0.5, v - 0.35], [q * 0.32, v - 0.2], ...along(7, (t): [number, number] => { const a = -1.2 + t * (Math.PI / 2 + 1.2); return [Math.cos(a) * q, v + q + Math.sin(a) * q] })], small ? 8 : 14, PALE, u, (front + back) / 2)
  for (const e of [-1, 1]) ball(e * 2.55, y + 0.05, 0.4)
  ball(0, y + 2.75, 0.42)
  // She stands on a block, a ring of stars of bronze about her head.
  s.box(-1, foot, back + 0.1, 1, foot + 0.55, front - 0.05, PALE, 'b'); carved.put(s, 'muse_c', 0, foot + 0.8, (front + back) / 2, 1.95)
  const c = foot + 0.8 + 3.45, z = (front + back) / 2 - 0.1; s.tube(along(20, (t): P3 => [Math.cos(t * Math.PI * 2) * 0.72, c + Math.sin(t * Math.PI * 2) * 0.72, z]), 0.035, GOLD, 5)
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s.lathe([[0, -0.1], [0.08, 0], [0, 0.1]].map(([q, v]) => [q, c + Math.sin(a) * 0.72 + v] as const), 5, GOLD, Math.cos(a) * 0.72, z) }
}

/** All between the towers. */
export function porch(s: Shape) {
  facing(s, 0, FRONT)
  // In the evening lamps behind the columns shine up at the walls of both porches.
  steps(s); const below = s.corners; lower(s); ledge(s, below, FLOOR, STEPS); const above = s.corners; upper(s); ledge(s, above, FLOOR, LEDGE); ledges(s); gable(s)
  // The beams over both rows of columns run between the towers.
  const at = EDGE - 0.62, line: [number, number] = [-SIDE, SIDE]
  beam(s, line, FIRST + 0.1, LEDGE, 0.75, at + 0.62); beam(s, line, HEAD + 0.05, CROWN, 0.75, at + 0.5)
  for (const [i, u] of [-10.4, -6.4, 6.4, 10.4].entries()) carved.put(s, (['muse_a', 'king_e', 'muse_b', 'muse_d'] as const)[i], u, PARAPET + 0.1, LINE + 0.05, i === 1 ? 1.16 : 1.66)
}
