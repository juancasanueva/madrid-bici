/** The plan of the opera and what its walls are put together from. Its corners are those of the land register, its heights were read from photographs; metres over the pavement before its west front. */
import { small } from '../../../core/small'
import { arch, lit, ring } from '../../mayor/arcades'
import { LEDGE, paint, STUFF, THIN, type P3, type Paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { inset } from '../garden'
import { at, ORIGIN } from '../places'

/** Up to where each part goes: the arches with the terrace on top, the storey with the columns, the one with the great windows; the gallery of the wings, its cornice, the vault of zinc; the stage and its gable. The same numbers as `opera` in tools/city/marks.py. */
export const TERRACE = 8.95, FIRST = 18.9, SECOND = 28, GALLERY = 19.7, EAVES = 25.4, CROWN = 33.4, STAGE = 40.2, GABLE = 48.2
/** The wings: six corners round the whole house, clockwise as the crow sees it from the north-west; the front stands before the first side. */
export const HULL: Spot[] = [[88, -16.9], [88, 16.3], [158.8, 34.9], [191.7, 19.3], [191.5, -19.4], [157.2, -34.1]]
/** The tower over the stage: from, to. */
export const TOWER = { u0: 132.3, u1: 158.6, w0: -21.2, w1: 17.3 }

/** A stretch of wall, its left end first as one sees it from outside. l, r: how what stands out from it grows towards its ends, to meet what stands out from the next. */
export interface Wall { left: Spot; right: Spot; long: number; turn: number; l: number; r: number }
const bend = (a: number, b: number) => Math.tan(Math.atan2(Math.sin(a - b), Math.cos(a - b)) / 2)
/** The walls along a line of corners in the garden's axes, from left to right as seen from outside. */
export function walls(line: Spot[], closed = false): Wall[] {
  const n = closed ? line.length : line.length - 1
  const out = Array.from({ length: n }, (_, i): Wall => { const left = line[i], right = line[(i + 1) % line.length], du = right[0] - left[0], dw = right[1] - left[1]; return { left, right, long: Math.hypot(du, dw), turn: Math.atan2(dw, du) + ORIGIN.turn, l: 0, r: 0 } })
  out.forEach((w, i) => { const next = out[closed ? (i + 1) % n : i + 1]; if (next) { w.r = bend(w.turn, next.turn); next.l = w.r } })
  return out
}
/** Places on a bow that swings back by `sag` in its middle, as many metres along the line from a to b as told. */
export function bow(a: Spot, b: Spot, sag: number, along: number[]): Spot[] {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), [du, dw] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long]
  // Seen from outside the wall runs to the right: back is to the left of its way.
  return along.map((s) => { const back = sag * (1 - (2 * s / long - 1) ** 2); return [a[0] + du * s + dw * back, a[1] + dw * s - du * back] })
}
/** From here on the wall is built: u from its left end, w before it, v over the pavement at y. */
export function face(s: Shape, wall: Wall, y: number) { const [x, z] = at(...wall.left); return s.stand(x, y, z, wall.turn) }
/** The hull drawn in on all sides, as walls. */
export const drawnIn = (by: number) => walls(inset(HULL, by), true)

export const SMOOTH = lit(paint([0.385, 0.385, 0.37], 'stone', { rough: 0.8 })), PALE = lit(paint([0.53, 0.52, 0.485], 'stone', { rough: 0.76 })), DEEP = lit(paint([0.4, 0.4, 0.38], 'stone', { rough: 0.8, shade: 0.3 }))
export const GRANITE = lit(paint([0.37, 0.37, 0.36], 'blocks', { rough: 0.76 })), EVEN = lit(paint([0.43, 0.43, 0.415], 'stone', { rough: 0.74 })), WHITE = lit(paint([0.66, 0.655, 0.63], 'plain', { rough: 0.85 }))
export const CARVED = lit(paint([0.58, 0.51, 0.41], 'stone', { rough: 0.8, shade: 0.12 })), ZINC = paint([0.33, 0.345, 0.35], 'plain', { rough: 0.5, metal: 0.25 }), SEAM = paint([0.26, 0.275, 0.28], 'plain', { rough: 0.5, metal: 0.25 })
export const IRON = paint([0.02, 0.024, 0.022], 'plain', { rough: 0.45, metal: 0.25 }), FRAME = paint([0.05, 0.05, 0.048], 'plain', { rough: 0.5 })

