/** San Francisco el Grande, built from 1761 to 1784: how high its parts go, what it is made of, and how a wall is bent into a bow. Its corners are those of the land register, its measures were read from photographs. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { own, street } from '../espana/houses/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { moulding, type Wall } from '../oriente/opera/plan'
import { paint, Shape, unit, type P3, type Paint } from '../shape'
import type { Spot } from '../thing'
import { at, CHOIR, NORTH, ORIGIN, SOUTH } from './places'

/** The street before the railing, which all heights are counted from: it falls three metres and more towards the back. */
export const BASE = -5
/** The floor of the porch; the beam over the lower columns; the foot of the upper ones; the cornice and the balustrade on it; the eaves of the wings and of the chapels. */
export const FLOOR = 1.3, BELT = [8.95, 11.75] as const, SILL = 12.9, CORNICE = [19.8, 21.4] as const, RAIL = 23.4, EAVES = 17
/** All corners of the house but for its front, from the front round the north and the back to the south, and its walls, each from its left end as one sees it from outside. */
export const OUTLINE: Spot[] = [...NORTH, CHOIR[1], CHOIR[0], ...[...SOUTH].reverse()]
export const WALLS: Wall[] = street(OUTLINE.map(([u, w]) => at(u, w)), true)
/** From here on is built in the axes of the church, turned by so much to the north. */
export const on = (s: Shape, u: number, w: number, turn = 0) => { const [x, z] = at(u, w); return s.stand(x, BASE, z, ORIGIN.turn - turn) }

