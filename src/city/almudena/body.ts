/** What rises behind the front of the cathedral: the nave with its round windows between great curved props, the arms of the cross with a gable at each end, the choir, and all round them the low aisles and chapels. Ochre stone under roofs of slate. */
import { small } from '../../core/small'
import { along, here } from '../armeria/iron'
import { edged } from '../armeria/walls'
import { dragged } from '../cibeles/masonry'
import { lid, slab } from '../espana/mould'
import { framed, pane, reveal } from '../oriente/opera/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { BRONZE, carved, DARK, FLOOR, FRONT, GREY, IRON, LEAD, PALE, PLAIN, plinth, quad, scenes, SHADOW, SLATE, WARM, WARMER } from './plan'
import { cross } from './towers'

/** The high walls: from where they rise over the low roofs, the middle of their round windows, their cornice; the ridge. Half as wide as the nave. The low roofs, from the wall they lean on down to the outer one. */
export const LOW = 13, EYE = 21.4, EAVES = 26.2, TOP = 27.8, RIDGE = 31.9, NAVE = 6.85, LEAN = 14.9, SKIRT = 12.6
/** The middle of the cross; half as wide as the square under the dome. */
export const CROSS = { w: 110.9, half: 13.7 }
const START = FRONT + 7, NORTH = 104.2, SOUTH = 117.8, EAST = 34, WEST = -35.8

