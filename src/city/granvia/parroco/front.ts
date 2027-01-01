/** What the two fronts of the priest's house are made of: shops under low arches, small windows between long brackets that carry a balcony, three rows of windows with stepped stones over them, a frieze on brackets; at the end by the corner a bow on a shell, with a stone rail on its roof. */
import { small } from '../../../core/small'
import { dragged, posts } from '../../cibeles/masonry'
import { outline, pierced, type Opening } from '../../jeronimos/gothic'
import { quoins } from '../../jose/plan'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { block, both, carve, curl, guard, IRON, moulding, plain, quad, reveal, run, slab, teeth, tendril, type Hole } from '../../canalejas/plan'
import { lid } from '../../espana/mould'
import { arched, ARCHED, bars, BELT, between, BLOCKS, BOW, CORNICE, CREAM, CURVE, DOWN, FIRST, FLOOR, FOOT, framed, FRIEZE, GREY, HALF, LEDGE, LID, light, MEZZANINE, SECOND, shop, SPRING, steps, STONE, store, STRING, SWEEP, THIRD, UPPER, type Row } from './plan'

type Ground = (u: number) => number
const hole = (c: number, half: number, [v0, v1]: readonly [number, number]): Hole => [c - half, c + half, v0, v1]

/** The street: arches with shops in them, small windows over those, the long brackets under the balcony. */
export function street(s: Shape, f: Row, low: Ground) {
  const { long, bow, axes, shops } = f, arches = shops.map(({ u }) => store(u)), rows = axes.map((x) => hole(x, HALF.mezzanine, MEZZANINE)), vent = hole(bow, 0.84, [5.95, 7.2]), head = 5.2
  pierced(s, 0, long, DOWN, head, arches, BLOCKS, 0.42, GREY); for (const [i, h] of arches.entries()) { shop(s, h, low(h.c), shops[i].name, shops[i].board, shops[i].door); dragged(s, outline({ ...h, foot: FOOT }), [[0, 0], [0, 0.1], [0.2, 0.1], [0.22, 0.05], [0.3, 0.05], [0.3, 0]], GREY, false); slab(s, [[h.c - 0.14, SPRING + 0.38], [h.c + 0.14, SPRING + 0.38], [h.c + 0.2, SPRING + 0.86], [h.c - 0.2, SPRING + 0.86]], 0, 0.17, GREY, false, 'k') }
  const edges = [0, ...arches.flatMap((h) => [h.c - h.r, h.c + h.r]), long]; for (let i = 0; i < edges.length; i += 2) block(s, edges[i], edges[i + 1], DOWN, FOOT, 0.13, BLOCKS, 'kb')
  plain(s, 0, long, head, LEDGE[0] + 0.05, [...rows, vent], CREAM); moulding(s, 0, long, [[0, head - 0.06], [0.05, head - 0.04], [0.12, head + 0.04], [0.14, head + 0.12], [0, head + 0.15]], GREY, 0, 0, '')
  // Blocks of granite about the bow and at the far end, grey stone about the windows.
  const [p, q] = f.corner ? [f.quoins[1] - 0.3, long] : [0, f.quoins[0] + 0.3]; for (const [v0, v1, a, b] of [[head + 0.15, vent[2], p, q], [vent[3], LEDGE[0], p, q], [vent[2], vent[3], p, vent[0]], [vent[2], vent[3], vent[1], q]]) quad(s, a, b, v0, v1, 0.03, BLOCKS)
  light(s, vent, { deep: 0.25, w: 0.03, shut: true }); block(s, vent[0] - 0.14, vent[1] + 0.14, vent[2] - 0.1, vent[2], 0.14, GREY)
  for (const [i, h] of rows.entries()) { const x = axes[i]; light(s, h, { cols: 2, rows: [] }); framed(s, h, 0.14); block(s, h[0] - 0.24, h[1] + 0.24, h[2] - 0.11, h[2], 0.2, GREY); slab(s, [[x - 1, h[2] - 0.56], [x + 1, h[2] - 0.56], [x + 0.92, h[2] - 0.11], [x - 0.92, h[2] - 0.11]], 0, 0.06, GREY, false, 'k'); both((e) => bracket(s, x + e * 1.14)); if (!small) both((e) => curl(s, x + e * 0.38, LEDGE[0], 0.34, 0.5, 0.2, 0, GREY)) }
  both((e) => { const u = e < 0 ? f.quoins[0] : f.quoins[1]; if (Math.abs(u - (f.corner ? 0 : long)) < 0.1) quoins(s, u, -e as 1 | -1, FOOT, LEDGE[0], GREY, [0.8, 1.15], 0.08) })
}
/** A long bracket: a fluted strip down the wall, a scroll at its head. */
function bracket(s: Shape, u: number) { curl(s, u, LEDGE[0], 0.72, 0.68, 0.34, 0, GREY); block(s, u - 0.17, u + 0.17, 6.35, LEDGE[0] - 0.7, 0.13, GREY, 'kt'); block(s, u - 0.2, u + 0.2, 6.2, 6.35, 0.18, GREY); if (!small) for (const d of [-0.08, 0.08]) block(s, u + d - 0.05, u + d + 0.05, 6.45, LEDGE[0] - 0.76, 0.17, GREY, 'k', 0.13) }

