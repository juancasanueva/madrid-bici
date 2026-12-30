/** The seat of the Real Academia Española, built by Miguel Aguado de la Sierra and opened in 1894: how high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before its door. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { barred, fine } from '../encarnacion/plan'
import { bracket, opened, own } from '../espana/houses/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, moulding, strip } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import { ACADEMY } from './places'

/** How high the pavement before the door lies over the sea of the map; how deep the walls go under it, the streets fall away towards the Prado. */
export const BASE = 5.89, DEEP = -2.9
export const { on, wall } = inside(ACADEMY, BASE)
/** From the foot upwards: the top of the granite, the white course over it with its ledge, the band of tiles under the top floor, its cornice, the edge of the gutter. */
export const PLINTH = 1, COURSE = [1.4, 2.1, 2.45] as const, TILES = [12.25, 12.7] as const, CORNICE = [15.4, 16.05] as const, TOP = 16.4
/** The windows by floors: half as wide, sill, head. */
export const LOW = [0.62, 2.45, 5.05] as const, MAIN = [0.62, 7.9, 10.35] as const, HIGH = [0.55, 12.95, 14.95] as const
/** The carved fields between the windows of the top floor: how high their middle lies, half as wide. */
export const FIELD = { v: 13.98, half: 0.66 } as const

