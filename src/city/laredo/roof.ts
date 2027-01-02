/** What closes Gran Vía 1 above and behind: its flat roofs, the floors drawn back on them, chimneys, the wall it shares with its neighbour, the bits of wall beside the tower. */
import { block, type Hole } from '../canalejas/plan'
import { lid } from '../espana/mould'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { light, CORNICE, DOWN, FLOOR, framed, SHADED, STONE, UP, wall, ZINC } from './plan'
import { EDGE } from './bay'
import { BACK, CUT, GRACIA, TOWER, UPPER, VIA } from './places'
import { STEP } from './via'
import { turned } from '../thing'

const at = (f: typeof VIA, u: number): Spot => turned({ x: f.from[0], z: f.from[1], turn: f.turn }, u, -EDGE) as Spot
/** The roofs of both halves, on the map. */
export const HALVES: readonly { line: Spot[]; v: number }[] = [
  { line: [at(GRACIA, 0), at(GRACIA, GRACIA.long), CUT[3], [TOWER.x, TOWER.z], BACK[1].from, at(VIA, 0), at(VIA, STEP)], v: CORNICE[1] - 0.03 },
  { line: [at(UPPER, 0), at(UPPER, UPPER.long), at(GRACIA, 0), at(VIA, STEP), at(VIA, VIA.long), CUT[16]], v: CORNICE[1] + UP - 0.03 },
]
export function roofs(s: Shape) {
  s.stand(0, 0, 0); for (const { line, v } of HALVES) lid(s, line, v, FLOOR); const [a, b] = [at(VIA, STEP), at(GRACIA, 0)], p = HALVES[0].v, q = HALVES[1].v; s.flat([[a[0], p, a[1]], [b[0], p, b[1]], [b[0], q, b[1]], [a[0], q, a[1]]], SHADED, true)
}
/** Two floors drawn back behind the cornice, seen along the front on the Gran Vía; chimneys on them. */
export function attics(s: Shape) {
  for (const [a, b, k, f, v0, v1] of [[5, 19, -11, -6.2, 32.4, 35.2], [28, 51.2, -11.6, -5.6, 33.4, 36.6]] as const) {
    const n = Math.floor((b - a) / 3.3), holes = Array.from({ length: n }, (_, i): Hole => { const c = a + ((i + 0.5) * (b - a)) / n; return [c - 0.55, c + 0.55, v0 + 0.5, v1 - 0.6] }); wall(s, a, b, v0, v1, [], holes, STONE, 0.2, f); for (const h of holes) { light(s, h, { w: f, deep: 0.2, rows: [] }); framed(s, h, 0.1, f) }
    s.box(a, v0, k, b, v1, f, STONE, 'ftb').box(a - 0.2, v1, k - 0.2, b + 0.2, v1 + 0.2, f + 0.3, STONE, 'b').box(a + 0.3, v1 + 0.2, k + 0.3, b - 0.3, v1 + 0.26, f - 0.2, ZINC, 'b')
    for (const t of [0.2, 0.72]) { const u = a + (b - a) * t; s.box(u - 0.7, v1, k + 0.8, u + 0.7, v1 + 1.7, k + 1.5, STONE, 'b').box(u - 0.8, v1 + 1.7, k + 0.7, u + 0.8, v1 + 1.85, k + 1.6, STONE, ''); for (const x of [-0.42, 0, 0.42]) s.lathe([[0.13, v1 + 1.85], [0.11, v1 + 2.35], [0, v1 + 2.36]], 7, SHADED, u + x, k + 1.15) }
  }
}
/** A plain wall between two corners. */
export const blank = (s: Shape, long: number, top: number) => { block(s, 0, long, DOWN, top, 0, SHADED, 'klrtb'); block(s, 0, long, top, top + 0.5, 0.05, STONE, 'kb', -0.35) }
/** The bit of wall where a long front turns back to the tower: a pipe for the rain runs down it. */
export function corner(s: Shape, long: number, pipe: boolean) { block(s, 0, long, DOWN, 33, 0, STONE, 'klrtb'); for (const [v, out] of [[15, 0.2], [18.25, 0.3], [26.3, 0.3], [32.5, 0.3]] as const) block(s, 0, long, v - 0.3, v, out, STONE); if (pipe) s.lathe([[0.055, 10], [0.055, 32.6]], 7, ZINC, long * 0.45, 0.12) }
