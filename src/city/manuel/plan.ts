/** San Manuel y San Benito, built from 1902 to 1910 to plans of Fernando Arbós: a church after the manner of Byzantium. How high its parts go, what it is made of, the small pieces its walls, its dome and its tower share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before the tower. */
import { small } from '../../core/small'
import type { Opening } from '../almudena/body'
import { along, quad } from '../cortes/plan'
import { dragged } from '../cibeles/masonry'
import { fine } from '../encarnacion/plan'
import { run, slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { DARK, pane } from '../oriente/opera/plan'
import { paint, type Paint, type Shape } from '../shape'
import { inside, octagon } from '../stand'
import type { Spot } from '../thing'
import { DOME, FOOT, MANUEL } from './places'
export { along, fine, quad }

export const BASE = FOOT
export const { on, wall, sides } = inside(MANUEL, BASE)
/** How far down its foot is built: behind the church the ground falls. */
export const DOWN = -2.5
/** The granite foot of all its walls, the string over the doors, the cornice half way up, the main one, the leaves on it; the point of the cross over the dome. */
export const PLINTH = 1.15, LOWER = [6.6, 6.92] as const, MIDDLE = [9, 9.42] as const, CORNICE = [13.75, 14.5] as const, CREST = 15.4, CROWN = 41.9
/** The arm to the north-east: how far out its gable stands, its middle, half as wide, where the gable begins, its point. */
export const ARM = { u: 13.1, w: -25, half: 4.7, eaves: 14.3, tip: 17.7 }
/** The narrow windows in the sides, how far back from the front they lie. */
export const LANCETS = [-9.2, -11.25, -13.35]
/** The eight turrets round the dome: near its axis, and far from it. */
const NEAR = 6.2, FAR = 9.4
export const TURRETS: Spot[] = ([[NEAR, FAR], [FAR, NEAR], [FAR, -NEAR], [NEAR, -FAR], [-NEAR, -FAR], [-FAR, -NEAR], [-FAR, NEAR], [-NEAR, FAR]] as Spot[]).map(([u, w]) => [DOME[0] + u, DOME[1] + w])

/** Cream limestone, its light mouldings, what lies back in the shade; panels of white marble with lines of blue slate; the granite of the foot. */
export const STONE = lit(paint([0.595, 0.515, 0.375], 'stone', { rough: 0.84 })), SMOOTH = lit(paint([0.605, 0.53, 0.395], 'stone', { rough: 0.82 })), LIGHT = lit(paint([0.665, 0.6, 0.475], 'stone', { rough: 0.78 })), DEEP = lit(paint([0.4, 0.345, 0.255], 'stone', { rough: 0.88, shade: 0.3 }))
export const MARBLE = lit(paint([0.7, 0.7, 0.675], 'stone', { rough: 0.5 })), BLUE = lit(paint([0.16, 0.185, 0.225], 'plain', { rough: 0.55 })), ROSE = lit(paint([0.4, 0.24, 0.16], 'plain', { rough: 0.6 })), GRANITE = lit(paint([0.42, 0.4, 0.36], 'blocks', { rough: 0.84 }))
/** Copper painted red, brown and green where the rain has washed it; tiles of brown stone; grey zinc; iron, doors, the dark behind an opening. */
export const RED = lit(paint([0.2, 0.068, 0.046], 'plain', { rough: 0.55, metal: 0.15 })), RIB = lit(paint([0.235, 0.15, 0.095], 'plain', { rough: 0.55, metal: 0.15 })), PATINA = lit(paint([0.145, 0.142, 0.092], 'plain', { rough: 0.6, metal: 0.15 })), SEAM = lit(paint([0.11, 0.1, 0.066], 'plain', { rough: 0.6, metal: 0.15 }))
export const SPIRED = lit(paint([0.215, 0.115, 0.066], 'slate', { rough: 0.7 })), EDGE = lit(paint([0.13, 0.115, 0.078], 'plain', { rough: 0.65, metal: 0.1 })), TILE = paint([0.25, 0.125, 0.082], 'slate', { rough: 0.72 }), ZINC = paint([0.3, 0.315, 0.322], 'plain', { rough: 0.5, metal: 0.25 }), LAP = paint([0.215, 0.23, 0.238], 'plain', { rough: 0.5, metal: 0.25 }), DECK = paint([0.36, 0.34, 0.3], 'plain', { rough: 0.9 })
export const IRON = paint([0.018, 0.02, 0.021], 'plain', { rough: 0.45, metal: 0.35 }), WOOD = paint([0.085, 0.043, 0.024], 'plain', { rough: 0.55 }), BLACK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 }), BRONZE = paint([0.1, 0.085, 0.05], 'plain', { rough: 0.45, metal: 0.55 })