/** What was built since corner `from` is lit by lamps on a ledge at height v. */
export function ledge(s: Shape, from: number, y: number, v: number, cold = false) {
  const kinds: number[] = [STUFF.plain, STUFF.blocks, STUFF.stone, STUFF.brick, STUFF.flint]
  const { pos, feel } = s
  for (let i = from; i < s.corners; i++) if (kinds.includes(feel[i * 4 + 3] % THIN)) { feel[i * 4] = Math.max(pos[i * 3 + 1] - y - v, 0.001) * (cold ? -1 : 1); feel[i * 4 + 3] += LEDGE }
}

type Form = readonly (readonly [w: number, v: number])[]
/** A moulding along the wall, drawn from below upwards; closed at an end that meets nothing. */
export function moulding(s: Shape, u0: number, u1: number, form: Form, what: Paint, l = 0, r = 0, ends = 'lr') {
  for (let i = 0; i + 1 < form.length; i++) {
    const [w0, v0] = form[i], [w1, v1] = form[i + 1]
    s.flat([[u0 - l * w0, v0, w0], [u1 + r * w0, v0, w0], [u1 + r * w1, v1, w1], [u0 - l * w1, v1, w1]], what)
    if (Math.abs(v1 - v0) < 1e-4) continue
    if (!r && ends.includes('r')) s.flat([[u1, v0, w0], [u1, v0, 0], [u1, v1, 0], [u1, v1, w1]], what)
    if (!l && ends.includes('l')) s.flat([[u0, v0, 0], [u0, v0, w0], [u0, v1, w1], [u0, v1, 0]], what)
  }
}
/** Beam, frieze and cornice from v0 to v1, standing out so far. */
export const entablature = (v0: number, v1: number, out: number, by = 0): Form => {
  const h = v1 - v0
  return [[0, v0], [by + 0.06, v0], [by + 0.06, v0 + h * 0.16], [by + 0.1, v0 + h * 0.17], [by + 0.1, v0 + h * 0.3], [by + 0.16, v0 + h * 0.34], [by + 0.05, v0 + h * 0.36], [by + 0.05, v0 + h * 0.62], [by + 0.18, v0 + h * 0.67], [by + 0.2, v0 + h * 0.74], [by + out * 0.82, v0 + h * 0.77], [by + out * 0.84, v0 + h * 0.88], [by + out, v0 + h * 0.96], [by + out, v1], [0, v1 + 0.03]]
}
/** A plain band. */
export const strip = (v0: number, v1: number, out: number): Form => [[0, v0], [out * 0.55, v0], [out * 0.7, v0 + (v1 - v0) * 0.3], [out, v0 + (v1 - v0) * 0.45], [out, v1 - 0.02], [0, v1]]