/** The wall from one corner to the next, left to right as one sees it from outside: what follows is built on it. Gives back how long it is. */
export function facade(s: Shape, a: Spot, b: Spot, y = FLOOR) { here(s, ...a, y, Math.atan2(b[1] - a[1], b[0] - a[0])); return Math.hypot(b[0] - a[0], b[1] - a[1]) }
/** An opening with a curved edge: its middle, half as wide, and how low and how high it reaches so far from the middle. */
export interface Opening { c: number; half: number; low: (x: number) => number; high: (x: number) => number }
export const disc = (c: number, v: number, r: number): Opening => ({ c, half: r, low: (x) => v - Math.sqrt(Math.max(r * r - x * x, 0)), high: (x) => v + Math.sqrt(Math.max(r * r - x * x, 0)) })
export const arched = (c: number, r: number, foot: number, from: number): Opening => ({ c, half: r, low: () => foot, high: (x) => from + Math.sqrt(Math.max(r * r - x * x, 0)) })
/** A stretch of wall with such an opening in it, and the sides of the opening, so deep. */
export function cell(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, { c, half, low, high }: Opening, deep: number, what: Paint, inside: Paint, n = small ? 8 : 16) {
  const xs = along(n, (t) => -Math.cos(t * Math.PI) * half), back = w - deep
  quad(s, u0, c - half, v0, v1, w, what); quad(s, c + half, u1, v0, v1, w, what)
  for (let i = 0; i < n; i++) {
    const [a, b] = [c + xs[i], c + xs[i + 1]], [la, lb, ha, hb] = [low(xs[i]), low(xs[i + 1]), high(xs[i]), high(xs[i + 1])]
    s.flat([[a, v0, w], [b, v0, w], [b, lb, w], [a, la, w]], what).flat([[a, ha, w], [b, hb, w], [b, v1, w], [a, v1, w]], what)
    s.flat([[a, la, w], [b, lb, w], [b, lb, back], [a, la, back]], inside).flat([[a, ha, back], [b, hb, back], [b, hb, w], [a, ha, w]], inside)
  }
  const [l, h] = [low(half), high(half)]; if (h - l > 0.01) s.flat([[c - half, l, w], [c - half, l, back], [c - half, h, back], [c - half, h, w]], inside).flat([[c + half, l, back], [c + half, l, w], [c + half, h, w], [c + half, h, back]], inside)
}
/** A moulding round a round opening, over it or all about it. */
export function hoop(s: Shape, c: number, v: number, r: number, w: number, wide: number, out: number, what: Paint, full = true, n = small ? 12 : 24) {
  const line = along(full ? n : n / 2, (t): Spot => { const a = Math.PI - t * Math.PI * (full ? 2 : 1); return [c + Math.cos(a) * r, v + Math.sin(a) * r] })
  dragged(s, line, [[0, w - 0.01], [0, w + out * 0.7], [wide * 0.3, w + out], [wide * 0.75, w + out], [wide, w]], what, !full)
}
/** Lead between panes in the pattern of a honeycomb, as far as a round of radius r reaches. */
function comb(s: Shape, c: number, v: number, r: number, w: number) {
  const k = r / 2.9, seen = new Set<string>(), line = 0.045
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    const x = k * Math.sqrt(3) * (i + j / 2), y = k * 1.5 * j
    for (let e = 0; e < 6; e++) {
      const at = (q: number): Spot => { const a = (q * Math.PI) / 3 + Math.PI / 6; return [x + Math.cos(a) * k, y + Math.sin(a) * k] }, a = at(e), b = at(e + 1), id = `${((a[0] + b[0]) * 50).toFixed(0)} ${((a[1] + b[1]) * 50).toFixed(0)}`
      if (seen.has(id) || Math.min(Math.hypot(...a), Math.hypot(...b)) > r) continue
      seen.add(id); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (-(b[1] - a[1]) / l) * line, q = ((b[0] - a[0]) / l) * line
      s.flat([[c + a[0] - p, v + a[1] - q, w], [c + b[0] - p, v + b[1] - q, w], [c + b[0] + p, v + b[1] + q, w], [c + a[0] + p, v + a[1] + q, w]], LEAD)
    }
  }
}
/** One of the great round windows, in its stretch of the high wall. */
function eye(s: Shape, u0: number, u1: number, c: number, r: number, own: number, what: Paint) {
  cell(s, u0, u1, LOW, EAVES, 0, disc(c, EYE, r), 0.55, what, WARMER)
  pane(s, [c - r - 0.1, c + r + 0.1, EYE - r - 0.1, EYE + r + 0.1], -0.55, own); if (!small) comb(s, c, EYE, r, -0.5); hoop(s, c, EYE, r, 0, 0.36, 0.14, WARMER)
}
/** A small vase of stone with a point. */
export const finial = (s: Shape, u: number, v: number, w: number, k = 1, what = PALE) => s.lathe([[0.3, 0], [0.32, 0.14], [0.13, 0.24], [0.12, 0.36], [0.34, 0.62], [0.36, 0.86], [0.2, 1.06], [0.12, 1.16], [0.22, 1.32], [0.17, 1.5], [0, 1.68]].map(([r, y]) => [r * k, v + y * k] as const), small ? 6 : 10, what, u, w)
/** What props the high wall: a flat pier up to the cornice, and out of it a great curve down to a block on the low roof. */
function prop(s: Shape, u: number, far = 4.7) {
  const half = 0.52, foot = 17.6, n = small ? 5 : 10, curve = along(n, (t): Spot => { const a = (t * Math.PI) / 2; return [0.62 + (1 - Math.cos(a)) * (far - 1.5), foot + 0.5 + (1 - Math.sin(a)) * 7.4] })
  s.box(u - half, LOW, 0, u + half, TOP - 0.15, 0.62, WARM, 'kbt').box(u - half - 0.14, TOP - 1.05, 0, u + half + 0.14, TOP - 0.62, 0.8, WARMER, 'k').box(u - half - 0.24, TOP - 0.16, -0.3, u + half + 0.24, TOP + 0.14, 0.95, WARMER, '').box(u - half - 0.06, TOP + 0.14, 0, u + half + 0.06, TOP + 0.5, 0.66, WARMER, 'b')
  finial(s, u, TOP + 0.5, 0.33, 0.95, WARMER)
  slab(s, [[0.6, LOW], [far, LOW], [far, foot], ...[...curve].reverse()], u - half * 0.78, u + half * 0.78, WARM, true)
  s.box(u - half, LOW, far - 1.1, u + half, foot + 0.3, far + 0.25, WARM, 'bt').box(u - half - 0.16, foot + 0.3, far - 1.28, u + half + 0.16, foot + 0.62, far + 0.42, WARMER, '')
}
/** A stretch of the high wall: so many round windows, props between them and, if asked for, at its ends. */
function high(s: Shape, a: Spot, b: Spot, many: number, seed: number, r = 1.42, ends = [0, 1], from = 0) {
  const l = facade(s, a, b), step = (l - from) / many
  if (from) quad(s, 0, from, LOW, EAVES, 0, WARM)
  for (let i = 0; i < many; i++) { const u = from + i * step; if (r) eye(s, u, u + step, u + step / 2, r, (seed + i * 0.618) % 1, WARM); else quad(s, u, u + step, LOW, EAVES, 0, WARM) }
  for (let i = 0; i <= many; i++) if ((i > 0 || ends.includes(0)) && (i < many || ends.includes(1))) prop(s, from + i * step + (i === 0 ? 0.55 : i === many ? -0.55 : 0))
  edged(s, 0, l, 0, [[0, EAVES - 0.02], [0.12, EAVES + 0.06], [0.12, EAVES + 0.55], [0.22, EAVES + 0.66], [0.5, EAVES + 1.02], [0.58, EAVES + 1.3], [0.7, TOP - 0.06], [0, TOP]], WARMER, 0, 0, '')
}
/** A roof of slate over a stretch of the house: from its eaves on both sides up to a ridge, along u or along w. */
function roof(s: Shape, along_: 'u' | 'w', mid: number, half: number, from: number, to: number) {
  const p = (x: number, y: number, z: number): P3 => (along_ === 'w' ? [mid + x, y, z] : [z, y, mid - x]), h = half + 0.62, y = TOP + 0.02
  s.flat([p(h, y, to), p(h, y, from), p(0, RIDGE, from), p(0, RIDGE, to)], SLATE).flat([p(-h, y, from), p(-h, y, to), p(0, RIDGE, to), p(0, RIDGE, from)], SLATE)
  s.bar(p(0, RIDGE + 0.04, from), p(0, RIDGE + 0.04, to), 0.42, 0.16, LEAD)
}
/** The end of an arm of the cross: pale stone, four flat piers, a window under a little gable, and the great gable with a cross of iron. */
function gable(s: Shape, a: Spot, b: Spot, door: boolean) {
  const l = facade(s, a, b), c = l / 2, w = 0.35, n = small ? 7 : 14
  // The foot, up to the roofs of the aisles: a gate under a round arch where one sees it from the street.
  const gate = arched(c, 2.1, 0, 5.2)
  if (door) { cell(s, 0, l, -1.5, SKIRT, w, gate, 1.2, GREY, PALE); quad(s, c - 2.2, c + 2.2, -0.2, 7.5, w - 1.15, BRONZE); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) scenes.put(s, (i + j) % 2 ? 'relief_a' : 'relief_b', c + (i - 1.5) * 1.02, 0.4 + j * 1.05, w - 1.12, 0.6); hoop(s, c, 5.2, 2.1, w, 0.55, 0.25, PALE, false); for (const e of [-1, 1]) s.box(Math.min(c + e * 2.1, c + e * 2.65), -1.2, w, Math.max(c + e * 2.1, c + e * 2.65), 5.2, w + 0.25, PALE, 'k') } else quad(s, 0, l, -14, SKIRT, w, GREY)
  edged(s, 0, l, w, [[0, SKIRT - 0.7], [0.16, SKIRT - 0.6], [0.2, SKIRT - 0.3], [0.5, SKIRT - 0.1], [0.55, SKIRT + 0.15], [0, SKIRT + 0.3]], PALE)
  const window = [c - 0.85, c + 0.85, 17.4, 21.2]
  for (const [x0, x1, v0, v1] of [[0, window[0], SKIRT, EAVES], [window[1], l, SKIRT, EAVES], [window[0], window[1], SKIRT, window[2]], [window[0], window[1], window[3], EAVES]]) quad(s, x0, x1, v0, v1, w, PALE)
  s.box(window[0], window[2], w - 0.4, window[1], window[3], w - 0.38, DARK, 'k'); reveal(s, window, w, 0.36, PALE); pane(s, window, w - 0.36, 0.37); framed(s, window, w, 0.4, 0.2, PALE, 0.35)
  edged(s, c - 1.7, c + 1.7, w, [[0.2, 21.65], [0.5, 21.85], [0.55, 22.05], [0, 22.1]], PALE); dragged(s, along(n, (t): Spot => [c - 1.7 + t * 3.4, 22.1 + Math.sin(t * Math.PI) * 0.95]), [[0, w], [0, w + 0.3], [0.2, w + 0.5], [0.3, w]], PALE)
  for (const [i, u] of [0.9, 3.7, l - 3.7, l - 0.9].entries()) { s.box(u - 0.62, SKIRT + 0.2, w, u + 0.62, 24.9, w + 0.42, PALE, 'kb').box(u - 0.72, 24.9, w, u + 0.72, 25.5, w + 0.56, PALE, 'k').box(u - 0.75, SKIRT + 0.2, w, u + 0.75, 15.2, w + 0.55, PALE, 'kb'); if (i === 1 || i === 2) { const m = u + (i === 1 ? 1.35 : -1.35); s.box(m - 0.42, 17.2, w, m + 0.42, 19, w + 0.012, SHADOW, 'k'); hoop(s, m, 19, 0.42, w, 0.14, 0.1, PALE, false, 12) } }
  for (const e of [-1, 1]) { const u = e < 0 ? 0 : l; s.flat(e < 0 ? [[u, -14, -1], [u, -14, w], [u, EAVES + 0.5, w], [u, EAVES + 0.5, -1]] : [[u, -14, w], [u, -14, -1], [u, EAVES + 0.5, -1], [u, EAVES + 0.5, w]], PALE) }
  // The great gable: a beam right across, two sloping cornices, a sunk field between.
  const top = 33.3, over = 0.75
  edged(s, 0, l, w, [[0, 25.45], [0.3, 25.5], [0.3, 26], [0.42, 26.1], [0.42, 26.8], [0.55, 26.9], [0.95, 27.5], [1.05, 27.85], [0, 27.95]], PALE, 0, 0)
  s.flat([[0, 27.9, w + 0.05], [l, 27.9, w + 0.05], [c, top, w + 0.05]], PALE); s.flat([[l, 26, w - 0.7], [0, 26, w - 0.7], [c, top, w - 0.7]], SHADOW)
  dragged(s, [[-over, 27.7], [c, top - 0.05], [l + over, 27.7]], [[0, w - 0.75], [0, w + 0.35], [0.14, w + 0.45], [0.3, w + 0.95], [0.5, w + 1.05], [0.56, w - 0.75], [0, w - 0.75]], PALE)
  for (const u of [0.55, l - 0.55]) for (const z of [0, -1.5]) { s.box(u - 0.42, 28, w - 0.42 + z, u + 0.42, 29.9, w + 0.42 + z, PALE, 'b').lathe([[0.2, 29.9], [0.14, 30.05], [0.42, 30.45], [0.36, 30.8], [0, 30.95]], small ? 7 : 12, PALE, u, w + z) }
  s.box(c - 0.62, top + 0.2, w - 0.6, c + 0.62, top + 1.7, w + 0.6, PALE, 'b').box(c - 0.75, top + 1.7, w - 0.72, c + 0.75, top + 1.9, w + 0.72, PALE).lathe([[0.5, top + 1.9], [0.24, top + 2.15], [0.42, top + 2.5], [0.16, top + 2.85], [0, top + 2.95]], small ? 7 : 12, PALE, c, w)
  const m = s.place([c, 0, w]); s.stand(m[0], m[1], m[2], s.turn); cross(s, top + 2.85, top + 4.6, 0.55, false)
}
/** A stretch of the low outer wall: arched windows between flat piers, down the slope as far as the ground falls. */
function skirt(s: Shape, a: Spot, b: Spot, seed: number, deep = -14, windows = true) {
  const l = facade(s, a, b), many = windows && l > 3.4 ? Math.max(1, Math.round(l / 5.6)) : 0, foot = 1.2, r = 0.95
  if (!many) quad(s, 0, l, foot, SKIRT - 0.9, 0, GREY)
  for (let i = 0; i < many; i++) {
    const u0 = (i * l) / many, u1 = ((i + 1) * l) / many, c = (u0 + u1) / 2, o = arched(c, r, 5.4, 8.9)
    cell(s, u0, u1, foot, SKIRT - 0.9, 0, o, 0.5, GREY, PLAIN, small ? 6 : 10); pane(s, [c - r - 0.05, c + r + 0.05, 5.35, 9.95], -0.5, (seed + i * 0.618) % 1); hoop(s, c, 8.9, r, 0, 0.32, 0.12, PALE, false, 16)
    for (const e of [-1, 1]) s.box(Math.min(c + e * r, c + e * (r + 0.32)), 5.4, 0, Math.max(c + e * r, c + e * (r + 0.32)), 8.9, 0.12, PALE, 'k')
    s.box(c - r - 0.5, 5.1, 0, c + r + 0.5, 5.4, 0.28, PALE, 'k').box(c - 0.03, 5.4, -0.48, c + 0.03, 9.85, -0.42, IRON, 'ktb'); for (const v of [6.4, 7.4, 8.4]) s.box(c - r, v - 0.025, -0.48, c + r, v + 0.025, -0.43, IRON, 'klr')
    if (i) s.box(u0 - 0.55, deep, 0, u0 + 0.55, SKIRT - 0.9, 0.7, PLAIN, 'kbt').flat([[u0 - 0.6, SKIRT - 1.6, 0.76], [u0 + 0.6, SKIRT - 1.6, 0.76], [u0 + 0.6, SKIRT - 0.7, 0], [u0 - 0.6, SKIRT - 0.7, 0]], PALE)
  }
  if (deep < 0) quad(s, 0, l, deep, foot, 0, GREY)
  edged(s, 0, l, 0, plinth(foot - 0.3, 0.9, 0.16), PALE, 0, 0, '')
  edged(s, 0, l, 0, [[0, SKIRT - 0.95], [0.1, SKIRT - 0.9], [0.1, SKIRT - 0.45], [0.42, SKIRT - 0.15], [0.48, SKIRT + 0.1], [0.05, SKIRT + 0.16], [0.05, SKIRT + 0.72], [0.14, SKIRT + 0.76], [0.14, SKIRT + 0.95], [-0.4, SKIRT + 0.96]], PALE, 0, 0, '')
}