/** A window or a door with a pointed head: its middle, half as wide, its sill, where the point begins, how much that rises. */
export interface Lancet { c: number; half: number; sill: number; from: number; rise: number }
export const pointed = ({ c, half, sill, from, rise }: Lancet): Opening => { const r = (half * half + rise * rise) / (2 * half); return { c, half, low: () => sill, high: (x) => from + Math.sqrt(Math.max(r * r - (Math.abs(x) + r - half) ** 2, 0)) } }
/** One as much wider all round. */
export const wider = (l: Lancet, by: number): Lancet => ({ ...l, half: l.half + by, rise: l.rise + by * 1.35 })
/** Its edge from the left foot over the point to the right one; legs: with its upright sides. */
export function edge(l: Lancet, n: number, legs = true): Spot[] { const o = pointed(l), arc = Array.from({ length: n + 1 }, (_, i): Spot => { const x = -Math.cos((i / n) * Math.PI) * l.half; return [l.c + x, i % n ? o.high(x) : l.from] }); return legs ? [[l.c - l.half, l.sill], ...arc, [l.c + l.half, l.sill]] : arc }
/** A moulding along such an edge: so wide, from one depth out to another. */
export const hood = (s: Shape, line: Spot[], wide: number, w0: number, w1: number, what: Paint = LIGHT, ends = false) => dragged(s, line, small ? [[0, w0], [0, w1], [wide, w1 - 0.02], [wide, w0]] : [[0, w0], [0, w1 - 0.04], [wide * 0.22, w1], [wide * 0.6, w1], [wide * 0.72, w1 - 0.05], [wide, w1 - 0.07], [wide, w0]], what, ends)

