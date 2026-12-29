/** The parish church of San Ginés on the Calle del Arenal, one of the oldest of Madrid, built anew in 1645 and mended after several fires: how high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before the gate of its courtyard. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { Carver, dragged } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { DARK, fine, IRON } from '../encarnacion/plan'
import { own, railing } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { light } from '../villa/brickwork'
import { CHURCH } from './places'

/** How high the pavement before the gate lies over the sea of the map; how deep the walls go under it. */
export const BASE = 2.9, DEEP = -1.3
export const { on, wall, eight } = inside(CHURCH, BASE)
/** The granite at the foot of the front blocks, where their bricks end, their parapet. */
export const PLINTH = 1.37, BRICKED = 11, TOP = 12.5
/** Where the balconies of the front blocks lie, the heads of their windows, the cages of the ground floor. */
export const FLOOR = 7.35, HEAD = 9.85, CAGE = [2.1, 5.05] as const

export const BRICK = lit(paint([0.315, 0.19, 0.137], 'brick', { rough: 0.9 })), OLD = lit(paint([0.33, 0.215, 0.163], 'brick', { rough: 0.92 })), RED = lit(paint([0.36, 0.2, 0.142], 'brick', { rough: 0.88 }))
export const GRANITE = lit(paint([0.31, 0.3, 0.275], 'stone', { rough: 0.85 })), BLOCKS = lit(paint([0.285, 0.275, 0.25], 'blocks', { rough: 0.86 })), SAND = lit(paint([0.5, 0.42, 0.295], 'stone', { rough: 0.84 })), CREAM = lit(paint([0.56, 0.515, 0.42], 'plain', { rough: 0.85 })), PALE = lit(paint([0.45, 0.41, 0.335], 'stone', { rough: 0.84 })), RUBBLE = lit(paint([0.4, 0.365, 0.29], 'flints', { rough: 0.95 })), OCHRE = lit(paint([0.55, 0.375, 0.19], 'plain', { rough: 0.92 }))
export const OAK = paint([0.1, 0.03, 0.02], 'plain', { rough: 0.5 })

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block against the wall. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = GRANITE, skip = 'k') => s.box(Math.min(u0, u1), v0, 0, Math.max(u0, u1), v1, w, what, skip)
/** Granite in blocks along the foot of a wall with a rounded ledge on it, left out where a door stands. */
export function footed(s: Shape, u0: number, u1: number, top: number, doors: Spot[] = [], out = 0.12) {
  let u = u0; for (const [a, b] of [...doors, [u1, u1] as Spot]) { if (a - u > 0.05) s.box(u, DEEP, 0, a, top - 0.22, out, BLOCKS, 'kb').box(u, top - 0.22, 0, a, top - 0.05, out + 0.05, GRANITE, 'k').box(u, top - 0.05, 0, a, top, out - 0.02, GRANITE, 'kb'); u = b }
}
/** Bricks on edge over an opening, in a low bow. */
export function fan(s: Shape, a: number, b: number, v: number, high = 0.62, rise = 0.18, what = RED) {
  const n = small ? 3 : 7, m = (a + b) / 2, h = (b - a) / 2, low = (t: number): P3 => [m + t * h, v + rise * (1 - t * t), 0.02], up = (t: number): P3 => [m + t * (h + high * 0.45), v + high + rise * (1 - t * t), 0.02]
  for (let i = 0; i < n; i++) { const [p, q] = [-1 + (2 * i) / n, -1 + (2 * (i + 1)) / n]; s.flat([low(p), low(q), up(q), up(p)], what) }
}
/** A window of the noble floor: granite frame, two leaves of dark wood, a balcony of thin iron on curls. */
export function noble(s: Shape, c: number, seed: number, half = 0.6) {
  const hole = [c - half, c + half, FLOOR + 0.04, HEAD]; light(s, hole, own(521, seed), { deep: 0.34, stone: BRICK }); framed(s, hole, 0, 0.24, 0.045, GRANITE); fan(s, c - half - 0.24, c + half + 0.24, HEAD + 0.24); perch(s, c, FLOOR, 1.12)
}
/** The iron of a balcony: a thin floor on two curls, bars all round it. */
export function perch(s: Shape, c: number, v: number, half: number, out = 0.62, high = 1.1) {
  s.box(c - half, v - 0.07, 0, c + half, v, out, IRON, 'k'); both((e) => s.tube([[c + e * (half - 0.14), v - 0.55, 0.02], [c + e * (half - 0.14), v - 0.4, 0.2], [c + e * (half - 0.14), v - 0.07, out - 0.08]], 0.022, IRON, 4)); railing(s, [[c - half, 0], [c - half, out - 0.03], [c + half, out - 0.03], [c + half, 0]], v, high, 0.13)
}
/** A window behind bars that stand out like a cage. */
export function caged(s: Shape, hole: number[], seed: number, { rim = 0.2, arch = true } = {}) { light(s, hole, own(523, seed), { cage: true, deep: 0.36, stone: BRICK }); if (rim) framed(s, hole, 0, rim, 0.05, GRANITE, 0.12); if (arch) fan(s, hole[0] - rim, hole[1] + rim, hole[3] + rim) }
/** An opening that is only dark. */
export function dark(s: Shape, hole: number[], deep = 0.32, what: Paint = BRICK) { reveal(s, hole, 0, deep, what); quad(s, hole[0], hole[1], hole[2], hole[3], -deep, DARK) }

