/** The church of the nuns of the order of Calatrava, built from 1670 to 1678; its front was dressed in red plaster and carved clay by Juan de Madrazo y Kuntz in 1858. How high its parts go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before the great door. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { along } from '../armeria/iron'
import { Carver } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
export { fine }
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { moulding } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import { CALATRAVAS, FOOT } from './places'

export const BASE = FOOT
export const { on, wall, eight } = inside(CALATRAVAS, BASE)
/** Half as wide as the gabled front, from where to where the whole of it runs; the foot of granite, the band between the floors, the frieze and the cornice of the lower front, the string under the round window, the upper frieze and cornice, the point of the gable, the top of the cross. */
export const HALF = 6.15, FROM = -14, TO = 22.9
export const PLINTH = 0.85, BAND = [5.55, 6] as const, FRIEZE = 8.9, CORNICE = [9.32, 9.84] as const, STRING = [10.68, 10.9] as const, UPPER = 14.35, TOP = [14.85, 15.4] as const, TIP = 19.4, CROSS = 21.9
/** How far the gabled front stands before the wings. */
export const STEP = 0.14

/** Red plaster, scored like blocks, plain, and stamped with rings in the lower floor; the carved clay; granite, light on corners and dark on ledges; the cream plaster of the dome with its salmon fields. */
export const RED = lit(paint([0.375, 0.128, 0.106], 'blocks', { rough: 0.88 })), EVEN = lit(paint([0.4, 0.136, 0.112], 'stone', { rough: 0.88 })), STAMP = lit(paint([0.27, 0.083, 0.068], 'plain', { rough: 0.9 }))
export const CLAY = lit(paint([0.47, 0.365, 0.255], 'stone', { rough: 0.84 })), PALER = lit(paint([0.55, 0.44, 0.32], 'plain', { rough: 0.84 })), SHADED = lit(paint([0.33, 0.25, 0.175], 'plain', { rough: 0.9, shade: 0.35 }))
export const GRANITE = lit(paint([0.31, 0.303, 0.28], 'stone', { rough: 0.84 })), FOOTING = lit(paint([0.285, 0.278, 0.257], 'blocks', { rough: 0.86 })), DARKER = lit(paint([0.2, 0.192, 0.176], 'stone', { rough: 0.86 })), GAP = lit(paint([0.17, 0.162, 0.148], 'plain', { rough: 0.9 }))
export const CREAM = lit(paint([0.69, 0.615, 0.5], 'plain', { rough: 0.86 })), CREAMY = lit(paint([0.62, 0.55, 0.445], 'stone', { rough: 0.85 })), SALMON = lit(paint([0.57, 0.25, 0.17], 'plain', { rough: 0.88 }))
export const DOOR = lit(paint([0.052, 0.032, 0.022], 'plain', { rough: 0.55 })), WORN = lit(paint([0.42, 0.37, 0.3], 'stone', { rough: 0.9 })), IRON = paint([0.016, 0.018, 0.018], 'plain', { rough: 0.45, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.7 })
export const SLATE = paint([0.115, 0.122, 0.13], 'slate', { rough: 0.72 }), LEAD = paint([0.165, 0.175, 0.185], 'plain', { rough: 0.6, metal: 0.2 }), GILT = lit(paint([0.5, 0.34, 0.1], 'plain', { rough: 0.35, metal: 0.8 }))

/** The plain walls to the yards behind. */
export const YARD = paint([0.47, 0.385, 0.29], 'plain', { rough: 0.92 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1, turn = 0) => { carved.put(s, name, u, v, w, size); if (turn) carved.list[carved.list.length - 1].turn += turn }
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block against the wall, or from so far before it. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = CLAY, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)