/** A wall from u0 to u1 that ends above in any line, with an opening in it or without, and the sides of that, so deep. An opening that begins at -Infinity is open below. */
export function risen(s: Shape, u0: number, u1: number, v0: number, top: (u: number) => number, w: number, what: Paint, o?: Opening, deep = 0.4, within: Paint = DEEP, n = small ? 10 : 22, at: number[] = []) {
  const even = Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n), k = small ? 6 : 12, own = o ? Array.from({ length: k + 1 }, (_, i) => o.c - Math.cos((i / k) * Math.PI) * o.half) : []
  const us = [...even.filter((u) => !o || Math.abs(u - o.c) > o.half + 0.03), u0, u1, ...own, ...at].sort((a, b) => a - b).filter((u, i, all) => !i || u - all[i - 1] > 1e-4), back = w - deep
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]], [ta, tb] = [top(a + 1e-5), top(b - 1e-5)]
    if (!o || Math.abs((a + b) / 2 - o.c) > o.half) { s.flat([[a, v0, w], [b, v0, w], [b, tb, w], [a, ta, w]], what); continue }
    const [x, y] = [a - o.c, b - o.c], [la, lb, ha, hb] = [o.low(x), o.low(y), o.high(x), o.high(y)]
    if (la > v0 + 1e-3) s.flat([[a, v0, w], [b, v0, w], [b, lb, w], [a, la, w]], what)
    s.flat([[a, ha, w], [b, hb, w], [b, tb, w], [a, ta, w]], what).flat([[a, ha, back], [b, hb, back], [b, hb, w], [a, ha, w]], within); if (la > -Infinity) s.flat([[a, la, w], [b, lb, w], [b, lb, back], [a, la, back]], within)
  }
  if (!o) return
  const [l, h] = [Math.max(o.low(o.half), v0), o.high(o.half)]; if (h - l < 1e-3) return
  s.flat([[o.c - o.half, l, w], [o.c - o.half, l, back], [o.c - o.half, h, back], [o.c - o.half, h, w]], within).flat([[o.c + o.half, l, back], [o.c + o.half, l, w], [o.c + o.half, h, w], [o.c + o.half, h, back]], within)
}
/** What fills a narrow window: dark panes, a bar up the middle and some across. */
export function glass(s: Shape, l: Lancet, w: number, seed = DARK, bars = 0.6) {
  const top = l.from + l.rise; pane(s, [l.c - l.half - 0.04, l.c + l.half + 0.04, l.sill - 0.04, top + 0.04], w, seed); if (small) return
  if (l.half > 0.3) s.box(l.c - 0.02, l.sill, w, l.c + 0.02, top, w + 0.04, IRON, 'ktb'); along(l.sill, l.from + l.rise * 0.4, bars, (v) => s.box(l.c - l.half, v - 0.015, w, l.c + l.half, v + 0.015, w + 0.035, IRON, 'klrtb'))
}
/** A narrow pointed window: its stretch of wall, its panes, a moulding round it, a sill. */
export function lancet(s: Shape, u0: number, u1: number, v0: number, v1: number, l: Lancet, seed = DARK, deep = 0.34) {
  risen(s, u0, u1, v0, () => v1, 0, STONE, pointed(l), deep, DEEP, 2); glass(s, l, -deep, seed)
  hood(s, edge(l, small ? 4 : 10), 0.17, 0, 0.1); s.box(l.c - l.half - 0.24, l.sill - 0.16, 0, l.c + l.half + 0.24, l.sill, 0.17, LIGHT, 'k')
}
/** What fills a great window: two lights with pointed heads, a round with four leaves over them, iron across the panes. */
export function twins(s: Shape, l: Lancet, w: number, seed = DARK) {
  const t = 0.055, half = l.half / 2, line = (o: Lancet) => edge(o, small ? 4 : 8, false), bar: Spot[] = [[-t, w], [-t, w + 0.14], [t, w + 0.14], [t, w]]
  glass(s, { ...l, half: l.half }, w, seed, 0.52); s.box(l.c - t, l.sill, w, l.c + t, l.from - 0.2, w + 0.16, LIGHT, 'ktb')
  for (const e of [-1, 1]) dragged(s, line({ c: l.c + e * half, half: half - 0.02, sill: l.sill, from: l.from - 0.25, rise: half * 1.5 }), bar, LIGHT, false)
  const r = l.half * 0.42, v = l.from + l.rise * 0.5; round(s, l.c, v, r, t * 0.9, w + 0.02, w + 0.15, LIGHT); if (!small) for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; round(s, l.c + Math.cos(a) * r * 0.46, v + Math.sin(a) * r * 0.46, r * 0.42, 0.022, w + 0.02, w + 0.1, LIGHT, 8) }
  dragged(s, edge(l, small ? 5 : 12), [[-0.09, w], [-0.09, w + 0.14], [0, w + 0.14], [0, w]], LIGHT, false)
}
/** A ring that stands out from the wall. */
export function round(s: Shape, c: number, v: number, r: number, t: number, w0: number, w1: number, what: Paint, n = 16) { const many = small ? 8 : n; dragged(s, Array.from({ length: many + 1 }, (_, i): Spot => { const a = Math.PI - (i / many) * Math.PI * 2; return [c + Math.cos(a) * r, v + Math.sin(a) * r] }), [[-t, w0], [-t, w1], [t, w1], [t, w0]], what, false) }

