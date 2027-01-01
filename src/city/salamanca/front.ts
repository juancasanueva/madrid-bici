/** The palace itself: nine windows wide, the three in the middle over a porch of three arches, all white and carved all over; the other sides plainer, tiles and panes on its roof. */
import { small } from '../../core/small'
import type { Opening } from '../almudena/body'
import { band, scrolls, whorl } from '../armeria/iron'
import { dragged } from '../cibeles/masonry'
import { grown, lid, run } from '../espana/mould'
import { risen } from '../manuel/plan'
import { lantern } from '../mayor/arcades'
import { column, DARK, LIVELY, pane } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { HOUSES } from './places'
import { along, BEAM, BLACK, block, both, carve, curl, DECK, dentils, FOOTING, girdle, GRANITE, grille, hood, IRON, LEDGE, leafPost, ledge, LOWER, lunette, on, PANES, parapet, plain, plainPost, PLINTH, quad, RAILS, SASH, STRING, STUCCO, SUNK, TILE, TOP, UPPER, wall, WHITE, window, WOOD, type Hole } from './plan'

/** The middles of the three windows on either side; the part that comes forward, half as wide, how far; the arches under it. */
export const BAYS = [-17.45, -13.4, -9.35, 9.35, 13.4, 17.45], MIDST = { half: 7.5, out: 0.5 } as const, ARCH = { at: [-4.7, 0, 4.7], half: 1.35, spring: 5.02 } as const
/** The flat pillars of one side, and the piers between the arches. */
const POSTS = [11.37, 15.42, 19.52, 20.68], PIERS = [-6.88, -2.35, 2.35, 6.88]
/** How deep the porch is. */
const DEEP = 1.4
const RING = HOUSES.palace.ring as Spot[], [A, B, C, D] = RING, { half: M, out: O } = MIDST
/** The house with the part that comes forward. */
const OUTLINE: Spot[] = [A, [-M, 0], [-M, O], [M, O], [M, 0], B, C, D]

