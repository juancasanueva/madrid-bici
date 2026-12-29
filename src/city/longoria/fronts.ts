/** The two fronts of the Palacio Longoria, along the Calle de Fernando VI and the Calle de Pelayo: five windows each, a balcony of stone with a hood on two thin columns in the middle, round windows in a roof of small tiles; at the end of each a higher house with two tall windows. */
import { grown, lid, run } from '../espana/mould'
import { ledge, plain } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { BACK, DEEP as INWARDS, LEFT, RIGHT } from './places'
import { BASE, bowed, carve, cell, CROWN, DARK, DEEP, EAVES, filled, FLAT, FLOOR, HEAD, loops, low, on, own, quad, rib, ROOF, ROOFED, small, STONE, straight, TILES, wall, window_ } from './plan'

/** The windows of a front, metres from where it leaves the tower. */
export const AXES = [2.7, 6.3, 9.85, 13.45, 17.05], MIDDLE = 2
/** The balcony: how far it goes to both sides of the middle, how far out, and there where it swells. */
export const BALCONY = { half: 4.85, out: 0.72, more: 0.34 } as const
/** The columns of the hood: to both sides of the middle, out from the wall. */
export const COLUMNS = { u: 1.05, w: 0.84, from: 5.95, to: 9.12 } as const
/** How far behind the wall the roof goes up; how deep a front is as far as the terraces behind it. */
export const ROOFS = { back: 0.85, deep: 5.4 } as const

/** The outline of the balcony, metres from its middle: out in the middle, round at its ends. */
const swell = (x: number) => BALCONY.out + BALCONY.more * Math.exp(-((x / 1.7) ** 4)) - 0.25 * Math.max(0, Math.abs(x) - BALCONY.half + 0.4) ** 1.5
function balcony(s: Shape, m: number) {
  const { half } = BALCONY, n = small ? 14 : 34, line: Spot[] = [[m - half, 0], ...Array.from({ length: n + 1 }, (_, i): Spot => { const x = -half + (2 * half * i) / n; return [m + x, swell(x)] }), [m + half, 0]]
  run(s, line, [[-0.55, 4.18], [-0.3, 4.36], [-0.1, 4.52], [0.02, 4.68], [0.1, 4.76], [0.1, 4.94], [0.05, FLOOR[1]], [-0.6, FLOOR[1] + 0.01]], STONE, false); quad(s, m - half, m + half, 4.18, 4.4, 0.02, STONE)
  // Fields of flowing stone at the ends and in the middle, iron between.
  const rail = 0.12; for (const [x, size] of [[-3.75, 1], [0, 1.08], [3.75, 1]]) carve(s, 'baranda', m + x, FLOOR[1] - 0.04, swell(x) - rail, size)
  for (const e of [-1, 1]) { const [a, b] = [1.05, 2.8], lay = (u: number, v: number, w: number): P3 => [u, v, swell(u - m) - rail + w]; loops(s, lay, m + (e > 0 ? a : -b), m + (e > 0 ? b : -a), FLOOR[1] + 0.06, FLOOR[1] + 0.92); const x = m + e * (half - 0.1); s.box(x - 0.09, FLOOR[1], 0, x + 0.09, FLOOR[1] + 0.94, 0.5, STONE, 'kb') }
  for (const x of [-4.1, -1.85, 0, 1.85, 4.1]) carve(s, 'hojas', m + x, 4.76, -0.02, x ? 1.05 : 1.2)
}
/** The hood in the middle, on its two columns. */
function hood(s: Shape, m: number) {
  const { u, w, from, to } = COLUMNS; carve(s, 'dosel', m, to - 0.02, 0)
  for (const e of [-1, 1]) { s.lathe([[0.15, from], [0.15, from + 0.07], [0.1, from + 0.14], [0.115, from + 0.3], [0.1, to - 0.62], [0.13, to - 0.56], [0.1, to - 0.5], [0.13, to - 0.32], [0.22, to - 0.1], [0.24, to + 0.04]], small ? 7 : 14, STONE, m + e * u, w); carve(s, 'flor', m + e * u, to - 0.24, w + 0.12, 0.5) }
}
/** A round window in the roof; its front stands on the edge of the cornice. */
export function oculus(s: Shape, c: number, seed: number) { const w = 0.1, v = EAVES[1]; carve(s, 'oculo', c, v, w); quad(s, c - 0.4, c + 0.4, v + 0.24, v + 1.48, w - 0.46, DARK); filled(s, [c - 0.36, c + 0.36, v + 0.26, v + 1.36], w - 0.45, seed, 0.12) }

