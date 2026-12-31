/** The long wing on the Gran Vía: over shops and a balcony that runs all along it great round arches, then piers of dark brick from bottom to top with strips of cream stone between them, full of windows, and a parapet out of which the piers rise in points. */
import { small } from '../../core/small'
import { curl, teeth } from '../cortes/plan'
import { slab } from '../espana/mould'
import { pierced } from '../jeronimos/gothic'
import { ring } from '../mayor/arcades'
import { plain, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { arched, balusters, block, BOWED, both, BRICK, coin, CORNICE, COURSES, CREAM, DEEP, fine, GRANITE, guard, hood, INK, light, LIVELY, MAIN, moulding, own, PAIR, PLASTER, quad, RAIL, ROWS, SHADED, SHOP, SLAB, STEEL, glazed } from './plan'

/** Half as wide as a strip of stone, and as the frame about a great arch; how far the strips lie behind the brick. */
export const STRIP = 1.26, FRAME = 1.42, SET = 0.24
/** The middles of the bays along a wall that is so long, `rest` metres of plain brick kept free at its left and its right end. */
export const middles = (half: number, n: number, left: number, right: number) => { const step = (2 * half - left - right) / n; return Array.from({ length: n }, (_, i) => -half + left + (i + 0.5) * step) }

/** One strip with its windows, the great arch at its foot, the panel between. */
function bay(s: Shape, c: number, i: number, swag: boolean) {
  // The arch in its frame of stone.
  const arch = { c, foot: SLAB[1] + 0.25, from: 11.2, r: 0.94, rise: 0.94 }; pierced(s, c - FRAME, c + FRAME, SLAB[1], MAIN[0], [arch], CREAM, 0.42, PLASTER, 0.07); arched(s, arch, -0.35, i * 7 + 1, [-0.34, 0.34]); ring(s, c, arch.r, arch.from, 0.17, 0.07, 0.05, CREAM, fine(14)); block(s, c - 0.1, c + 0.1, arch.from + arch.r - 0.04, MAIN[0] - 0.1, 0.2, CREAM, 'kt', 0.07)
  both((e) => s.box(Math.min(c + e * FRAME, c + e * (FRAME - 0.12)), SLAB[1], 0, Math.max(c + e * FRAME, c + e * (FRAME - 0.12)), MAIN[0], 0.11, CREAM, 'kt')); moulding(s, c - FRAME, c + FRAME, [[0, MAIN[0]], [0.13, MAIN[0] + 0.05], [0.13, MAIN[0] + 0.14], [0.24, MAIN[0] + 0.24], [0.24, MAIN[0] + 0.32], [0, MAIN[1]]], CREAM)
  // A field in the brick, a round shield in it, on the outermost ones a garland.
  const p0 = MAIN[1] + 0.22, p1 = ROWS[0][0] - 0.42; quad(s, c - 1.05, c + 1.05, p0, p1, 0.004, DEEP); if (!small) { for (const [a, b, v0, v1] of [[-1.05, 1.05, p1 - 0.05, p1], [-1.05, 1.05, p0, p0 + 0.05], [-1.05, -1, p0, p1], [1, 1.05, p0, p1]]) s.box(c + a, v0, 0, c + b, v1, 0.05, BRICK, 'k') }
  if (swag) { block(s, c - 0.92, c + 0.92, p0 + 0.12, p1 - 0.12, 0.06, CREAM); if (!small) both((e) => s.tube(Array.from({ length: 7 }, (_, k) => { const t = k / 6; return [c + e * (0.12 + t * 0.68), p1 - 0.28 - Math.sin(t * Math.PI) * 0.24, 0.09] as [number, number, number] }), [0.03, 0.055, 0.075, 0.085, 0.075, 0.055, 0.03], PLASTER, 5)) }
  coin(s, c, (p0 + p1) / 2 + (swag ? 0.06 : 0), swag ? 0.12 : 0.07, 0.24, CREAM, fine(16)); coin(s, c, (p0 + p1) / 2 + (swag ? 0.06 : 0), swag ? 0.15 : 0.1, 0.15, PLASTER, fine(12))
  // The strip: windows in rows, panels between them.
  const low = ROWS[0][0] - 0.22, top = CORNICE[0], holes = ROWS.map(([a, b]) => [c - 0.98, c + 0.98, a, b]), bow = { c, foot: BOWED[0], from: BOWED[1], r: 0.98, rise: 0.42 }, pair = [-0.5, 0.5].map((d) => ({ c: c + d, foot: PAIR[0], from: PAIR[1], r: 0.37, rise: 0.37 })), split = BOWED[0] - 0.7, over = PAIR[0] - 0.55
  plain(s, c - STRIP, c + STRIP, low, split, holes, CREAM, -SET); pierced(s, c - STRIP, c + STRIP, split, over, [bow], CREAM, 0.16, PLASTER, -SET); pierced(s, c - STRIP, c + STRIP, over, top, pair, CREAM, 0.16, PLASTER, -SET)
  both((e) => { const x = c + e * STRIP; s.flat(e < 0 ? [[x, low, 0], [x, low, -SET], [x, top, -SET], [x, top, 0]] : [[x, low, -SET], [x, low, 0], [x, top, 0], [x, top, -SET]], CREAM); block(s, x, x - e * 0.13, low, top, -SET + 0.09, CREAM, 'ktb', -SET) }); s.flat([[c - STRIP, low, 0], [c + STRIP, low, 0], [c + STRIP, low, -SET], [c - STRIP, low, -SET]], CREAM); block(s, c - STRIP - 0.08, c + STRIP + 0.08, low - 0.14, low, 0.1)
  holes.forEach((h, k) => { reveal(s, h, -SET, 0.16, PLASTER); light(s, c, 0.98, h[2], h[3], -SET - 0.14, i * 7 + k * 3 + 11); block(s, c - 1.06, c + 1.06, h[2] - 0.09, h[2], -SET + 0.08, CREAM, 'k', -SET); if (k) { guard(s, c, 0.96, h[2] + 0.04, -SET - 0.03); if (!small) block(s, c - 0.86, c + 0.86, ROWS[k - 1][1] + 0.3, h[2] - 0.3, -SET + 0.035, PLASTER, 'k', -SET) } })
  arched(s, bow, -SET - 0.14, i * 7 + 29, [-0.34, 0.34]); guard(s, c, 0.96, BOWED[0] + 0.04, -SET - 0.03); hood(s, c, 1.02, bow.from + 0.36, 0.36, -SET, 0.26)
  // The sill of the pair swings out like a cushion.
  block(s, c - 1.02, c + 1.02, over + 0.24, PAIR[0] - 0.02, -SET + 0.15, CREAM, 'k', -SET); pair.forEach((h, k) => { arched(s, h, -SET - 0.14, i * 7 + 31 + k, []); if (!small) ring(s, h.c, h.r, h.from, 0.1, -SET, 0.04, CREAM, fine(8)) }); s.lathe([[0.1, PAIR[0]], [0.1, PAIR[0] + 0.08], [0.065, PAIR[0] + 0.12], [0.06, PAIR[1] - 0.12], [0.11, PAIR[1]]], fine(8), CREAM, c, -SET + 0.03)
  for (const d of [-0.86, 0, 0.86]) curl(s, c + d, top, 0.62, 0.26, 0.24, -SET, CREAM)
}
/** What the brick between two strips ends in: a head of stone cut in points. */
const POINTS: Spot[] = [[-0.62, 0], [-0.44, -0.34], [-0.3, 0], [-0.15, -0.3], [0, 0], [0.15, -0.3], [0.3, 0], [0.44, -0.34], [0.62, 0], [0.62, 0.55], [-0.62, 0.55]]
function pier(s: Shape, u: number, half: number) {
  // Its edges lie a brick deeper on both sides.
  both((e) => { block(s, u + e * half, u + e * (half - 0.16), SLAB[1], CORNICE[0], 0.05, DEEP, 'ktb'); block(s, u + e * (half - 0.16), u, SLAB[1], CORNICE[0] + 0.5, 0.11, BRICK, 'ktb') })
  const k = Math.min(half / 0.62, 1); slab(s, POINTS.map(([a, v]): Spot => [u + a * k, CORNICE[0] + 0.5 + v]), 0.02, 0.2, CREAM, false, 'k'); block(s, u - half, u + half, CORNICE[0] + 1.05, RAILING + 0.12, 0.24, CREAM, '', -0.3)
}
/** Up to where the parapet goes. */
export const RAILING = CORNICE[1] + 1.05
/** The names over the shops; nobody has such a shop on the Gran Vía. */
export const SHOPS = ['LA ROTATIVA', 'TINTA Y PAPEL', 'CAFE GALERADA', 'EL TINTERO', 'LA GACETILLA', 'LINOTIPIA'] as const

/** All of a wall with bays, from the street up; shops: names over the ground floor, or none. low: how far the pavement lies below that before the tower, along the wall. */
export function bays(s: Shape, half: number, list: number[], low: (u: number) => number, seed: number, shops?: readonly string[]) {
  const top = CORNICE[0]
  plain(s, -half, half, SLAB[1] - 0.1, top + 0.6, list.flatMap((c) => [[c - FRAME, c + FRAME, SLAB[1] - 0.1, MAIN[0]], [c - STRIP, c + STRIP, ROWS[0][0] - 0.22, top]]), BRICK)
  list.forEach((c, i) => bay(s, c, seed + i, i === 0 || i === list.length - 1))
  // Between the strips piers; the cornice and a balustrade over each strip.
  const edges = [-half, ...list.flatMap((c) => [c - STRIP - 0.02, c + STRIP + 0.02]), half]; for (let i = 0; i < edges.length; i += 2) { const [a, b] = [edges[i], edges[i + 1]]; if (b - a > 0.3 && i && i < edges.length - 2) pier(s, (a + b) / 2, (b - a) / 2) }
  for (const c of list) { moulding(s, c - STRIP, c + STRIP, [[-SET, top], [0.02, top + 0.05], [0.02, top + 0.14], [0.2, top + 0.24], [0.22, top + 0.4], [0.3, top + 0.46], [0.3, CORNICE[1]], [-0.2, CORNICE[1]]], CREAM); balusters(s, c - STRIP, c + STRIP, CORNICE[1], 0.02, RAILING - CORNICE[1], CREAM) }
  both((e) => { const a = e > 0 ? edges[edges.length - 2] : edges[0], b = e > 0 ? edges[edges.length - 1] : edges[1]; moulding(s, a, b, [[0, top + 0.5], [0.12, top + 0.56], [0.12, top + 0.7], [0.2, top + 0.76], [0.2, RAILING - 0.15], [0.26, RAILING - 0.1], [0.26, RAILING + 0.05], [-0.3, RAILING + 0.05]], CREAM) })
  street(s, half, list, low, seed, shops)
}
/** The two lowest storeys: shops, or plain windows, and a low storey over them. */
export function ground(s: Shape, half: number, list: number[], low: (u: number) => number, seed: number, shops?: readonly string[]) {
  const open = 1.32, holes = list.flatMap((c) => { const foot = Math.max(low(c - 1), low(c + 1)) + (shops ? 0.12 : 1.1); return [[c - open, c + open, foot, SHOP[0] - 0.75], [c - 1.05, c + 1.05, SHOP[1] + 0.45, SLAB[0] - 0.75]] }), foot = Math.min(low(-half), low(half)) - 0.8
  plain(s, -half, half, foot, SLAB[0], holes, COURSES); moulding(s, -half, half, [[0, SHOP[0]], [0.1, SHOP[0] + 0.03], [0.1, SHOP[0] + 0.12], [0.2, SHOP[0] + 0.18], [0.2, SHOP[1]], [0, SHOP[1] + 0.04]], CREAM)
  holes.forEach((h, k) => {
    const c = (h[0] + h[1]) / 2, i = Math.floor(k / 2); reveal(s, h, 0, 0.4, PLASTER)
    if (k % 2) { glazed(s, h, -0.32, own(seed + i, 3), 4, [0.5], 0.06, STEEL); block(s, h[0] - 0.12, h[1] + 0.12, h[2] - 0.12, h[2], 0.08); return }
    if (!shops) { glazed(s, h, -0.32, own(seed + i, 5), 3, [0.6], 0.06, STEEL); return }
    // A shop: a sill of granite, panes, its door on one side, its name.
    const door = i % 2 ? -1 : 1, d = c + door * (open - 0.55); s.box(h[0], h[2] - 0.2, -0.4, h[1], h[2] + 0.35, -0.24, GRANITE, 'kb'); glazed(s, [h[0], h[1], h[2] + 0.35, h[3]], -0.32, LIVELY, 2, [0.78], 0.06, INK); s.box(d - 0.5, h[2] - 0.1, -0.3, d + 0.5, h[2] + 2.25, -0.22, INK, 'kb').box(d - 0.42, h[2] + 0.1, -0.22, d + 0.42, h[2] + 2.15, -0.215, STEEL, 'k').box(d - door * 0.32 - 0.02, h[2] + 0.9, -0.215, d - door * 0.32 + 0.02, h[2] + 1.35, -0.15, CREAM, 'k')
    s.box(h[0], h[3], 0, h[1], h[3] + 0.52, 0.07, INK, 'k'); write(s, shops[i % shops.length], c, h[3] + 0.13, 0.08, 0.26, 0.045, CREAM, 0.012)
  })
}
/** The same with the balcony over them. */
function street(s: Shape, half: number, list: number[], low: (u: number) => number, seed: number, shops?: readonly string[]) {
  ground(s, half, list, low, seed, shops)
  // Brackets with grooves between the bays, the slab they carry, balusters between blocks.
  const step = list.length > 1 ? list[1] - list[0] : 3.7, posts = [list[0] - step / 2, ...list.map((c) => c + step / 2)].filter((u) => Math.abs(u) < half - 0.1), out = 0.95
  for (const u of posts) { slab(s, [[0, SLAB[0]], [0, SHOP[1] + 0.9], [0.12, SHOP[1] + 0.95], [0.2, SHOP[1] + 1.5], [0.34, SHOP[1] + 2.05], [0.62, SHOP[1] + 2.5], [0.74, SLAB[0]]], u - 0.3, u + 0.3, CREAM, true); if (!small) for (const d of [-0.15, 0, 0.15]) block(s, u + d - 0.03, u + d + 0.03, SHOP[1] + 1.1, SLAB[0] - 0.5, 0.29, SHADED, 'k', 0.1) }
  const a = Math.max(-half, posts[0] - 0.6), b = Math.min(half, posts[posts.length - 1] + 0.6); s.flat([[a, SLAB[0], 0], [b, SLAB[0], 0], [b, SLAB[0], out], [a, SLAB[0], out]], SHADED); moulding(s, a, b, [[out - 0.1, SLAB[0]], [out - 0.1, SLAB[0] + 0.12], [out, SLAB[0] + 0.18], [out + 0.05, SLAB[0] + 0.24], [out + 0.05, SLAB[1]], [0, SLAB[1]]], CREAM); teeth(s, a, b, SLAB[0] - 0.12, SLAB[0], 0, out - 0.14, 0.42, CREAM)
  for (let i = 0; i + 1 < posts.length; i++) balusters(s, posts[i] + 0.24, posts[i + 1] - 0.24, SLAB[1], out - 0.16, RAIL - SLAB[1], CREAM); for (const u of [...posts, ...(posts[0] - a > 0.3 ? [a + 0.2, b - 0.2] : [])]) block(s, u - 0.24, u + 0.24, SLAB[1], RAIL + 0.06, out + 0.02, CREAM, '', out - 0.34)
  if (a > -half) plain(s, -half, a, SLAB[0], SLAB[1], [], CREAM); if (b < half) plain(s, b, half, SLAB[0], SLAB[1], [], CREAM)
}