/** An iron balcony before a window: posts under a dark rail, scrolls below them. */
function balcony(s: Shape, c: number, half = 0.96, out = 0.46) {
  const v = STRING[1] + 0.03, low = v + 0.3, top = v + 0.92, bar = (u: number, w: number) => s.box(u - 0.018, low, w - 0.018, u + 0.018, top, w + 0.018, IRON, 'tb')
  s.box(c - half - 0.04, v, 0, c + half + 0.04, v + 0.07, out + 0.04, IRON, 'kb')
  for (const [y, t] of [[low, 0.018], [top, 0.035]]) { s.box(c - half - 0.02, y - t, out - 0.025, c + half + 0.02, y + t, out + 0.025, IRON); both((e) => s.box(c + e * half - 0.025, y - t, 0, c + e * half + 0.025, y + t, out, IRON, 'kf')) }
  both((e) => { s.box(c + e * half - 0.03, v, out - 0.03, c + e * half + 0.03, top + 0.03, out + 0.03, IRON, 'b'); along(0.02, out - 0.03, 0.16, (w) => bar(c + e * half, w)) })
  along(c - half, c + half, 0.155, (u) => bar(u, out)); if (!small) along(c - half, c + half, 0.48, (u) => scrolls(s, u, v + 0.06, 0.22, 0.23, out, IRON, false, 0.022))
}
/** One of the windows beside the middle: bars and a shell below; above a balcony, a ledge on brackets and a shield among scrolls. */
function bay(s: Shape, c: number) {
  const [half, , head] = LOWER, [wide, , lintel] = UPPER
  window(s, c, LOWER, 0.25, 0.08, []); grille(s, c - half, c + half, LOWER[1] + 0.03, head - 0.06, -0.08, 0.15); hood(s, c, half + 0.5, [4.86, 5.08], 0.28); lunette(s, c, 5.09, 0.62, 0.22)
  quad(s, c - 0.42, c + 0.42, 0.42, 1.06, 0.09, BLACK); grille(s, c - 0.42, c + 0.42, 0.42, 1.06, 0.1, 0.12)
  window(s, c, UPPER); quad(s, c - wide - 0.26, c + wide + 0.26, lintel + 0.26, 12.3, 0.05, WHITE); carve(s, 'scrolls', c, lintel + 0.4, 0.05, 0.6); hood(s, c, wide + 0.66, [12.27, 12.62], 0.42, 0.8); balcony(s, c)
  // The shield in its leaves, a small shell on it.
  const n = small ? 6 : 12; s.flat(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * 0.36, 13.15 + Math.sin(a) * 0.42, 0.06] as const }), WHITE); carve(s, 'cartouche', c, 13.12, 0.06, 0.98)
  if (!small) both((e) => { whorl(s, c + e * 0.66, 12.86, 0.05, 0.2, e > 0 ? Math.PI : 0, e * -1.6, 0.045, WHITE); whorl(s, c + e * 1.02, 12.78, 0.05, 0.13, e > 0 ? Math.PI : 0, e * -1.5, 0.035, WHITE) })
  s.box(c - 0.1, 13.6, 0, c + 0.1, 13.72, 0.1, WHITE, 'k')
}
/** The wall of the yellow part to one side, from u0 to u1. */
function flank(s: Shape, u0: number, u1: number) {
  const us = BAYS.filter((c) => c > u0 && c < u1), hole = (c: number, [half, a, b]: Hole) => [c - half, c + half, a, b], posts = POSTS.flatMap((p) => [p, -p]).filter((p) => p > u0 && p < u1)
  plain(s, u0, u1, PLINTH - 0.2, BEAM + 0.05, us.flatMap((c) => [hole(c, LOWER), hole(c, UPPER)]), STUCCO)
  for (const c of us) bay(s, c)
  // The white foot of the upper storey, open where the windows come down.
  const edges = [u0, ...us.flatMap((c) => [c - UPPER[0] - 0.26, c + UPPER[0] + 0.26]), u1]; for (let i = 0; i < edges.length; i += 2) s.box(edges[i], 8.2, 0, edges[i + 1], 9.08, 0.05, WHITE, 'kb').box(edges[i], 9.08, 0, edges[i + 1], 9.2, 0.1, WHITE, 'k')
  for (const p of posts) { plainPost(s, p, PLINTH, STRING[0]); leafPost(s, p, 8.2, 9.2) }
  dentils(s, u0 + (u0 < 0 ? 0 : 0.15), u1 - (u0 < 0 ? 0.15 : 0))
}