/** What lies between the tower and the house at the end; e: 1 for the right front, -1 for the left. */
function middle(s: Shape, e: 1 | -1) {
  const line = e > 0 ? RIGHT : LEFT, [a, b] = e > 0 ? [line[0], line[1]] : [line[1], line[0]], long = wall(s, a, b), at = (d: number) => (e > 0 ? d : long - d), axes = AXES.map(at).sort((p, q) => p - q), m = at(AXES[MIDDLE]), cuts = [0, ...axes.slice(0, -1).map((u, i) => (u + axes[i + 1]) / 2), long]
  axes.forEach((c, i) => low(s, cuts[i], cuts[i + 1], DEEP, FLOOR[0] + 0.1, c, 0.82, 1.15, 3.78, own(c, e + 3)))
  const from = s.corners, foot = (c: number) => (Math.abs(c - m) < 4 ? FLOOR[1] : 6.02), holes = axes.map((c) => [c - 0.66, c + 0.66, foot(c), HEAD]); plain(s, 0, long, FLOOR[0], EAVES[0] + 0.1, holes, STONE)
  run(s, [[0, 0], [long, 0]], [[0, FLOOR[0]], [0.06, FLOOR[0] + 0.03], [0.09, FLOOR[0] + 0.12], [0.05, FLOOR[1] - 0.06], [0.1, FLOOR[1] - 0.03], [0.1, FLOOR[1]], [0, FLOOR[1] + 0.03]], STONE, false)
  axes.forEach((c, i) => {
    window_(s, c, 0.66, foot(c), HEAD, own(c, e + 7)); const mid = Math.abs(c - m) < 0.1
    if (!mid) carve(s, 'corona', c, HEAD + 0.04, 0.0, 0.98)
    if (foot(c) > 6) { s.box(c - 0.86, 5.9, 0, c + 0.86, 6.02, 0.2, STONE, 'k'); carve(s, 'friso', c, 5.5, 0.01, 0.66) }
    if (i < 4) { const u = (c + axes[i + 1]) / 2; if (Math.abs(u - m) > 2.5) { carve(s, 'flor', u, 9.55, 0.02, 1.05); carve(s, 'stem', u, 9.1, 0.0, 0.8) } }
  })
  // Whips of stone that run from window to window under the cornice.
  if (!small) for (let i = 0; i < 4; i++) { const [p, q] = [axes[i], axes[i + 1]], u = (p + q) / 2; rib(s, straight, [[p + 0.5, 10.12, 0.08], [p + 1.1, 9.75, 0.05], [u, 10.05, 0.09], [q - 1.1, 9.75, 0.05], [q - 0.5, 10.12, 0.08]], 0.05); rib(s, straight, [[p + 1.25, 6.4, 0], [p + 1.32, 8.2, 0.02], [u, 8.95, 0.04], [q - 1.32, 8.2, 0.02], [q - 1.25, 6.4, 0]], 0.035) }
  balcony(s, m); hood(s, m)
  const edge: Spot[] = [[-0.3, 0], [long + 0.3, 0]]
  run(s, edge, [[0, EAVES[0]], [0.05, EAVES[0] + 0.03], [0.09, EAVES[0] + 0.17], [0.26, EAVES[0] + 0.32], [0.5, EAVES[0] + 0.45], [0.6, EAVES[0] + 0.52], [0.7, EAVES[0] + 0.56], [0.7, EAVES[1] - 0.04], [0.65, EAVES[1]], [-0.05, EAVES[1] + 0.04]], STONE, false)
  // The roof: a steep slope of small tiles, a roll of stone over it, flat from there on.
  run(s, edge, [[-0.02, EAVES[1]], [-0.16, 11.7], [-0.42, 12.6], [-ROOFS.back + 0.05, ROOF - 0.12]], TILES, false); run(s, edge, [[-ROOFS.back + 0.02, ROOF - 0.18], [-ROOFS.back + 0.12, ROOF - 0.1], [-ROOFS.back + 0.08, ROOF], [-ROOFS.back - 0.12, ROOF + 0.02]], STONE, false); run(s, edge, [[-ROOFS.back - 0.1, ROOF], [-ROOFS.deep, ROOF - 0.35]], ROOFED, false); run(s, edge, [[-ROOFS.deep, ROOF - 0.35], [-ROOFS.deep, 9.8]], STONE, false)
  ledge(s, from, BASE, FLOOR[1] + 0.05); axes.forEach((c) => oculus(s, c, own(c, e + 11)))
}
/** Where a front ends against the tower: its wall goes in as far as that. */
function shoulder(s: Shape, e: 1 | -1) {
  const p = (e > 0 ? RIGHT : LEFT)[0], q = (e > 0 ? RIGHT : LEFT)[1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), o: Spot = [((q[1] - p[1]) / l) * e, (-(q[0] - p[0]) / l) * e], inner: Spot = [p[0] + o[0] * 3.2, p[1] + o[1] * 3.2], [a, b] = e > 0 ? [inner, p] : [p, inner], long = wall(s, a, b), out = e > 0 ? long : 0, from = s.corners
  quad(s, 0, long, DEEP, EAVES[0] + 0.1, 0, STONE); run(s, [[0, 0], [long, 0]], [[0, EAVES[0]], [0.06, EAVES[0] + 0.05], [0.26, EAVES[0] + 0.32], [0.5, EAVES[0] + 0.45], [0.7, EAVES[0] + 0.56], [0.7, EAVES[1] - 0.04], [0.65, EAVES[1]], [-0.05, EAVES[1] + 0.04]], STONE, false)
  // The end of the roof behind it.
  const f = (d: number, v: number): P3 => [e > 0 ? long - d : d, v, 0], r: P3[] = [f(0, EAVES[1]), f(3.2, EAVES[1]), f(3.2, ROOF), f(ROOFS.back, ROOF), f(0.42, 12.6), f(0.16, 11.7)]; s.flat(e > 0 ? r.reverse() : r, TILES)
  for (const d of [0.12, 0.32]) rib(s, straight, [[out - e * d, 0.2, 0], [out - e * d, 5, 0.03], [out - e * d, 9.6, 0.03], [out - e * (d + 0.05), 10.2, 0.12]], 0.06); ledge(s, from, BASE, FLOOR[1] + 0.05)
}

