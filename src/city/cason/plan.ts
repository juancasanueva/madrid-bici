/** The Casón del Buen Retiro, the ballroom of a palace that is gone: how high its parts go, what it is made of, the pieces its fronts share. Heights count over the pavement before its front towards the Academia. */
import { small } from '../../core/small'
import { flutes } from '../academia/plan'
import { Carver } from '../cibeles/masonry'
import { coin } from '../cortes/plan'
import { fine, orb } from '../encarnacion/plan'
import { bracket, own } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, glazed, moulding, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { CASON } from './places'

/** How high the pavement before the front lies over the sea of the map; how deep the walls go under it; the platform before the other front. */
export const BASE = 8.8, DEEP = -1.2, FLOOR = 4.2
export const { on, wall } = inside(CASON, BASE)
/** The ledge that goes round the whole house over its granite foot. */
export const LEDGE = [6.2, 6.65] as const

export const GRANITE = lit(paint([0.375, 0.372, 0.36], 'blocks', { rough: 0.85 })), SLAB = lit(paint([0.4, 0.396, 0.38], 'stone', { rough: 0.82 })), GREY = lit(paint([0.29, 0.292, 0.29], 'blocks', { rough: 0.85 }))
export const WHITE = lit(paint([0.5, 0.488, 0.455], 'blocks', { rough: 0.8 })), PALE = lit(paint([0.51, 0.498, 0.465], 'stone', { rough: 0.8 })), SMOOTH = lit(paint([0.52, 0.508, 0.475], 'plain', { rough: 0.8 }))
export const CREAM = lit(paint([0.63, 0.555, 0.38], 'stone', { rough: 0.78 })), SOFT = lit(paint([0.64, 0.565, 0.39], 'plain', { rough: 0.78 })), YELLOW = lit(paint([0.6, 0.445, 0.215], 'plain', { rough: 0.85 })), SHADED = lit(paint([0.36, 0.315, 0.215], 'plain', { rough: 0.85, shade: 0.3 }))
export const BRICK = lit(paint([0.285, 0.118, 0.074], 'brick', { rough: 0.88 })), RED = lit(paint([0.265, 0.106, 0.066], 'plain', { rough: 0.86 }))
export const WOOD = lit(paint([0.078, 0.028, 0.014], 'plain', { rough: 0.45 })), LEAF = lit(paint([0.058, 0.02, 0.01], 'plain', { rough: 0.5 })), SHUT = lit(paint([0.17, 0.085, 0.04], 'plain', { rough: 0.6 })), GLAZE = paint([0.03, 0.032, 0.036], 'plain', { rough: 0.35 })
export const IRON = paint([0.026, 0.028, 0.03], 'plain', { rough: 0.5, metal: 0.35 }), ZINC = paint([0.25, 0.26, 0.268], 'plain', { rough: 0.5, metal: 0.25 }), INK = paint([0.032, 0.031, 0.03], 'plain', { rough: 0.6 }), GLASS = paint([0.2, 0.235, 0.25], 'glass', { rough: 0.2, metal: 0.2 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block before a wall, or from so far before it. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
export const box = (u0: number, w0: number, u1: number, w1: number): Spot[] => [[u0, w1], [u1, w1], [u1, w0], [u0, w0]]

/** Leaves of acanthus that bend over on the face of a pillar's head, a scroll at either corner, a flower in the middle. */
export function acanthus(s: Shape, c: number, half: number, v: number, high: number, w: number, what: Paint) {
  if (small) { block(s, c - half, c + half, v + high * 0.3, v + high * 0.6, w + 0.05, what, 'k', w); return }
  for (const [from, tall, many, out] of [[0, 0.42, 4, 0.1], [0.22, 0.5, 3, 0.14]] as const) for (let i = 0; i < many; i++) {
    const u = c - half + ((i + 0.5) * 2 * half) / many, h = half / many, y0 = v + high * from, y1 = y0 + high * tall, p = (e: number, y: number, o: number): P3 => [u + e * h, y, w + o]
    s.flat([p(-0.85, y0, 0.01), p(0.85, y0, 0.01), p(0.95, y0 + (y1 - y0) * 0.6, 0.05), p(-0.95, y0 + (y1 - y0) * 0.6, 0.05)], what).flat([p(-0.95, y0 + (y1 - y0) * 0.6, 0.05), p(0.95, y0 + (y1 - y0) * 0.6, 0.05), p(0.5, y1, out), p(-0.5, y1, out)], what).flat([p(-0.5, y1, out), p(0.5, y1, out), p(0.35, y1 - 0.05, out + 0.03), p(-0.35, y1 - 0.05, out + 0.03)], what, true); s.bar([u, y0, w + 0.03], [u, y1 - 0.02, w + out], 0.018, 0.018, what)
  }
  for (const e of [-1, 1]) { s.tube([[c + e * (half - 0.05), v + high * 0.82, w - 0.02], [c + e * (half - 0.05), v + high * 0.82, w + 0.17]], high * 0.13, what, 8); coin(s, c + e * (half - 0.05), v + high * 0.82, w + 0.172, high * 0.13, what, 8); coin(s, c + e * (half - 0.05), v + high * 0.82, w + 0.18, high * 0.05, SHADED, 6) }
  orb(s, c, v + high * 0.84, w + 0.12, high * 0.1, what)
}
/** A square pillar at a corner of the house from its foot to its head, all in its own ring. */
export function pillar(s: Shape, [u0, w0, u1, w1]: readonly [number, number, number, number], v0: number, v1: number, shaft: Paint, head: Paint, faces: string) {
  const ring = box(u0, w0, u1, w1), high = 0.92, top = v1 - high; s.box(u0, v0, w0, u1, top, w1, shaft, 'tb'); run(s, ring, [[0.12, v0], [0.12, v0 + 0.12], [0.08, v0 + 0.16], [0.11, v0 + 0.25], [0.02, v0 + 0.33]], head)
  s.box(u0 + 0.01, top, w0 + 0.01, u1 - 0.01, v1, w1 - 0.01, head, 'tb'); run(s, ring, [[0, top - 0.02], [0.05, top], [0.05, top + 0.05], [0, top + 0.07]], head); run(s, ring, [[0.01, v1 - 0.14], [0.13, v1 - 0.12], [0.16, v1], [0, v1]], head)
  const c = (u0 + u1) / 2, d = (w0 + w1) / 2, half = (u1 - u0) / 2, deep = (w1 - w0) / 2
  if (faces.includes('f')) { on(s, c, w1); acanthus(s, 0, half, top + 0.06, high - 0.16, 0, head) } if (faces.includes('l')) { on(s, u0, d, -Math.PI / 2); acanthus(s, 0, deep, top + 0.06, high - 0.16, 0, head) } if (faces.includes('r')) { on(s, u1, d, Math.PI / 2); acanthus(s, 0, deep, top + 0.06, high - 0.16, 0, head) }
  on(s, 0, 0)
}
/** A column that stands free with a base, a shaft and a head of two scrolls; mask: a face between them. */
export function ionic(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what: Paint, { many = 0, mask = false } = {}) {
  const n = fine(16), t = r * 0.86, high = r * 1.15, top = v1 - high, foot = v0 + r * 0.92; s.box(u - r * 1.4, v0, w - r * 1.4, u + r * 1.4, v0 + r * 0.3, w + r * 1.4, what, 'b')
  s.lathe([[r * 1.34, v0 + r * 0.3], [r * 1.38, v0 + r * 0.43], [r * 1.3, v0 + r * 0.56], [r * 1.12, v0 + r * 0.64], [r * 1.21, v0 + r * 0.8], [r * 1.02, foot]], n, what, u, w)
  if (many) flutes(s, u, w, foot, top, r, t, many, what); else s.lathe([[r, foot], [r * 0.985, foot + (top - foot) * 0.4], [t, top]], n, what, u, w)
  s.lathe([[t, top], [t * 1.1, top + 0.02], [t * 1.1, top + 0.07], [t, top + 0.09], [t * 1.02, top + high * 0.35], [t * 1.3, top + high * 0.62]], n, what, u, w); s.box(u - r * 1.22, v1 - high * 0.28, w - r * 1.12, u + r * 1.22, v1, w + r * 1.12, what)
  for (const e of [-1, 1]) {
    const c = u + e * r * 1.14, y = v1 - high * 0.5, k = r * 0.4; s.tube([[c, y, w - r * 1.06], [c, y, w - r * 0.4], [c, y, w + r * 0.4], [c, y, w + r * 1.06]], [k, k * 0.72, k * 0.72, k], what, small ? 6 : 10)
    for (const d of small ? [1] : [-1, 1]) for (const [q, o, of] of [[k, 0, what], [k * 0.72, 0.02, SHADED], [k * 0.52, 0.03, what], [k * 0.2, 0.045, SHADED]] as const) { const z = w + d * (r * 1.06 + o); if (d > 0) coin(s, c, y, z, q, of, 10); else s.flat(Array.from({ length: 8 }, (_, i): P3 => { const a = (-i / 4) * Math.PI; return [c + Math.cos(a) * q, y + Math.sin(a) * q, z] }), of) }
  }
  if (mask && !small) { orb(s, u, v1 - high * 0.72, w + r * 1.02, r * 0.27, what); for (const e of [-1, 1]) s.tube([[u + e * r * 0.2, v1 - high * 0.5, w + r * 1.1], [u + e * r * 0.42, v1 - high * 0.72, w + r * 1.08], [u + e * r * 0.62, v1 - high * 0.62, w + r * 1.06]], 0.03, what, 5) }
}
/** A window in a frame of stone under a ledge; head: a gable, a ledge or nothing; apron: a pierced panel below its sill; shut: its shutters closed, one leaf or both. */
export function window(s: Shape, c: number, [half, sill, head]: readonly [number, number, number], seed: number, stone: Paint, { over = 'ledge', apron = 0, frame = 0.24, sash = WOOD, shut = 0, wide = 0, w = 0, cols = 2 }: { over?: 'gable' | 'ledge' | 'none'; apron?: number; frame?: number; sash?: Paint; shut?: number; wide?: number; w?: number; cols?: number } = {}) {
  const hole = [c - half, c + half, sill, head], k = wide || half + frame + 0.1; reveal(s, hole, w, 0.34, SHADED); glazed(s, hole, w - 0.34, own(seed, 3) * 0.96, cols, [0.72], 0.06, sash); framed(s, hole, w, frame, 0.09, stone)
  for (let i = 0; i < shut; i++) { const a = c - half + i * half, b = a + half; block(s, a + 0.02, b - 0.02, sill + 0.02, head - 0.02, w - 0.2, SHUT, 'k', w - 0.26); if (!small) for (let v = sill + 0.12; v < head - 0.1; v += 0.13) block(s, a + 0.09, b - 0.09, v, v + 0.05, w - 0.185, RED, 'k', w - 0.2) }
  if (over === 'none') return
  const v = head + frame; block(s, c - k + 0.06, c + k - 0.06, v, v + 0.2, w + 0.07, stone, 'k', w); moulding(s, c - k, c + k, [[w, v + 0.18], [w + 0.08, v + 0.2], [w + 0.1, v + 0.27], [w + 0.24, v + 0.31], [w + 0.26, v + 0.41], [w, v + 0.46]], stone, 0.5, 0.5, '')
  if (over === 'gable') { const y = v + 0.44, up = k * 0.42; s.flat([[c - k, y, w + 0.08], [c + k, y, w + 0.08], [c, y + up, w + 0.08]], stone); both((e) => s.bar([c + e * (k + 0.13), y + 0.02, w + 0.13], [c, y + up + 0.07, w + 0.13], 0.3, 0.12, stone, [0, 1, 0])) }
  if (apron) { block(s, c - k + 0.04, c + k - 0.04, sill - frame - apron, sill - frame, w + 0.07, stone, 'k', w); moulding(s, c - k, c + k, [[w, sill - frame - 0.02], [w + 0.15, sill - frame], [w + 0.17, sill - 0.06], [w, sill - 0.02]], stone, 0.3, 0.3, ''); if (!small) for (let i = 0; i < 6; i++) { const u = c + (i - 2.5) * ((k - 0.14) / 3); coin(s, u, sill - frame - apron / 2, w + 0.075, Math.min(0.13, apron * 0.24), SHADED, 8); coin(s, u, sill - frame - apron / 2, w + 0.08, Math.min(0.05, apron * 0.1), stone, 5) } }
  if (over === 'gable') both((e) => bracket(s, c + e * (half + frame - 0.02), v + 0.2, 0.17, 0.72, 0.2, stone))
}
/** A gable of stone over a front: a field, two slopes of cornice, its roof as deep as told. */
export function fronton(s: Shape, half: number, v: number, rise: number, w: number, deep: number, what: Paint) {
  s.flat([[-half + 0.4, v, w - 0.35], [half - 0.4, v, w - 0.35], [0, v + rise - 0.12, w - 0.35]], what); const len = Math.hypot(half, rise), t = 0.34
  both((e) => { const a: P3 = [e * half, v + t / 2, 0], b: P3 = [0, v + rise + t / 2, 0]; s.bar([a[0], a[1], w - 0.14], [b[0], b[1], w - 0.14], 0.5, t * 0.55, what, [0, 1, 0]); s.bar([a[0] * 0.99, a[1] + 0.13, w - 0.05], [0, b[1] + 0.13, w - 0.05], 0.42, t * 0.4, what, [0, 1, 0])
    if (!small) { const n = Math.round(len / 0.24); for (let i = 1; i < n; i++) { const k = i / n; s.box(e * half * (1 - k) - 0.06, v + rise * k - 0.04, w - 0.34, e * half * (1 - k) + 0.06, v + rise * k + 0.1, w - 0.2, what, 'kt') } }
    s.flat(e < 0 ? [[-half, v + 0.2, w - 0.3 - deep], [-half, v + 0.2, w - 0.1], [0, v + rise + 0.38, w - 0.1], [0, v + rise + 0.38, w - 0.3 - deep]] : [[0, v + rise + 0.38, w - 0.3 - deep], [0, v + rise + 0.38, w - 0.1], [half, v + 0.2, w - 0.1], [half, v + 0.2, w - 0.3 - deep]], ZINC)
  })
}
