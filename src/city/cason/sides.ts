/** The long sides of the Casón: brick over a ledge of granite, three great windows and three blind panels towards the Retiro, a white gallery with a parapet in the middle, windows in threes between white pillars towards the Academia; the low floor of small windows under both cornices. */
import { small } from '../../core/small'
import { along, quad } from '../cortes/plan'
import { bracket } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { framed, glazed, moulding, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { HOUSES } from './places'
import { block, both, BRICK, DEEP, LEDGE, on, PALE, RED, SHADED, SLAB, SMOOTH, wall, window, WHITE, WOOD, ZINC } from './plan'

const FOOT = LEDGE[1]
/** From the ledge up: the band over the lower windows, the ledge and the windows of the low floor, the cornice, its edge of zinc. */
export const BAND = [11.25, 11.62] as const, LOFT = { ledge: 17.3, foot: 17.68, sill: 17.85, head: 18.8, top: 19.15 } as const, EAVES = { cornice: 19.15, edge: 20.35, top: 20.55 } as const
/** The middle: the ledge under its gallery, its beam, its parapet. */
export const GALLERY = { ledge: 11.05, foot: 11.4, beam: 15.45, floor: 16.1, top: 17.35 } as const
/** The windows of one side by blocks, from the middle of each: towards the Retiro, in the middle, towards the Academia. */
export const EAST = [-3.45, 0, 3.45], FIVE = [-6.6, -3.3, 0, 3.3, 6.6], THREES = [-2.75, 0, 2.75]
export const LOWER = [0.62, 7.55, 10.1] as const, UPPER = [0.72, 12.35, 15.05] as const, SMALL = [0.4, 8.05, 9.85] as const

/** The low floor under the cornice: small windows between white pillars, brick beside them. */
export function loft(s: Shape, u0: number, u1: number, at: number[], half = 0.42) {
  const { ledge, foot, sill, head, top } = LOFT, holes = at.map((c) => [c - half, c + half, sill, head]); holed(s, u0, u1, foot, top, holes, BRICK); moulding(s, u0, u1, [[0, ledge], [0.05, ledge + 0.02], [0.07, ledge + 0.1], [0.2, ledge + 0.17], [0.22, ledge + 0.28], [0, foot]], PALE, 0, 0, '')
  at.forEach((c, i) => { const hole = [c - half, c + half, sill, head]; reveal(s, hole, 0, 0.26, SHADED); glazed(s, hole, -0.26, ((i * 7 + 3) % 10) / 10.5, 1, [], 0.06, WOOD) })
  const ends = [u0 + 0.3, ...at.slice(1).map((c, i) => (c + at[i]) / 2), u1 - 0.3], near = at.length > 1 ? [(3 * at[0] - at[1]) / 2, (3 * at[at.length - 1] - at[at.length - 2]) / 2].filter((u) => u > u0 + 0.8 && u < u1 - 0.8) : [at[0] - 1, at[0] + 1]
  for (const u of [...ends, ...near]) { const h = u === ends[0] || u === ends[ends.length - 1] ? 0.3 : 0.17; block(s, u - h, u + h, foot, top - 0.16, 0.1, PALE); block(s, u - h - 0.05, u + h + 0.05, top - 0.2, top, 0.16, PALE); block(s, u - h - 0.04, u + h + 0.04, foot, foot + 0.12, 0.14, PALE) }
}
/** The cornice of a block on its brackets, the edge of zinc over it, round its outline. */
export function eaves(s: Shape, ring: Spot[], closed = true, lift = 0) {
  const { cornice: c, edge, top } = EAVES, y = (v: number) => v + lift; on(s, 0, 0); run(s, ring, [[0, y(c)], [0.08, y(c + 0.02)], [0.1, y(c + 0.2)], [0.16, y(c + 0.24)], [0.16, y(c + 0.62)], [0.62, y(c + 0.65)], [0.64, y(c + 0.9)], [0.74, y(c + 1)], [0.78, y(edge)]], PALE, closed); run(s, ring, [[0.78, y(edge)], [0.84, y(edge + 0.02)], [0.84, y(top)], [0.3, y(top + 0.04)]], ZINC, closed)
}
/** The brackets under it, along one wall. */
export const teeth = (s: Shape, u0: number, u1: number, lift = 0) => along(u0, u1, small ? 1.1 : 0.72, (u) => { const v = EAVES.cornice + lift; s.box(u - 0.11, v + 0.26, 0.14, u + 0.11, v + 0.63, 0.55, PALE, 'kt') })
/** The brick under the ledge, small openings in it. */
function base(s: Shape, l: number, low: number, at: number[]) {
  const holes = at.map((c) => [c - 0.45, c + 0.45, low + 0.55, low + 1.5]); holed(s, 0, l, DEEP, LEDGE[0], holes, BRICK); for (const [a, b, c, d] of holes) { reveal(s, [a, b, c, d], 0, 0.24, SHADED); glazed(s, [a, b, c, d], -0.24, 0.8, 1, [], 0.05, WOOD); framed(s, [a, b, c, d], 0, 0.14, 0.05, SLAB) }
}
/** The block towards the Retiro. */
export function broad(s: Shape, l: number) {
  const m = l / 2; base(s, l, 4.4, EAST.slice(1).map((c) => m + c - 1.7)); holed(s, 0, l, FOOT, LOFT.ledge, EAST.map((c) => [m + c - LOWER[0], m + c + LOWER[0], LOWER[1], LOWER[2]]), BRICK)
  for (const [i, c] of EAST.entries()) {
    window(s, m + c, LOWER, 20 + i, PALE, { shut: i % 2 }); const [a, b, v0, v1] = [m + c - 1.12, m + c + 1.12, 12.35, 16.75], r = 0.13
    // A blind panel: a rim of brick round a sunk field, a plain field in it that comes forward again.
    for (const [x0, x1, y0, y1] of [[a, b, v1 - r, v1], [a, b, v0, v0 + r], [a, a + r, v0 + r, v1 - r], [b - r, b, v0 + r, v1 - r]]) block(s, x0, x1, y0, y1, 0.09, RED); block(s, a + 0.42, b - 0.42, v0 + 0.42, v1 - 0.42, 0.06, BRICK)
  }
  moulding(s, 0, l, [[0, BAND[0]], [0.06, BAND[0] + 0.02], [0.08, BAND[0] + 0.16], [0.17, BAND[0] + 0.22], [0.18, BAND[1] - 0.06], [0, BAND[1]]], PALE, 0, 0, ''); loft(s, 0, l, Array.from({ length: 7 }, (_, i) => m + (i - 3) * 1.92)); teeth(s, 0, l)
}
/** The middle: small windows on brackets, over them a white gallery of tall windows between pairs of flat pillars, a parapet of posts. */
export function gallery(s: Shape, l: number) {
  const m = l / 2, { ledge, foot, beam, floor, top } = GALLERY; base(s, l, 3, FIVE.map((c) => m + c)); holed(s, 0, l, FOOT, ledge, FIVE.map((c) => [m + c - SMALL[0], m + c + SMALL[0], SMALL[1], SMALL[2]]), BRICK)
  for (const [i, c] of FIVE.entries()) { window(s, m + c, SMALL, 40 + i, PALE, { frame: 0.17, cols: 1 }); both((e) => bracket(s, m + c + e * 0.44, SMALL[1] - 0.17, 0.14, 0.42, 0.24, PALE)); if (small) continue; const [a, b] = [m + c - 1.2, m + c + 1.2]; for (const [x0, x1, y0, y1] of [[a, b, 10.6, 10.7], [a, a + 0.1, FOOT + 0.3, 10.6], [b - 0.1, b, FOOT + 0.3, 10.6]]) block(s, x0, x1, y0, y1, 0.05, RED) }
  moulding(s, 0, l, [[0, ledge], [0.08, ledge + 0.02], [0.1, ledge + 0.12], [0.24, ledge + 0.18], [0.26, ledge + 0.3], [0, foot]], PALE, 0, 0, '')
  const tall = FIVE.map((c) => [m + c - 0.62, m + c + 0.62, foot + 0.62, beam - 0.5]); holed(s, 0, l, foot, beam, tall, WHITE); FIVE.forEach((c, i) => {
    window(s, m + c, [0.62, foot + 0.62, beam - 0.5], 60 + i, PALE, { frame: 0.16, sash: SMOOTH, over: 'none' }); for (const v of [foot + 1.5, beam - 1.4]) s.box(m + c - 0.62, v, -0.3, m + c + 0.62, v + 0.08, -0.2, SMOOTH, 'k')
    both((e) => { const u = m + c + e * 1.12; block(s, u - 0.16, u + 0.16, foot + 0.4, beam - 0.18, 0.1, PALE); block(s, u - 0.21, u + 0.21, beam - 0.18, beam, 0.16, PALE); block(s, u - 0.2, u + 0.2, foot, foot + 0.4, 0.15, PALE) }); if (!c) { const y = beam - 0.28; s.flat([[m - 0.95, y, 0.14], [m + 0.95, y, 0.14], [m, y + 0.36, 0.14]], PALE) }
  })
  moulding(s, 0, l, [[0, beam], [0.06, beam + 0.01], [0.06, beam + 0.2], [0.1, beam + 0.24], [0.02, beam + 0.28], [0.02, beam + 0.42], [0.3, beam + 0.48], [0.32, beam + 0.58], [0.38, floor], [0, floor + 0.03]], PALE, 0, 0, '')
  block(s, 0, l, floor, floor + 0.2, 0, PALE, 'b', -0.42); block(s, 0, l, top - 0.2, top, 0.05, PALE, '', -0.47); along(0.2, l - 0.2, small ? 0.9 : 0.46, (u) => s.box(u - 0.1, floor + 0.2, -0.32, u + 0.1, top - 0.2, -0.1, PALE, 'tb')); for (const c of [...FIVE.slice(1).map((x) => x - 1.65), -l / 2 + 0.3, l / 2 - 0.3]) block(s, m + c - 0.26, m + c + 0.26, floor, top - 0.15, 0.02, PALE, 'k', -0.44)
}
/** The block towards the Academia: windows in threes on two floors, each three in one frame of white stone. */
export function threes(s: Shape, l: number) {
  const m = l / 2, groups: [readonly [number, number, number], number, number][] = [[[0.78, 7.5, 9.95], FOOT, 10.85], [UPPER, BAND[1], 16.3]]; base(s, l, 1.9, THREES.map((c) => m + c)); const wide = 4.25, cut = groups.map(([, a, b]) => [m - wide, m + wide, a, b]); holed(s, 0, l, FOOT, LOFT.ledge, cut, BRICK)
  for (const [size, v0, v1] of groups) {
    const [half, sill, head] = size; holed(s, m - wide, m + wide, v0, v1, THREES.map((c) => [m + c - half, m + c + half, sill, head]), WHITE); THREES.forEach((c, i) => window(s, m + c, size, 80 + i + v0, PALE, { frame: 0.14, over: 'none' }))
    for (const c of [-4.05, -1.375, 1.375, 4.05]) { block(s, m + c - 0.2, m + c + 0.2, sill - 0.06, head + 0.1, 0.16, PALE); block(s, m + c - 0.25, m + c + 0.25, head + 0.1, head + 0.28, 0.22, PALE); block(s, m + c - 0.24, m + c + 0.24, v0 + 0.02, sill - 0.06, 0.2, PALE) }
    moulding(s, m - wide, m + wide, [[0, head + 0.28], [0.18, head + 0.3], [0.18, head + 0.58], [0.24, head + 0.62], [0.36, head + 0.72], [0.38, head + 0.84], [0, v1 + 0.02]], PALE, 0.3, 0.3, ''); moulding(s, m - wide, m + wide, [[0, sill - 0.2], [0.22, sill - 0.18], [0.24, sill - 0.06], [0, sill]], PALE, 0.2, 0.2, '')
  }
  moulding(s, 0, m - wide, [[0, BAND[0]], [0.06, BAND[0] + 0.02], [0.08, BAND[0] + 0.16], [0.17, BAND[0] + 0.22], [0.18, BAND[1] - 0.06], [0, BAND[1]]], PALE, 0, 0, ''); moulding(s, m + wide, l, [[0, BAND[0]], [0.06, BAND[0] + 0.02], [0.08, BAND[0] + 0.16], [0.17, BAND[0] + 0.22], [0.18, BAND[1] - 0.06], [0, BAND[1]]], PALE, 0, 0, '')
  loft(s, 0, l, Array.from({ length: 9 }, (_, i) => m + (i - 4) * 2.1)); teeth(s, 0, l)
}
const corner = (name: keyof typeof HOUSES, i: number) => HOUSES[name].ring[i] as Spot
export function sides(s: Shape) {
  const at = (put: (s: Shape, l: number) => void, a: Spot, b: Spot) => put(s, wall(s, a, b)), [n0, n1, n2, n3] = [corner('east', 3), corner('middle', 3), corner('middle', 0), corner('west', 0)], [s0, s1, s2, s3] = [corner('west', 5), corner('middle', 1), corner('middle', 2), corner('east', 2)]
  at(broad, n0, n1); at(gallery, n1, n2); at(threes, n2, n3); at(threes, s0, s1); at(gallery, s1, s2); at(broad, s2, s3)
  // The ledge over the foot goes on from front to front, a pillar of granite at the corners towards the Retiro.
  on(s, 0, 0); for (const line of [[corner('centre', 0), n0, n1, n2, n3], [s0, s1, s2, s3, corner('centre', 1)]]) run(s, line, [[0, LEDGE[0] - 0.02], [0.05, LEDGE[0]], [0.07, LEDGE[0] + 0.12], [0.2, LEDGE[0] + 0.2], [0.22, LEDGE[0] + 0.36], [0, LEDGE[1]]], SLAB, false)
  eaves(s, HOUSES.east.ring as Spot[]); eaves(s, HOUSES.west.ring as Spot[])
  // Above the parapets the ends of both blocks show their brick.
  for (const [w, turn] of [[HOUSES.middle.ring[0][1], Math.PI], [HOUSES.middle.ring[2][1], 0]] as const) { on(s, 0, w, turn); quad(s, -12.75, 12.75, GALLERY.floor, EAVES.cornice + 0.02, 0, BRICK) }
  on(s, 0, 0)
}
