/** San Isidro, built from 1622 to 1664 for the Jesuits, the city's cathedral until 1993: how high its parts go, what it is made of, and the small pieces its walls share. Corners are those of the land register, measures were read from photographs. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { at, ISIDRO } from './places'

/** The pavement of the Calle de Toledo, which all heights are counted from: on the Calle de la Colegiata the ground climbs three metres over it. */
export const BASE = 4.1
/** Of the front: the floor behind the doors, the blocks under the columns, the beam over them, the cornice, the rail on it. */
export const FLOOR = 1, BLOCKS = 2.45, BEAM = 14.15, CORNICE = [16.25, 17.6] as const, RAIL = 19.2
/** Of a tower: its cornice, the belfry on a plinth, the cornice of that, its cap of slate, the point of lead on it, the cross. */
export const TOWERED = { cornice: [26.75, 27.85], belfry: 29.1, head: [32.85, 33.65], cap: 36.25, neck: 39.4, cross: 42.3 } as const
/** Of the church behind: the eaves and ridge of the nave, the eaves and gables of the arms, the choir, the low roofs of the chapels. */
export const NAVED = [16.7, 21.9], ARMED = [17.4, 23.8], CHOIRED = [14.8, 19.4], LOW = [8.7, 11.4]
/** The dome: the square under it, the cornice of the drum, the course of panels over that, where the lantern begins, its cornice, its small cap, the needle, the ball, the vane. */
export const DOMED = { square: 25.1, drum: 32.2, attic: 35.7, foot: 43.9, sill: 45.7, cornice: 50.3, cap: 52.9, neck: 57.9, ball: 58.6, vane: 62.4 }
/** The house on the Calle de la Colegiata: the top of its low part and of the high one, the eaves behind the choir; the roof of the chapel. */
export const HOUSED = { low: 6.3, high: 10.1, wing: 9.7 }
export const EIGHTS = { cornice: [13.9, 14.6], second: [16.9, 17.5], cone: 21.7, ball: 23.4, cross: 24.8 } as const

/** From here on is built in the axes of the church, turned by so much to its right side. */
export const on = (s: Shape, u: number, w: number, turn = 0, y = BASE) => { const [x, z] = at(u, w); return s.stand(x, y, z, ISIDRO.turn - turn) }
/** The wall from one corner to the next, left to right as one sees it from outside: what follows is built on it. Gives back how long it is. */
export function wall(s: Shape, a: Spot, b: Spot, y = BASE) { const [x, z] = at(...a); s.stand(x, y, z, ISIDRO.turn + Math.atan2(b[1] - a[1], b[0] - a[0])); return Math.hypot(b[0] - a[0], b[1] - a[1]) }
/** All four sides of a square of walls, one after the other: the front, the right side, the back, the left one. */
export const sides = (s: Shape, [u, w]: Spot, half: number, side: (k: number) => void) => { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; on(s, u + Math.sin(a) * half, w + Math.cos(a) * half, a); side(k) } }
/** Eight sides about a middle, each as wide as told and so far out; the first looks to the front. */
export const eight = (s: Shape, [u, w]: Spot, far: number, side: (k: number) => void, from = 0) => { for (let k = 0; k < 8; k++) { const a = from + (k * Math.PI) / 4; on(s, u + Math.sin(a) * far, w + Math.cos(a) * far, a); side(k) } }
/** The corners of eight equal sides, so far out from the middle to a side. */
export const octagon = (far: number, from = 0): Spot[] => { const r = far / Math.cos(Math.PI / 8); return Array.from({ length: 8 }, (_, k): Spot => { const a = from + ((k - 0.5) * Math.PI) / 4; return [Math.sin(a) * r, Math.cos(a) * r] }) }
/** A square with its corners cut off. */
export const cut = (half: number, by: number): Spot[] => [[-half + by, half], [half - by, half], [half, half - by], [half, -half + by], [half - by, -half], [-half + by, -half], [-half, -half + by], [-half, half - by]]

/** Grey granite, in blocks and in one piece, and in the shade; the plaster of the towers, of the drum, and the ochre one of the house; brown wood, iron, slate and lead. */
export const GRANITE = lit(paint([0.285, 0.276, 0.262], 'blocks', { rough: 0.85 })), SMOOTH = lit(paint([0.315, 0.306, 0.291], 'stone', { rough: 0.82 })), SHADED = lit(paint([0.23, 0.222, 0.208], 'stone', { rough: 0.88, shade: 0.35 }))
export const PLASTER = lit(paint([0.62, 0.575, 0.5], 'plain', { rough: 0.9 })), WHITE = lit(paint([0.63, 0.575, 0.485], 'plain', { rough: 0.9 })), RIM = lit(paint([0.55, 0.495, 0.415], 'stone', { rough: 0.85 }))
export const OCHRE = lit(paint([0.54, 0.36, 0.195], 'plain', { rough: 0.92 })), EDGE = lit(paint([0.44, 0.29, 0.16], 'stone', { rough: 0.9 })), PALE = lit(paint([0.66, 0.56, 0.42], 'plain', { rough: 0.92 }))
export const SLATE = paint([0.075, 0.08, 0.09], 'slate', { rough: 0.55 }), RIB = paint([0.13, 0.14, 0.152], 'plain', { rough: 0.55, metal: 0.2 }), LEAD = paint([0.4, 0.415, 0.42], 'plain', { rough: 0.55, metal: 0.2 }), ZINC = paint([0.21, 0.225, 0.24], 'plain', { rough: 0.6, metal: 0.2 }), COPPER = paint([0.2, 0.27, 0.21], 'plain', { rough: 0.6, metal: 0.3 })
export const IRON = paint([0.018, 0.019, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), WOOD = paint([0.085, 0.038, 0.021], 'plain', { rough: 0.5 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })

/** The foot of the ochre wall, dark with a hundred years of traffic, and the mortar where it has come off; old doors. */
export const WORN = lit(paint([0.42, 0.265, 0.14], 'plain', { rough: 0.95 })), MORTAR = lit(paint([0.47, 0.37, 0.265], 'stone', { rough: 0.95 })), OAK = paint([0.04, 0.022, 0.014], 'plain', { rough: 0.55 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export type Form = readonly (readonly [out: number, v: number])[]
/** Steps from one height to another as they are drawn on a phone, or finely. */
export const fine = (n: number) => (small ? Math.max(3, Math.round(n / 2)) : n)
