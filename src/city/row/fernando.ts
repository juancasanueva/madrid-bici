/** The Real Academia de Bellas Artes de San Fernando: a plain palace of pale stone, seven windows wide, iron balconies above, cages of iron below, a doorway between two Doric columns, two white pavilions and a tiled roof with two lanterns on top. */
import { small } from '../../core/small'
import { dragged } from '../cibeles/masonry'
import { grown, lid, run } from '../espana/mould'
import { moulding } from '../oriente/opera/plan'
import type { Paint, Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { FERNANDO } from './places'
import { along, ASHLAR, balcony, BLACK, block, both, carve, CHALK, coin, coursed, DECK, eared, EVEN, fine, FOOTED, GREEN, grille, HOLLOW, holed, IRON, ledge, mast, PANEL, plain, quad, rail, reveal, SASH, SEAMS, square, TILE, window, type Hole } from './plan'

const { on, wall } = inside(FERNANDO.axes, FERNANDO.foot), HALF = 17.58
/** The middles of its windows; the fourth is over the doorway. */
export const MIDST = 0.76, BAYS = Array.from({ length: 7 }, (_, i) => MIDST + (i - 3) * 4.66)
export const GRATE: Hole = [0.68, 1.28, 2.18], LOWER: Hole = [0.82, 3, 6.5], FIRST: Hole = [0.82, 7.85, 11.8], SECOND: Hole = [0.74, 13.15, 16.5]
/** Its foot, the ledge over the ground floor, a narrow one over the first, the cornice; the doorway: half as wide, how high, where its columns stand, how thick, how far out, the balcony over it. */
export const PLINTH = 2.7, STRING = [7.15, 7.7] as const, NARROW = 13.05, CORNICE = [17.35, 18.2] as const, DOOR = { half: 1.56, top: 6.05, at: 2.52, r: 0.37, out: 0.72, floor: 8.25, wide: 3.25, reach: 1.25 } as const
/** Its two poles for flags: over the doorway, and lower on the wall beside it; where they begin and end, up and outwards. */
export const MASTS = [{ u: MIDST - 0.5, from: [DOOR.floor + 0.3, DOOR.reach - 0.3], to: [12.6, 2.5] }, { u: MIDST - 6.99, from: [5.9, 0.05], to: [9.4, 1.9] }] as const
/** The two white pavilions and the low storey between them. */
export const PAVILIONS = [[-17.4, -15.4, -6.65], [17.4, 16.9, 8.2]] as const, CAP = [23.3, 24] as const, TILED = { u0: -6.3, u1: 8.5, w: -7.9, back: -14, eaves: 25.55 } as const, LANTERNS = [-3.4, 5.9]

/** A fluted column of the Doric order, free of the wall. */
function doric(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what: Paint) {
  const n = small ? 8 : 20, rings = small ? [0, 1] : [0, 0.34, 0.68, 1], a = v0 + 0.42, b = v1 - 0.34, thick = (t: number) => r * (1 - 0.15 * t ** 1.6)
  s.box(u - r * 1.34, v0, w - r * 1.34, u + r * 1.34, v0 + 0.2, w + r * 1.34, what, 'b').lathe([[r * 1.28, v0 + 0.2], [r * 1.28, v0 + 0.32], [r * 1.05, v0 + 0.38], [r, a]], fine(14), what, u, w)
  // Hollow between its edges.
  s.sheet(rings.map((t) => Array.from({ length: n * 2 + 1 }, (_, i) => { const q = -(i / (n * 2)) * Math.PI * 2, k = thick(t) * (i % 2 ? 0.93 : 1); return [u + Math.cos(q) * k, a + (b - a) * t, w - Math.sin(q) * k] as const })).reverse(), what)
  const k = r * 0.85; s.lathe([[k, b], [k + 0.04, b + 0.02], [k, b + 0.05], [k, b + 0.12], [k * 1.32, b + 0.21]], fine(14), what, u, w).box(u - k * 1.42, v1 - 0.13, w - k * 1.42, u + k * 1.42, v1, w + k * 1.42, what, 't')
}
/** The doorway: two columns, a beam with the founder's words on it, a balcony of stone over them, two leaves of dark panels. */
function doorway(s: Shape) {
  const c = MIDST, { half, top, at, r, out, floor, wide, reach } = DOOR, beam = 6.5
  reveal(s, [c - half, c + half, -0.5, top], 0.08, 0.95, EVEN); quad(s, c - half, c + half, -0.5, top, -0.87, GREEN); s.box(c - half, -0.5, -0.87, c + half, 0.14, 0.9, FOOTED, 'kb')
  both((e) => { for (const [v0, v1] of [[0.35, 1.5], [1.7, 2.85], [3.05, 4.2], [4.4, 5.75]]) { block(s, c + e * 0.14, c + e * (half - 0.14), v0, v1, -0.8, PANEL, 'k', -0.87); if (!small) block(s, c + e * 0.36, c + e * (half - 0.36), v0 + 0.22, v1 - 0.22, -0.74, GREEN, 'k', -0.8) } block(s, c + e * half, c + e * (half + 0.34), 0, top + 0.34, 0.14, EVEN); block(s, c + e * (at - 0.62), c + e * (at + 0.62), -0.4, 0.5, out + 0.56, FOOTED, 'kb'); doric(s, c + e * at, out, 0.5, beam, r, EVEN); block(s, c + e * (at - 0.3), c + e * (at + 0.3), 0.5, beam, 0.16, EVEN, 'kb') })
  s.box(c - half, top, 0, c + half, top + 0.34, 0.14, EVEN, 'klr')
  const k = at + 0.46, face = out + 0.36; s.box(c - k, beam, 0, c + k, beam + 0.36, face, EVEN, 'k').box(c - k - 0.05, beam + 0.36, 0, c + k + 0.05, beam + 0.46, face + 0.06, EVEN, 'k').box(c - k, beam + 0.46, 0, c + k, floor - 0.42, face, EVEN, 'ktb')
  quad(s, c - 1.5, c + 1.5, beam + 0.55, floor - 0.5, face + 0.006, HOLLOW); both((e) => { coin(s, c + e * at, beam + 0.88, face + 0.03, 0.24, HOLLOW); coin(s, c + e * at, beam + 0.88, face + 0.035, 0.13, EVEN) })
  // Its words, too small to read from a saddle: rows of short strokes.
  if (!small) for (const [i, [v, half_]] of ([[floor - 0.64, 0.7], [floor - 0.81, 1.3], [floor - 0.97, 1.34], [floor - 1.12, 0.6]] as const).entries()) along(c - half_, c + half_, 0.1, (u, j) => { if ((j * 7 + i * 3) % 5) quad(s, u - 0.032, u + 0.032, v - 0.05, v + 0.05, face + 0.012, SEAMS) })
  s.box(c - wide + 0.16, floor - 0.42, 0, c + wide - 0.16, floor - 0.2, reach - 0.12, EVEN, 'kt').box(c - wide, floor - 0.2, 0, c + wide, floor, reach, EVEN, 'k')
  balcony(s, c, floor + 0.01, wide - 0.1, reach - 0.1, 1.2, EVEN); for (const { u, from, to } of MASTS) mast(s, u, from, to, IRON)
}
/** Iron before a window of the ground floor: a cage that stands out of the wall. */
function cage(s: Shape, c: number) {
  const half = 1.24, [v0, v1] = [2.78, 6.95], out = 0.42, n = Math.round((2 * half) / (small ? 0.42 : 0.135))
  s.box(c - half - 0.04, v0 - 0.07, 0, c + half + 0.04, v0, out + 0.05, EVEN, 'k'); for (let i = 0; i <= n; i++) { const u = c - half + (2 * half * i) / n; s.box(u - 0.013, v0, out - 0.013, u + 0.013, v1, out + 0.013, IRON, 'tbk') }
  for (const v of small ? [v0 + 0.05, v1] : [v0 + 0.05, v0 + 0.72, v0 + 1.4, v0 + 2.08, v0 + 2.76, v0 + 3.44, v1]) { s.box(c - half, v - 0.02, out - 0.02, c + half, v + 0.02, out + 0.02, IRON, 'k'); both((e) => s.box(c + e * half - 0.02, v - 0.02, 0, c + e * half + 0.02, v + 0.02, out, IRON, 'kf')) }
  both((e) => along(0.02, out - 0.02, 0.13, (w) => s.box(c + e * half - 0.012, v0, w - 0.012, c + e * half + 0.012, v1, w + 0.012, IRON, 'tb')))
}
/** One of the windows of its front from the street to the cornice. */
function bay(s: Shape, i: number) {
  const c = BAYS[i], middle = i === 3
  if (!middle) { const h = holed(c, GRATE); reveal(s, h, 0.1, 0.36, FOOTED); quad(s, h[0], h[1], h[2], h[3], -0.26, BLACK); grille(s, h[0], h[1], h[2], h[3] - 0.03, 0.02, 0.13); window(s, c, LOWER, EVEN, SASH, 0.3, [0.22, 0.48, 0.74]); cage(s, c) }
  window(s, c, FIRST, EVEN, SASH, 0.3, [0.36, 0.7]); eared(s, c, FIRST, FIRST[1], 0.27, 0.11, EVEN); ledge(s, c - 1.25, c + 1.25, [12.12, 12.34], EVEN, { out: 0.17 }); window(s, c, SECOND, EVEN, SASH, 0.28, [0.36, 0.72]); eared(s, c, SECOND, SECOND[1], 0.24, 0.1, EVEN, 0.11)
  if (!middle) balcony(s, c, STRING[1] + 0.02, 1.25, 0.62, 1.32, EVEN); else carve(s, 'royal', c, 12.1, 0.1, 0.52)
  balcony(s, c, NARROW + 0.02, 1.36, 0.6, 1.3, EVEN)
}
/** One of the white pavilions on top: two windows and a niche between flat pillars, a railing of iron on its roof. */
function pavilion(s: Shape, [far, edge, near]: readonly [number, number, number], ring: Spot[]) {
  on(s, 0, -0.6); const e = far < 0 ? -1 : 1, [a, b] = [Math.min(edge, near), Math.max(edge, near)], foot = 18.1, l = b - a, us = [a + l * 0.235, a + l * 0.765], mid = (a + b) / 2, hole: Hole = [0.46, 19.95, 21.85]
  plain(s, a, b, foot, CAP[0] + 0.05, us.map((c) => holed(c, hole)), CHALK); for (const c of us) { window(s, c, hole, CHALK, SASH, 0.26, [0.5]); eared(s, c, hole, hole[1], 0.2, 0.06, CHALK, 0.08); ledge(s, c - 0.85, c + 0.85, [19.7, 19.93], CHALK, { out: 0.1 }) }
  // The niche, half a round deep in the wall.
  const n = fine(10), r = 0.48; quad(s, mid - r, mid + r, 20, 21.4, 0.012, HOLLOW); s.flat(Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI; return [mid + Math.cos(t) * r, 21.4 + Math.sin(t) * r, 0.012] as const }), HOLLOW); dragged(s, [[mid - r, 20], [mid - r, 21.4], ...Array.from({ length: n - 1 }, (_, i): Spot => { const t = Math.PI * (1 - (i + 1) / n); return [mid + Math.cos(t) * r, 21.4 + Math.sin(t) * r] }), [mid + r, 21.4], [mid + r, 20]], [[0, 0], [0, 0.05], [0.09, 0.05], [0.09, 0]], CHALK, false)
  for (const u of [a + 0.36, a + l * 0.38, a + l * 0.62, b - 0.36]) { block(s, u - 0.3, u + 0.3, foot, CAP[0], 0.09, CHALK, 'kb'); block(s, u - 0.36, u + 0.36, CAP[0] - 0.28, CAP[0] - 0.16, 0.13, CHALK) } block(s, a, b, foot, 19.3, 0.12, CHALK, 'kb')
  // What lies back beside it, then the cornice round it, the floor of its roof, its railing between posts.
  if (Math.abs(far - edge) > 1) { on(s, 0, -1.5); plain(s, Math.min(far, edge), Math.max(far, edge), foot, CAP[0], [], CHALK) } on(s, 0, 0)
  const line: Spot[] = e < 0 ? [[edge, -14], [edge, -0.6], [near, -0.6], [near + 0.35, -14]] : [[near + 0.5, -14], [near, -0.6], [edge, -0.6], [edge + 0.5, -14]]
  run(s, line, small ? [[0, CAP[0]], [0.42, 23.75], [0.42, 24], [-0.3, 24.02]] : [[0, CAP[0]], [0.1, CAP[0]], [0.12, 23.46], [0.24, 23.54], [0.26, 23.66], [0.4, 23.74], [0.44, 23.96], [-0.3, 24.02]], CHALK, false); for (const k of [0, 2]) run(s, line.slice(k, k + 2), [[0, foot], [0, CAP[0] + 0.05]], CHALK, false); lid(s, ring, 23.98, DECK)
  on(s, 0, -0.75); for (const u of [a + 0.3, b - 0.3]) s.box(u - 0.32, 24, -0.32, u + 0.32, 25.02, 0.32, CHALK, 'b').box(u - 0.38, 25.02, -0.38, u + 0.38, 25.14, 0.38, CHALK); rail(s, a + 0.62, b - 0.62, 24.02, 0, 0.88, 0.14)
}
/** The low storey between them, far back, under tiles, two lanterns with roofs of their own on it. */
function attic(s: Shape) {
  const { u0, u1, w, back, eaves } = TILED, mid = (u0 + u1) / 2, holes = LANTERNS.map((c) => holed(c, [0.6, 21.6, 23.9])); on(s, 0, w); plain(s, u0, u1, 18.1, eaves, holes, CHALK); for (const c of LANTERNS) { window(s, c, [0.6, 21.6, 23.9], CHALK, SASH, 0.24, [0.5]); eared(s, c, [0.6, 21.6, 23.9], 21.6, 0.18, 0.06, CHALK, 0.07) }
  for (const u of [u0 + 0.4, mid - 1.9, mid + 1.9, u1 - 0.4]) block(s, u - 0.26, u + 0.26, 18.1, eaves, 0.07, CHALK, 'kb')
  on(s, 0, 0); const ring: Spot[] = [[u0, w], [u1, w], [u1, back], [u0, back]], deep = (w - back) / 2
  run(s, ring, [[0, eaves - 0.3], [0.22, eaves - 0.16], [0.3, eaves], [0.42, eaves + 0.05]], CHALK); run(s, ring, [[0.46, eaves + 0.02], [0.46, eaves + 0.1], [-deep + 0.1, eaves + 1.25]], TILE); lid(s, grown(ring, -deep + 0.1), eaves + 1.25, TILE)
  // The tips of the tiles along the eaves.
  if (!small) { on(s, 0, w + 0.47); along(u0 - 0.4, u1 + 0.4, 0.2, (u) => s.flat([[u - 0.075, eaves + 0.02, 0], [u + 0.075, eaves + 0.02, 0], [u + 0.05, eaves + 0.11, 0], [u - 0.05, eaves + 0.11, 0]], TILE)); on(s, 0, 0) }
  for (const c of LANTERNS) { const q = w - 2.2, h = 0.82, sq = (k: number): Spot[] => [[c - k, q + k], [c + k, q + k], [c + k, q - k], [c - k, q - k]]; run(s, sq(h), [[0, eaves + 0.2], [0, 27.7], [0.1, 27.8], [0.26, 27.92]], CHALK); run(s, sq(h), [[0.3, 27.9], [0.3, 27.98], [-h + 0.05, 28.5]], TILE); for (const d of [-0.36, 0.36]) s.box(c + d - 0.2, 26.9, q + h - 0.02, c + d + 0.2, 27.5, q + h + 0.012, BLACK, 'k'); s.lathe([[0.03, 28.45], [0.03, 28.75], [0.09, 28.82], [0.09, 28.9], [0.015, 28.98], [0.012, 29.7], [0, 29.72]], 6, IRON, c, q) }
}