/** A flat wall with openings: [from, to, foot, head]. */
export function plain(s: Shape, u0: number, u1: number, v0: number, v1: number, holes: number[][], what: Paint, w = 0) {
  const us = [...new Set([u0, u1, ...holes.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b), vs = [...new Set([v0, v1, ...holes.flatMap((h) => [h[2], h[3]])])].sort((a, b) => a - b)
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]]
    let from: number | undefined
    const close = (to: number) => { if (from !== undefined) s.flat([[a, from, w], [b, from, w], [b, to, w], [a, to, w]], what); from = undefined }
    for (let j = 0; j + 1 < vs.length; j++) { if (holes.some((h) => h[0] <= a && b <= h[1] && h[2] <= vs[j] && vs[j + 1] <= h[3])) close(vs[j]); else from ??= vs[j] }
    close(v1)
  }
}
/** The sides of an opening, `deep` into the wall. */
export function reveal(s: Shape, [a, b, c, d]: number[], w: number, deep: number, what: Paint) {
  s.flat([[a, c, w], [a, c, w - deep], [a, d, w - deep], [a, d, w]], what).flat([[b, c, w - deep], [b, c, w], [b, d, w], [b, d, w - deep]], what)
  s.flat([[a, c, w], [b, c, w], [b, c, w - deep], [a, c, w - deep]], what).flat([[a, d, w - deep], [b, d, w - deep], [b, d, w], [a, d, w]], what)
}
/** A pane as the shader knows it: its corners carry their place in the window, 0 to 1, and a number of its own that says what is behind it. */
export function pane(s: Shape, [a, b, c, d]: number[], w: number, own: number) {
  const k = ([[a, c, 0, 0], [b, c, 1, 0], [b, d, 1, 1], [a, d, 0, 1]] as const).map(([u, v, p, q]) => s.corner([u, v, w], [0, 0, 1], { tone: [p, q, own], feel: [0.07, 0, 0, STUFF.glass] }))
  s.idx.push(k[0], k[1], k[2], k[0], k[2], k[3])
}
/** A dark room behind the glass, by day and by night; and one that is lit in the evening. Numbers out of which stone.ts reads that there are no curtains and no blind. */
export const DARK = 0.7, LIVELY = 0.789
/** A pane with its frame: so many panes across, and bars at these parts of its height. */
export function glazed(s: Shape, hole: number[], w: number, own: number, cols = 2, rows: number[] = [0.7], thick = 0.05, of = FRAME) {
  const [a, b, c, d] = hole
  pane(s, hole, w, own)
  for (let i = 0; i <= cols; i++) { const u = a + ((b - a) * i) / cols, k = i % cols ? 0.5 : 1; s.box(u - thick * (i ? k : 0), c, w, u + thick * (i < cols ? k : 0), d, w + 0.05, of, i % cols ? 'ktblr' : 'ktb') }
  for (const r of [0, ...rows, 1]) { const v = c + (d - c) * r; s.box(a, v - (r ? thick * 0.5 : 0), w, b, v + (r < 1 ? thick * 0.5 : 0), w + 0.045, of, r % 1 ? 'klrtb' : 'klr') }
}
/** A flat frame round an opening; sill: a ledge under it. */
export function framed(s: Shape, [a, b, c, d]: number[], w: number, wide: number, out: number, what: Paint, sill = 0) {
  s.box(a - wide, c, w, a, d + wide, w + out, what, 'kb').box(b, c, w, b + wide, d + wide, w + out, what, 'kb').box(a, d, w, b, d + wide, w + out, what, 'klr')
  if (sill) s.box(a - wide - 0.06, c - sill, w, b + wide + 0.06, c, w + out + 0.12, what, 'k')
}