/** Three rows of windows; the wall that goes up behind the rail of the bow is grey, with one more window in it. */
export function storeys(s: Shape, f: Row) {
  const { long, bow, axes, balcony: [a, b] } = f, first = axes.map((x) => hole(x, HALF.first, FIRST)), second = axes.map((x) => hole(x, HALF.first, SECOND)), last = [...axes, bow].map((x) => hole(x, HALF.last, x === bow ? [LID[1] + 0.02, THIRD[1]] : THIRD)), behind: Hole = [bow - BOW.half + 0.06, bow + BOW.half - 0.06, LEDGE[0] + 0.05, LID[0]]
  plain(s, 0, long, LEDGE[0] + 0.05, STRING[0] + 0.1, [...first, ...second, behind], CREAM); const [p, q] = f.corner ? [bow - 1.5, long] : [0, bow + 1.5]; plain(s, 0, long, STRING[0] + 0.1, CORNICE[0] + 0.1, [...last, [Math.max(behind[0], 0), behind[1], STRING[0] + 0.1, LID[0]]], CREAM); plain(s, p, q, LID[1], FRIEZE, [last[axes.length]], GREY, 0.025)
  for (const [i, x] of axes.entries()) {
    light(s, first[i], { shut: i % 3 !== 1, rows: [0.3, 0.55, 0.8] }); framed(s, first[i], 0.24, 0.12); steps(s, x, FIRST[1] + 0.24, 0.62); between(s, x, HALF.first, 12.5, SECOND[0]); light(s, second[i], { rows: [0.25, 0.5, 0.75], shut: i === 3 }); framed(s, second[i], 0.17); bars(s, x - 0.74, x + 0.74, SECOND[0], 0.36, 0.13)
  }
  for (const [i, h] of last.entries()) { light(s, h, { rows: [0.2, 0.4, 0.6, 0.8], w: i < axes.length ? 0 : 0.025 }); framed(s, h, 0.15, 0.1, i < axes.length ? 0 : 0.025); if (i < axes.length) bars(s, h[0], h[1], h[2] + 0.03, 0.85, -0.03) }
  both((e) => { const u = e < 0 ? f.quoins[0] : f.quoins[1], end = Math.abs(u - (f.corner ? 0 : long)) < 0.1; quoins(s, u, -e as 1 | -1, LEDGE[1], STRING[0], GREY, end ? [0.8, 1.15] : [0.34, 0.62], 0.06) })
  // The long balcony: a slab, a railing with scrolls in it, hoops that once held lanterns.
  moulding(s, a, b, [[0, LEDGE[0]], [0.66, LEDGE[0]], [0.7, LEDGE[0] + 0.14], [0.78, LEDGE[0] + 0.2], [0.8, LEDGE[1]], [0, LEDGE[1] + 0.005]], GREY); guard(s, [[a + 0.06, 0], [a + 0.06, 0.72], [b - 0.06, 0.72], [b - 0.06, 0]], LEDGE[1], 1, [0.045, 0.955], [], 0.2)
  const n = Math.round((b - a) / 0.62); if (!small) for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) * (b - a)) / n; both((e) => tendril(s, u + e * 0.13, LEDGE[1] + 0.52 + e * 0.12, 0.735, 0.115, e > 0 ? 0 : Math.PI, 1.1, IRON, 0.02, 7)) }
  for (let i = 0; i + 1 < axes.length; i++) hoop(s, (axes[i] + axes[i + 1]) / 2)
}
/** An iron hoop on the railing of the balcony, a flower at its top. */
function hoop(s: Shape, u: number) { const w = 0.72, n = small ? 5 : 10, v = LEDGE[1] + 1.55, line: P3[] = [[u - 0.3, LEDGE[1] + 0.9, w], ...Array.from({ length: n + 1 }, (_, i): P3 => { const t = Math.PI * (1 - (i / n) * 1.25); return [u + Math.cos(t) * 0.3, v + Math.sin(t) * 0.42, w] })]; s.tube(line, 0.017, IRON, 4).lathe([[0.02, v + 0.4], [0.07, v + 0.5], [0.03, v + 0.56], [0.012, v + 0.72]], 6, IRON, u, w) }

