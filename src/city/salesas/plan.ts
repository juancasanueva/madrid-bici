/** The church of the Salesas Reales, built from 1750 to 1757 by Francisco Carlier and Francisco Moradillo for Queen Bárbara de Braganza: how high its parts go, what it is made of, and the small pieces its walls share. Corners are those of the land register, measures were read from photographs. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, type Shape } from '../shape'
import { inside, octagon } from '../stand'
import { CHURCH, STEPS } from './places'

/** The platform before its doors, which all heights are counted from. */
export const BASE = STEPS[2][2]
/** Of the front: the blocks under the flat pillars, the foot and the top of their heads, beam, frieze and cornice. */
export const BLOCKS = 0.9, HEADS = 9.93, BEAM = 11.15, FRIEZE = 11.85, CORNICE = [12.6, 13.55] as const
/** Of what stands on it: the cornice of the storey in the middle, the point of its gable; of a tower its cornice, the cap of slate, the flame on that. */
export const ATTIC = [16.95, 17.45] as const, GABLE = 20.65, TOWERED = { cornice: [16.75, 17.6], cap: 18.95, tip: 20.3 } as const
/** Of the side: the bands between its storeys; how high the high walls of nave, arms and choir go, and their ridges. */
export const BANDS = [[6.25, 6.55], [10.55, 10.85]] as const, HIGH = 17.2, RIDGE = 20.3, CHOIRED = [14.2, 17.2] as const
/** The dome: the foot of the drum, its cornice, where the lantern begins; the lantern's cornice and its cap, the neck, the ball, the cross. */
export const DOMED = { drum: 18.6, cornice: [23.7, 24.4], foot: 30.4, sill: 31.05, lantern: [33.75, 34.5], cap: 35.75, neck: 37.1, ball: 38.05, cross: 40.6 } as const

/** Walls and places in the axes of the church, see stand.ts. */
export const { on, wall, eight } = inside(CHURCH, BASE)
export { octagon }

/** Pale granite, in blocks and in one piece, and in the shade; white marble; the plaster of the side, of the drum and inside the porch; red-brown doors; slate, sheets of zinc and ribs of lead. */
export const GRANITE = lit(paint([0.375, 0.35, 0.305], 'blocks', { rough: 0.84 })), SMOOTH = lit(paint([0.4, 0.373, 0.325], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.3, 0.28, 0.245], 'stone', { rough: 0.86, shade: 0.3 })), MARBLE = lit(paint([0.72, 0.705, 0.67], 'plain', { rough: 0.5 }))
export const PLASTER = lit(paint([0.47, 0.44, 0.385], 'plain', { rough: 0.92 })), CREAM = lit(paint([0.64, 0.6, 0.52], 'plain', { rough: 0.9 })), PORCH = lit(paint([0.66, 0.55, 0.36], 'plain', { rough: 0.9, shade: 0.15 }))
export const DOOR = paint([0.105, 0.028, 0.016], 'plain', { rough: 0.45 }), DEEP = paint([0.06, 0.016, 0.01], 'plain', { rough: 0.5 }), WOOD = paint([0.07, 0.034, 0.022], 'plain', { rough: 0.55 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
export const SLATE = paint([0.1, 0.108, 0.125], 'slate', { rough: 0.55 }), ZINC = paint([0.17, 0.19, 0.205], 'plain', { rough: 0.55, metal: 0.2 }), SEAM = paint([0.125, 0.14, 0.152], 'plain', { rough: 0.55, metal: 0.2 }), LEAD = paint([0.2, 0.217, 0.235], 'plain', { rough: 0.55, metal: 0.2 }), COPPER = paint([0.24, 0.36, 0.28], 'plain', { rough: 0.6, metal: 0.25 })
export const IRON = paint([0.018, 0.019, 0.02], 'plain', { rough: 0.45, metal: 0.35 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export type Form = readonly (readonly [out: number, v: number])[]
/** Steps from one height to another as they are drawn on a phone, or finely. */
export const fine = (n: number) => (small ? Math.max(3, Math.round(n / 2)) : n)

/** A flat pillar on its block, with a head of leaves, up to the beam. */
export function flat(s: Shape, u0: number, u1: number, out: number, foot = 0) {
  s.box(u0 - 0.1, foot, 0, u1 + 0.1, BLOCKS - 0.14, out + 0.1, GRANITE, 'kbt').box(u0 - 0.16, BLOCKS - 0.14, 0, u1 + 0.16, BLOCKS, out + 0.16, SMOOTH, 'k')
  s.box(u0 - 0.09, BLOCKS, 0, u1 + 0.09, BLOCKS + 0.2, out + 0.09, SMOOTH, 'kb').box(u0 - 0.05, BLOCKS + 0.2, 0, u1 + 0.05, BLOCKS + 0.42, out + 0.05, SMOOTH, 'kb').box(u0, BLOCKS + 0.42, 0, u1, HEADS, out, GRANITE, 'ktb').box(u0, HEADS, 0, u1, BEAM, out, SMOOTH, 'ktb')
  carve(s, 'capital', (u0 + u1) / 2, HEADS, out, (u1 - u0) / 1.2)
}
/** A sunk panel of the wall in a raised edge, or a raised tablet of marble. */
export const tablet = (s: Shape, u0: number, u1: number, v0: number, v1: number, w = 0) => { s.box(u0, v0, 0, u1, v1, w + 0.05, MARBLE, 'k'); for (const [a, b, c, d] of [[u0 - 0.08, u1 + 0.08, v0 - 0.08, v0], [u0 - 0.08, u1 + 0.08, v1, v1 + 0.08], [u0 - 0.08, u0, v0, v1], [u1, u1 + 0.08, v0, v1]]) s.box(a, c, 0, b, d, w + 0.08, SMOOTH, 'k') }