/** A line laid into the wall from one place to another, so thick. */
export const laid = (s: Shape, [a, v]: Spot, [b, y]: Spot, t: number, w: number, what: Paint) => { const l = Math.hypot(b - a, y - v) || 1, p = (-(y - v) / l) * t * 0.5, q = ((b - a) / l) * t * 0.5; s.flat([[a - p, v - q, w], [b - p, y - q, w], [b + p, y + q, w], [a + p, v + q, w]], what) }
/** Lines round an outline. */
export const ringed = (s: Shape, line: Spot[], t: number, w: number, what: Paint = BLUE) => line.forEach((p, i) => laid(s, p, line[(i + 1) % line.length], t, w, what))
/** A panel of marble with a line of slate round it. */
export function panel(s: Shape, u0: number, u1: number, v0: number, v1: number, w = 0) { quad(s, u0, u1, v0, v1, w + 0.018, MARBLE); const k = Math.min(0.11, (u1 - u0) * 0.16); if (!small || u1 - u0 > 0.6) ringed(s, [[u0 + k, v0 + k], [u1 - k, v0 + k], [u1 - k, v1 - k], [u0 + k, v1 - k]], 0.035, w + 0.032) }
/** A star of eight points: one square over another, a flower in the middle. */
export function star(s: Shape, c: number, v: number, r: number, w = 0) {
  const four = (from: number): Spot[] => Array.from({ length: 4 }, (_, k) => { const a = from + (k * Math.PI) / 2; return [c + Math.cos(a) * r, v + Math.sin(a) * r] }), t = r * 0.11
  ringed(s, four(0), t, w + 0.036); if (small) return; ringed(s, four(Math.PI / 4), t, w + 0.04)
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; laid(s, [c + Math.cos(a) * r * 0.1, v + Math.sin(a) * r * 0.1], [c + Math.cos(a) * r * 0.5, v + Math.sin(a) * r * 0.5], r * 0.13, w + 0.034, k % 2 ? ROSE : BLUE) }
}
/** A panel with such stars in a row. */
export function starred(s: Shape, u0: number, u1: number, v0: number, v1: number, n = 1, w = 0) { panel(s, u0, u1, v0, v1, w); const r = Math.min((v1 - v0) * 0.36, ((u1 - u0) / n) * 0.42); for (let i = 0; i < n; i++) star(s, u0 + ((u1 - u0) * (i + 0.5)) / n, (v0 + v1) / 2, r, w) }

/** A long field with points at both ends, upright or lying. */
const lozenge = (s: Shape, u0: number, u1: number, v0: number, v1: number, w = 0) => { const up = v1 - v0 > u1 - u0, k = Math.min(v1 - v0, u1 - u0) / 2, c = (u0 + u1) / 2, m = (v0 + v1) / 2; ringed(s, up ? [[c, v0], [u1, v0 + k], [u1, v1 - k], [c, v1], [u0, v1 - k], [u0, v0 + k]] : [[u0, m], [u0 + k, v0], [u1 - k, v0], [u1, m], [u1 - k, v1], [u0 + k, v1]], 0.03, w + 0.034) }
/** An upright panel: a star above, a long field under it. */
export function tall(s: Shape, u0: number, u1: number, v0: number, v1: number) { const wide = u1 - u0, r = wide * 0.34; panel(s, u0, u1, v0, v1); star(s, (u0 + u1) / 2, v1 - wide * 0.56, r); if (!small) lozenge(s, u0 + wide * 0.24, u1 - wide * 0.24, v0 + wide * 0.26, v1 - wide * 1.08) }
/** A band of marble along the wall: squares with stars, long fields between them. */
export function frieze(s: Shape, u0: number, u1: number, v0: number, v1: number) { const high = v1 - v0, n = Math.max(1, Math.round((u1 - u0) / (high * 1.12))), step = (u1 - u0) / n, from = n % 2 ? 0 : 1; for (let i = 0; i < n; i++) { const a = u0 + i * step + 0.07, b = a + step - 0.14; if (i % 2 === from) starred(s, a, b, v0, v1); else { panel(s, a, b, v0, v1); if (!small) { lozenge(s, a + 0.24, b - 0.24, v0 + high * 0.3, v1 - high * 0.3); star(s, (a + b) / 2, (v0 + v1) / 2, high * 0.1) } } } }