/** What goes round the whole front over the third row, the return to the turret and the last bit up to the church with it: the string, the frieze with its brackets, the cornice. */
export function crown(s: Shape, f: Row) {
  const [a0, a1] = STRING, [c0, c1] = CORNICE, free: Spot[] = f.corner ? [f.top[0], f.top[1], [f.bow - BOW.half, 0]] : [[f.bow + BOW.half, 0], f.top[2], f.top[3]]; run(s, free, [[-0.02, a0], [0.05, a0 + 0.02], [0.08, a0 + 0.14], [0.17, a0 + 0.2], [0.19, a1 - 0.1], [0.1, a1 - 0.06], [0.07, a1 + 0.06], [-0.02, a1 + 0.07]], GREY, false)
  run(s, f.top, [[0, FRIEZE], [0.05, FRIEZE], [0.05, c0 - 0.14], [0.12, c0 - 0.1], [0.14, c0], [0.42, c0 + 0.04], [0.45, c0 + 0.2], [0.53, c0 + 0.26], [0.57, c1 - 0.08], [0.57, c1], [-0.3, c1 + 0.02]], GREY, false)
  // Brackets in the frieze; fluted ones with a drop over the ends of the bow and at the far corner.
  const wide = f.pins.map((u) => Math.min(Math.max(u, 0.45), f.long - 0.45)); for (const u of wide) { block(s, u - 0.26, u + 0.26, FRIEZE + 0.05, c0, 0.2, GREY, 'kt'); for (const d of small ? [0] : [-0.16, 0, 0.16]) slab(s, [[u + d - 0.07, 17.7 + Math.abs(d)], [u + d, 17.55 + Math.abs(d)], [u + d + 0.07, 17.7 + Math.abs(d)], [u + d + 0.07, FRIEZE + 0.1], [u + d - 0.07, FRIEZE + 0.1]], 0, 0.13, GREY, false, 'k') }
  const n = Math.round(f.long / 0.84); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * f.long) / n; if (wide.some((x) => Math.abs(x - u) < 0.5)) continue; curl(s, u, c0, 0.52, 0.2, 0.2, 0.04, GREY) }
}
/** The walls at its ends, all the way up: the one towards the neighbour, the last bit beside the church, the return to the turret. */
export function ends(s: Shape, f: Row) {
  const wall = (line: Spot[], v0: number, v1: number, what = CREAM) => run(s, line, [[0, v0], [0, v1]], what, false), [p, q] = f.corner ? [f.top.slice(0, 2), f.top.slice(2)] : [f.top.slice(2), f.top.slice(0, 2)]
  wall(p, DOWN, LEDGE[0], BLOCKS); wall(p, LEDGE[0], CORNICE[0] + 0.1); wall(q, LID[1] - 0.05, CORNICE[0] + 0.1); if (f.corner) return
  run(s, p, [[0, LEDGE[0]], [0.1, LEDGE[0] + 0.04], [0.14, LEDGE[1] - 0.06], [0, LEDGE[1]]], GREY, false)
}

