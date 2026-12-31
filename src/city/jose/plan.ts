/** The church of San José, built from 1730 to 1748 for the convent of the barefoot Carmelites to plans of Pedro de Ribera; the houses beside it were given one front with it when the Gran Vía was cut through, from 1910 to 1912. How high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before the great door. */
import { small } from '../../core/small'
import { whorl } from '../armeria/iron'
import { Carver } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { moulding } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { FOOT, JOSE } from './places'
export { fine }

export const BASE = FOOT
export const { on, wall, sides, eight } = inside(JOSE, BASE)
/** Half as wide as the gabled front; where the banded pillars at its corners begin; how far down its foot is built, for the street falls to the east. */
export const HALF = 5.66, PIER = 4.2, DOWN = -1.9
/** The granite foot of all its walls, the string over the ground floor, the pale band across the brick of the front, the grey frieze and the cornice under the gable, how much that is bowed up in its middle, the point of the gable, of its crest, of the cross. */
export const PLINTH = 1.6, BELT = [6.9, 7.22] as const, BAND = [15.7, 16] as const, FRIEZE = 19.5, CORNICE = [20.45, 21.2] as const, RISE = 1.2, TIP = 25.5, CREST = 27.2, CROSS = 29.7
/** The lower wings: the string under their top floor, their cornice, the rail on it. */
export const STRING = [15.45, 15.85] as const, EAVES = [18.4, 19.2] as const, RAIL = 20.15

