/** The parish church of Santa Cruz, red brick and white stone in the pointed style, built by Francisco de Cubas from 1889 on: how high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before the door. */
import { small } from '../../core/small'
import { cell, type Opening } from '../almudena/body'
import { Carver } from '../cibeles/masonry'
import { fine } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { CHURCH } from './places'

/** How high the pavement before the door lies over the sea of the map; how deep the walls go under it, on the Calle de Atocha and on the Calle de Santo Tomás far below. */
export const BASE = 15.13, DEEP = -0.9, LANE = -4.4
export const { on, wall, sides } = inside(CHURCH, BASE)

export const BRICK = lit(paint([0.265, 0.082, 0.051], 'brick', { rough: 0.88 })), RED = lit(paint([0.242, 0.07, 0.042], 'plain', { rough: 0.86 })), SUNK = lit(paint([0.158, 0.047, 0.031], 'plain', { rough: 0.9, shade: 0.25 }))
export const STONE = lit(paint([0.58, 0.545, 0.465], 'stone', { rough: 0.8 })), BLOCKS = lit(paint([0.55, 0.515, 0.44], 'blocks', { rough: 0.82 })), WHITE = lit(paint([0.68, 0.655, 0.6], 'plain', { rough: 0.78 })), SHADED = lit(paint([0.4, 0.37, 0.31], 'stone', { rough: 0.85, shade: 0.3 }))
export const GRANITE = lit(paint([0.4, 0.375, 0.325], 'blocks', { rough: 0.85 })), ZINC = paint([0.33, 0.35, 0.36], 'plain', { rough: 0.5, metal: 0.25 }), LEAD = paint([0.03, 0.032, 0.034], 'plain', { rough: 0.5, metal: 0.3 })
export const OAK = paint([0.135, 0.062, 0.026], 'plain', { rough: 0.5 }), IRON = paint([0.018, 0.019, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 }), INK = paint([0.02, 0.02, 0.022], 'plain', { rough: 0.6 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block against the wall. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = BRICK, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)

/** The pointed arch: how high it is so far from its middle, half as wide at its foot, where it springs, where it ends. */
export const high = (x: number, half: number, spring: number, apex: number) => { const t = apex - spring, r = (half * half + t * t) / (2 * half); return spring + Math.sqrt(Math.max(r * r - (Math.abs(x) + r - half) ** 2, 0)) }
/** Its line from the left foot over the point to the right one. */
export const pointed = (c: number, half: number, spring: number, apex: number, n: number): Spot[] => { const m = n + (n % 2); return Array.from({ length: m + 1 }, (_, i): Spot => { const x = -Math.cos((i / m) * Math.PI) * half; return [c + x, high(x, half, spring, apex)] }) }
/** An opening with such a head. */
export const gothic = (c: number, half: number, sill: number, spring: number, apex: number): Opening => ({ c, half, low: () => sill, high: (x) => high(x, half, spring, apex) })
/** A stretch of wall with one pointed opening in it. */
export const opened = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, hole: Opening, deep: number, what: Paint, inner = what, n = fine(12)) => cell(s, u0, u1, v0, v1, w, hole, deep, what, inner, n)
/** A round moulding along a line on the wall. */
export const roll = (s: Shape, line: Spot[], w: number, r: number, what: Paint, round = 5) => s.tube(line.map(([u, v]): P3 => [u, v, w]), r, what, small ? 4 : round)

/** A block of white stone whose top falls away towards the street: it covers a step of a buttress from `foot` to `top`, between two depths. */
export function cap(s: Shape, u0: number, u1: number, foot: number, top: number, back: number, front: number, what = WHITE) {
  slab(s, [[back - 0.02, foot - 0.22], [front + 0.07, foot - 0.22], [front + 0.07, foot], [back, top], [back - 0.02, top]], Math.min(u0, u1) - 0.05, Math.max(u0, u1) + 0.05, what, true)
}
/** Raised bricks in crossing slants over a field: how wide and how high one lozenge is; bare: where none are. */
export function lattice(s: Shape, [u0, u1, v0, v1]: number[], wide: number, tall: number, thick: number, out: number, bare: (u: number, v: number) => boolean = () => false, what = RED) {
  const k = tall / wide, step = 0.07
  for (const e of [1, -1]) {
    const from = Math.floor((v0 - (e > 0 ? (u1 - u0) * k : 0)) / tall) * tall
    for (let c = from; c < v1 + (e < 0 ? (u1 - u0) * k : 0); c += tall) {
      // The slant v = c + e k (u - u0), as much of it as lies in the field and is not bare.
      const a = Math.max(u0, u0 + (e > 0 ? v0 - c : c - v1) / k), b = Math.min(u1, u0 + (e > 0 ? v1 - c : c - v0) / k), at = (u: number): P3 => [u, c + e * k * (u - u0), out / 2]; if (b - a < 0.1) continue
      let start = NaN; const n = Math.max(1, Math.round((b - a) / step))
      for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n, free = !bare(u, at(u)[1]); if (free && Number.isNaN(start)) start = u; if (!Number.isNaN(start) && (!free || i === n)) { if (u - start > 0.08) s.bar(at(start), at(u), thick, out, what, [0, 0, 1]); start = NaN } }
    }
  }
}
/** A row of small arches of brick that stand out of the wall, each on a drop of its own. */
export function arcade(s: Shape, u0: number, u1: number, v0: number, v1: number, many: number, out: number, what = RED) {
  const n = small ? Math.ceil(many / 2) : many, p = (u1 - u0) / n, h = v1 - v0
  for (let i = 0; i <= n; i++) { const u = u0 + i * p; block(s, Math.max(u - p * 0.13, u0), Math.min(u + p * 0.13, u1), v0, v0 + h * 0.62, out, what, 'k'); block(s, Math.max(u - p * 0.27, u0), Math.min(u + p * 0.27, u1), v0 + h * 0.52, v0 + h * 0.84, out, what, 'kt') }
  block(s, u0, u1, v0 + h * 0.84, v1, out, what, 'k')
}
/** A shape of so many round lobes sunk into the stone. */
export function foil(s: Shape, c: number, v: number, w: number, size: number, lobes: number, turn = Math.PI / 2, rim = STONE) {
  const n = lobes * fine(8), d = size * 0.5, r = size * 0.5 * (lobes === 3 ? 1.08 : 1), line = Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2, one = (Math.PI * 2) / lobes, t = ((a % one) + one) % one, x = t > one / 2 ? t - one : t, y = d * Math.cos(x) + Math.sqrt(Math.max(r * r - (d * Math.sin(x)) ** 2, 0)); return [c + Math.cos(a + turn) * y, v + Math.sin(a + turn) * y] })
  slab(s, line, w - 0.05, w + 0.012, SHADED, false, 'k'); roll(s, [...line, line[0]], w, size * 0.075, rim, 4)
}