/** The outline of the choir and of the chapels round it, from the west by the south to the east. */
const CHOIR: Spot[] = [[-6.8, 134.2], [-5.5, 138.1], [-2.1, 140.7], [2.1, 140.7], [5.5, 138.1], [6.8, 134.2]]
export const CHAPELS: Spot[] = [[-27.4, 124.8], [-26.9, 137.6], [-24.4, 140.2], [-20.8, 140.2], [-14.6, 143.3], [-12.4, 147.7], [-9.7, 149.8], [-6.4, 150.1], [-2, 152.2], [1.4, 152.2], [5, 150.4], [11.7, 147.8], [14, 143.2], [20.2, 140.3], [23.7, 140.3], [26.2, 137.8], [27, 124.8]]

export function nave(s: Shape) {
  const end = CROSS.w - CROSS.half
  high(s, [-NAVE, START], [-NAVE, end], 6, 0.13, 1.42, [1]); high(s, [NAVE, end], [NAVE, START], 6, 0.57, 1.42, [0])
  here(s, 0, 0, FLOOR); roof(s, 'w', 0, NAVE, START - 0.3, end)
  // Behind the gable of the front the roof ends in a wall.
  s.flat([[NAVE + 0.6, CROWN_, START - 0.3], [-NAVE - 0.6, CROWN_, START - 0.3], [0, RIDGE, START - 0.3]], GREY)
  aisle(s, -1, START, 97.1, 19); aisle(s, 1, START, 97.1, 19)
  skirt(s, [-19, 65.7], [-19, 97.1], 0.21); skirt(s, [19, 97.1], [19, 65.5], 0.77, 0, false)
}
const CROWN_ = TOP - 0.1
/** The low roof on one side of a high wall that runs from the north to the south. */
function aisle(s: Shape, e: number, from: number, to: number, out: number, inner = NAVE) {
  here(s, 0, 0, FLOOR); const p = (u: number, y: number, w: number): P3 => [e * u, y, w], f = [p(inner, LEAN, from), p(out, SKIRT + 0.3, from), p(out, SKIRT + 0.3, to), p(inner, LEAN, to)]
  s.flat(e > 0 ? f.reverse() : f, SLATE)
}