export function fernando(s: Shape) {
  on(s, 0, 0); const c = MIDST, others = BAYS.filter((_, i) => i !== 3), little: Hole[] = [[0.54, 8.75, 10.4], [0.54, 14.65, 16.25]], side = -16.38
  // The foot, the courses of the ground floor, the smooth wall over them.
  plain(s, -HALF, HALF, -0.8, PLINTH, [...others.map((u) => holed(u, GRATE)), [c - DOOR.half, c + DOOR.half, -0.8, PLINTH]], FOOTED, 0.1); s.box(-HALF, PLINTH - 0.02, 0, c - DOOR.half, PLINTH + 0.06, 0.13, EVEN, 'k').box(c + DOOR.half, PLINTH - 0.02, 0, HALF, PLINTH + 0.06, 0.13, EVEN, 'k')
  plain(s, -HALF, HALF, PLINTH, STRING[0] + 0.05, [...others.map((u) => holed(u, LOWER)), [c - DOOR.half, c + DOOR.half, PLINTH, DOOR.top]], SEAMS); coursed(s, -HALF, HALF, PLINTH + 0.06, STRING[0], [...others.map((u) => square(u, LOWER[0], LOWER[1], LOWER[2])), square(c, DOOR.half + 0.3, -1, DOOR.top + 0.3)], 0.07, 0.44, EVEN, 0.055)
  moulding(s, -HALF, HALF, small ? [[0, 7.15], [0.22, 7.45], [0.22, 7.7], [0, 7.7]] : [[0, 7.15], [0.1, 7.15], [0.1, 7.4], [0.14, 7.44], [0.24, 7.56], [0.24, 7.68], [0, 7.7]], EVEN)
  plain(s, -HALF, HALF, STRING[1], CORNICE[0] + 0.05, [...BAYS.flatMap((u) => [holed(u, FIRST), holed(u, SECOND)]), ...little.map((h) => holed(side, h))], ASHLAR); for (const h of little) { window(s, side, h, EVEN, SASH, 0.28, [0.33, 0.67]); ledge(s, side - 0.66, side + 0.66, [h[1] - 0.16, h[1]], EVEN, { out: 0.1 }) }
  ledge(s, -HALF, HALF, [NARROW - 0.14, NARROW + 0.02], EVEN, { out: 0.1 }); BAYS.forEach((_, i) => bay(s, i)); doorway(s)
  moulding(s, -HALF, HALF, small ? [[0, 17.35], [0.3, 17.6], [0.85, 17.95], [0.85, 18.2], [-0.4, 18.24]] : [[0, 17.35], [0.12, 17.35], [0.14, 17.5], [0.24, 17.56], [0.26, 17.68], [0.66, 17.84], [0.7, 17.96], [0.84, 18.02], [0.88, 18.2], [-0.4, 18.24]], EVEN)
  // Between the pavilions a terrace behind a railing.
  const [, , l] = PAVILIONS[0], [, , r] = PAVILIONS[1]; on(s, 0, -0.35); for (const u of [l + 0.7, l + 4.2, r - 4.2, r - 0.7]) s.box(u - 0.28, 18.2, -0.25, u + 0.28, 19.42, 0.25, CHALK, 'b').box(u - 0.34, 19.42, -0.31, u + 0.34, 19.54, 0.31, CHALK); rail(s, l + 0.3, r - 0.3, 18.3, 0, 1.02, 0.14)
  on(s, 0, 0); lid(s, grown(FERNANDO.cut, -0.05), 18.16, DECK); pavilion(s, PAVILIONS[0], FERNANDO.parts[1].ring); pavilion(s, PAVILIONS[1], FERNANDO.parts[2].ring); attic(s)
  // Its flanks, where a neighbour leaves them free.
  const [p, q, t, o] = FERNANDO.cut; for (const [a, b] of [[q, t], [o, p]]) { const long = wall(s, a, b); plain(s, 0, long, -0.8, 18.2, [], ASHLAR) }
}
