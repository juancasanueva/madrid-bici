/** One bay of the Palacio de la Equitativa, storey by storey: the arch on the street with its irons, the tall windows behind the long balcony, those with a balcony and a gable of their own, plain ones, and pairs under the cornice. */
import { small } from '../../core/small'
import { arched, cell } from '../almudena/body'
import { pediment } from '../cibeles/masonry'
import { curl, quad, shutters } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { bowed } from '../navy/plan'
import { framed, glazed, moulding, pane, plain, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { BAND, belly, block, both, carve, CARVED, CORNICE, courses, CREAM, DARK, fan, fine, GAP, GRANITE, grated, GREEN, GREY, IMPOST, IRON, LEDGE, PLINTH, SLAB, spray, SPRING, LEAF, UMBER, UPPER, wrought } from './plan'

/** The arches on the street: a flat bow in most bays; in the middle of a front a full round one between two narrow ones. Half as wide, how high they go over the piers. */
export const ARCHES = { flat: { half: 1.17, rise: 1.2 }, narrow: { half: 0.84, rise: 1.15 }, full: { half: 1.36, rise: 1.36 }, gate: { half: 1.2, rise: 1.2 } } as const
export type Kind = keyof typeof ARCHES
/** From where to where the iron plate over the windows on the street goes, and how deep these lie. */
export const PLATE = [4.3, 5.4] as const, DEEP = 0.5
/** A bay on the street from u0 to u1, its arch in the middle; street: how high the pavement lies before it; door: one goes in here. */
export function street(s: Shape, u0: number, u1: number, c: number, kind: Kind, seed: number, low: number, door = false) {
  const { half, rise } = ARCHES[kind], foot = door ? low - 0.3 : PLINTH, a = c - half, b = c + half, round = kind === 'full' || kind === 'gate', hole = round ? arched(c, half, foot, SPRING) : bowed(c, half, foot, SPRING, rise)
  cell(s, u0, u1, foot, SLAB[0], 0, hole, DEEP, CREAM, CREAM, fine(14)); fan(s, c, half, hole.high, SLAB[0], kind === 'narrow' ? 5 : 8)
  // The piers in blocks, a ledge on each; the base with a grating to the cellar where the street lies low enough.
  for (const [p, q] of [[u0, a], [b, u1]]) { courses(s, p, q, PLINTH, IMPOST[0], 0.07); block(s, p, q, IMPOST[0], IMPOST[1] - 0.1, 0.11); block(s, p, q, IMPOST[1] - 0.1, IMPOST[1], 0.17) }
  for (const [p, q] of door ? [[u0, a], [b, u1]] : [[u0, u1]]) { block(s, p, q, low - 0.4, PLINTH - 0.14, 0.13, GRANITE, 'kb'); block(s, p, q, PLINTH - 0.14, PLINTH, 0.1, CREAM) }
  if (!door && PLINTH - low > 0.75) { const h = [c - 0.55, c + 0.55, low + 0.3, PLINTH - 0.25]; quad(s, h[0], h[1], h[2], h[3], 0.133, DARK); if (!small) for (let u = h[0] + 0.1; u < h[1]; u += 0.15) block(s, u - 0.012, u + 0.012, h[2], h[3], 0.15, IRON, 'ktb', 0.13) }
  // Over the plate the glass in the bow, or a net of iron in the round one; under it the window behind its bars.
  const top = SPRING + rise, w = -DEEP
  if (round) { quad(s, a, b, PLATE[1] - 0.05, top + 0.02, w - 0.05, UMBER); for (const [k, n] of small ? [[0.55, 2]] : [[0.28, 1], [0.6, 3], [0.9, 5]]) for (let i = 0; i < n; i++) { const t = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0, x = t * half * k * 0.86, y = Math.sqrt(Math.max(1 - (t * 0.86) ** 2, 0)) * half * k; wreath(s, c + x, SPRING + y * 0.92, half * 0.19, w + 0.02) } } else sash(s, [a - 0.03, b + 0.03, PLATE[1] - 0.05, top + 0.02], w, own(seed, 1), [a + 0.03, c - half * 0.42, c + half * 0.42, b - 0.03], [PLATE[1]])
  block(s, a, b, PLATE[0], PLATE[0] + 0.3, w + 0.2, UMBER, 'klr', w); block(s, a, b, PLATE[1] - 0.1, PLATE[1], w + 0.18, UMBER, 'klr', w); wrought(s, a, b, PLATE[0] + 0.3, PLATE[1] - 0.1, w + 0.08)
  if (door) { gate(s, a, b, low, PLATE[0], w); return }
  pane(s, [a, b, PLINTH, PLATE[0]], w - 0.02, own(seed, 2)); both((e) => block(s, c + e * (half - 0.05) - 0.05, c + e * (half - 0.05) + 0.05, PLINTH, PLATE[0], w + 0.06, GREEN, 'ktb', w)); block(s, c - 0.03, c + 0.03, PLINTH, PLATE[0], w + 0.03, GREEN, 'ktb', w); grated(s, a, b, PLINTH, PLATE[0], w + 0.16)
}
/** Panes in a frame of dark green wood: posts at the places told, a rail on every height. */
function sash(s: Shape, hole: number[], w: number, seed: number, posts: number[], rails: number[]) { const [a, b, c, d] = hole; pane(s, hole, w, seed); for (const u of posts) block(s, u - 0.045, u + 0.045, c, d, w + 0.08, GREEN, 'ktb', w); for (const v of rails) block(s, a, b, v - 0.045, v + 0.045, w + 0.07, GREEN, 'klr', w) }
/** A ring of iron with a knob in it. */
function wreath(s: Shape, c: number, v: number, r: number, w: number) { const n = small ? 5 : 9, at = (i: number, k: number): Spot => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * r * k, v + Math.sin(a) * r * k] }; for (let i = 0; i < n; i++) s.flat([[...at(i, 0.72), w], [...at(i, 1), w], [...at(i + 1, 1), w], [...at(i + 1, 0.72), w]], LEAF); if (!small) for (const a of [0, 1, 2]) { const x = Math.cos((a * Math.PI) / 3) * r, y = Math.sin((a * Math.PI) / 3) * r; s.bar([c - x, v - y, w], [c + x, v + y, w], 0.035, 0.02, LEAF, [0, 0, 1]) } }
/** Two leaves of iron and glass. */
function gate(s: Shape, a: number, b: number, low: number, top: number, w: number) {
  const m = (a + b) / 2; pane(s, [a, b, low, top], w - 0.02, 0.789)
  for (const [p, q] of [[a, m - 0.01], [m + 0.01, b]]) { block(s, p, q, low - 0.02, low + 0.7, w + 0.09, GREEN, 'k', w - 0.02); for (const u of [p + 0.06, q - 0.06]) block(s, u - 0.06, u + 0.06, low + 0.7, top, w + 0.09, GREEN, 'k', w - 0.02); block(s, p, q, top - 0.16, top, w + 0.09, GREEN, 'k', w - 0.02); grated(s, p + 0.14, q - 0.14, low + 0.72, top - 0.18, w + 0.06) }
}

