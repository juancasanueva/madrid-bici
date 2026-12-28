/** What the gates, the railing and the lamps of the great court are made of, and how their ironwork is bent. */
import { small } from '../../core/small'
import { lit } from '../mayor/arcades'
import { paint, THIN, type P3, type Paint, type Shape } from '../shape'
import { at, ORIGIN } from './places'

export { GOLD } from '../oriente/palace'
/** Pale limestone of the gate and the pillars, the same where rain has darkened it, blocks of grey granite, and the setts at the foot of the lamps. */
export const PALE = lit(paint([0.52, 0.485, 0.42], 'stone', { rough: 0.8 })), WORN = lit(paint([0.45, 0.42, 0.365], 'stone', { rough: 0.85 })), GRANITE = lit(paint([0.345, 0.34, 0.325], 'stone', { rough: 0.82 })), DEEP = lit(paint([0.16, 0.15, 0.135], 'stone', { rough: 0.9, shade: 0.3 }))
export const IRON = paint([0.017, 0.021, 0.021], 'plain', { rough: 0.42, metal: 0.4 }), GREEN = paint([0.02, 0.05, 0.036], 'plain', { rough: 0.35, metal: 0.25 }), GLOBE = paint([1, 0.84, 0.6], 'lamp', { glow: 2 })

/** From here on is built in the axes of the square: u to the east, w to the south, or turned by so much against them. */
export const here = (s: Shape, u: number, w: number, y: number, turn = 0) => { const [x, z] = at(u, w); return s.stand(x, y, z, ORIGIN.turn + turn) }

/** Places along a bend, one step after the other: `f` from 0 to 1. */
export const along = <T>(n: number, f: (t: number) => T): T[] => Array.from({ length: n + 1 }, (_, i) => f(i / n))

/** A flat band of iron along places in one plane, seen from both sides. */
export function band(s: Shape, line: readonly (readonly [number, number])[], w: number, wide: number, what: Paint) {
  const thin: Paint = { tone: what.tone, feel: [what.feel[0], what.feel[1], what.feel[2], what.feel[3] + THIN] }, last = line.length - 1
  const k = line.map(([u, v], i) => { const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, last)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / l) * wide / 2, y = ((b[0] - a[0]) / l) * wide / 2; return [s.corner([u - x, v - y, w], [0, 0, 1], thin), s.corner([u + x, v + y, w], [0, 0, 1], thin)] })
  for (let i = 0; i < last; i++) s.idx.push(k[i][0], k[i + 1][0], k[i + 1][1], k[i][0], k[i + 1][1], k[i][1])
}
/** Two scrolls that roll in from the ends of one bow, as a smith bends them: from the middle c, v so far to both sides and so high; down: it hangs. */
export function scrolls(s: Shape, c: number, v: number, half: number, high: number, w: number, what: Paint, down = false, wide = 0.02) {
  const n = small ? 5 : 9, y = down ? -1 : 1
  for (const e of [-1, 1]) band(s, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = Math.PI * (0.5 - 2.3 * t), r = 1 - t * 0.72; return [c + e * half * (0.5 + 0.5 * Math.cos(a) * r), v + y * high * (0.5 + 0.5 * Math.sin(a) * r)] as const }), w, wide, what)
}
/** A thin round of gold on a bar, and the point at its end. */
export const point = (s: Shape, u: number, v: number, w: number, high: number, what: Paint) => s.lathe([[0.014, v], [0.034, v + high * 0.24], [0.018, v + high * 0.36], [0, v + high]], 4, what, u, w)
export const knob = (s: Shape, u: number, v: number, w: number, r: number, what: Paint) => s.lathe([[0, v - r * 1.3], [r, v], [0, v + r * 1.3]], 4, what, u, w)
/** A roll of stone, its end to the front: a line that winds in. */
export const whorl = (s: Shape, u: number, v: number, w: number, r: number, from: number, turns: number, thick: number, what: Paint) => { const n = small ? 9 : 16; return s.tube(Array.from({ length: n + 1 }, (_, i): P3 => { const t = i / n, a = from + turns * Math.PI * 2 * t, d = r * (1 - 0.82 * t); return [u + Math.cos(a) * d, v + Math.sin(a) * d, w] }), Array.from({ length: n + 1 }, (_, i) => thick * (1 - 0.45 * (i / n))), what, 5) }
/** A vase with a lid, as they stand on pillars, from v upwards, k times as large as one of a metre. */
export const urn = (s: Shape, u: number, v: number, w: number, k: number, what: Paint, n = 12) => s.lathe(([[0.24, 0], [0.24, 0.07], [0.1, 0.13], [0.09, 0.2], [0.2, 0.3], [0.29, 0.48], [0.31, 0.62], [0.28, 0.65], [0.33, 0.68], [0.33, 0.72], [0.19, 0.79], [0.1, 0.84], [0.12, 0.9], [0.07, 0.97], [0, 1]] as const).map(([r, y]) => [r * k, v + y * k] as const), small ? 7 : n, what, u, w)