/** The brick cornice of the front blocks along a line of walls, its row of tiles, the parapet over it. */
export function crowned(s: Shape, line: Spot[], closed = false) {
  const v = BRICKED; run(s, line, [[0, v], [0.06, v + 0.02], [0.06, v + 0.2], [0.15, v + 0.22], [0.15, v + 0.32], [0.26, v + 0.42], [0.36, v + 0.56], [0.4, v + 0.68], [0.5, v + 0.7], [0.5, v + 0.78], [0, v + 0.8]], RED, closed)
  run(s, line, [[-0.02, TOP - 0.14], [0.07, TOP - 0.12], [0.07, TOP - 0.02], [-0.36, TOP], [-0.36, v + 0.6]], RED, closed)
}
/** Over a front a low gable of brick with a cornice along both slopes and a round hole in a ring of granite: one looks through it, or it is only dark. */
export function gable(s: Shape, m: number, { half, foot, tip, eye, r }: { half: number; foot: number; tip: number; eye: number; r: number }, through: boolean, w0 = 0, deep = 0.5) {
  const f = fine(24), round = (i: number, k: number): Spot => { const a = Math.PI / 2 - (i / f) * Math.PI * 2; return [m + Math.cos(a) * k, eye + Math.sin(a) * k] }, slant = (x: number) => tip - 0.3 - (Math.abs(x - m) / half) * (tip - 0.3 - foot)
  // Every ray from the middle of the hole ends at a slope or at the foot of the gable.
  const rim = (i: number): Spot => { const [x, y] = round(i, 1), dx = x - m, dy = y - eye, up = (slant(m) - eye) / (dy + Math.abs(dx) * ((slant(m) - foot) / half)), down = dy < -1e-6 ? (eye - foot) / -dy : Infinity, t = Math.min(up > 0 ? up : Infinity, down); return [m + dx * t, eye + dy * t] }, corners: Spot[] = [[m + half, foot], [m - half, foot], [m, slant(m)]]
  for (let i = 0; i < f; i++) {
    const [a, b, c, d] = [round(i, r), round(i + 1, r), rim(i + 1), rim(i)], held = corners.filter(([x, y]) => { const t = (([p, q]: Spot) => Math.atan2(q - eye, p - m)), turn = (p: number, q: number) => ((q - p) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2), [from, to, at] = [t(d), t(c), t([x, y])]; return turn(at, from) > 1e-6 && turn(to, at) > 1e-6 && turn(to, from) < 1.5 && turn(at, from) < turn(to, from) })
    for (const w of [w0, w0 - deep]) { const p = [a, b, c, ...held, d].map(([u, v]): P3 => [u, v, w]); for (let k = 1; k + 1 < p.length; k++) s.flat(w === w0 ? [p[0], p[k], p[k + 1]] : [p[0], p[k + 1], p[k]], BRICK) } s.flat([[b[0], b[1], w0], [a[0], a[1], w0], [a[0], a[1], w0 - deep], [b[0], b[1], w0 - deep]], GRANITE)
  }
  if (!through) s.flat(Array.from({ length: f }, (_, i): P3 => { const [u, v] = round(f - i, r); return [u, v, w0 - deep * 0.7] }), DARK); hoop(s, m, eye, r, w0, 0.24, 0.1, GRANITE, true, f)
  dragged(s, [[m - half - 0.45, foot - 0.04], [m, tip], [m + half + 0.45, foot - 0.04]], [[-0.36, w0], [-0.36, w0 + 0.1], [-0.2, w0 + 0.14], [-0.2, w0 + 0.26], [-0.02, w0 + 0.4], [0.08, w0 + 0.44], [0.12, w0 - deep - 0.05]], RED); return slant
}
/** A cross of iron with curled ends, on some a small flag that shows the wind. */
export function iron(s: Shape, u: number, v: number, w: number, high: number, vane = false) {
  const k = high * 0.17, m = v + high * 0.74, t = high > 3 ? 0.075 : 0.05; s.bar([u, v, w], [u, v + high, w], t, t, IRON, [0, 0, 1], true); s.bar([u - k, m, w], [u + k, m, w], t, t, IRON, [0, 1, 0], true)
  if (!small) for (const [a, b] of [[u - k, m], [u + k, m], [u, v + high]]) for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) s.box(a + x * 0.09 - 0.045, b + y * 0.09 - 0.045, w - 0.025, a + x * 0.09 + 0.045, b + y * 0.09 + 0.045, w + 0.025, IRON)
  if (vane) { const f = v + high * 0.42, l = high * 0.17; s.flat([[u, f, w], [u + l * 1.6, f, w], [u + l * 1.3, f + high * 0.05, w], [u + l * 1.6, f + high * 0.1, w], [u, f + high * 0.1, w]], IRON, true); s.bar([u - l, f + high * 0.05, w], [u, f + high * 0.05, w], 0.03, 0.03, IRON) }
}
/** A ball turned on the lathe. */
export const ball = (s: Shape, u: number, v: number, w: number, r: number, what: Paint) => { const n = fine(10); s.lathe(Array.from({ length: n + 1 }, (_, i): Spot => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [Math.cos(a) * r, v + Math.sin(a) * r] }), fine(16), what, u, w) }