/** The arms of the cross, with an aisle before and behind each. */
export function transept(s: Shape) {
  const m = (NORTH + SOUTH) / 2, half = (SOUTH - NORTH) / 2, h = CROSS.half
  high(s, [h, SOUTH], [EAST, SOUTH], 3, 0.31, 1.42, []); high(s, [EAST, NORTH], [h, NORTH], 3, 0.83, 1.42, [])
  high(s, [-h, NORTH], [WEST, NORTH], 3, 0.41, 1.42, []); high(s, [WEST, SOUTH], [-h, SOUTH], 3, 0.09, 1.42, [])
  gable(s, [EAST, SOUTH], [EAST, NORTH], true); gable(s, [WEST, NORTH], [WEST, SOUTH], false)
  here(s, 0, 0, FLOOR); roof(s, 'u', m, half, h - 0.2, EAST + 0.2); roof(s, 'u', m, half, WEST - 0.2, -h + 0.2)
  // The low roofs lean on both sides of the arms.
  for (const [a, b] of [[h, EAST], [WEST, -h]]) { s.flat([[a, SKIRT + 0.3, 97.1], [a, LEAN, NORTH], [b, LEAN, NORTH], [b, SKIRT + 0.3, 97.1]], SLATE).flat([[a, LEAN, SOUTH], [a, SKIRT + 0.3, 124.8], [b, SKIRT + 0.3, 124.8], [b, LEAN, SOUTH]], SLATE) }
  skirt(s, [-19, 97.1], [WEST, 97.1], 0.33); skirt(s, [WEST, 97.1], [WEST, NORTH], 0.52); skirt(s, [WEST, SOUTH], [WEST, 124.8], 0.71); skirt(s, [WEST, 124.8], [-27.4, 124.8], 0.17)
  skirt(s, [27, 124.8], [EAST, 124.8], 0.63, -4); skirt(s, [EAST, 124.8], [EAST, SOUTH], 0.27, -4); skirt(s, [EAST, NORTH], [EAST, 97.1], 0.88, -4); skirt(s, [EAST, 97.1], [19, 97.1], 0.11, 0, false)
}