/** The windows over it, from the long balcony up: [half as wide, foot, head]. */
export const FIRST = [0.64, SLAB[1] + 0.02, 11.75] as const, SECOND = [0.58, UPPER[1], 16.05] as const, THIRD = [0.56, 18.5, 20.75] as const, PAIR = { off: 0.48, half: 0.36, foot: 23.2, head: 25.05 }
const holeOf = ([half, foot, head]: readonly [number, number, number], c: number) => [c - half, c + half, foot, head]
/** An opening whose sides are of pale stone, dark green wood deep in it. */
function window(s: Shape, hole: number[], seed: number, rows: number[], deep = 0.34) { reveal(s, hole, 0, deep, CREAM); glazed(s, hole, -deep, seed, 2, small ? [] : rows, 0.05, GREEN) }
/** What lies over the long balcony. plate: how the wall ends on either side. */
export function storeys(s: Shape, u0: number, u1: number, c: number, seed: number) {
  const first = holeOf(FIRST, c), second = holeOf(SECOND, c), third = holeOf(THIRD, c)
  plain(s, u0, u1, SLAB[1], BAND[0], [first, second, third], GREY)
  // Behind the long balcony: shutters folded out, a head of leaves over the middle of the window.
  window(s, first, own(seed, 3), [0.3, 0.78]); framed(s, first, 0, 0.2, 0.07, CREAM); shutters(s, first, -0.3, 0.3)
  block(s, c - 0.84, c + 0.84, 11.95, 12.1, 0.11); block(s, c - 0.15, c + 0.15, 11.62, 12.2, 0.2, CARVED); if (!small) both((e) => { block(s, c + e * 0.24 - 0.08, c + e * 0.24 + 0.08, 11.86, 12.16, 0.13, CARVED); block(s, c + e * 0.74 - 0.05, c + e * 0.74 + 0.05, 8.6, 11.95, 0.1, CARVED, 'ktb') })
  // A balcony on three brackets, its railing swells.
  both((e) => curl(s, c + e * 0.8, UPPER[0], 0.72, 0.56, 0.22, 0, CARVED)); curl(s, c, UPPER[0], 0.76, 0.42, 0.24, 0, CARVED)
  const half = 1.02, out = 0.72; for (const [k, v0, v1] of [[0.1, UPPER[0], UPPER[0] + 0.12], [0.03, UPPER[0] + 0.12, UPPER[0] + 0.2], [0, UPPER[0] + 0.2, UPPER[1]]]) block(s, c - half + k, c + half - k, v0, v1, out - k); belly(s, c, half - 0.1, UPPER[1], out - 0.12)
  window(s, second, own(seed, 4), [0.7]); framed(s, second, 0, 0.2, 0.08, CREAM); if (own(seed, 9) < 0.6) shutters(s, second, -0.3, 0.12)
  both((e) => curl(s, c + e * 0.94, 16.75, 0.95, 0.34, 0.2, 0, CARVED)); block(s, c - 0.84, c + 0.84, 16.25, 16.72, 0.05, CARVED); pediment(s, c, 16.72, 1.24, 0.92, 0.5, CREAM)
  window(s, third, own(seed, 5), [0.68], 0.3); framed(s, third, 0, 0.2, 0.08, CREAM, 0.12)
}
/** The carved band, the ledge with its iron sprays, two windows with a pillar between them. */
export function top(s: Shape, u0: number, u1: number, c: number, seed: number) {
  const { off, half, foot, head } = PAIR, holes = [-1, 1].map((e) => [c + e * off - half, c + e * off + half, foot, head])
  quad(s, u0, u1, BAND[0], BAND[1], 0.02, CARVED); const size = Math.min((u1 - u0) * 0.95, 3.1) / 2.4; carve(s, 'scrolls', c, (BAND[0] + BAND[1]) / 2, 0.03, size)
  plain(s, u0, u1, BAND[1], CORNICE[0], holes, CREAM); holes.forEach((h, i) => { reveal(s, h, 0, 0.3, CREAM); glazed(s, h, -0.3, own(seed, 6 + i), 1, small ? [] : [0.66], 0.05, GREEN) })
  s.lathe(([[0.13, foot], [0.13, foot + 0.08], [0.09, foot + 0.14], [0.08, head - 0.3], [0.12, head - 0.24], [0.1, head - 0.18], [0.16, head - 0.06]] as [number, number][]).filter((_, i) => !small || i % 2 === 0), small ? 5 : 8, CREAM, c, 0.04); block(s, c - 0.17, c + 0.17, head - 0.07, head, 0.2)
  block(s, c - 1.05, c + 1.05, head + 0.02, head + 0.16, 0.08); block(s, c - 1.05, c + 1.05, foot - 0.16, foot, 0.1); both((e) => { block(s, c + e * 0.93 - 0.07, c + e * 0.93 + 0.07, foot, head, 0.06); spray(s, c + e * 1.3, e) })
}
/** Along everything: the long balcony, the band and the ledge, the cornice on its brackets; l, r: how it grows at an end that meets another wall. */
export function lengths(s: Shape, u0: number, u1: number, ends = 'lr') {
  moulding(s, u0, u1, [[0, SLAB[0] - 0.02], [0.9, SLAB[0]], [0.94, SLAB[0] + 0.14], [1.04, SLAB[0] + 0.2], [1.12, SLAB[0] + 0.4], [1.2, SLAB[0] + 0.46], [1.2, SLAB[1] - 0.04], [1.16, SLAB[1]], [0, SLAB[1] + 0.01]], CREAM, 0, 0, ends)
  moulding(s, u0, u1, [[0, BAND[0] - 0.16], [0.1, BAND[0] - 0.13], [0.12, BAND[0] - 0.03], [0.02, BAND[0]]], CREAM, 0, 0, ends)
  moulding(s, u0, u1, [[0.02, BAND[1]], [0.14, BAND[1] + 0.03], [0.2, BAND[1] + 0.14], [0.4, BAND[1] + 0.2], [0.42, LEDGE - 0.02], [0, LEDGE]], CREAM, 0, 0, ends)
  const [a, b] = CORNICE; moulding(s, u0, u1, [[0, a], [0.1, a + 0.03], [0.12, a + 0.24], [0.22, a + 0.3], [0.22, a + 0.66], [0.72, a + 0.7], [0.74, a + 0.92], [0.86, a + 1.02], [0.95, a + 1.3], [0.95, b - 0.04], [0.9, b], [-0.3, b + 0.02]], CREAM, 0, 0, ends)
  const gap = small ? 1.1 : 0.5, n = Math.round((u1 - u0) / gap); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n; s.box(u - 0.12, a + 0.36, 0.2, u + 0.12, a + 0.72, 0.62, CARVED, 'kt') }
  if (!small) for (let u = u0 + 0.12; u < u1 - 0.1; u += 0.2) s.box(u, a + 0.1, 0.1, u + 0.11, a + 0.24, 0.17, CARVED, 'kt')
}
export { GAP }
