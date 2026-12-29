/** The Palacio de Santa Cruz: what it is made of, how high it goes, and the windows its walls share. Corners are those of the land register, heights were read from photographs; metres over the pavement before its door. */
import { small } from '../../core/small'
import { Carver, dragged, low } from '../cibeles/masonry'
import { own, quoins, railing } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { glazed, plain, reveal } from '../oriente/opera/plan'
import { barred } from '../prado/museum/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { DARK, INK, IRON, WOOD } from '../villa/plan'
import { PALACE } from './places'

/** The pavement before the door. To the west the ground falls: by three metres and a half as far as the lane behind the house, by five and more at the end of the younger one. */
export const BASE = 13.6, DEEP = -4.2, LOWEST = -6.6
/** The ledge over the cellar, up to where the front is of granite; the band under the windows of the first floor, the line under the cornice, the cornice, the ridge of the roof; the cornice of the towers, where the lanterns begin and the spires, the balls on top and all of it. */
export const SILL = 0.4, SOCLE = 2.05, BAND = [6.43, 6.72] as const, LINE = 12.27, EAVES = [12.78, 13.46] as const, RIDGE = 18.1, CROWN = [20.72, 21.65] as const, NECK = 27.3, SPIRE = 31.4, BALL = 39.1, TIP = 44.4

export const { on, wall, sides, eight } = inside(PALACE, BASE)