/** Grey granite of the front, in blocks, in one piece and in the shade; the ashlar of the wings with the pale stone about its windows; the yellow of the drum and the towers with their ledges. */
export const GREY = lit(paint([0.3, 0.3, 0.292], 'blocks', { rough: 0.84 })), PLAIN = lit(paint([0.322, 0.32, 0.31], 'stone', { rough: 0.82 })), SHADED = lit(paint([0.225, 0.223, 0.215], 'stone', { rough: 0.88, shade: 0.3 }))
export const ASHLAR = lit(paint([0.56, 0.475, 0.335], 'blocks', { rough: 0.84 })), TRIM = lit(paint([0.5, 0.468, 0.4], 'stone', { rough: 0.8 }))
export const YELLOW = lit(paint([0.67, 0.54, 0.285], 'plain', { rough: 0.86 })), LIGHT = lit(paint([0.665, 0.58, 0.4], 'stone', { rough: 0.8 })), WORN = lit(paint([0.37, 0.35, 0.31], 'stone', { rough: 0.86 }))
export const BRICK = lit(paint([0.36, 0.225, 0.155], 'brick', { rough: 0.9 })), PLASTER = lit(paint([0.5, 0.41, 0.31], 'stone', { rough: 0.9 })), STAIR = lit(paint([0.35, 0.348, 0.335], 'stone', { rough: 0.8 })), WALL = lit(paint([0.55, 0.5, 0.41], 'stone', { rough: 0.85, shade: 0.15 }))
/** Sheets of lead on the domes and roofs, and the seams between them. */
export const LEAD = paint([0.29, 0.318, 0.35], 'plain', { rough: 0.5, metal: 0.25 }), SEAM = paint([0.235, 0.258, 0.285], 'plain', { rough: 0.5, metal: 0.25 }), DULL = paint([0.18, 0.18, 0.175], 'plain', { rough: 0.55, metal: 0.25 })
export const IRON = paint([0.018, 0.02, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), RAILS = paint([0.2, 0.21, 0.215], 'plain', { rough: 0.5, metal: 0.3 }), SASH = paint([0.075, 0.036, 0.022], 'plain', { rough: 0.5 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
/** American walnut, oiled, and in the hollows of its carving. */
export const WALNUT = paint([0.128, 0.062, 0.03], 'plain', { rough: 0.44 }), HOLLOW = paint([0.062, 0.03, 0.015], 'plain', { rough: 0.5 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** A round on the plan: its middle in the axes of the church, and how far its face lies from there. */
export interface Round { u: number; w: number; r: number }
/** What `build` puts on a flat wall is bent about such a round: u then runs along its face from the way to the front, w out of it. */
export function bent(s: Shape, { u, w, r }: Round, build: (flat: Shape) => void) {
  const t = new Shape(), first = carved.list.length; build(t); on(s, u, w)
  const { pos, nor, tone, feel } = t, from = s.corners
  for (let i = 0; i < t.corners; i++) {
    const a = pos[i * 3] / r, c = Math.cos(a), k = Math.sin(a), d = r + pos[i * 3 + 2], x = nor[i * 3], z = nor[i * 3 + 2]
    s.corner([k * d, pos[i * 3 + 1], c * d], [x * c + z * k, nor[i * 3 + 1], z * c - x * k], { tone: [tone[i * 3], tone[i * 3 + 1], tone[i * 3 + 2]], feel: [feel[i * 4], feel[i * 4 + 1], feel[i * 4 + 2], feel[i * 4 + 3]] })
  }
  for (const i of t.idx) s.idx.push(i + from)
  for (const f of carved.list.slice(first)) { const a = f.x / r, d = r + f.z, [x, y, z] = s.place([Math.sin(a) * d, f.y, Math.cos(a) * d]); Object.assign(f, { x, y, z, turn: f.turn + s.turn - a }) }
}
/** A stretch cut into pieces no longer than `step`, so that it can be bent. */
export const pieces = (u0: number, u1: number, step = 1.3): Spot[] => { const n = Math.max(1, Math.ceil((u1 - u0) / (small ? step * 1.8 : step) - 1e-6)); return Array.from({ length: n }, (_, i): Spot => [u0 + ((u1 - u0) * i) / n, u0 + ((u1 - u0) * (i + 1)) / n]) }
export type Form = readonly (readonly [out: number, v: number])[]
/** A moulding that can be bent; l, r: how it grows to meet the next one round the corner. */
export const belt = (s: Shape, u0: number, u1: number, form: Form, what: Paint, { l = 0, r = 0, ends = 'lr', step = 1.3 } = {}) => pieces(u0, u1, step).forEach(([a, b], i, all) => { const first = !i, last = i + 1 === all.length; moulding(s, a, b, form, what, first ? l : 0, last ? r : 0, (first && ends.includes('l') ? 'l' : '') + (last && ends.includes('r') ? 'r' : '')) })
export const face = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint, step = 1.3) => { for (const [a, b] of pieces(u0, u1, step)) s.flat([[a, v0, w], [b, v0, w], [b, v1, w], [a, v1, w]], what) }
/** A level strip between two depths; down: seen from below. */
export const level = (s: Shape, u0: number, u1: number, v: number, w0: number, w1: number, what: Paint, down = false, step = 1.3) => { for (const [a, b] of pieces(u0, u1, step)) s.flat(down ? [[a, v, w0], [b, v, w0], [b, v, w1], [a, v, w1]] : [[a, v, w1], [b, v, w1], [b, v, w0], [a, v, w0]], what) }

/** A roof of sheets of lead over places given by a way round and a height from 0 to 1: no two sheets of one colour. seam: how wide and high the seam lies at a way round, if there is one. */
export function leaded(s: Shape, place: (a: number, t: number) => P3, ways: number[], rows: number, seam: (i: number) => readonly [number, number] | undefined, what = LEAD) {
  const e = 1e-3, look = (a: number, t: number): P3 => { const q = Math.min(t, 1 - e), [p, x, y] = [place(a, q), place(a + e, q), place(a, q + e)], [i, j] = [x, y].map((o) => o.map((v, k) => v - p[k])); return unit([i[1] * j[2] - i[2] * j[1], i[2] * j[0] - i[0] * j[2], i[0] * j[1] - i[1] * j[0]]) }
  for (let i = 0; i + 1 < ways.length; i++) for (let j = 0; j < rows; j++) {
    const k = 0.92 + own(i * 3.1 + 7, j) * 0.15, sheet: Paint = { ...what, tone: what.tone.map((v) => v * k) }, q = ([[ways[i], j / rows], [ways[i + 1], j / rows], [ways[i + 1], (j + 1) / rows], [ways[i], (j + 1) / rows]] as const).map(([a, t]) => s.corner(place(a, t), look(a, t), sheet))
    s.idx.push(q[0], q[1], q[2], q[0], q[2], q[3])
  }
  ways.forEach((a, i) => { const size = seam(i); if (size) for (let j = 0; j < rows; j++) s.bar(place(a, j / rows), place(a, (j + 1) / rows), size[0], size[1] * 2, SEAM, look(a, (j + 0.5) / rows)) })
}
/** The cross of Jerusalem, a great one between four small ones, on a plane at w. */
export function jerusalem(s: Shape, u: number, v: number, w: number, k: number, what: Paint, deep = 0.06) {
  const one = (x: number, y: number, q: number) => { const [a, b] = [q * 0.13, q * 0.3]; s.box(x - a, y - q, w, x + a, y + q, w + deep, what, 'k').box(x - q, y - a, w, x + q, y + a, w + deep, what, 'k'); for (const e of [-1, 1]) { s.box(x - b, y + e * q - a * 0.8, w, x + b, y + e * q + a * 0.8, w + deep, what, 'k'); s.box(x + e * q - a * 0.8, y - b, w, x + e * q + a * 0.8, y + b, w + deep, what, 'k') } }
  one(u, v, k); if (!small) for (const x of [-1, 1]) for (const y of [-1, 1]) one(u + x * k * 0.62, v + y * k * 0.62, k * 0.24)
}