/** A ledge that comes forward in steps. */
export const brim = ([v0, v1]: readonly [number, number], out: number, back = 0): Spot[] => { const h = v1 - v0; return small ? [[0, v0], [out * 0.35, v0 + h * 0.3], [out, v0 + h * 0.66], [out, v0 + h * 0.96], [-back, v1]] : [[0, v0], [out * 0.16, v0], [out * 0.2, v0 + h * 0.2], [out * 0.55, v0 + h * 0.42], [out * 0.6, v0 + h * 0.58], [out * 0.92, v0 + h * 0.72], [out, v0 + h * 0.76], [out, v0 + h * 0.95], [-back, v1]] }
/** Little blocks under a ledge, a small arch from one to the next. */
export function corbels(s: Shape, u0: number, u1: number, v: number, high: number, out: number, gap = 0.44) { if (small || u1 - u0 < 0.3) return; along(u0, u1, gap, (u) => { const k = gap * 0.2; s.box(u - k, v, 0, u + k, v + high, out, LIGHT, 'kt').box(u - k * 0.7, v - high * 0.45, 0, u + k * 0.7, v, out * 0.55, LIGHT, 'kt') }) }
const LEAF: Spot[] = [[-0.3, 0], [0.3, 0], [0.37, 0.24], [0.2, 0.42], [0.33, 0.66], [0.13, 0.74], [0, 1], [-0.13, 0.74], [-0.33, 0.66], [-0.2, 0.42], [-0.37, 0.24]]
/** A leaf of stone that stands on a ledge: in the middle at u, so wide, so high. */
export const leaf = (s: Shape, u: number, v: number, wide: number, high: number, w0: number, w1: number, what: Paint = LIGHT, skip = '') => { if (small) { s.flat([[u - wide * 0.36, v, w1], [u + wide * 0.36, v, w1], [u + wide * 0.3, v + high * 0.6, w1], [u, v + high, w1], [u - wide * 0.3, v + high * 0.6, w1]], what, true); return } slab(s, LEAF.map(([a, b]): Spot => [u + a * wide, v + b * high]), w0, w1, what, false, skip) }
/** The low wall on the ledges with a row of leaves on it, along the wall from u0 to u1. */
export function crest(s: Shape, u0: number, u1: number, v: number, top: number, w = -0.12, gap = 0.46, wide = 0.2) { const low = v + (top - v) * 0.42; s.box(u0, v, w - wide, u1, low, w, LIGHT, 'b'); along(u0, u1, gap, (u) => leaf(s, u, low - 0.01, gap * 0.94, top - low, w - wide * 0.75, w - wide * 0.25), 1.6) }
/** A point of stone with a leafy knob, on a little square foot. */
export function pinnacle(s: Shape, u: number, v: number, w: number, high: number, r: number, what: Paint = LIGHT) { s.box(u - r, v, w - r, u + r, v + high * 0.34, w + r, what, 'b').lathe([[r * 1.25, v + high * 0.34], [r * 1.25, v + high * 0.42], [r * 0.7, v + high * 0.5], [r * 0.95, v + high * 0.64], [r * 0.5, v + high * 0.78], [r * 0.55, v + high * 0.86], [0, v + high]], small ? 5 : 8, what, u, w) }
/** A cross of stone with arms that widen. */
export function crossed(s: Shape, u: number, v: number, w: number, high: number, deep: number, what: Paint = LIGHT) { const k = high / 2.5, c = v + high * 0.62, arm = (p: number, q: number): Spot[] => [[-0.13, 0.1], [-0.3, 0.86], [0.3, 0.86], [0.13, 0.1]].map(([a, b]): Spot => [u + (a * q + b * p) * k, c + (b * q - a * p) * k]); for (const [p, q] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) slab(s, arm(p, q).reverse(), w - deep / 2, w + deep / 2, what); s.box(u - 0.14 * k, v, w - deep / 2, u + 0.14 * k, c, w + deep / 2, what, 'bt'); round(s, u, c, 0.55 * k, 0.07 * k, w - deep * 0.35, w + deep * 0.35, what) }

/** The round of eight flat sides about the place where one stands: its section from below upwards, metres out from a side. */
export const eightfold = (s: Shape, r: number, form: readonly (readonly [number, number])[], what: Paint) => run(s, octagon(r), form, what)
