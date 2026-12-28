/** The roofs of the Congreso, seen from the air and over the street from far away: low slopes of zinc along all four walls, courts between them, the halls across the middle, the round chamber at the back with its light like a fan. */
import { small } from '../../core/small'
import { lid, run } from '../espana/mould'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { APSE, on, PALE, SASH, SEAM, SIDES, SOUTH, STEP, TOP, ZINC } from './plan'

/** The top of the slopes along the walls, how far in it lies, how far in they end; the floor of the courts, for nobody sees deeper. */
const RIDGE = 12.7, HALFWAY = 4.4, INNER = 8.6, COURT = 11.3
/** The chamber: the middle of its round, how far it reaches; its point. */
const CHAMBER = { u: 1.05, w: -49, r: 12.4, top: 15 }
const oblong = (u0: number, u1: number, w0: number, w1: number): Spot[] => [[u0, w1], [u1, w1], [u1, w0], [u0, w0]]
/** A roof with four slopes over an oblong, its ridge along the longer side. */
function hipped(s: Shape, u0: number, u1: number, w0: number, w1: number, v0: number, v1: number) {
  const wide = u1 - u0, deep = w1 - w0, k = Math.min(wide, deep) / 2, a: P3 = wide > deep ? [u0 + k, v1, w0 + k] : [u0 + k, v1, w1 - k], b: P3 = wide > deep ? [u1 - k, v1, w0 + k] : [u0 + k, v1, w0 + k]
  const [p, q, r, t]: P3[] = [[u0, v0, w1], [u1, v0, w1], [u1, v0, w0], [u0, v0, w0]]
  for (const face of wide > deep ? [[p, q, b, a], [q, r, b], [r, t, a, b], [t, p, a]] : [[p, q, a], [q, r, b, a], [r, t, b], [t, p, a, b]]) s.flat(face, ZINC)
}
export function roofs(s: Shape) {
  on(s, 0, 0, SOUTH); const { west, east, front, back } = SIDES, inside = oblong(west + STEP, east - STEP, back, front - STEP)
  run(s, inside, [[-0.1, TOP], [-HALFWAY, RIDGE], [-INNER, COURT]], ZINC); lid(s, oblong(west + INNER - 0.4, east - INNER + 0.4, back + INNER - 0.4, front - INNER + 0.4), COURT, SASH)
  // The halls from the porch to the chamber, and a low wing on either side of it.
  s.box(-6.5, COURT, -36.5, 9.5, 12.5, -9, PALE, 'tb'); hipped(s, -6.9, 9.9, -36.9, -8.6, 12.5, 14.2); for (const [a, b] of [[west + 8, -11.5], [13.6, east - 8]]) { s.box(a, COURT, -36.5, b, 11.9, -33, PALE, 'tb'); hipped(s, a, b, -36.8, -32.7, 11.9, 12.8) }
  // The chamber is half a round that opens to the front.
  const { u, w, r, top } = CHAMBER, n = small ? 14 : 28, round = (k: number, v: number): P3[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [u + Math.cos(a) * k, v, w - Math.sin(a) * k] }), wall = round(r, COURT - 1), eaves = round(r + 0.3, 12.6), hub: P3 = [u, top, w]
  for (let i = 0; i < n; i++) { s.flat([wall[i], wall[i + 1], [wall[i + 1][0], 12.6, wall[i + 1][2]], [wall[i][0], 12.6, wall[i][2]]], PALE); s.flat([eaves[i], eaves[i + 1], hub], ZINC) }
  s.box(u - r, COURT, w, u + r, 12.6, w + 5, PALE, 'tbk').flat([[u - r - 0.3, 12.6, w + 5.3], [u + r + 0.3, 12.6, w + 5.3], hub], ZINC).flat([[u + r + 0.3, 12.6, w + 5.3], eaves[0], hub], ZINC).flat([eaves[n], [u - r - 0.3, 12.6, w + 5.3], hub], ZINC)
  // Its light: panes between ribs, over the seats.
  const fan = (k: number, lift: number): P3[] => round(r * k, 0).map(([x, , z]) => [x, top - (top - 12.6) * k + lift, z]), [low, high] = [fan(0.62, 0.12), fan(0.12, 0.12)]
  for (let i = 0; i < n; i++) s.flat([low[i], low[i + 1], high[i + 1], high[i]], SASH); if (!small) for (let i = 0; i <= n; i += 2) s.bar(low[i], high[i], 0.12, 0.1, SEAM)
  // Over the part that stands out at the back.
  hipped(s, APSE.west + 0.1, APSE.east - 0.1, APSE.back + 0.1, back + 1, TOP, 12.5)
}