const HALF = [0.5, 1] as const
/** A column that stands half out of the wall, from v0 to v1 with foot and head. */
export function column(s: Shape, u: number, w: number, v0: number, v1: number, r: number, head: 'plain' | 'rolled' | 'leaves', what: Paint, n = 9) {
  const high = head === 'leaves' ? r * 2.5 : r * 1.15, top = v1 - high, foot = v0 + r * 0.95
  s.box(u - r * 1.38, v0, w - r, u + r * 1.38, v0 + r * 0.3, w + r * 1.38, what, 'kb')
  s.lathe([[r * 1.34, v0 + r * 0.3], [r * 1.38, v0 + r * 0.45], [r * 1.3, v0 + r * 0.6], [r * 1.12, v0 + r * 0.68], [r * 1.2, v0 + r * 0.82], [r * 1.04, foot]], n, what, u, w, 1, HALF)
  s.lathe([[r, foot], [r, foot + (top - foot) * 0.34], [r * 0.95, foot + (top - foot) * 0.68], [r * 0.86, top]], n, what, u, w, 1, HALF)
  s.lathe(head === 'leaves' ? [[r * 0.86, top], [r * 0.98, top + 0.03], [r * 0.98, top + 0.07], [r * 0.84, top + 0.1], [r * 0.88, top + high * 0.55], [r * 1.12, v1 - high * 0.16]] : [[r * 0.86, top], [r * 0.96, top + 0.03], [r * 0.96, top + 0.07], [r * 0.87, top + 0.09], [r * 0.87, top + high * 0.45], [r * 1.18, v1 - high * 0.3]], n, what, u, w, 1, HALF)
  s.box(u - r * 1.24, v1 - (head === 'leaves' ? high * 0.15 : high * 0.3), w - r, u + r * 1.24, v1, w + r * 1.24, what, 'kt')
  if (head === 'rolled') for (const e of [-1, 1]) s.tube([[u + e * r * 1.12, v1 - high * 0.52, w - r * 0.2], [u + e * r * 1.12, v1 - high * 0.52, w + r * 1.14]], r * 0.34, what, 8).flat(Array.from({ length: 8 }, (_, i): P3 => { const a = (i / 8) * Math.PI * 2; return [u + e * r * 1.12 + Math.cos(a) * r * 0.34, v1 - high * 0.52 + Math.sin(a) * r * 0.34, w + r * 1.14] }), what)
  if (head !== 'leaves') return
  // Two rows of leaves that bend over, and a scroll at each corner.
  for (const [from, tall, reach, many, shift] of [[0.1, 0.42, 1.2, 4, 0.5], [0.34, 0.42, 1.34, 5, 0]] as const) for (let i = 0; i < many; i++) {
    const a = Math.PI * (1 + (i + shift) / (many - 1 + shift * 2)), c = Math.cos(a), z = -Math.sin(a), y0 = top + high * from, y1 = y0 + high * tall, side = r * 0.24
    const on = (k: number, v: number, e: number): P3 => [u + c * r * k - z * side * e, v, w + z * r * k + c * side * e]
    s.flat([on(0.9, y0, 1), on(0.9, y0, -1), on(1.02, y1 * 0.7 + y0 * 0.3, -1), on(1.02, y1 * 0.7 + y0 * 0.3, 1)], what, true).flat([on(1.02, y1 * 0.7 + y0 * 0.3, 1), on(1.02, y1 * 0.7 + y0 * 0.3, -1), on(reach, y1, -0.5), on(reach, y1, 0.5)], what, true)
  }
  for (const e of [-1, 1]) s.tube([[u + e * r * 0.75, v1 - high * 0.42, w + r * 0.75], [u + e * r * 1.05, v1 - high * 0.2, w + r * 1.05], [u + e * r * 1.2, v1 - high * 0.26, w + r * 1.2]], [r * 0.09, r * 0.12, r * 0.14], what, 5)
}
/** A railing of thin iron bars from u0 to u1. */
export function grille(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, gap: number) {
  const n = Math.max(1, Math.round((u1 - u0) / gap / (small ? 2 : 1)))
  for (const v of [v0 + 0.06, v1]) s.box(u0, v - 0.025, w - 0.02, u1, v + 0.025, w + 0.02, IRON, 'lr')
  for (let i = 1; i < n; i++) { const u = u0 + ((u1 - u0) * i) / n; s.box(u - 0.011, v0, w - 0.011, u + 0.011, v1, w + 0.011, IRON, 'tbk') }
}
/** Turned posts under a rail of stone, between u0 and u1. */
export function balusters(s: Shape, u0: number, u1: number, v: number, w: number, high: number, what: Paint, gap = small ? 0.6 : 0.42, n = small ? 4 : 5) {
  const many = Math.max(1, Math.round((u1 - u0) / gap)), k = high - 0.34
  s.box(u0, v, w - 0.17, u1, v + 0.16, w + 0.17, what, 'lrb').box(u0, v + high - 0.18, w - 0.19, u1, v + high, w + 0.19, what, 'lr')
  for (let i = 0; i < many; i++) s.lathe([[0.075, 0], [0.045, 0.12], [0.1, 0.36], [0.05, 0.72], [0.075, 1]].map(([r, t]) => [r, v + 0.16 + t * k] as const), n, what, u0 + ((u1 - u0) * (i + 0.5)) / many, w)
}
export { arch, ring }
