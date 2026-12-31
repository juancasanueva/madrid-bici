/** CaixaForum, the power station of 1900 that Herzog & de Meuron lifted off the ground: how high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count from the lower edge of the brick, three metres and more over the square. */
import { small } from '../../core/small'
import { fine } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { low } from '../cibeles/masonry'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import { CAIXA, FOOT, RAISED } from './places'

/** How high the lower edge of the brick lies over the sea of the map. Towards the small square behind it is a step higher on the right of `from`. */
export const BASE = FOOT + RAISED, STEP = { from: 12.9, up: 1.67 } as const
export const { on, wall } = inside(CAIXA, BASE)
/** The cornice from its foot to its crown, how high the gables rise; the walled-up windows in three rows: the box under each, and the crown of the arch over it. */
export const CORNICE = [9.34, 10.54] as const, GABLE = 15.24
export const ROWS = [{ sill: [0.3, 0.86], top: 3.36 }, { sill: [3.8, 4.36], top: 6.7 }, { sill: [7.02, 7.56], top: 9.2 }] as const

export const BRICK = paint([0.36, 0.2, 0.138], 'brick', { rough: 0.9 }), FILLED = paint([0.415, 0.245, 0.165], 'brick', { rough: 0.9 }), RED = paint([0.335, 0.115, 0.068], 'plain', { rough: 0.86 }), DEEP = paint([0.24, 0.085, 0.052], 'plain', { rough: 0.9 }), STONE = paint([0.47, 0.44, 0.385], 'blocks', { rough: 0.85 })
/** Plates of cast iron, each rusted a little differently; the same cut through all over. */
const TONES = [[0.125, 0.034, 0.021], [0.15, 0.036, 0.02], [0.185, 0.042, 0.021], [0.225, 0.052, 0.023], [0.285, 0.07, 0.025]] as const, DULL = [[0.13, 0.087, 0.073], [0.15, 0.097, 0.08], [0.165, 0.1, 0.081], [0.175, 0.094, 0.071], [0.19, 0.086, 0.06]] as const
export const RUST = TONES.map((t) => paint(t, 'rust', { rough: 0.72 })), LACE = DULL.map((t) => paint(t, 'lace', { rough: 0.8 }))
export const BACK = paint([0.02, 0.009, 0.007], 'plain', { rough: 0.95 }), CAP = paint([0.21, 0.066, 0.03], 'rust', { rough: 0.7 })
/** The steel under one's head: every fold shines differently, by the light it turns to. */
export const STEELS = [0.16, 0.23, 0.31, 0.42, 0.55].map((t) => paint([t * 0.95, t, t * 1.06], 'steel', { rough: 0.46, metal: 0.55 }))
export const WELD = paint([0.72, 0.71, 0.68], 'plain', { rough: 0.4, metal: 0.5 }), FLOOR = paint([0.112, 0.079, 0.06], 'steel', { rough: 0.5 }), KERBSTONE = paint([0.34, 0.33, 0.305], 'plain', { rough: 0.85 }), SALMON = paint([0.52, 0.27, 0.19], 'plain', { rough: 0.9 })
export const EDGE = paint([0.5, 0.49, 0.46], 'plain', { rough: 0.45 }), WARM = paint([1, 0.86, 0.66], 'lamp', { rough: 0.4, glow: 2.4 }), JOINT = paint([0.022, 0.023, 0.025], 'plain', { rough: 0.35 }), BLACK = paint([0.012, 0.013, 0.015], 'plain', { rough: 0.5 })

