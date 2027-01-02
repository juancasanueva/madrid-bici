/** The round tower of Gran Vía 1: dark shops in the street, a great ledge with columns in pairs, bows from pair to pair under a balcony, flat pillars with round gables and their mosaics, and on its roof the two little round temples, one on top of the other. */
import { small } from '../../core/small'
import { block, both, carve, fine, moulding, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { outline, type Opening } from '../jeronimos/gothic'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { beam, lower, mezzanine, openings, pillars, upper } from './bay'
import { ENDS, TOWER } from './places'
import { apron, BEAM, BLUE, column, console, DARKSTONE, DOWN, entablature, gable, GABLE, LEDGE, lines, MEZZANINE, RAIL, rails, SHADED, SHOP, shop, SLAB, STONE, stones, STRING, wall, ZINC } from './plan'

const R = TOWER.r, at = (d: number) => (d * Math.PI * R) / 180, [A, B] = ENDS.map(at)
/** In degrees to the right of its middle: the windows, the pairs of columns between them and how far each of a pair stands from its middle; the single ones at both ends. */
export const AXES = [-81, -27, 27, 81] as const, PAIRS = [-54, 0, 54] as const, APART = 7.4, SINGLE = [-107.4, 100] as const
export const COLUMNS = [SINGLE[0], ...PAIRS.flatMap((p) => [p - APART, p + APART]), SINGLE[1]].map(at)
/** The pairs of the temple on the roof, all the way round. */
export const ROUND = [-117, -54, 0, 54, 117, 180] as const
const SHOPS = ['LA HORA AZUL', 'PERLAS', 'LA HORA AZUL', 'RELOJES'] as const

/** The dark stone in the street with its shops; the string on it. */
export function street(s: Shape, low: (u: number) => number) {
  const holes: Hole[] = AXES.map((a) => [at(a) - 1.35, at(a) + 1.35, DOWN, 13.9]); wall(s, A, B, DOWN, SHOP, [], holes, DARKSTONE); holes.forEach(([a, b, , d], i) => shop(s, [a, b, d], low((a + b) / 2), SHOPS[i], { door: i === 1 || i === 2 ? 2 : i ? -1 : 1, high: 0.5 }))
  lines(s, A, B, 14.18); moulding(s, A, B, [[0, SHOP - 0.02], [0.3, SHOP + 0.05], [0.66, SHOP + 0.12], [0.78, STRING[0]], [0.8, STRING[1] - 0.04], [0, STRING[1]]], DARKSTONE, 0, 0, '')
}
/** From the string to the great ledge: low windows, the scrolls that carry the columns. */
export function middle(s: Shape) {
  const holes: Hole[] = AXES.map((a) => [at(a) - 0.92, at(a) + 0.92, ...MEZZANINE]); wall(s, A, B, STRING[0], LEDGE[0], [], holes); for (const [a, b] of holes) mezzanine(s, a, b); for (const u of COLUMNS) console(s, u, LEDGE[0], 1.3, 1.1, 0.3)
  // The ledge: wide enough to walk on, with a rail of stone and blocks in it before the columns.
  const w = 1.5; moulding(s, A, B, [[0, LEDGE[0] - 0.06], [0.1, LEDGE[0] - 0.04], [w - 0.2, LEDGE[0]], [w - 0.06, LEDGE[0] + 0.08], [w, LEDGE[0] + 0.16], [w, LEDGE[1] - 0.02], [0, LEDGE[1]]], STONE)
  const blocks = COLUMNS.map((u): Spot => [u, 0.2]); stones(s, A, B, LEDGE[1], RAIL - LEDGE[1], w - 0.24, blocks, 0.25)
}
/** Two floors behind the columns, two more over the balcony; the wall they are in. */
export function body(s: Shape) {
  const all = AXES.map((a) => openings(at(a), 0, true)); wall(s, A, B, LEDGE[0], BEAM[1] + 0.1, all.flatMap((o) => o.arches), all.flatMap((o) => o.holes))
  for (const a of AXES) { lower(s, at(a)); upper(s, at(a), 0, true); gable(s, at(a), 0, -0.5, false, BLUE) } for (const u of COLUMNS) column(s, u)
  const half = at(APART) + 0.26, out = 0.82; for (const p of PAIRS) entablature(s, [[at(p) - half, -0.05], [at(p) - half, out], [at(p) + half, out], [at(p) + half, -0.05]]); for (const c of SINGLE) entablature(s, [[at(c) - 0.27, -0.05], [at(c) - 0.27, out], [at(c) + 0.27, out], [at(c) + 0.27, -0.05]])
  apron(s, A, B, AXES.map((a): Spot => [at(a), 1.27])); for (const p of PAIRS) { const u = at(p); s.flat([[u - 0.18, 24.66, 0.66], [u + 0.18, 24.66, 0.66], [u + 0.5, 25.4, 0.67], [u - 0.5, 25.4, 0.67]], SHADED); carve(s, 'flora', u, 24.94, 0.66, 0.42); block(s, u - 0.62, u + 0.62, 25.4, 25.5, 0.76, STONE, 'k', 0.6) }
  const w = 1.5; moulding(s, A, B, [[0.9, SLAB[0] - 0.01], [w - 0.12, SLAB[0] + 0.02], [w, SLAB[0] + 0.1], [w, SLAB[1] - 0.06], [w - 0.06, SLAB[1]], [0, SLAB[1] + 0.02]], STONE); rails(s, A, B, SLAB[1], 0.78, w - 0.16, PAIRS.map((p) => [at(p), 0.24]))
  // Flat pillars in pairs, the beam over each pair, a little bow between the gables with a block on it.
  for (const p of PAIRS) {
    const u = at(p), h = at(APART) + 0.46; for (const e of [-1, 1]) pillars(s, u + e * at(APART), 0, true); beam(s, [[u - h, -0.3], [u - h, 0.22], [u - 0.1, 0.22], [u - 0.1, 0.08], [u + 0.1, 0.08], [u + 0.1, 0.22], [u + h, 0.22], [u + h, -0.3]])
    const o: Opening = { c: u, foot: BEAM[1], from: BEAM[1] + 0.08, r: 0.24, rise: 0.24 }; s.flat(outline({ ...o, r: 0.25 }, 4).map(([x, y]): P3 => [x, y, 0.06]).reverse(), SHADED); dragged(s, outline(o, small ? 3 : 6), [[0, 0.05], [0, 0.22], [0.1, 0.24], [0.12, 0.34], [0.26, 0.36], [0.28, 0.42], [0.36, 0.42], [0.36, -0.4]], STONE); stool(s, u)
  }
  // What closes the wall above, from gable to gable.
  const edges = [A, ...AXES.flatMap((a) => [at(a) - GABLE.r - 0.05, at(a) + GABLE.r + 0.05]), B]; for (let i = 0; i < edges.length; i += 2) s.flat([[edges[i], BEAM[1] + 0.1, 0], [edges[i + 1], BEAM[1] + 0.1, 0], [edges[i + 1], BEAM[1] + 0.36, -0.32], [edges[i], BEAM[1] + 0.36, -0.32]], STONE)
  for (const c of SINGLE) { const u = at(c); pillars(s, u, 0, true); beam(s, [[u - 0.46, -0.3], [u - 0.46, 0.22], [u + 0.46, 0.22], [u + 0.46, -0.3]]) }
}
/** A block whose sides swing out to its lid. */
function stool(s: Shape, u: number) {
  const v = 33.62, n = small ? 2 : 4, side = Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n; return [0.3 + 0.24 * (1 - t) ** 2, v + t * 0.62] }); const ring = ([h, y]: Spot): P3[] => [[u - h, y, h * 0.9], [u + h, y, h * 0.9], [u + h, y, -0.5], [u - h, y, -0.5]]
  for (let i = 0; i < n; i++) { const a = ring(side[i]), b = ring(side[i + 1]); for (const k of [0, 1, 3]) { const j = (k + 1) % 4; s.flat([a[k], a[j], b[j], b[k]], STONE) } } s.box(u - 0.38, v + 0.62, -0.5, u + 0.38, v + 0.74, 0.38, STONE, '')
}

