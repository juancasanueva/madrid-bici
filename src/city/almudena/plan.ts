/** The cathedral of the Almudena: its heights, read from photographs, and what its walls are put together from. Metres over the square; in the axes of the square, see armeria/places.ts. */
import { small } from '../../core/small'
import { here } from '../armeria/iron'
import { courses, spared } from '../armeria/walls'
import { Carver } from '../cibeles/masonry'
import { run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { entablature, moulding } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'

/** The floor of the square, over which all heights are counted. */
export const FLOOR = 0.13
/** The front: the plane of the towers; the floor of the porch; the lower columns up to their beam, its cornice, the balustrade on it; the same for the upper ones; the parapet on top. */
export const FRONT = 51.2, STEPS = 3, FIRST = 13.2, LEDGE = 15.5, SECOND = 17.6, HEAD = 26.2, CROWN = 28.25, PARAPET = 29.9
/** A tower: how far its middle lies from the middle of the front and behind it, half as wide. */
export const TOWER = { u: 15.9, w: FRONT + 3.55, half: 3.55 }

/** Grey granite with fine joints, the same in deep courses, pale limestone, that which has gone dark; the ochre stone of the nave and the dome; slate and lead; iron; the bronze of the doors. */
export const GREY = lit(paint([0.36, 0.365, 0.365], 'blocks', { rough: 0.82 })), PLAIN = lit(paint([0.37, 0.375, 0.375], 'stone', { rough: 0.8 })), PALE = lit(paint([0.58, 0.565, 0.52], 'stone', { rough: 0.8 })), SHADOW = lit(paint([0.24, 0.245, 0.245], 'stone', { rough: 0.88, shade: 0.35 }))
export const WARM = lit(paint([0.52, 0.44, 0.32], 'blocks', { rough: 0.82 })), WARMER = lit(paint([0.56, 0.49, 0.38], 'stone', { rough: 0.82 }))
export const SLATE = paint([0.108, 0.113, 0.122], 'slate', { rough: 0.5 }), LEAD = paint([0.15, 0.17, 0.2], 'plain', { rough: 0.42, metal: 0.25 }), IRON = paint([0.018, 0.02, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), BRONZE = paint([0.052, 0.046, 0.032], 'plain', { rough: 0.45, metal: 0.55 }), GOLD = paint([0.82, 0.55, 0.13], 'plain', { rough: 0.22, metal: 0.45 }), DARK = paint([0.018, 0.018, 0.02], 'plain', { rough: 0.7 })

/** What is carved in stone, what is cast in bronze, and the scenes on the doors, of bronze that many hands have kept from turning green. */
export const carved = new Carver(), cast = new Carver(), scenes = new Carver()

type Form = readonly (readonly [number, number])[]
/** Looks to the square: u runs to the west as one stands before it, out to the front. w: which plane it stands in. */
export const facing = (s: Shape, u: number, w: number) => here(s, u, w, FLOOR, Math.PI)
/** All four sides of a square of walls, one after the other: each looks out at `half` from the middle; the first to the square, then on to the left. */
export function round(s: Shape, u: number, w: number, half: number, side: (k: number) => void, y = FLOOR) {
  for (let k = 0; k < 4; k++) { const turn = Math.PI + k * Math.PI / 2, c = Math.cos(turn), z = Math.sin(turn); here(s, u - z * half, w + c * half, y, turn); side(k) }
}
/** An outline with its corners set back, as pilasters leave them: half as wide, and how far from the ends it steps by how much. */
export const stepped = (h: number, from: number, by: number): Spot[] => [[-h, h], [-h + from, h], [-h + from, h - by], [h - from, h - by], [h - from, h], [h, h], [h, h - from], [h - by, h - from], [h - by, -h + from], [h, -h + from], [h, -h], [h - from, -h], [h - from, -h + by], [-h + from, -h + by], [-h + from, -h], [-h, -h], [-h, -h + from], [-h + by, -h + from], [-h + by, h - from], [-h, h - from]]
export const square = (h: number): Spot[] => [[-h, h], [h, h], [h, -h], [-h, -h]]
/** A cornice, all of it pale over a frieze of granite. */
export function beam(s: Shape, line: Spot[] | [number, number], v0: number, v1: number, out: number, by = 0) {
  const form = entablature(v0, v1, out, by), cut = 7
  for (const [part, what] of [[form.slice(0, cut), PALE], [form.slice(cut - 1, cut + 1), PLAIN], [form.slice(cut), PALE]] as const) if (typeof line[0] === 'number') moulding(s, line[0], line[1] as number, part, what); else run(s, line as Spot[], part, what)
}
/** The foot of a pier or a wall. */
export const plinth = (v: number, high: number, out: number): Form => [[out, v], [out, v + high * 0.62], [out * 0.7, v + high * 0.7], [out, v + high * 0.8], [out * 0.5, v + high * 0.92], [0, v + high]]

/** A column that stands free, plain or with rolls at its head, on a round foot over a square block. */
export function pillar(s: Shape, u: number, w: number, v0: number, v1: number, r: number, rolled: boolean, n = 18) {
  const high = rolled ? r * 1.25 : r * 1.05, top = v1 - high, foot = v0 + r * 0.95, k = small ? 10 : n
  s.box(u - r * 1.38, v0, w - r * 1.38, u + r * 1.38, v0 + r * 0.3, w + r * 1.38, PALE, 'b')
  s.lathe([[r * 1.34, v0 + r * 0.3], [r * 1.38, v0 + r * 0.45], [r * 1.3, v0 + r * 0.6], [r * 1.12, v0 + r * 0.68], [r * 1.2, v0 + r * 0.82], [r * 1.04, foot]], k, PALE, u, w)
  s.lathe([[r, foot], [r, foot + (top - foot) * 0.34], [r * 0.95, foot + (top - foot) * 0.68], [r * 0.85, top]], k, PLAIN, u, w)
  s.lathe([[r * 0.85, top], [r * 0.96, top + 0.03], [r * 0.96, top + 0.08], [r * 0.87, top + 0.1], [r * 0.87, top + high * 0.45], [r * 1.18, v1 - high * 0.28]], k, PALE, u, w).box(u - r * 1.26, v1 - high * 0.28, w - r * 1.26, u + r * 1.26, v1, w + r * 1.26, PALE, 't')
  if (!rolled) return
  for (const e of [-1, 1]) {
    const c = u + e * r * 1.12, v = v1 - high * 0.5, q = r * 0.36
    s.tube([[c, v, w - r * 1.2], [c, v, w], [c, v, w + r * 1.2]], [q, q * 0.72, q], PALE, 8)
    for (const z of [-1, 1]) { const f = Array.from({ length: 8 }, (_, i): P3 => { const a = (i / 8) * Math.PI * 2 * z; return [c + Math.cos(a) * q, v + Math.sin(a) * q, w + z * r * 1.2] }); s.flat(f, PALE); s.lathe([[0, -0.01], [q * 0.42, 0]].map(([a, b]) => [a, v + b] as const), 6, SHADOW, c, w + z * r * 1.22) }
  }
}
/** Stretches of wall in deep courses, of the granite of this house. */
export const rusticated = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, windows: number[] | ((v0: number, v1: number) => [number, number][]) = [], high = 1) => courses(s, u0, u1, v0, v1, typeof windows === 'function' ? windows : spared(windows), w, PLAIN, high)
export const quad = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = GREY) => s.flat([[u0, v0, w], [u1, v0, w], [u1, v1, w], [u0, v1, w]], what)