/** The shell under a bow: its ribs run together on the wall and swell up to the ledge. */
export function shell(s: Shape, c: number, v0 = 7.3, v1 = LEDGE[0] + 0.02, reach = BOW.half + 0.04, out = BOW.out + 0.06) {
  const ribs = small ? 7 : 13, rings = small ? [0, 0.5, 1] : [0, 0.3, 0.62, 0.86, 1], n = ribs * 2, r = (reach ** 2 + out ** 2) / (2 * out), far = Math.asin(reach / r)
  const at = (k: number, t: number): P3 => { const a = -far + (2 * far * k) / n, up = t ** 1.7, x = Math.sin(a) * r, w = Math.cos(a) * r - (r - out), rib = k % 2 ? 0.045 : -0.02, grow = Math.sin((t * Math.PI) / 2); return [c + x * (0.3 + 0.7 * grow), v0 + (v1 - v0) * up + (1 - (x / reach) ** 2 < 0.02 ? 0 : 0), Math.max(0, w * grow + rib * Math.sin(Math.PI * Math.min(t, 0.85)))] }
  for (let j = 0; j + 1 < rings.length; j++) for (let k = 0; k < n; k++) s.flat([at(k, rings[j]), at(k + 1, rings[j]), at(k + 1, rings[j + 1]), at(k, rings[j + 1])], GREY); block(s, c - 0.17, c + 0.17, v0 - 0.12, v1, BOW.out + 0.08, GREY, 'kt'); block(s, c - 0.1, c + 0.1, v0 - 0.3, v0 - 0.12, BOW.out * 0.5, GREY, 'kt')
}
/** A bow, drawn on its own round wall: a stone rail before an arched window, a ledge, a second window, a cornice, the rail on its roof. */
export function bow(s: Shape) {
  const L = SWEEP, E = L + 0.3, v0 = LEDGE[1] - 0.05, rail: Hole = [-0.74, 0.74, 8.5, 9.2], h: Opening = { c: 0, foot: ARCHED[0], from: ARCHED[1], r: 0.74, rise: 0.34 }, up = hole(0, 0.82, UPPER)
  moulding(s, -E, E, [[0, LEDGE[0]], [0.07, LEDGE[0] + 0.01], [0.1, LEDGE[0] + 0.12], [0.2, LEDGE[0] + 0.18], [0.22, LEDGE[1] - 0.06], [0.1, LEDGE[1]], [0, LEDGE[1] + 0.01]], GREY, 0, 0, '')
  plain(s, -L, L, v0, ARCHED[0] - 0.05, [rail], GREY); balusters(s, rail); pierced(s, -L, L, ARCHED[0] - 0.05, 12.6, [h], CREAM, 0.28, GREY); arched(s, h, -0.28, [-0.25, 0.25]); dragged(s, outline(h), [[0, 0], [0, 0.07], [0.2, 0.07], [0.24, 0.12], [0.3, 0.12], [0.3, 0]], GREY); steps(s, 0, 11.72, 0.66); both((e) => block(s, e * 1.06, e * 1.2, v0, ARCHED[1] - 0.3, 0.06, GREY, 'kb'))
  moulding(s, -E, E, [[0, 12.5], [0.06, 12.52], [0.09, 12.64], [0.24, 12.7], [0.28, 12.78], [0.28, 12.84], [0, 12.88]], GREY, 0, 0, ''); plain(s, -L, L, 12.6, LID[0] + 0.05, [up], CREAM); light(s, up, { cols: 4, rows: [0.25, 0.5, 0.75] }); framed(s, up, 0.17); block(s, -1.02, 1.02, UPPER[0] - 0.09, UPPER[0], 0.18, GREY); slab(s, [[-1, 12.86], [1, 12.86], [0.92, UPPER[0] - 0.09], [-0.92, UPPER[0] - 0.09]], 0, 0.07, GREY, false, 'k'); bars(s, -0.9, 0.9, UPPER[0], 0.36, 0.13); if (!small) both((e) => tendril(s, e * 0.19, 13.06, 0.075, 0.1, e > 0 ? 0 : Math.PI, e * 1.1, BLOCKS, 0.022, 7))
  lids(s, -E, E, [[-L - 0.15, 0.12], [L + 0.15, 0.12]])
}
/** Turned posts of stone in an opening, a wall behind them. */
export function balusters(s: Shape, [a, b, c, d]: Hole, w = 0) { reveal(s, [a, b, c, d], w, 0.34, GREY); quad(s, a, b, c, d, w - 0.34, CREAM); posts(s, [[a, w - 0.14], [b, w - 0.14]], c - 0.06, d - c + 0.06, GREY, small ? 0.4 : 0.225, 0.11); block(s, -0.1 + (a + b) / 2, 0.1 + (a + b) / 2, c, d, w + 0.02, GREY, 'ktb', w - 0.24) }
/** The string under the last ledge of what stands forward, that ledge with its teeth, the stone rail on a line of the plan. */
export function lids(s: Shape, a: number, b: number, line: Spot[], ends = '') {
  const [v0, v1] = LID; moulding(s, a, b, [[0, BELT[0]], [0.05, BELT[0] + 0.02], [0.12, BELT[0] + 0.12], [0.14, BELT[1] - 0.03], [0, BELT[1]]], GREY, 0, 0, ends); moulding(s, a, b, [[0, v0 - 0.12], [0.07, v0 - 0.1], [0.09, v0 + 0.16], [0.26, v0 + 0.2], [0.28, v0 + 0.38], [0.36, v0 + 0.44], [0.4, v1 - 0.04], [0.38, v1], [-0.2, v1 + 0.01]], GREY, 0, 0, ends); teeth(s, a, b, v0, v0 + 0.19, 0.06, 0.24, 0.3, GREY); if (line.length) posts(s, line, v1, STONE - v1, GREY, small ? 0.5 : 0.26, 0.15)
}
/** The floor on a bow, its underside, drawn on the straight wall. */
export function deck(s: Shape, c: number) { const n = small ? 5 : 10, far = Math.asin(BOW.half / CURVE), line: Spot[] = Array.from({ length: n + 1 }, (_, i): Spot => { const a = -far + (2 * far * i) / n; return [c + Math.sin(a) * CURVE, Math.cos(a) * CURVE - (CURVE - BOW.out)] }); lid(s, [...line, [c + BOW.half, -0.1], [c - BOW.half, -0.1]], LID[1] + 0.01, FLOOR); lid(s, line, LEDGE[0], GREY, true) }
export const shield = (s: Shape, c: number, v: number, w: number, size: number) => carve(s, 'cartela', c, v, w, size)