/** All that goes round its axis over the gables: the low wall, the great temple, the small one. `place` puts the ground under what follows at the axis, turned so many degrees to the right. */
export function temples(s: Shape) {
  const place = (d: number) => s.stand(TOWER.x, 0, TOWER.z, TOWER.turn - (d * Math.PI) / 180), n = fine(48), foot = 36.4, head = 39.2; place(0)
  s.lathe([[4.2, BEAM[1] - 0.3], [4.2, 35.42], [4.27, 35.45], [4.27, 35.52], [4.2, 35.56], [4.2, foot - 0.16], [4.3, foot - 0.12], [4.3, foot], [1.8, foot + 0.01]], n, STONE)
  // The round core, the ceiling with its hollows, the pairs of columns.
  s.lathe([[1.8, foot], [1.8, head]], fine(36), STONE).lathe([[1.8, foot], [1.92, foot + 0.02], [1.92, foot + 0.24], [1.8, foot + 0.3]], fine(36), STONE)
  s.flat(Array.from({ length: fine(48) }, (_, i): P3 => { const t = (i / fine(48)) * Math.PI * 2; return [Math.cos(t) * 4.1, head, Math.sin(t) * 4.1] }), SHADED); for (const r of [2.05, 3.1, 3.72]) s.lathe([[r + 0.06, head - 0.02], [r + 0.06, head - 0.11], [r - 0.06, head - 0.11], [r - 0.06, head - 0.02]].reverse() as Spot[], fine(40), STONE)
  const ribs = small ? 18 : 36; for (let i = 0; i < ribs; i++) { place((i * 360) / ribs); s.box(-0.05, head - 0.1, 1.8, 0.05, head, 3.72, STONE, 'ktf') }
  for (const p of ROUND) for (const e of [-1, 1]) {
    place(p + e * APART); const w = 3.9, r = 0.19; block(s, -0.36, 0.36, 33.3, foot, w + 0.42, STONE, 'kb', w); block(s, -0.42, 0.42, 35.42, 35.58, w + 0.5, STONE, 'k', w); block(s, -0.42, 0.42, foot - 0.14, foot + 0.01, w + 0.5, STONE, 'k', w)
    s.box(-0.28, foot, w - 0.28, 0.28, foot + 0.1, w + 0.28, STONE, 'b').lathe([[r * 1.4, foot + 0.1], [r * 1.44, foot + 0.17], [r * 1.18, foot + 0.22], [r, foot + 0.3], [r, foot + 1.2], [r * 0.88, head - 0.44]], fine(14), STONE, 0, w); carve(s, 'corinth', 0, head - 0.45, w, 0.43)
  }
  // Beam, garlands, cornice; over it the low wall with its blocks.
  place(0); s.lathe([[3.62, head], [4.14, head], [4.14, head + 0.12], [4.18, head + 0.13], [4.18, head + 0.26], [4.24, head + 0.3], [4.15, head + 0.33], [4.15, 40], [4.22, 40.04], [4.26, 40.12], [4.5, 40.18], [4.52, 40.36], [4.6, 40.44], [4.6, 40.52], [4.3, 40.56], [4.3, 41], [4.1, 41.02], [1.9, 41.1]], n, STONE)
  for (let i = 0; i < 20; i++) { place(i * 18 + 9); carve(s, 'festoon', 0, 39.76, 4.16, 0.38); if (!small) { place(i * 18); carve(s, 'drop', 0, 39.95, 4.16, 0.3) } }
  for (const p of ROUND) { place(p); const b = 0.34; for (const [v0, v1, h0, h1] of [[40.54, 40.72, 0.62, 0.42], [40.72, 41.06, 0.42, b]] as const) { s.flat([[-h0, v0, 4.5], [h0, v0, 4.5], [h1, v1, 4.44], [-h1, v1, 4.44]], STONE); both((e) => { const side: P3[] = [[e * h0, v0, 4.5], [e * h0, v0, 4.1], [e * h1, v1, 4.1], [e * h1, v1, 4.44]]; s.flat(e > 0 ? side : side.reverse(), STONE) }) } s.box(-0.44, 41.06, 4, 0.44, 41.18, 4.54, STONE, '') }
  // The small temple: a round base, eight columns, a band of scrolls, a flat cone.
  place(0); s.lathe([[1.96, 41.05], [1.96, 41.3], [1.88, 41.36], [1.88, 42.6], [1.96, 42.64], [1.96, 42.76], [0, 42.78]], fine(40), STONE)
  for (let k = 0; k < 8; k++) { place(22 + k * 45); const w = 1.68, r = 0.14; s.box(-0.22, 42.75, w - 0.22, 0.22, 42.85, w + 0.22, STONE, 'b').lathe([[r * 1.4, 42.85], [r * 1.4, 42.9], [r, 42.98], [r, 43.8], [r * 0.88, 44.85]], fine(12), STONE, 0, w); carve(s, 'corinth', 0, 44.84, w, 0.35) }
  place(0); s.flat(Array.from({ length: fine(32) }, (_, i): P3 => { const t = (i / fine(32)) * Math.PI * 2; return [Math.cos(t) * 1.86, 45.2, Math.sin(t) * 1.86] }), SHADED)
  s.lathe([[1.5, 45.2], [1.84, 45.2], [1.84, 45.32], [1.9, 45.36], [1.83, 45.4], [1.83, 45.94], [1.94, 45.98], [2.02, 46.08], [2.1, 46.2], [2.12, 46.3], [2.04, 46.34]], fine(40), STONE).lathe([[2.06, 46.33], [0.9, 46.95], [0.16, 47.72], [0.06, 47.8], [0.09, 47.9], [0, 48]], fine(20), ZINC); for (let k = 0; k < 10; k++) { place(k * 36); carve(s, 'scrolls', 0, 45.66, 1.84, 0.3) } if (!small) for (let k = 0; k < 10; k++) { place(k * 36 + 18); s.bar([0, 46.35, 2.02], [0, 46.97, 0.9], 0.03, 0.05, ZINC).bar([0, 46.97, 0.9], [0, 47.72, 0.17], 0.03, 0.05, ZINC) }
  s.stand(0, 0, 0)
}