/** Blocks of granite up a corner, long and short by turns: to which side they reach into the wall. */
export function quoins(s: Shape, u: number, side: 1 | -1, v0: number, v1: number, out = 0.09) {
  const n = Math.max(1, Math.round((v1 - v0) / 0.52)), h = (v1 - v0) / n; block(s, u, u + side * 0.62, v0, v1, out * 0.5, GAP)
  for (let i = 0; i < n; i++) block(s, u, u + side * (i % 2 ? 0.62 : 0.98), v0 + i * h + 0.02, v0 + (i + 1) * h - 0.02, out, GRANITE)
}
type Ends = { l?: number; r?: number; ends?: string; out?: number; gap?: readonly [number, number] }
/** The cornice of dark granite; l and r carry it round a corner. */
export function brow(s: Shape, u0: number, u1: number, [v0, v1]: readonly [number, number], w = 0, { l = 0, r = 0, ends = 'lr', out = 0.55 }: Ends = {}) {
  const h = v1 - v0
  moulding(s, u0, u1, [[w, v0 - 0.02], [w + 0.12, v0], [w + 0.16, v0 + h * 0.3], [w + out * 0.72, v0 + h * 0.42], [w + out * 0.74, v0 + h * 0.62], [w + out * 0.92, v0 + h * 0.7], [w + out, v0 + h * 0.96], [w, v1 + 0.04]], DARKER, l, r, ends)
}
/** That cornice over a frieze of clay with a flower between every two brackets, which leaves out what stands up into it. */
export function crowned(s: Shape, u0: number, u1: number, frieze: number, [v0, v1]: readonly [number, number], how: Ends = {}) {
  const { l = 0, r = 0, ends = 'lr', gap } = how; brow(s, u0, u1, [v0, v1], 0, how)
  for (const [a, b] of gap ? [[u0, gap[0]], [gap[1], u1]] : [[u0, u1]]) {
    moulding(s, a, b, [[0, frieze - 0.14], [0.1, frieze - 0.12], [0.13, frieze - 0.02], [0, frieze]], DARKER, a === u0 ? l : 0, b === u1 ? r : 0, ends); quad(s, a - 0.03 * l, b + 0.03 * r, frieze, v0, 0.03, PALER)
    const n = Math.max(1, Math.round((b - a) / (small ? 0.92 : 0.46))), d = (b - a) / n, m = (frieze + v0) / 2, k = Math.min((v0 - frieze) * 0.36, 0.17)
    for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * d; if (i % 2) block(s, u - 0.08, u + 0.08, frieze + 0.03, v0 - 0.02, 0.13, CLAY, 'k'); else boss(s, u, m, 0.03, k, CLAY) }
  }
}
/** A flower as flat as a coin with a knob in it. */
export function boss(s: Shape, u: number, v: number, w: number, r: number, what: Paint = CLAY) {
  const n = small ? 5 : 8, ring = (k: number, out: number): P3[] => Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2 + 0.2; return [u + Math.cos(a) * r * k, v + Math.sin(a) * r * k, w + out] }), [a, b] = [ring(1, 0), ring(0.55, r * 0.42)]
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; s.flat([a[i], a[j], b[j], b[i]], what) } s.flat(b, what)
}
/** A flat pillar of clay with a carved strip in it, foot and head. */
export function pillar(s: Shape, u: number, v0: number, v1: number, half = 0.2, w = 0, what: Paint = CLAY) {
  block(s, u - half, u + half, v0, v1, w + 0.11, what, 'k', w); block(s, u - half - 0.06, u + half + 0.06, v0, v0 + 0.26, w + 0.17, what, 'k', w); block(s, u - half - 0.03, u + half + 0.03, v0 + 0.26, v0 + 0.36, w + 0.145, what, 'k', w)
  // Its head: two rows of leaves under a slab.
  const h = 0.5; block(s, u - half - 0.03, u + half + 0.03, v1 - h, v1 - h + 0.06, w + 0.15, what, 'k', w); block(s, u - half - 0.08, u + half + 0.08, v1 - 0.1, v1, w + 0.21, what, 'k', w)
  if (small) return
  quad(s, u - half * 0.62, u + half * 0.62, v0 + 0.5, v1 - h - 0.1, w + 0.113, SHADED)
  for (let v = v0 + 0.62, i = 0; v < v1 - h - 0.3; v += 0.25, i++) if (i % 5 === 2) boss(s, u, v + 0.1, w + 0.115, half * 0.5, PALER); else sprig(s, u, v, w + 0.115, half * 0.55)
  for (const [y, k, m] of [[v1 - h + 0.06, 0.18, 3], [v1 - h + 0.2, 0.22, 2]] as const) for (let i = 0; i < m; i++) { const c = u + ((i + 0.5) / m - 0.5) * half * 2; s.flat([[c - half * 0.32, y, w + 0.12], [c + half * 0.32, y, w + 0.12], [c + half * 0.26, y + k, w + 0.2], [c, y + k * 1.12, w + 0.215], [c - half * 0.26, y + k, w + 0.2]], what) }
}
/** Two leaves that bend out from a stalk, a bud over them. */
export function sprig(s: Shape, u: number, v: number, w: number, k: number, what: Paint = PALER) {
  for (const e of [-1, 1]) { const p: P3[] = [[u + e * k * 0.08, v, w], [u + e * k * 0.8, v + k * 0.35, w + 0.02], [u + e * k, v + k * 1.15, w + 0.006], [u + e * k * 0.34, v + k * 0.8, w + 0.025]]; s.flat(e > 0 ? p : p.reverse(), what) }
  s.flat([[u, v + k * 0.9, w], [u + k * 0.3, v + k * 1.45, w + 0.03], [u, v + k * 2.1, w], [u - k * 0.3, v + k * 1.45, w + 0.03]], what)
}
/** A round shield flat on the wall, the cross of the order on it. */
export function medal(s: Shape, u: number, v: number, r: number, w = 0) {
  s.flat(Array.from({ length: fine(20) }, (_, i): P3 => { const a = (i / fine(20)) * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r, w + 0.03] }), PALER); hoop(s, u, v, r * 0.86, w, r * 0.28, 0.1, CLAY, true, fine(24))
  for (const [x, y] of [[1, 0], [0, 1]]) s.box(u - r * (x ? 0.62 : 0.1), v - r * (y ? 0.62 : 0.1), w + 0.02, u + r * (x ? 0.62 : 0.1), v + r * (y ? 0.62 : 0.1), w + 0.06, STAMP, 'k')
  if (!small) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const e of [-1, 1]) boss(s, u + x * r * 0.5 + y * e * r * 0.2, v + y * r * 0.5 + x * e * r * 0.2, w + 0.045, r * 0.12, STAMP)
}
/** The fan of a shell in the head of a niche: ribs from its hinge to the rim, half a round over c. */
export function shell(s: Shape, c: number, v: number, r: number, front: number, back: number, what: Paint = CLAY) {
  const n = small ? 7 : 13, at = (i: number, k: number, w: number): P3 => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * r * k, v + Math.sin(a) * r * k, w] }
  for (let i = 0; i < n; i++) { const deep = i % 2 ? 0.05 : -0.02; s.flat([at(i, 0.1, back), at(i + 1, 0.1, back), at(i + 1, 0.72, back + (front - back) * 0.35 + deep), at(i, 0.72, back + (front - back) * 0.35 - deep)].reverse(), what, true).flat([at(i, 0.72, back + (front - back) * 0.35 - deep), at(i + 1, 0.72, back + (front - back) * 0.35 + deep), at(i + 1, 1, front), at(i, 1, front)].reverse(), what, true) }
}
/** A niche hollowed out of the wall under a shell: half as wide, from its floor to where the round begins. The wall about it is left out by whoever builds that. */
export function niche(s: Shape, c: number, half: number, v0: number, v1: number, w: number, deep: number, what: Paint = PALER) {
  const n = fine(10), curve = along(n, (t): P3 => { const a = Math.PI * (1 - t); return [c + Math.cos(a) * half, 0, w - Math.sin(a) * deep] })
  for (let i = 0; i < n; i++) { const [a, , p] = curve[i], [b, , q] = curve[i + 1]; s.flat([[a, v0, p], [b, v0, q], [b, v1, q], [a, v1, p]], what) }
  s.flat([[c - half, v0, w], [c + half, v0, w], ...[...curve].reverse().slice(1, -1).map(([a, , p]): P3 => [a, v0, p])], what)
  // Half a dome over it.
  const m = fine(6); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = (i_: number, j_: number): P3 => { const a = Math.PI * (1 - i_ / n), b = (j_ / m) * Math.PI * 0.5; return [c + Math.cos(a) * half * Math.cos(b), v1 + Math.sin(b) * half, w - Math.sin(a) * Math.cos(b) * deep] }; s.flat([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], i % 2 && !small ? SHADED : what) }
}
/** The wall about a round opening: [middle, half as wide, where its round begins] in the field u0..u1, v0..v1. */
export function round(s: Shape, u0: number, u1: number, v0: number, v1: number, c: number, r: number, from: number, foot: number, w: number, what: Paint) {
  const n = fine(16), arc = along(n, (t): P3 => { const a = Math.PI * (1 - t); return [c + Math.cos(a) * r, from + Math.sin(a) * r, w] })
  quad(s, u0, c - r, v0, v1, w, what); quad(s, c + r, u1, v0, v1, w, what); if (foot > v0) quad(s, c - r, c + r, v0, foot, w, what)
  for (let i = 0; i < n; i++) s.flat([arc[i], arc[i + 1], [arc[i + 1][0], v1, w], [arc[i][0], v1, w]], what)
}
/** The soffit of a round arch, so deep into the wall. */
export function soffit(s: Shape, c: number, r: number, from: number, w: number, deep: number, what: Paint) {
  const n = fine(16), at = (i: number, d: number): P3 => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * r, from + Math.sin(a) * r, w - d] }
  for (let i = 0; i < n; i++) s.flat([at(i, 0), at(i, deep), at(i + 1, deep), at(i + 1, 0)], what)
}
/** A half round panel over c. */
export const lunette = (s: Shape, c: number, r: number, from: number, w: number, what: Paint) => { const n = fine(16); return s.flat(Array.from({ length: n + 1 }, (_, i): P3 => { const a = (i / n) * Math.PI; return [c + Math.cos(a) * r, from + Math.sin(a) * r, w] }), what) }
/** What the weather left of a carving in a round field: standing figures, clouds under them, k times a metre high. */
export function worn(s: Shape, c: number, r: number, from: number, w: number, k: number) {
  lunette(s, c, r, from, w - 0.03, WORN)
  for (const [u, high, thick] of [[0, 0.98, 0.16], [-0.46, 0.78, 0.13], [0.47, 0.76, 0.13], [-0.85, 0.5, 0.1], [0.86, 0.5, 0.1]] as const) s.lathe([[thick, 0], [thick * 1.1, high * 0.3], [thick * 0.8, high * 0.62], [thick * 0.95, high * 0.74], [thick * 0.4, high * 0.8], [thick * 0.5, high * 0.88], [0, high]].map(([a, y]) => [a * k, from + 0.06 + y * k] as const), 7, WORN, c + u * k, w)
}
/** A little tower of rings and bowls on a square foot, as they stand on every corner of its roofs, k times a metre and a half high. */
export function pinnacle(s: Shape, u: number, v: number, w: number, k: number, what: Paint) {
  block(s, u - 0.34 * k, u + 0.34 * k, v, v + 0.26 * k, w + 0.34 * k, what, 'b', w - 0.34 * k)
  s.lathe(([[0.27, 0.26], [0.3, 0.34], [0.2, 0.42], [0.33, 0.6], [0.36, 0.74], [0.24, 0.92], [0.18, 0.96], [0.3, 1.02], [0.3, 1.08], [0.14, 1.13], [0.24, 1.2], [0.24, 1.26], [0.11, 1.31], [0.17, 1.38], [0.15, 1.45], [0, 1.52]] as const).filter((_, i) => !small || i % 2 === 0 || i === 15).map(([r, y]) => [r * k, v + y * k] as const), small ? 6 : 12, what, u, w)
}
/** The granite foot of a wall down to the street, with a bevel on it, open where a door is. */
export function footing(s: Shape, u0: number, u1: number, low: number, doors: number[][] = [], out = 0.1) {
  const cuts = [u0, ...doors.flat(), u1]
  for (let i = 0; i < cuts.length; i += 2) { const [a, b] = [cuts[i], cuts[i + 1]]; s.box(a, low, 0, b, PLINTH - 0.07, out, FOOTING, 'kbt'); moulding(s, a, b, [[out, PLINTH - 0.07], [out + 0.03, PLINTH - 0.07], [out + 0.03, PLINTH - 0.02], [0, PLINTH + 0.05]], GRANITE) }
}
/** A string of granite along the wall. */
export const string = (s: Shape, u0: number, u1: number, [v0, v1]: readonly [number, number], out = 0.14) => moulding(s, u0, u1, [[0, v0], [out * 0.5, v0 + 0.02], [out * 0.6, v0 + (v1 - v0) * 0.55], [out, v0 + (v1 - v0) * 0.68], [out, v1 - 0.03], [0, v1]], DARKER)
