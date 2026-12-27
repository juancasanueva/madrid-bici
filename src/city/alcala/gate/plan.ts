/** The Puerta de Alcalá, 1778: how its walls run and how high its parts go. Metres in its own frame, u to the right as seen from the east, w towards the east; read from photographs, with the length and the height of the books. */
import { small } from '../../../core/small'
import { run } from '../../espana/mould'
import { lit } from '../../mayor/arcades'
import type { Figure } from '../../oriente/figures'
import { Carver } from '../../cibeles/masonry'
import { paint, type P3, type Paint, type Shape } from '../../shape'
import { turned, type Spot } from '../../thing'
import { GATE } from '../places'

/** Top of the pedestals; the necks and the heads of the columns; beam, frieze, great cornice; the parapet over the sides. */
export const FOOT = 2, NECK = 10.55, BEAM = 11.7, FRIEZE = 12.42, SOFFIT = 13.78, EAVES = 14.42, PARAPET = 15.75
/** The storey over the middle: its foot, beam and cornice, the edge of its round roof and the ridge of it, the point of the gable in the west. */
export const LEDGE = 15.3, HEAD = 19.1, CORNICE = 19.88, RIDGE = 23.05, GABLE = 21.85
/** How far the walls stand from the middle line. To the west the block in the middle steps back twice. */
export const EAST = { side: 3.6, middle: 5.4 } as const, WEST = { side: 2.6, back: 4.35, middle: 5.4 } as const
/** Half of its length at the wall, half of the block in the middle: to the east, and to the west its two steps. */
export const END = 21.3, BLOCK = 6.6, STEPPED = { front: 5.6, back: 6.5 } as const
/** The three arches, the two doors. */
export const ARCHES = [-11, 0, 11] as const, ARCH = { half: 2.45, from: 7.25 } as const, DOORS = [-17.9, 17.9] as const, DOOR = { half: 1.6, high: 6.2 } as const
/** The columns in the east, those before the block in the middle first; the flat piers in the west, and the two columns there. */
export const PAIRS = [3.9, 5.61] as const, ALONE = [7.31, 14.95, 20.86] as const, PIERS = [7.31, 14.95, 20.75] as const, WESTERN = 4.36
/** Lower half of a shaft, and how far its axis stands before the wall. */
export const SHAFT = 0.55, OUT = 0.35

export const STONE = lit(paint([0.43, 0.412, 0.372], 'blocks', { rough: 0.8 })), SMOOTH = lit(paint([0.45, 0.432, 0.392], 'stone', { rough: 0.78 })), PALE = lit(paint([0.63, 0.6, 0.545], 'stone', { rough: 0.74 }))
/** In the vaults, where little light comes to: the ribs, the ground of the coffers, their sides. */
export const RIB = lit(paint([0.45, 0.432, 0.392], 'stone', { rough: 0.78, shade: 0.15 })), SUNK = lit(paint([0.4, 0.383, 0.345], 'stone', { rough: 0.8, shade: 0.35 })), HIDDEN = lit(paint([0.36, 0.345, 0.31], 'stone', { rough: 0.8, shade: 0.6 }))
export const JOINT = lit(paint([0.235, 0.222, 0.2], 'stone', { rough: 0.9, shade: 0.3 })), LEAD = paint([0.2, 0.225, 0.25], 'plain', { rough: 0.5, metal: 0.3 }), IRON = paint([0.035, 0.037, 0.04], 'plain', { rough: 0.45, metal: 0.5 }), SEAM = paint([0.15, 0.17, 0.19], 'plain', { rough: 0.5, metal: 0.3 }), LETTERS = lit(paint([0.3, 0.27, 0.22], 'stone', { rough: 0.7, shade: 0.2 })), BRONZE = paint([0.06, 0.055, 0.045], 'plain', { rough: 0.5, metal: 0.4 })

export type Form = readonly (readonly [number, number])[]
/** The statues and what is carved, as they come up while it is built. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** From here on things are built in its own frame, at the height of the ground under it. */
export const whole = (s: Shape, y: number) => s.stand(GATE.x, y, GATE.z, GATE.turn)
/** From here on a wall is built that stands `plane` metres from the middle: from the east, or as seen from the west. */
export function front(s: Shape, y: number, plane: number, west = false) { const [x, z] = turned(GATE, 0, west ? -plane : plane); return s.stand(x, y, z, GATE.turn + (west ? Math.PI : 0)) }
/** The same for a wall across, at u; to: which way it looks, 1 to the right. There w grows to the left of a wall that looks to the right. */
export function across(s: Shape, y: number, u: number, to: 1 | -1) { const [x, z] = turned(GATE, u, 0); return s.stand(x, y, z, GATE.turn - (to * Math.PI) / 2) }

/** Half of a front from the middle outwards: up to there it stands so far out. The other half is the same. */
export type Half = readonly (readonly [to: number, w: number])[]
/** A front from left to right. */
export const mirrored = (half: Half): Spot[] => { const right: Spot[] = []; let from = 0; for (const [to, w] of half) { right.push([from, w], [to, w]); from = to } return clean([...right.map(([u, w]): Spot => [-u, w]).reverse(), ...right]) }
const clean = (line: Spot[]) => line.filter(([u, w], i) => !i || Math.hypot(u - line[i - 1][0], w - line[i - 1][1]) > 1e-6).filter((p, i, all) => { const [a, b] = [all[i - 1], all[i + 1]]; return !a || !b || Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-9 })
/** The outline of the whole on the plan, from its two fronts. */
export const outline = (east: Half, west: Half): Spot[] => [...mirrored(east), ...mirrored(west).map(([u, w]): Spot => [-u, -w])]

/** Corners of a block that stands free: from, to, how far it reaches to the east and to the west. */
export const block = (u0: number, u1: number, e: number, w: number): Spot[] => [[u0, e], [u1, e], [u1, -w], [u0, -w]]
/** A moulding along an open line, its two ends closed. */
export function capped(s: Shape, line: Spot[], form: Form, what: Paint) {
  run(s, line, form, what, false)
  const n = line.length, end = ([a, b]: [Spot, Spot], p: Spot) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), out: Spot = [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; return form.map(([o, v]): P3 => [p[0] + out[0] * o, v, p[1] + out[1] * o]) }
  s.flat(end([line[0], line[1]], line[0]), what).flat(end([line[n - 2], line[n - 1]], line[n - 1]).reverse(), what)
}
/** Dark joints between stones: thin lines on a wall. */
export function joints(s: Shape, lines: Spot[][], w = 0.004, wide = 0.036) {
  if (!small) for (const line of lines) for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [x, y] = [(-(b[1] - a[1]) / l) * wide * 0.5, ((b[0] - a[0]) / l) * wide * 0.5], [k, m] = [((b[0] - a[0]) / l) * wide * 0.5, ((b[1] - a[1]) / l) * wide * 0.5]
    s.flat([[a[0] - x - k, a[1] - y - m, w], [b[0] - x + k, b[1] - y + m, w], [b[0] + x + k, b[1] + y + m, w], [a[0] + x - k, a[1] + y - m, w]], JOINT)
  }
}