export function choir(s: Shape) {
  const from = CROSS.w + CROSS.half, mid = 134.2
  high(s, [-NAVE, from], [-NAVE, mid], 1, 0.47, 1.42, []); high(s, [NAVE, mid], [NAVE, from], 1, 0.67, 1.42, [])
  for (let i = 0; i + 1 < CHOIR.length; i++) high(s, CHOIR[i], CHOIR[i + 1], 1, (0.07 + i * 0.37) % 1, 1.1, [])
  // A prop at every corner, straight out from the middle.
  for (const [u, w] of CHOIR) { const a = Math.atan2(-u, w - (mid - 0.8)); here(s, u, w, FLOOR, a); prop(s, 0, 4.4) }
  here(s, 0, 0, FLOOR); roof(s, 'w', 0, NAVE, from - 0.2, mid)
  const tip: P3 = [0, RIDGE, mid], eaves = CHOIR.map(([u, w]): P3 => { const k = 1 + 0.62 / Math.hypot(u, w - mid || 0.001); return [u * k, TOP + 0.02, mid + (w - mid) * k] }); for (let i = 0; i + 1 < eaves.length; i++) s.flat([eaves[i], eaves[i + 1], tip], SLATE)
  // The chapels: a low wall round them, flat lead behind it, a slate roof over each.
  CHAPELS.slice(1).forEach((p, i) => skirt(s, CHAPELS[i], p, (0.19 + i * 0.29) % 1, i > 9 ? -6 : -14))
  here(s, 0, 0, FLOOR); lid(s, CHAPELS, SKIRT + 0.3, LEAD)
  for (const e of [-1, 1]) hip(s, e * 23.4, 125, 137.4, 3.1)
  for (let i = 0; i < 5; i++) { const a = ((i - 2) * Math.PI) / 5.4; s.lathe([[3.1, SKIRT + 0.35], [0.12, SKIRT + 3.1]], 6, SLATE, Math.sin(a) * 13.2, mid - 1.4 + Math.cos(a) * 14); s.lathe([[0.16, SKIRT + 3.05], [0.2, SKIRT + 3.4], [0, SKIRT + 3.6]], 6, LEAD, Math.sin(a) * 13.2, mid - 1.4 + Math.cos(a) * 14) }
  for (const e of [-1, 1]) { const f: P3[] = [[e * NAVE, LEAN, from], [e * 19.8, SKIRT + 0.32, from], [e * 19.8, SKIRT + 0.32, 136], [e * NAVE, LEAN, 134.4]]; s.flat(e > 0 ? f.reverse() : f, SLATE) }
}
/** A long roof of slate that slopes on all sides. */
function hip(s: Shape, u: number, w0: number, w1: number, half: number) {
  const v = SKIRT + 0.33, y = v + 2.6, a: P3 = [u, y, w0 + 0.4], b: P3 = [u, y, w1 - half]
  s.flat([[u + half, v, w1], [u + half, v, w0], a, b], SLATE).flat([[u - half, v, w0], [u - half, v, w1], b, a], SLATE).flat([[u - half, v, w1], [u + half, v, w1], b], SLATE).flat([[u + half, v, w0], [u - half, v, w0], a], SLATE)
}
/** The saints and scenes of the body are carved when its parts are built. */
export const angel = (s: Shape) => { here(s, 17.6, 62.6, FLOOR, Math.PI); s.box(-0.8, SKIRT, -0.8, 0.8, 18.6, 0.8, WARM, 'b').box(-1, 18.6, -1, 1, 19.1, 1, WARMER); carved.put(s, 'muse_a', 0, 19.1, 0, 1.7) }