/** A number of its own for every plate and window, always the same. */
export const own = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
/** A plain block against the wall, or from so far before it. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = BRICK, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }

/** What stands out round a walled-up window: a low arch of red brick with its two ears, the box under it with a bar on its front; between them the paler bricks it was filled with. */
export function blind(s: Shape, c: number, row: number, { arch = true, sill = true, fill = true } = {}) {
  const { sill: [s0, s1], top } = ROWS[row], n = fine(8), out = 1, inn = 0.73, ear = top - 0.86
  const over = low(c, top - 0.36, out, 0.36, n), under = low(c, top - 0.62, inn, 0.27, n)
  if (fill) s.flat([[c - inn, sill ? s1 : s0, 0.014], [c + inn, sill ? s1 : s0, 0.014], ...[...under].reverse().map(([u, v]): P3 => [u, v, 0.014])], FILLED)
  if (arch) slab(s, [[c - out, ear], ...over, [c + out, ear], [c + inn, ear], ...[...under].reverse(), [c - inn, ear]], 0, 0.09, RED, false, 'k')
  if (!sill) return
  block(s, c - 0.79, c + 0.79, s1 - 0.12, s1, 0.17, RED); block(s, c - 0.7, c + 0.7, s0 + 0.1, s1 - 0.12, 0.07, RED, 'ktb'); block(s, c - 0.76, c + 0.76, s0, s0 + 0.1, 0.12, RED)
  if (!small) { block(s, c - 0.46, c + 0.46, s0 + 0.24, s0 + 0.32, 0.115, RED); block(s, c - 0.13, c + 0.13, s0 + 0.17, s0 + 0.24, 0.115, RED) }
}

/** One plate between four places, against the clock from its lower left as one sees it, a finger's breadth from the next. */
export function plate(s: Shape, [a, b, c, d]: P3[], what: Paint, gap = 0.012) {
  const m = [0, 1, 2].map((k) => (a[k] + b[k] + c[k] + d[k]) / 4), l = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / 2 || 1, k = 1 - (gap * 1.42) / l, near = (p: P3): P3 => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k, m[2] + (p[2] - m[2]) * k]
  const line = [a, b, c, d].map(near).filter((p, i, all) => Math.hypot(...p.map((x, j) => x - all[(i + 1) % 4][j])) > 1e-3); if (line.length > 2) s.flat(line, what)
}
/** How rusty a plate is: those beside each other often alike. */
export const rusty = (i: number, j: number, seed: number) => Math.min(4, Math.floor((own(i + seed, j) * 0.55 + own(Math.floor((i + 1) / 3) + seed, Math.floor(j / 3) + 7) * 0.5) * 5))

/** Plates a metre wide along a stretch of a front, row over row from v0 up to where the iron ends there, high at its left end, there at its right; lace: which of them are cut through. What stands a hand's breadth behind them closes the joints. */
export function plated(s: Shape, from: number, to: number, v0: number, high: number, there: number, lace: (u: number, v: number) => boolean, seed: number, w = -0.1) {
  const n = Math.max(1, Math.round(to - from)), p = (to - from) / n, m = Math.max(1, Math.round(Math.max(high, there) - v0)), h = (Math.max(high, there) - v0) / m, top = (u: number) => high + ((there - high) * (u - from)) / (to - from)
  s.flat([[from, v0, w - 0.05], [to, v0, w - 0.05], [to, there - 0.02, w - 0.05], [from, high - 0.02, w - 0.05]], BACK)
  for (let i = 0; i < n; i++) {
    const a = from + i * p, b = a + p, ta = top(a), tb = top(b)
    for (let j = 0; j < m; j++) { const c = v0 + j * h, d = c + h; if (c > Math.max(ta, tb) - 0.02) break; plate(s, [[a, Math.min(c, ta), w], [b, Math.min(c, tb), w], [b, Math.min(d, tb), w], [a, Math.min(d, ta), w]], (lace((a + b) / 2, c + h / 2) ? LACE : RUST)[rusty(i, j, seed)]) }
  }
  // The edge it ends with, as thick as a hand.
  s.flat([[from, high, w], [to, there, w], [to, there, w - 0.22], [from, high, w - 0.22]], CAP)
}
/** Plates over a field that leans or lies: its corners against the clock as one sees it, so many plates each way. */
export function sheeted(s: Shape, [a, b, c, d]: P3[], many: number, rows: number, what: (i: number, j: number) => Paint) {
  const at = (x: number, y: number): P3 => [0, 1, 2].map((k) => (a[k] * (1 - x) + b[k] * x) * (1 - y) + (d[k] * (1 - x) + c[k] * x) * y) as unknown as P3
  for (let i = 0; i < many; i++) for (let j = 0; j < rows; j++) plate(s, [at(i / many, j / rows), at((i + 1) / many, j / rows), at((i + 1) / many, (j + 1) / rows), at(i / many, (j + 1) / rows)], what(i, j))
}