/** Granite in blocks and in one piece, and in the shade; the plaster over the windows and the slabs under the arms; red brick, and bricks on edge. */
export const GRANITE = lit(paint([0.365, 0.35, 0.322], 'blocks', { rough: 0.84 })), SMOOTH = lit(paint([0.405, 0.388, 0.352], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.27, 0.256, 0.23], 'stone', { rough: 0.86, shade: 0.3 })), PALE = lit(paint([0.56, 0.515, 0.43], 'stone', { rough: 0.84 }))
export const BRICK = lit(paint([0.345, 0.126, 0.074], 'brick', { rough: 0.87 })), ROW = lit(paint([0.275, 0.1, 0.06], 'brick', { rough: 0.9 }))
/** Iron painted grey, as on the gates. */
export const STEEL = paint([0.15, 0.156, 0.168], 'plain', { rough: 0.5, metal: 0.2 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

export type Form = readonly (readonly [out: number, v: number])[]
/** A cornice of granite under a roof, from its first line up to its edge. */
export const cornice = ([v0, v1]: readonly [number, number], out = 0.55): Form => { const h = v1 - v0; return [[0, v0], [0.06, v0 + 0.02], [0.06, v0 + h * 0.24], [out * 0.34, v0 + h * 0.36], [out * 0.42, v0 + h * 0.5], [out * 0.84, v0 + h * 0.62], [out * 0.88, v0 + h * 0.8], [out, v0 + h * 0.86], [out, v1], [-0.12, v1 + 0.05]] }
export const strip = ([v0, v1]: readonly [number, number], out = 0.05): Form => [[0, v0], [out, v0 + 0.015], [out, v1 - 0.03], [0, v1]]
/** The band over the ground floor, the line and the cornice round an outline. */
export function belts(s: Shape, line: Spot[], closed = true) { run(s, line, strip(BAND), SMOOTH, closed); run(s, line, strip([LINE - 0.06, LINE + 0.06], 0.035), PALE, closed); run(s, line, cornice(EAVES), SMOOTH, closed) }

/** How a window is made: half as wide as it is, whether bars stand before it, how it is closed towards the street, whether a door leads out of it. */
export interface Light { half?: number; bars?: boolean; rail?: 'balcony' | 'flush'; from?: number; arch?: boolean; deep?: number }
/** How wide the blocks beside a window are, long ones and short ones. */
export const TEETH = [0.575, 0.36] as const
/** A window between blocks of granite that are toothed into the bricks: a flat lintel over it, plaster over that under a low bow of bricks on edge. from: where the blocks begin, if the wall under that is of granite itself. */
export function light(s: Shape, c: number, foot: number, head: number, seed: number, { half = 0.875, bars = false, rail, from = foot, arch = true, deep = 0.36 }: Light = {}) {
  const hole = [c - half, c + half, foot, head], [long, short] = TEETH, beam = 0.48, n = Math.max(2, Math.round((head - from) / (small ? 0.9 : 0.45))), h = (head - from) / n
  reveal(s, hole, 0, deep, SMOOTH); glazed(s, hole, -deep, seed, 2, head - foot > 2.4 ? [0.24, 0.76] : [0.7], 0.065, WOOD); if (rail) s.box(c - half, foot, -deep, c + half, foot + (head - foot) * 0.2, -deep + 0.055, WOOD, 'kb')
  for (const e of [-1, 1]) for (let i = 0; i < n; i++) { const w = i % 2 ? short : long, a = c + e * half, b = a + e * w; s.box(Math.min(a, b), from + i * h, 0, Math.max(a, b), from + (i + 1) * h - 0.018, 0.035, SMOOTH, 'k') }
  // The lintel: five stones that lean on one another.
  const x = half + long, v = head, top = head + beam; if (small) s.box(c - x, v, 0, c + x, top, 0.045, SMOOTH, 'k'); else { const lower = [-half, -half * 0.55, -half * 0.18, half * 0.18, half * 0.55, half], upper = [-x, -half * 0.78, -half * 0.26, half * 0.26, half * 0.78, x], g = 0.008; for (let i = 0; i < 5; i++) slab(s, [[c + (i ? lower[i] + g : -x), v], [c + (i < 4 ? lower[i + 1] - g : x), v], [c + upper[i + 1] - (i < 4 ? g : 0), top], [c + upper[i] + (i ? g : 0), top]], 0, i === 2 ? 0.06 : 0.045, SMOOTH, false, 'k') }
  if (arch) { const bow = low(c, top, half + 0.3, 0.24, small ? 5 : 10); slab(s, [[c - half - 0.3, top], ...bow.slice(1, -1), [c + half + 0.3, top]].reverse() as Spot[], 0, 0.018, PALE, false, 'k'); dragged(s, bow, [[0, 0], [0, 0.03], [0.44, 0.03], [0.44, 0]], ROW, false) }
  if (bars) { barred(s, hole, 0.05, 0.145, [0.03, 0.2, 0.4, 0.6, 0.8, 0.97]) }
  if (rail === 'flush') railing(s, [[c - half, 0.04], [c + half, 0.04]], foot, 1.02, 0.13)
  if (rail === 'balcony') gallery(s, c, half + 0.6, foot - 0.1)
}
/** A balcony all of iron, borne by three bent bars. */
export function gallery(s: Shape, c: number, half: number, v: number, out = 0.5) {
  s.box(c - half, v - 0.05, 0, c + half, v, out, IRON, 'k'); railing(s, [[c - half, 0], [c - half, out - 0.03], [c + half, out - 0.03], [c + half, 0]], v, 1.1, 0.125); if (!small) s.bar([c - half, v + 0.9, out - 0.03], [c + half, v + 0.9, out - 0.03], 0.03, 0.03, IRON)
  for (const u of small ? [-half + 0.1, half - 0.1] : [-half + 0.1, 0, half - 0.1]) { const p = (w: number, y: number): P3 => [c + u, v + y, w]; s.tube([p(0.02, -0.62), p(0.1, -0.66), p(0.13, -0.56), p(0.09, -0.36), p(0.16, -0.18), p(out - 0.1, -0.05)], 0.02, IRON, 5) }
}
/** Corner stones by the ends of a wall: 1 where its right end is one, -1 for its left. */
export const stones = (s: Shape, u: number, v0: number, v1: number, at: -1 | 1, wide = 1) => quoins(s, u, v0, v1, wide, 0.05, SMOOTH, at, 0.3)
/** A small opening of the cellar just over the pavement. */
export function cellar(s: Shape, c: number, v0: number, v1: number, half = 0.62) { const hole = [c - half, c + half, v0, v1]; reveal(s, hole, 0, 0.24, SHADED); s.flat([[hole[0], v0, -0.24], [hole[1], v0, -0.24], [hole[1], v1, -0.24], [hole[0], v1, -0.24]], DARK); barred(s, hole, -0.05, 0.13, [0.5]) }
/** What a wall is told: how long it is, where its windows are, how low the ground lies before it. */
export interface Wall { long: number; lower: number[]; upper: number[]; low: (u: number) => number; seed: number; socle?: (u: number) => number; half?: (u: number) => number }
export const holes = (list: number[], foot: number, head: number, half: (u: number) => number) => list.map((c) => [c - half(c), c + half(c), foot, head])
export { DARK, INK, IRON, own, plain, WOOD, type Paint }