/** The porch: piers of granite and white stone, arches, dark doors behind them, a lamp in each. */
function porch(s: Shape) {
  const { half, spring } = ARCH, low = -0.6, back = -DEEP
  ARCH.at.forEach((c, i) => {
    const o: Opening = { c, half, low: () => low, high: (x) => spring + Math.sqrt(Math.max(half * half - x * x, 0)) }, [u0, u1] = [i ? PIERS[i] : -M, i < 2 ? PIERS[i + 1] : M], n = small ? 8 : 16
    risen(s, u0, u1, low, () => STRING[0] + 0.05, 0, WHITE, o, DEEP, WHITE, 4)
    const bow: Spot[] = Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI * (1 - k / n); return [c + Math.cos(a) * half, spring + Math.sin(a) * half] })
    dragged(s, bow, small ? [[0, 0], [0, 0.07], [0.3, 0.09], [0.3, 0]] : [[0, 0], [0, 0.05], [0.13, 0.05], [0.14, 0.075], [0.25, 0.075], [0.27, 0.12], [0.33, 0.12], [0.33, 0]], WHITE, true); curl(s, c, 7.02, 0.78, 0.26, 0.26, 0, WHITE)
    // Doors of dark wood and panes, a fan of bars in the round over them.
    quad(s, c - half, c + half, low, spring + half, back, WOOD); s.box(c - half, low, back, c + half, 0.1, 0.05, GRANITE, 'kb')
    const w = back + 0.02; both((e) => { pane(s, [Math.min(c + e * 0.1, c + e * 1.02), Math.max(c + e * 0.1, c + e * 1.02), 1.05, 2.95], w + 0.01, DARK); quad(s, Math.min(c + e * 0.14, c + e * 0.98), Math.max(c + e * 0.14, c + e * 0.98), 0.25, 0.85, w + 0.02, RAILS) })
    pane(s, [c - 1.12, c + 1.12, 3.35, spring - 0.14], w + 0.01, LIVELY); for (const u of [-1.2, -0.56, 0, 0.56, 1.2]) s.box(c + u - 0.045, 0.1, back, c + u + 0.045, spring, w + 0.07, RAILS, 'ktb'); for (const v of [0.95, 3.05, 3.2, spring - 0.1]) s.box(c - half, v, back, c + half, v + 0.12, w + 0.09, RAILS, 'klr')
    for (let k = 1; k < 8; k++) { const a = (k / 8) * Math.PI; s.bar([c + Math.cos(a) * 0.3, spring + Math.sin(a) * 0.3, w + 0.03], [c + Math.cos(a) * half, spring + Math.sin(a) * half, w + 0.03], 0.04, 0.04, RAILS, [0, 0, 1]) }
    lantern(s, c, 4.1, -0.62, 2, 1.1)
  })
  PIERS.forEach((p, i) => {
    const [a, b] = [i ? p - 1 : -M, i < 3 ? p + 1 : M]; s.box(a - (i ? 0.05 : 0.08), low, back - 0.02, b + (i < 3 ? 0.05 : 0.08), PLINTH - 0.12, 0.08, GRANITE, 'kb').box(a - (i ? 0.02 : 0), PLINTH - 0.12, back - 0.02, b + (i < 3 ? 0.02 : 0), PLINTH, 0.04, GRANITE, 'kb')
    s.box(a - (i ? 0.07 : 0), 4.84, back, b + (i < 3 ? 0.07 : 0), 4.92, 0.05, WHITE, 'k').box(a - (i ? 0.1 : 0), 4.92, back, b + (i < 3 ? 0.1 : 0), 5.02, 0.09, WHITE, 'k')
    plainPost(s, p, PLINTH, STRING[0], 0.36, 0.14, WHITE); quad(s, p - 0.27, p + 0.27, 2.2, 6.45, 0.144, SUNK); for (const v of [6.4, 4.95, 3.5]) carve(s, 'drop', p, v, 0.15, 0.82)
  })
}
/** The roof of iron and panes over it, on brackets full of scrolls. */
function canopy(s: Shape) {
  const half = 7.05, out = 3, v = 7.42, back = 7.78, [a, b] = [-half, half]
  s.flat([[a, v + 0.14, out], [b, v + 0.14, out], [b, back, 0.05], [a, back, 0.05]], PANES, true); s.box(a, v - 0.06, out - 0.05, b, v + 0.18, out + 0.03, IRON); both((e) => s.bar([e * half, v + 0.06, out], [e * half, back - 0.06, 0.05], 0.07, 0.24, IRON)); s.box(a, back - 0.1, 0, b, back + 0.06, 0.1, IRON, 'k')
  along(a, b, 0.78, (u) => s.bar([u, v + 0.15, out], [u, back + 0.01, 0.05], 0.035, 0.07, IRON)); s.bar([a, (v + back) / 2 + 0.04, out / 2], [b, (v + back) / 2 + 0.04, out / 2], 0.05, 0.06, IRON)
  // A fringe of iron leaves hangs from its edge.
  if (!small) { along(a, b, 0.17, (u) => s.flat([[u - 0.07, v - 0.06, out], [u, v - 0.24, out], [u + 0.07, v - 0.06, out]], IRON, true)); both((e) => along(0.2, out - 0.1, 0.17, (w) => { const y = back - 0.18 + ((v - back + 0.12) * w) / out; s.flat([[e * half, y, w - 0.07], [e * half, y - 0.18, w], [e * half, y, w + 0.07]], IRON, true) })) }
  for (const p of PIERS) {
    const [x, z] = [p, O]; on(s, x, z, Math.PI / 2); const q = 2.35, foot = 5.35
    // Here the bracket is drawn on the wall that stands across: u runs back to the house, so its way out is less than nothing.
    s.box(-0.33, foot, -0.03, -0.28, 7.5, 0.03, IRON, 'b').box(-q, v - 0.02, -0.03, -0.1, v + 0.03, 0.03, IRON); if (small) { s.bar([-0.3, foot + 0.1, 0], [-q, v, 0], 0.05, 0.05, IRON); continue }
    band(s, Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [-0.31 - (q - 0.31) * t ** 1.35, foot + 0.1 + (v - foot - 0.1) * t ** 0.8] as const }), 0, 0.055, IRON)
    for (const [u, y, r, from, turns] of [[-0.74, 6.97, 0.33, 0, 1.6], [-1.38, 7.15, 0.21, 0, 1.5], [-1.83, 7.26, 0.12, 0, 1.4], [-0.54, 6.34, 0.17, Math.PI / 2, 1.4], [-0.45, 5.68, 0.12, -Math.PI / 2, -1.3]] as const) whorl(s, u, y, 0, r, from, turns, 0.022, IRON)
  }
  on(s, 0, O)
}
/** The storey over it: columns with leaves, windows under shells, a wide one in the middle between small columns, medallions. */
function saloon(s: Shape) {
  const [, sill, head] = UPPER, mid: Hole = [0.64, sill, 11.2], holes = ARCH.at.map((c) => { const [h, a, b] = c ? UPPER : mid; return [c - h, c + h, a, b] })
  plain(s, -M, M, STRING[0], BEAM + 0.05, holes, WHITE)
  const edges = [-M, ...holes.flatMap(([a, b]) => [a - 0.2, b + 0.2]), M]; for (let i = 0; i < edges.length; i += 2) s.box(edges[i], 8.2, 0, edges[i + 1], 9.08, 0.05, WHITE, 'kb').box(edges[i], 9.08, 0, edges[i + 1], 9.2, 0.1, WHITE, 'k')
  for (const p of PIERS) { s.box(p - 0.4, 8.2, 0, p + 0.4, 9.06, 0.28, WHITE, 'kbt').box(p - 0.45, 9.06, 0, p + 0.45, 9.2, 0.33, WHITE, 'k'); column(s, p, -0.08, 9.2, BEAM, 0.27, 'leaves', WHITE, 11); carve(s, 'rosette', p, 8.62, 0.28, 0.42) }
  for (const e of [-1, 1] as const) {
    const c = e * 4.7; window(s, c, UPPER, 0.2, 0.08); balcony(s, c)
    both((k) => { const u = c + k * 1.24; quad(s, u - 0.24, u + 0.24, 9.35, 12.05, 0.01, SUNK); carve(s, 'drop', u, 12, 0.03, 0.72); carve(s, 'drop', u, 10.7, 0.03, 0.72) })
    quad(s, c - 1.5, c + 1.5, head + 0.22, 12.25, 0.02, SUNK); carve(s, 'scrolls', c, 12.1, 0.03, 0.62); hood(s, c, 1.56, [12.25, 12.5], 0.34); lunette(s, c, 12.5, 0.66, 0.24, 0.14)
    both((k) => carve(s, k > 0 ? 'medal_a' : 'medal_b', c + k * 1.32, 13.5, 0.05, 0.46)); quad(s, c - 1.1, c + 1.1, 13.62, 14.12, 0.01, SUNK); carve(s, 'scrolls', c, 13.87, 0.03, 0.8)
  }
  window(s, 0, mid, 0.14, 0.07); balcony(s, 0, 1.3, 0.55)
  both((k) => {
    column(s, k * 0.98, 0.1, 9.2, 11.42, 0.115, 'leaves', WHITE, 8); block(s, k * 1.3, k * 1.8, 9.2, 11.42, 0.07, WHITE, 'ktb'); quad(s, Math.min(k * 1.36, k * 1.74), Math.max(k * 1.36, k * 1.74), 9.4, 11.3, 0.075, SUNK); carve(s, 'drop', k * 1.55, 11.25, 0.08, 0.6); carve(s, 'drop', k * 1.55, 10.2, 0.08, 0.5)
    ledge(s, Math.min(k * 0.8, k * 1.86), Math.max(k * 0.8, k * 1.86), [11.42, 11.92], WHITE, { out: 0.3 }); carve(s, k > 0 ? 'medal_b' : 'medal_a', k * 1.55, 13.45, 0.05, 0.4)
  })
  lunette(s, 0, 11.92, 1.02, 0.28, 0.16); curl(s, 0, 13.42, 0.4, 0.22, 0.2, 0, WHITE); carve(s, 'scrolls', 0, 13.78, 0.03, 0.9)
  // What is carved on the frieze.
  along(-M + 0.2, M - 0.2, 1.7, (u) => carve(s, 'scrolls', u, 14.82, 0.06, 0.66)); dentils(s, -M, M)
}

