/** The Congreso de los Diputados, built from 1843 to 1850: how high its parts go, what it is made of, and the small pieces all its walls share. Its corners are those of the land register, its measures were read from photographs. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { at, ORIGIN } from './places'

/** The floor of the porch, which all heights are counted from: the street falls from nought at the western corner to three metres under it at the eastern one. */
export const BASE = 6.5
/** The course over the ground floor, the cornice over the first, the small storey on top and its ledge. */
export const STRING = [4.35, 4.95] as const, EAVES = [8.75, 9.5] as const, ATTIC = 10.7, TOP = 11.2
/** The four walls, how far the corner blocks stand before what lies between them, how deep into the ground all of it goes. */
export const SIDES = { west: -27.7, east: 27.9, front: -2.25, back: -62.6 }, STEP = 0.25, DEEP = 0.6
/** The part behind the round chamber that stands out at the back. */
export const APSE = { west: -13.7, east: 15.8, back: -68.4 }
/** Which way a wall looks, in quarter turns. */
export const SOUTH = 0, EAST = 1, NORTH = 2, WEST = 3
/** From here on a wall is built whose left end, as one looks at it, lies at that place in the axes of the house. */
export const on = (s: Shape, u: number, w: number, way = SOUTH) => { const [x, z] = at(u, w); return s.stand(x, BASE, z, ORIGIN.turn - (way * Math.PI) / 2) }

/** Grey granite of the Guadarrama, in blocks, in one piece and in the shade; the pale stone of Colmenar about its openings; the joints between courses. */
export const GREY = lit(paint([0.315, 0.32, 0.325], 'blocks', { rough: 0.82 })), PLAIN = lit(paint([0.325, 0.328, 0.328], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.24, 0.24, 0.238], 'stone', { rough: 0.85, shade: 0.35 })), PALE = lit(paint([0.53, 0.485, 0.41], 'stone', { rough: 0.76 })), JOINT = lit(paint([0.17, 0.168, 0.16], 'stone', { rough: 0.9, shade: 0.35 }))
export const BRICK = lit(paint([0.4, 0.2, 0.14], 'brick', { rough: 0.85 })), MARBLE = lit(paint([0.72, 0.71, 0.68], 'plain', { rough: 0.4 })), STAIR = lit(paint([0.4, 0.388, 0.36], 'stone', { rough: 0.8 }))
export const SHUTTER = paint([0.075, 0.095, 0.092], 'plain', { rough: 0.55 }), SLAT = paint([0.04, 0.052, 0.05], 'plain', { rough: 0.6 }), SASH = paint([0.05, 0.062, 0.06], 'plain', { rough: 0.5 }), IRON = paint([0.018, 0.02, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
export const ZINC = paint([0.3, 0.315, 0.32], 'plain', { rough: 0.5, metal: 0.25 }), SEAM = paint([0.23, 0.245, 0.25], 'plain', { rough: 0.5, metal: 0.25 })
export const BRASS = lit(paint([0.235, 0.155, 0.062], 'plain', { rough: 0.42, metal: 0.6 })), WORN = lit(paint([0.115, 0.074, 0.032], 'plain', { rough: 0.5, metal: 0.6 })), COPPER = lit(paint([0.34, 0.17, 0.08], 'plain', { rough: 0.4, metal: 0.65 }))

/** What is carved on it: heads of columns and the relief. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export type Form = readonly (readonly [out: number, v: number])[]

/** So many things side by side, `gap` metres from each to the next or a little less; thin: how many times as far apart where there is little room for them. */
export const along = (u0: number, u1: number, gap: number, put: (u: number, i: number) => void, thin = 2) => { const n = Math.max(1, Math.round((u1 - u0) / (small ? gap * thin : gap))); for (let i = 0; i < n; i++) put(u0 + ((i + 0.5) * (u1 - u0)) / n, i) }
export const quad = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint) => s.flat([[u0, v0, w], [u1, v0, w], [u1, v1, w], [u0, v1, w]], what)
/** A round flat thing on a wall. */
export const coin = (s: Shape, u: number, v: number, w: number, r: number, what: Paint, n = small ? 6 : 10) => s.flat(Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r, w] }), what)
/** Small blocks in a row under a ledge. */
export const teeth = (s: Shape, u0: number, u1: number, v0: number, v1: number, w0: number, w1: number, gap = 0.22, what = PALE) => { if (!small) along(u0, u1, gap, (u) => s.box(u - gap * 0.31, v0, w0, u + gap * 0.31, v1, w1, what, 'kt')) }
/** A bracket that hangs from v, its curl drawn with a few corners only: there are hundreds. */
export const curl = (s: Shape, u: number, v: number, high: number, out: number, wide: number, w = 0, what = PALE) => {
  const line: Spot[] = small ? [[w, v], [w, v - high], [w + out, v - high * 0.3], [w + out, v]] : [[w, v], [w, v - high], [w + out * 0.3, v - high * 0.94], [w + out * 0.42, v - high * 0.6], [w + out * 0.88, v - high * 0.44], [w + out, v - high * 0.2], [w + out, v]]
  slab(s, line, u - wide / 2, u + wide / 2, what, true)
}
/** A flat pillar with the rolled head of the Ionic order, from v0 to v1. */
export function pilaster(s: Shape, u: number, v0: number, v1: number, half = 0.25, out = 0.1) {
  const neck = v1 - 0.32, r = 0.105
  s.box(u - half - 0.09, v0, 0, u + half + 0.09, v0 + 0.2, out + 0.07, PALE, 'kb').box(u - half - 0.04, v0 + 0.2, 0, u + half + 0.04, v0 + 0.3, out + 0.035, PALE, 'kb')
  s.box(u - half, v0 + 0.3, 0, u + half, neck, out, PALE, 'ktb').box(u - half - 0.02, neck, 0, u + half + 0.02, v1 - 0.08, out + 0.02, PALE, 'kt').box(u - half - 0.12, v1 - 0.09, 0, u + half + 0.12, v1, out + 0.12, PALE, 'kt')
  for (const e of [-1, 1]) { const c = u + e * (half + 0.02), v = v1 - 0.19; s.tube([[c, v, 0], [c, v, out + 0.1]], r, PALE, 8); coin(s, c, v, out + 0.1, r, PALE, 8); if (!small) coin(s, c, v, out + 0.104, r * 0.55, SHADED, 6) }
}
/** Two shutters of slats, folded back so far that they stand out of the wall like open books. */
export function shutters(s: Shape, [a, b, c, d]: number[], w: number, out: number) {
  for (const [u, e] of [[a, 1], [b, -1]] as const) {
    const u0 = Math.min(u, u + e * 0.05), u1 = Math.max(u, u + e * 0.05); s.box(u0, c + 0.03, w, u1, d - 0.02, out, SHUTTER, 'k')
    if (small) continue
    const n = 9, h = (d - c - 0.3) / n
    for (let i = 0; i < n; i++) { const v0 = c + 0.12 + i * h + (i > 4 ? 0.06 : 0), v1 = v0 + h * 0.5; s.flat([[u1 + 0.003, v0, out - 0.04], [u1 + 0.003, v0, w + 0.04], [u1 + 0.003, v1, w + 0.04], [u1 + 0.003, v1, out - 0.04]], SLAT).flat([[u0 - 0.003, v0, w + 0.04], [u0 - 0.003, v0, out - 0.04], [u0 - 0.003, v1, out - 0.04], [u0 - 0.003, v1, w + 0.04]], SLAT) }
  }
}