/** The windows of the house at an end, metres from its middle. */
export const PAIR = [-1.95, 1.95], GREAT = { half: 0.98, foot: FLOOR[1] + 0.02, head: 8.75 } as const
/** One side of a house at the end, its windows where told: tall ones that stand on a common balcony, blinds rolled up behind a bow of stone over each. */
export function face(s: Shape, a: Spot, b: Spot, axes: number[], seed: number, ground = true) {
  const long = wall(s, a, b), cuts = [0, ...axes.slice(0, -1).map((u, i) => (u + axes[i + 1]) / 2), long]; if (ground) axes.forEach((c, i) => low(s, cuts[i], cuts[i + 1], DEEP, FLOOR[0] + 0.1, c, 1, 1.05, 3.95, own(c, seed))); else quad(s, 0, long, DEEP, FLOOR[0] + 0.1, 0, STONE)
  const from = s.corners, { half, foot, head } = GREAT, box = [9.35, 10.55]
  axes.forEach((c, i) => {
    cell(s, cuts[i], cuts[i + 1], FLOOR[0], 9.1, 0, bowed(c, half, foot, head, 0.34), 0.4, STONE, STONE, small ? 6 : 14); filled(s, [c - half, c + half, foot, head], -0.4, own(c, seed + 1), 0.04)
    // Where the blind is rolled up: a sunken field under a bow that flows over into the ribs beside the window.
    cell(s, cuts[i], cuts[i + 1], 9.1, CROWN[0] + 0.1, 0, bowed(c, half + 0.04, box[0], box[1], 0.4), 0.22, STONE, STONE, small ? 6 : 14); quad(s, c - half - 0.04, c + half + 0.04, box[0], box[1], -0.22, STONE); if (!small) for (let v = box[0] + 0.1; v < box[1] - 0.2; v += 0.12) s.box(c - half, v, -0.22, c + half, v + 0.06, -0.19, STONE, 'klr')
    for (const e of [-1, 1]) { rib(s, straight, [[c + e * (half + 0.12), FLOOR[1], 0], [c + e * (half + 0.14), 8, 0.03], [c + e * (half + 0.16), 9.9, 0.06], [c + e * (half * 0.75), 10.75, 0.1], [c + e * 0.3, 11.0, 0.12], [c, 11.22, 0.14]], 0.085); rib(s, straight, [[c + e * (half + 0.3), FLOOR[1], 0], [c + e * (half + 0.33), 9.6, 0.04], [c + e * (half + 0.12), 10.9, 0.07], [c + e * 0.42, 11.25, 0.08], [c + e * 0.1, 11.6, 0.1]], 0.05) }
    s.tube([[c - half, 8.95, 0.02], [c - half * 0.5, 9.1, 0.12], [c, 9.15, 0.15], [c + half * 0.5, 9.1, 0.12], [c + half, 8.95, 0.02]], [0.06, 0.09, 0.1, 0.09, 0.06], STONE, 6); for (const x of small ? [0] : [-0.5, 0, 0.5]) carve(s, 'flor', c + x, 9.12 - Math.abs(x) * 0.12, 0.14, 0.42)
    carve(s, 'friso', c, 12.45, 0.0, 1.02)
  })
  // Heads with hair like water between the windows and at both ends, stems that hang from flowers under them.
  for (const [i, u] of [...cuts].entries()) { const end = i === 0 || i === cuts.length - 1, x = end ? (i ? u - 0.55 : u + 0.55) : u; if (end) carve(s, 'flor', x, 10.35, 0.04, 1.1); else carve(s, 'dama', x, 11.45, 0.02, 0.62); carve(s, 'stem', x, end ? 10 : 10.62, 0.02, 1.15) }
  const edge: Spot[] = [[0, 0], [long, 0]]; run(s, edge, [[0, FLOOR[0]], [0.09, FLOOR[0] + 0.12], [0.1, FLOOR[1]], [0, FLOOR[1] + 0.03]], STONE, false)
  ledge(s, from, BASE, FLOOR[1] + 0.05); return long
}
/** The balcony before such a side: from u to u, a post of stone at each end, fields of iron between ribs. */
export function long_(s: Shape, u0: number, u1: number) {
  const out = 0.8, line: Spot[] = [[u0, 0], [u0, out - 0.18], [u0 + 0.18, out], [u1 - 0.18, out], [u1, out - 0.18], [u1, 0]], n = Math.round((u1 - u0) / 1.75), d = (u1 - u0 - 0.3) / n
  run(s, line, [[-0.6, 4.2], [-0.3, 4.4], [-0.05, 4.6], [0.08, 4.74], [0.08, 4.94], [0.03, FLOOR[1]], [-0.7, FLOOR[1] + 0.01]], STONE, false); for (let i = 0; i <= n; i++) { const u = u0 + 0.15 + i * d, w = out - 0.13; s.tube([[u, 4.7, w], [u, 5.2, w + 0.06], [u, 5.7, w], [u, 6, w + 0.05]], [0.13, 0.09, 0.08, 0.12], STONE, small ? 5 : 7); carve(s, 'hojas', Math.min(Math.max(u, u0 + 0.7), u1 - 0.7), 4.78, -0.02, 0.84) }
  s.tube([[u0 + 0.1, 5.98, 0], [u0 + 0.12, 5.98, out - 0.13], [u1 - 0.12, 5.98, out - 0.13], [u1 - 0.1, 5.98, 0]], 0.075, STONE, 6)
  for (let i = 0; i < n; i++) loops(s, straight, u0 + 0.15 + i * d + 0.12, u0 + 0.15 + (i + 1) * d - 0.12, FLOOR[1] + 0.08, 5.9, out - 0.13)
  for (const u of [u0 + 0.12, u1 - 0.12]) loops(s, (p, v, w) => [u + w, v, p], 0.05, out - 0.2, FLOOR[1] + 0.08, 5.9)
}
/** The corners of the house at an end as one goes round it: its front from left to right, then in and back again. The one on the Calle de Pelayo goes through as far as the garden. */
export function block(e: 1 | -1): Spot[] {
  const [a, b] = e > 0 ? [RIGHT[2], RIGHT[3]] : [LEFT[3], LEFT[2]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), end = BACK[BACK.length - 1], n: Spot = e > 0 ? [((b[1] - a[1]) / l) * INWARDS[0], (-(b[0] - a[0]) / l) * INWARDS[0]] : [end[0] - a[0], end[1] - a[1]]; return [a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]
}
/** Where its windows stand on the side to the garage, metres from its end at the garden. */
export const SOUTH = [2.05, 5.35, 8.7, 12.05]
/** The cornice of such a house, and what stands on it. */
export function crown(s: Shape, e: 1 | -1) {
  const line = block(e), from = s.corners; on(s, 0, 0)
  run(s, line, [[0, CROWN[0] - 0.12], [0.06, CROWN[0] - 0.06], [0.1, CROWN[0] + 0.12], [0.28, CROWN[0] + 0.3], [0.56, CROWN[0] + 0.45], [0.68, CROWN[0] + 0.53], [0.8, CROWN[0] + 0.58], [0.8, CROWN[1] - 0.06], [0.74, CROWN[1]], [-0.4, CROWN[1] + 0.04], [-0.4, CROWN[1] - 0.5]], STONE); lid(s, grown(line, -0.38), CROWN[1] - 0.45, FLAT); ledge(s, from, BASE, FLOOR[1] + 0.05)
}

