/** What the walls and stairs of the Jardines de Sabatini are made of: the pale stone of the palace, grey granite, brick; and how a balustrade climbs a flight of steps. */
import { small } from '../../core/small'
import { lit } from '../mayor/arcades'
import { paint, type Paint, type Shape } from '../shape'
import { fence, type Spot } from '../thing'
import { at, ORIGIN } from './places'

export const BLOCKS = lit(paint([0.47, 0.455, 0.41], 'blocks', { rough: 0.85 })), PALE = lit(paint([0.55, 0.53, 0.475], 'stone', { rough: 0.8 })), GRANITE = lit(paint([0.43, 0.42, 0.395], 'stone', { rough: 0.8 })), BRICK = lit(paint([0.335, 0.2, 0.14], 'brick', { rough: 0.9 })), DEEP = lit(paint([0.17, 0.16, 0.14], 'stone', { rough: 0.9, shade: 0.4 }))
export const PAVED = paint([0.45, 0.44, 0.41], 'stone', { rough: 0.8 }), IRON = paint([0.02, 0.024, 0.022], 'plain', { rough: 0.45, metal: 0.4 })
/** From here on is built in the axes of the gardens: u to the east, w to the palace; or turned by so much against them (half a turn: seen from the gardens, looking at the palace). */
export const here = (s: Shape, u: number, w: number, y: number, turn = 0) => { const [x, z] = at(u, w); return s.stand(x, y, z, ORIGIN.turn + turn) }
/** Posts along places in these axes. */
export const kept = (line: Spot[], r: number, closed = false) => fence(line.map((p) => at(...p)), r, closed)

/** A balustrade between two places at one depth, level or climbing: a band below, turned posts, a rail, all upright. */
export function rail(s: Shape, [u0, v0]: Spot, [u1, v1]: Spot, w: number, what: Paint = PALE, high = 1, gap = 0.4, solid = false) {
  const long = u1 - u0, up = (v1 - v0) / long, n = Math.max(1, Math.round(long / gap / (small ? 1.5 : 1))), top = high - 0.17
  const band = (a: number, b: number, half: number) => {
    const p = (u: number, v: number, d: number): [number, number, number] => [u, v, w + d]
    s.flat([p(u0, v0 + a, half), p(u1, v1 + a, half), p(u1, v1 + b, half), p(u0, v0 + b, half)], what).flat([p(u1, v1 + a, -half), p(u0, v0 + a, -half), p(u0, v0 + b, -half), p(u1, v1 + b, -half)], what)
    s.flat([p(u0, v0 + b, half), p(u1, v1 + b, half), p(u1, v1 + b, -half), p(u0, v0 + b, -half)], what)
    if (a > 0.3) s.flat([p(u0, v0 + a, -half), p(u1, v1 + a, -half), p(u1, v1 + a, half), p(u0, v0 + a, half)], what)
  }
  band(-0.04, 0.15, 0.17); band(top, high, 0.19)
  if (solid) return band(0.15, top, 0.13)
  const k = top - 0.15, form = small ? [[0.07, 0], [0.095, 0.36], [0.05, 0.72], [0.07, 1]] : [[0.075, 0], [0.045, 0.12], [0.1, 0.36], [0.05, 0.74], [0.075, 1]]
  for (let i = 0; i < n; i++) { const u = u0 + (long * (i + 0.5)) / n, v = v0 + (u - u0) * up + 0.15, lean = Math.abs(up) * 0.06; s.lathe(form.map(([r, t]) => [r, v + (t ? t * k + (t === 1 ? lean : 0) : -lean)] as const), small ? 4 : 5, what, u, w) }
}
/** A block at a bend or an end of a balustrade, with a cap. */
export const newel = (s: Shape, u: number, v: number, w: number, what: Paint = PALE, half = 0.24, high = 1.04) => s.box(u - half, v - 0.06, w - half, u + half, v + high - 0.1, w + half, what, 'tb').box(u - half - 0.04, v + high - 0.1, w - half - 0.04, u + half + 0.04, v + high, w + half + 0.04, what)