export const BRICK = lit(paint([0.236, 0.089, 0.058], 'brick', { rough: 0.88 })), RED = lit(paint([0.218, 0.081, 0.052], 'plain', { rough: 0.86 }))
export const STONE = lit(paint([0.59, 0.545, 0.45], 'stone', { rough: 0.8 })), SMOOTH = lit(paint([0.615, 0.57, 0.475], 'plain', { rough: 0.8 })), SHADED = lit(paint([0.42, 0.385, 0.315], 'stone', { rough: 0.85, shade: 0.3 })), MARBLE = lit(paint([0.66, 0.65, 0.61], 'plain', { rough: 0.45 }))
export const GRANITE = lit(paint([0.4, 0.392, 0.37], 'blocks', { rough: 0.84 })), SLAB = lit(paint([0.43, 0.42, 0.395], 'stone', { rough: 0.82 })), OCHRE = lit(paint([0.36, 0.285, 0.125], 'plain', { rough: 0.6 })), GLAZE = paint([0.03, 0.032, 0.036], 'plain', { rough: 0.35 })
export const SHUT = paint([0.33, 0.225, 0.1], 'plain', { rough: 0.7 }), SASH = paint([0.24, 0.16, 0.07], 'plain', { rough: 0.6 }), DOOR = lit(paint([0.085, 0.026, 0.016], 'plain', { rough: 0.42 })), CARVED = lit(paint([0.06, 0.018, 0.012], 'plain', { rough: 0.5 }))
export const LEAD = paint([0.028, 0.029, 0.032], 'plain', { rough: 0.5, metal: 0.3 }), ZINC = paint([0.31, 0.325, 0.335], 'plain', { rough: 0.5, metal: 0.25 }), IRON = paint([0.016, 0.017, 0.018], 'plain', { rough: 0.45, metal: 0.35 }), BRONZE = paint([0.055, 0.05, 0.04], 'plain', { rough: 0.45, metal: 0.5 }), INK = paint([0.03, 0.028, 0.026], 'plain', { rough: 0.6 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block against the wall, or from so far before it. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = STONE, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)

/** The two leaves of ochre shutters, folded back into the depth of the opening: slats in a frame. */
function folded(s: Shape, [a, b, c, d]: number[], seed: number, deep: number) {
  both((e) => { const wide = 0.16 + own(seed, 5 + e) * 0.2, u = e < 0 ? a : b, at = e < 0 ? u + wide : u - wide; block(s, u, at, c + 0.02, d - 0.02, -deep + 0.1, SHUT, 'k', -deep + 0.045); if (!small) for (let v = c + 0.22; v < d - 0.15; v += 0.3) block(s, u + e * -0.03, at + e * 0.03, v, v + 0.035, -deep + 0.115, SASH, 'k', -deep + 0.1) })
}
/** On the ground floor: a frame of white stone, over it a ledge on two curls; the frame stands on the white course. */
export function low(s: Shape, c: number, seed: number) {
  const [half, sill, head] = LOW, hole = [c - half, c + half, sill, head]; opened(s, hole, 0.36, own(seed, 7), SHADED, SASH, 2, [0.74]); folded(s, hole, seed, 0.36); framed(s, hole, 0, 0.3, 0.09, STONE)
  block(s, c - 1.02, c + 1.02, head + 0.3, 5.7, 0.06); both((e) => bracket(s, c + e * 1.0, 5.7, 0.2, 0.62, 0.26, STONE)); moulding(s, c - 1.12, c + 1.12, [[0, 5.68], [0.27, 5.7], [0.29, 5.8], [0.36, 5.86], [0.38, 5.98], [0, 6.06]], STONE, 0.3, 0.3)
}
/** The great ones: a frame between sill and ledge. */
export function main(s: Shape, c: number, seed: number) {
  const [half, sill, head] = MAIN, hole = [c - half, c + half, sill, head]; opened(s, hole, 0.36, own(seed, 7), SHADED, SASH, 2, [0.74]); folded(s, hole, seed, 0.36); framed(s, hole, 0, 0.3, 0.09, STONE)
  block(s, c - 0.94, c + 0.94, head + 0.3, 10.95, 0.05); moulding(s, c - 0.96, c + 0.96, [[0.05, 10.78], [0.12, 10.84], [0.13, 10.95], [0.26, 11.0], [0.28, 11.12], [0, 11.2]], STONE, 0.4, 0.4); moulding(s, c - 0.98, c + 0.98, strip(sill - 0.24, sill, 0.17), STONE, 0.4, 0.4)
}
/** Those of the top floor, their shutters open against the wall beside them. */
export function high(s: Shape, c: number, seed: number) {
  const [half, sill, head] = HIGH, hole = [c - half, c + half, sill, head]; opened(s, hole, 0.32, own(seed, 9), SHADED, SASH, 2, []); both((e) => block(s, c + e * half, c + e * (half + 0.035), sill, head, 0.1 + own(seed, 3 + e) * 0.12, SHUT, 'b', -0.28)); block(s, c - half - 0.06, c + half + 0.06, head, head + 0.1, 0.05)
}
/** A square field of stone with something carved in it: a shield, or a wreath with a quill. */
export function field(s: Shape, c: number, kind: number) {
  const { v, half: h } = FIELD, r = 0.07; for (const [a, b, d, e] of [[-h - r, h + r, h, h + r], [-h - r, h + r, -h - r, -h], [-h - r, -h, -h, h], [h, h + r, -h, h]]) block(s, c + a, c + b, v + d, v + e, 0.05, SMOOTH); quad(s, c - h, c + h, v - h, v + h, 0.012, SMOOTH); carve(s, kind % 2 ? 'quill' : 'rosette', c, v, 0.012, 1)
}
/** A small opening in the granite behind bars, where the street lies low enough. */
export function cellar(s: Shape, c: number, street: number) { const hole = [c - 0.55, c + 0.55, street + 0.32, Math.min(PLINTH - 0.2, street + 1.05)]; opened(s, hole, 0.2, 0.7, GRANITE, IRON, 1, []); barred(s, hole, -0.02, 0.13) }
/** Something round against the wall, turned: how far from its middle, how far out, from its rim inwards. */
export function boss(s: Shape, u: number, v: number, w: number, form: (readonly [r: number, out: number])[], what: Paint, round = 14) {
  const n = fine(round), p = (i: number, k: number): P3 => { const a = (k / n) * Math.PI * 2, [r, o] = form[i]; return [u + Math.cos(a) * r, v + Math.sin(a) * r, w + o] }
  for (let i = 0; i + 1 < form.length; i++) for (let k = 0; k < n; k++) s.flat(form[i + 1][0] < 1e-4 ? [p(i, k), p(i, k + 1), p(i + 1, k)] : [p(i, k), p(i, k + 1), p(i + 1, k + 1), p(i + 1, k)], what)
}
/** A fluted shaft that stands free, from v0 to v1 and from one radius to the other: hollows side by side with an edge between them. On phones it is plainly round. */
export function flutes(s: Shape, u: number, w: number, v0: number, v1: number, r0: number, r1: number, many: number, what: Paint) {
  if (small) { s.lathe([[r0, v0], [r1, v1]], 12, what, u, w); return }
  const step = (Math.PI * 2) / many, p = (a: number, k: number, r: number, v: number): P3 => [u + Math.sin(a) * r * k, v, w + Math.cos(a) * r * k]
  for (let i = 0; i < many; i++) for (const [a, k, b, l] of [[0, 1, 0.28, 0.925], [0.28, 0.925, 0.72, 0.925], [0.72, 0.925, 1, 1]]) { const [f, t] = [(i + a) * step, (i + b) * step]; s.flat([p(f, k, r0, v0), p(t, l, r0, v0), p(t, l, r1, v1), p(f, k, r1, v1)], what) }
}
/** The two sides of an opening whose head is an arch, and its sill, `deep` into the wall. */
export function jambs(s: Shape, [a, b, c, d]: number[], w: number, deep: number, what: Paint) { s.flat([[a, c, w], [a, c, w - deep], [a, d, w - deep], [a, d, w]], what).flat([[b, c, w - deep], [b, c, w], [b, d, w], [b, d, w - deep]], what).flat([[a, c, w], [b, c, w], [b, c, w - deep], [a, c, w - deep]], what) }