export function fronts(s: Shape) {
  for (const e of [1, -1] as const) {
    middle(s, e); shoulder(s, e); const [a, b, c, d] = block(e), long = face(s, a, b, PAIR.map((u) => u + Math.hypot(b[0] - a[0], b[1] - a[1]) / 2), e * 17 + 20); long_(s, 0.5, long - 0.5); crown(s, e)
    wall(s, a, b); for (const u of [0.55, long / 3 + 0.1, (2 * long) / 3 - 0.1, long - 0.55]) carve(s, 'remate', u, CROWN[1] - 0.02, 0.15, 0.85)
    // Its other sides: one over the roof of the front, one against the neighbour or, on the Calle de Pelayo, over the way down to the garage, as rich as the front.
    const mark = s.corners; for (const [i, [p, q]] of [[b, c], [c, d], [d, a]].entries()) { if (e < 0 && i === 2) { ledge(s, mark, BASE, FLOOR[1] + 0.05); const deep = face(s, p, q, SOUTH, 61); long_(s, 0.6, deep - 0.6); wall(s, p, q); for (const u of [0.55, deep / 3, (2 * deep) / 3]) carve(s, 'remate', u, CROWN[1] - 0.02, 0.15, 0.85) } else quad(s, 0, wall(s, p, q), DEEP, CROWN[0], 0, STONE) }
    if (e > 0) ledge(s, mark, BASE, FLOOR[1] + 0.05)
  }
}