/** One of its other sides: two rows of plain windows, none where a lower house stands against it. */
function side(s: Shape, a: Spot, b: Spot, n: number, skip: [number, number] = [0, 0]) {
  const l = wall(s, a, b), us = Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n).filter((u) => u < skip[0] - 0.5 || u > skip[1] + 0.5), rows: Hole[] = [[0.6, 2.2, 4.6], [0.6, 9.3, 11.8]]
  plain(s, 0, l, PLINTH - 0.2, BEAM + 0.05, us.flatMap((c) => rows.map(([h, v0, v1]) => [c - h, c + h, v0, v1])), STUCCO)
  for (const c of us) { window(s, c, rows[0], 0.2, 0.06); window(s, c, rows[1], 0.2, 0.06); hood(s, c, 1, [5, 5.2], 0.24); hood(s, c, 1, [12.2, 12.45], 0.28) }
  s.box(0, 8.2, 0, l, 9.1, 0.05, WHITE, 'kb').box(0, 9.1, 0, l, 9.22, 0.1, WHITE, 'k'); parapet(s, 0, l, [], 0, false)
}
/** Tiles that rise from behind the balustrade, panes over the court in the middle, the pole for the flag. */
export const MAST: Spot = [0, -0.7], POLE = 21
function roof(s: Shape) {
  on(s, 0, 0); lid(s, grown(RING, -0.3), 15.73, DECK); run(s, RING, [[-1.8, 15.74], [-7.4, 17.7]], TILE); run(s, RING, [[-7.4, 17.7], [-7.35, 18.2], [-7.6, 18.25]], WHITE); run(s, RING, [[-7.6, 18.2], [-20.2, 20.2]], PANES)
  lid(s, grown(RING, -20.1), 20.18, PANES)
  // Its bars run up each side to the edge where two sides meet.
  const [l, r, f, k] = [-13.2, 13.6, -7.65, -37.1], up = (d: number) => 18.26 + (d * 2) / 12.6, far = (a: number, b: number) => Math.min(a, b, 12.4), gap = small ? 3.4 : 1.5
  along(k, f, gap, (w) => { const d = far(w - k, f - w); s.bar([l, up(0), w], [l + d, up(d), w], 0.07, 0.08, SASH).bar([r, up(0), w], [r - d, up(d), w], 0.07, 0.08, SASH) }); along(l, r, gap, (u) => { const d = far(u - l, r - u); s.bar([u, up(0), f], [u, up(d), f - d], 0.07, 0.08, SASH).bar([u, up(0), k], [u, up(d), k + d], 0.07, 0.08, SASH) })
  s.lathe([[0.16, 15.73], [0.16, 16], [0.075, 16.1], [0.05, POLE - 0.1], [0.09, POLE - 0.04], [0.09, POLE + 0.04], [0, POLE + 0.1]], 8, WHITE, ...MAST)
}

export function front(s: Shape) {
  on(s, 0, 0); flank(s, -21, -M); flank(s, M, 21); both((e) => parapet(s, Math.min(e * (M + 0.3), e * 21), Math.max(e * (M + 0.3), e * 21), [11.37, 15.42].map((p) => e * p).sort((a, b) => a - b)))
  // The sides of the part that comes forward.
  both((e) => s.flat(([[e * M, -0.6, 0], [e * M, -0.6, O], [e * M, BEAM + 0.05, O], [e * M, BEAM + 0.05, 0]] as const).slice()[e > 0 ? 'reverse' : 'slice'](), WHITE))
  on(s, 0, O); porch(s); canopy(s); saloon(s); parapet(s, -M, M, [-2.35, 2.35])
  side(s, B, C, 10, [11.7, 20.7]); side(s, C, D, 9); side(s, D, A, 10, [24, 32.8])
  girdle(s, [[M, O], [M, 0], B, C, D, A, [-M, 0], [-M, O]], [[FOOTING(PLINTH), GRANITE]], false); girdle(s, OUTLINE, [[LEDGE, WHITE], [TOP, WHITE]]); roof(s)
}
