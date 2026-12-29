/** The Monasterio de las Descalzas Reales, the palace of a treasurer of Charles V, where the emperor's daughter Juana was born and which she turned into a convent from 1559 on: how high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the sill of the church. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { field, MORTAR } from '../encarnacion/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { plain } from '../oriente/opera/plan'
import { paint, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { CONVENT } from './places'

/** How high the sill of the church lies over the sea of the map. */
export const BASE = 8.1
export const { on, wall } = inside(CONVENT, BASE)
/** The eaves of the wings, and the blocks of granite at their foot. */
export const EAVES = 10.6, PLINTH = 1.1

export const BRICK = lit(paint([0.25, 0.15, 0.107], 'brick', { rough: 0.9 })), GRANITE = lit(paint([0.29, 0.268, 0.234], 'stone', { rough: 0.85 })), BLOCKS = lit(paint([0.285, 0.268, 0.238], 'blocks', { rough: 0.86 })), PALE = lit(paint([0.37, 0.352, 0.315], 'blocks', { rough: 0.84 })), OCHRE = lit(paint([0.53, 0.435, 0.295], 'plain', { rough: 0.92 })), ORANGE = lit(paint([0.45, 0.285, 0.145], 'plain', { rough: 0.92 }))
export const OAK = paint([0.06, 0.034, 0.024], 'plain', { rough: 0.55 }), RED = paint([0.095, 0.03, 0.02], 'plain', { rough: 0.5 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block of stone against the wall. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = GRANITE, skip = 'k') => s.box(Math.min(u0, u1), v0, 0, Math.max(u0, u1), v1, w, what, skip)

/** Fields of rough stone over one another between u0 and u1, two courses of brick between them; every second one is shorter. They keep away from the holes; from the height `ochre` on they are of plaster. */
export function fields(s: Shape, u0: number, u1: number, v0: number, v1: number, holes: number[][] = [], { ochre = Infinity, plaster = OCHRE, pitch = 0.9, away = 0.34, tooth = 0.11 } = {}) {
  const n = Math.max(1, Math.round((v1 - v0) / pitch)), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) {
    const v = v0 + i * h, t = v + h - 0.15, k = i % 2 ? tooth : 0; let free: Spot[] = [[u0 + k, u1 - k]]
    for (const [a, b, c, d] of holes) if (d + 0.1 > v && c - 0.1 < t) free = free.flatMap(([x, y]): Spot[] => (b + away <= x || a - away >= y ? [[x, y]] : [[x, a - away - k], [b + away + k, y]])).filter(([x, y]) => y - x > 0.3)
    for (const [x, y] of free) if (v + 0.2 < ochre) field(s, x, y, v, t); else { quad(s, x, y, v, t, 0.014, plaster); if (!small) quad(s, x, y, v - 0.02, v, 0.012, MORTAR) }
  }
}
/** Granite along the foot of a wall between u0 and u1, left out where a door stands. */
export function footed(s: Shape, u0: number, u1: number, foot: number, top: number, doors: Spot[] = [], out = 0.07) {
  let u = u0; for (const [a, b] of [...doors, [u1, u1] as Spot]) { if (a - u > 0.05) s.box(u, foot, 0, a, top, out, BLOCKS, 'kb'); u = b }
}
/** A wall of brick with its openings. */
export const bricks = (s: Shape, u0: number, u1: number, v0: number, v1: number, holes: number[][] = [], w = 0) => plain(s, u0, u1, v0, v1, holes, BRICK, w)