/** Red brick with pale joints; granite, light on corners and dark on ledges; grey and white mouldings of painted plaster; shutters and doors of brown wood. */
export const BRICK = lit(paint([0.315, 0.086, 0.062], 'brick', { rough: 0.88 })), RED = lit(paint([0.29, 0.08, 0.058], 'plain', { rough: 0.88 }))
export const GRANITE = lit(paint([0.335, 0.316, 0.275], 'stone', { rough: 0.84 })), FOOTING = lit(paint([0.31, 0.294, 0.258], 'blocks', { rough: 0.86 })), DARKER = lit(paint([0.225, 0.21, 0.182], 'stone', { rough: 0.86 })), GAP = lit(paint([0.18, 0.168, 0.146], 'plain', { rough: 0.9 })), SHADED = lit(paint([0.225, 0.212, 0.186], 'stone', { rough: 0.9, shade: 0.3 }))
export const GREY = lit(paint([0.42, 0.435, 0.445], 'plain', { rough: 0.82 })), WHITE = lit(paint([0.54, 0.545, 0.54], 'plain', { rough: 0.82 })), DULL = lit(paint([0.32, 0.33, 0.335], 'plain', { rough: 0.85 }))
export const WOOD = lit(paint([0.088, 0.043, 0.026], 'plain', { rough: 0.6 })), SLATS = lit(paint([0.125, 0.064, 0.04], 'plain', { rough: 0.62 })), IRON = paint([0.016, 0.018, 0.018], 'plain', { rough: 0.45, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.7 }), GILT = lit(paint([0.42, 0.28, 0.085], 'plain', { rough: 0.38, metal: 0.8 }))
export const SLATE = paint([0.108, 0.114, 0.12], 'slate', { rough: 0.72 }), LEAD = paint([0.16, 0.168, 0.176], 'plain', { rough: 0.6, metal: 0.2 }), PLASTER = paint([0.49, 0.405, 0.3], 'plain', { rough: 0.92 }), MUD = paint([0.31, 0.272, 0.222], 'plain', { rough: 0.94 }), RENDER = paint([0.36, 0.238, 0.152], 'plain', { rough: 0.94 }), PALE = paint([0.62, 0.6, 0.55], 'plain', { rough: 0.85 }), YELLOW = paint([0.6, 0.45, 0.235], 'plain', { rough: 0.9 }), DECK = paint([0.36, 0.17, 0.11], 'setts', { rough: 0.9 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A block against the wall, whichever way round its ends are told. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = GRANITE, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
/** An outline on its right or, mirrored, on its left side. */
export const mirrored = (e: number, line: readonly Spot[]): Spot[] => (e > 0 ? [...line] : [...line].reverse()).map(([u, v]): Spot => [e * u, v])

/** A ledge that comes forward in steps, from its lower to its upper edge. */
export const brim = ([v0, v1]: readonly [number, number], out: number, w = 0): Spot[] => { const h = v1 - v0; return [[w, v0 - 0.02], [w + out * 0.2, v0], [w + out * 0.26, v0 + h * 0.26], [w + out * 0.62, v0 + h * 0.4], [w + out * 0.66, v0 + h * 0.6], [w + out * 0.93, v0 + h * 0.72], [w + out, v0 + h * 0.95], [w, v1 + 0.04]] }
type Ends = { l?: number; r?: number; ends?: string; out?: number; w?: number }
/** Such a ledge along the wall; l and r carry it round a corner. */
export const ledge = (s: Shape, u0: number, u1: number, over: readonly [number, number], what: Paint = DARKER, { l = 0, r = 0, ends = 'lr', out = 0.3, w = 0 }: Ends = {}) => moulding(s, u0, u1, brim(over, out, w), what, l, r, ends)

/** Stones up a corner, long and short by turns: to which side they reach into the wall. */
export function quoins(s: Shape, u: number, side: 1 | -1, v0: number, v1: number, what: Paint = GRANITE, [short, long]: readonly [number, number] = [0.5, 0.92], out = 0.07) {
  const n = Math.max(1, Math.round((v1 - v0) / 0.4)), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) block(s, u, u + side * (i % 2 ? short : long), v0 + i * h + (small ? 0 : 0.012), v0 + (i + 1) * h - (small ? 0 : 0.012), out - (i % 2 ? 0.02 : 0), what)
}
/** A flat pillar of granite whose blocks come forward by turns, as Ribera liked them. */
export function banded(s: Shape, u0: number, u1: number, v0: number, v1: number, out: number, w = 0, what: Paint = GRANITE, high = 0.78) {
  const n = Math.max(1, Math.round((v1 - v0) / (high * 1.7))), h = (v1 - v0) / n, k = h / 1.7; block(s, u0, u1, v0, v1, w + out - 0.09, what, 'k', w)
  for (let i = 0; i < n; i++) { const [a, b] = [v0 + i * h + (h - k) / 2, v0 + i * h + (h + k) / 2], [p, q, x, y] = [u0 - 0.05, u1 + 0.05, w + out - 0.04, w + out]
    if (small) { block(s, p, q, a, b, y, what, 'k', w); continue }
    // Its edges are worn round above and below.
    quad(s, p, q, a + 0.06, b - 0.06, y, what); s.flat([[p, a, x], [q, a, x], [q, a + 0.06, y], [p, a + 0.06, y]], what).flat([[p, b - 0.06, y], [q, b - 0.06, y], [q, b, x], [p, b, x]], DARKER); block(s, p, q, a, b, x, what, 'fk', w + out - 0.09); s.flat([[p, a, x], [p, a + 0.06, y], [p, b - 0.06, y], [p, b, x]], what).flat([[q, a + 0.06, y], [q, a, x], [q, b, x], [q, b - 0.06, y]], what) }
}
/** The fan of a shell on the wall: round ribs that swell from its hinge and roll back in at a wavy rim, from one bearing to another; so wide, so high, so far out. */
export function scallop(s: Shape, c: number, v: number, [rx, ry]: readonly [number, number], w: number, out: number, what: Paint, n = 11, [from, to]: readonly [number, number] = [0, Math.PI]) {
  const many = small ? Math.max(3, Math.ceil(n / 2)) : n, rings = small ? [0.12, 0.6, 1] : [0.12, 0.4, 0.68, 0.9, 1], step = (to - from) / many, bend = small ? [0, 0.5, 1] : [0, 0.2, 0.5, 0.8, 1]
  const at = (q: number, r: number): P3 => { const f = q - Math.floor(q), up = Math.sin(Math.PI * f), a = from + q * step, far = r * (1 + 0.07 * up * r * r); return [c + Math.cos(a) * rx * far, v + Math.sin(a) * ry * far, w + 0.04 + out * (Math.sin(r * 2.35) * 0.78 + up * 0.22 * r)] }
  for (let i = 0; i < many; i++) for (let k = 0; k + 1 < bend.length; k++) { const [p, q] = [i + bend[k], i + bend[k + 1]]
    for (let j = 0; j + 1 < rings.length; j++) s.flat([at(p, rings[j]), at(q, rings[j]), at(q, rings[j + 1]), at(p, rings[j + 1])].reverse() as P3[], what)
    // Its edge back to the wall.
    const [x, y] = [at(p, 1), at(q, 1)]; s.flat([x, y, [y[0], y[1], w], [x[0], x[1], w]].reverse() as P3[], what) }
}
/** A vase of stone: a foot, a bowl with ribs, on its neck a bunch of fruit; k times a metre high. */
export function vase(s: Shape, u: number, v: number, w: number, k: number, what: Paint, tall = false) {
  const line: Spot[] = [[0.17, 0], [0.18, 0.06], [0.1, 0.14], [0.12, 0.2], [0.3, 0.34], [0.34, 0.45], [0.26, 0.53], [0.1, 0.57], [0.075, tall ? 0.86 : 0.7]], up = line[line.length - 1][1]
  s.lathe(line.filter((_, i) => !small || i % 2 === 0).map(([r, y]) => [r * k, v + y * k] as const), small ? 6 : 12, what, u, w)
  s.lathe(([[0.08, up], [0.17, up + 0.05], [0.19, up + 0.13], [0.15, up + 0.22], [0.09, up + 0.27], [0, up + 0.3]] as const).map(([r, y]) => [r * k, v + y * k] as const), small ? 5 : 8, what, u, w); if (small) return
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, [x, z] = [Math.sin(a), Math.cos(a)]; s.tube([[0.16, 0.24], [0.3, 0.34], [0.345, 0.45], [0.28, 0.545], [0.16, 0.56]].map(([r, y]): P3 => [u + x * r * k, v + y * k, w + z * r * k]), [0.03, 0.075, 0.09, 0.07, 0.03].map((r) => r * k), what, 5); if (i % 3 === 0) s.lathe([[0, v + (up + 0.04) * k], [0.075 * k, v + (up + 0.1) * k], [0, v + (up + 0.17) * k]], 5, what, u + x * 0.17 * k, w + z * 0.17 * k) }
}
/** A scroll of stone that rolls up against the wall, under a cap. */
export function roll(s: Shape, u: number, v: number, r: number, w: number, out: number, e: number, what: Paint) {
  const n = fine(24); slab(s, Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r] }), w, w + out * 0.7, what, false, 'k')
  if (!small) whorl(s, u, v, w + out * 0.7, r * 0.86, e > 0 ? 0 : Math.PI, e * 1.8, r * 0.17, what)
}
/** A leaf of a shutter with its slats, on its hinge at u, swung so far open: 0 lies over the window, 1 stands straight out. */
export function shutter(s: Shape, u: number, wide: number, v0: number, v1: number, w: number, open: number) {
  const a = open * Math.PI * 0.5, [x, z] = [u + Math.cos(a) * wide, w + Math.sin(a) * Math.abs(wide)]
  s.flat([[u, v0, w], [x, v0, z], [x, v1, z], [u, v1, w]], SLATS, true); if (small) return
  const n = Math.round((v1 - v0) / 0.16), d = wide > 0 ? [-Math.sin(a), Math.cos(a)] : [Math.sin(a), Math.cos(a)]
  for (const e of [-1, 1]) for (let i = 1; i < n; i++) { const v = v0 + ((v1 - v0) * i) / n, k = 0.006 * e; s.flat([[u + (x - u) * 0.12 + d[0] * k, v, w + (z - w) * 0.12 + d[1] * k], [u + (x - u) * 0.88 + d[0] * k, v, w + (z - w) * 0.88 + d[1] * k], [u + (x - u) * 0.88 + d[0] * k, v + 0.035, w + (z - w) * 0.88 + d[1] * k], [u + (x - u) * 0.12 + d[0] * k, v + 0.035, w + (z - w) * 0.12 + d[1] * k]], WOOD, true) }
}
