/** What gives the east front of the palace its outline: the middle that steps forward with four half columns, the royal arms over it, kings and urns along the balustrade, and the great door with its fan of iron. Its walls are bays from Blender, see KITS in layout.ts. */
import { small } from '../../core/small'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { arch, column, entablature, EVEN, face, moulding, ring, walls, balusters, type Wall } from './opera/plan'
import type { Figure } from './figures'
import { at, ORIGIN } from './places'

/** The floor of the palace over the sea of the map, as in the city data, and how high its cornice and its balustrade lie over it. */
export const FLOOR = 0.19, CORNICE = 31, RAIL = 32.36
/** The front from north to south in the axes of the garden, in the pieces the bays are laid on: a pavilion, a long wall, the middle, a long wall, a pavilion; and how many bays each has. */
export const FRONT: { from: number; to: number; u: number; bays: number }[] = [{ from: -67.7, to: -42, u: -110.05, bays: 5 }, { from: -41.9, to: -10.8, u: -116.25, bays: 6 }, { from: -10.8, to: 8.2, u: -115.45, bays: 3 }, { from: 8.2, to: 39.3, u: -116.1, bays: 6 }, { from: 39.3, to: 60.5, u: -109.35, bays: 4 }]
const MIDDLE = FRONT[2], CENTRE = (MIDDLE.from + MIDDLE.to) / 2, WIDE = (MIDDLE.to - MIDDLE.from) / 3
/** How far the beam over the half columns stands before the wall, and where on it the balustrade runs. */
const OUT = 1.06, EDGE = 2.05

export const LIME = lit(paint([0.5, 0.465, 0.4], 'stone', { rough: 0.8 })), WORN = lit(paint([0.56, 0.53, 0.46], 'stone', { rough: 0.85 }))
/** Seen from the square its left end lies in the south. */
const stretch = (u: number, from: number, to: number): Wall => walls([[u, to], [u, from]] as Spot[])[0]

/** Where something stands on the balustrade: kings at the corners and beside the arms, urns between them. Where two would stand on one place, the king does. */
export const SKYLINE = FRONT.flatMap(({ from, to, u, bays }, k) => Array.from({ length: bays + 1 }, (_, i) => {
  const middle = k === 2, corner = k !== 1 && k !== 3 && (i === 0 || i === bays)
  return { u: u + (middle ? EDGE + 0.05 : 0.77), w: from + ((to - from) * i) / bays + (corner && !middle ? (i ? -0.4 : 0.4) : 0), king: middle || corner }
})).filter((p, i, all) => !all.some((q, k) => k !== i && Math.hypot(q.u - p.u, q.w - p.w) < 3 && (q.king === p.king ? k < i : q.king)))
const WHO = 'dbeacfbdeacf'

export function urn(s: Shape, v: number) {
  s.box(-0.36, v, -0.36, 0.36, v + 0.3, 0.36, WORN, 'b')
  s.lathe(([[0.3, 0.3], [0.12, 0.42], [0.1, 0.52], [0.24, 0.66], [0.36, 0.9], [0.4, 1.16], [0.36, 1.2], [0.42, 1.26], [0.42, 1.32], [0.24, 1.42], [0.12, 1.52], [0.13, 1.62], [0.06, 1.72], [0, 1.78]] as [number, number][]).map(([r, y]) => [r, v + y]), small ? 7 : 10, WORN)
}

/** A shield under a crown, held by leaves and scrolls, as high as three men. */
function arms(s: Shape, v: number, w: number) {
  const mid = v + 2.15, rings = 5, n = 20
  s.box(-1.9, v - 1.3, w - 0.75, 1.9, v + 0.12, w + 0.3, LIME, 'b').box(-2.05, v + 0.12, w - 0.85, 2.05, v + 0.34, w + 0.42, LIME)
  // The slab behind everything, with a wavy edge.
  const wave = (i: number): P3 => { const a = (i / 40) * Math.PI * 2, r = 1 + 0.07 * Math.sin(a * 7); return [Math.cos(a) * 1.42 * r, mid + 0.1 + Math.sin(a) * 1.72 * r, w - 0.12] }
  s.flat(Array.from({ length: 40 }, (_, i) => wave(i)), WORN, true)
  for (let i = 0; i < 40; i++) { const [a, b] = [wave(i), wave(i + 1)]; s.flat([a, [a[0], a[1], w - 0.4], [b[0], b[1], w - 0.4], b], WORN, true) }
  // The shield bulges; its quarters are raised one after the other.
  const on = (k: number, i: number): P3 => { const t = k / rings, a = (i / n) * Math.PI * 2, q = Math.floor((i % n) / (n / 4)) % 2 ? 0.045 : 0; return [Math.cos(a) * 0.98 * t, mid + Math.sin(a) * 1.25 * t, w - 0.1 + 0.42 * Math.sqrt(1 - t * t * 0.96) + q * (k && k < rings ? 1 : 0)] }
  for (let k = 0; k < rings; k++) for (let i = 0; i < n; i++) s.flat(k ? [on(k, i), on(k + 1, i), on(k + 1, i + 1), on(k, i + 1)] : [on(0, 0), on(1, i), on(1, i + 1)], WORN)
  s.tube(Array.from({ length: 33 }, (_, i): P3 => { const a = (i / 32) * Math.PI * 2; return [Math.cos(a) * 1.05, mid + Math.sin(a) * 1.33, w + 0.02] }), 0.1, WORN, 6).tube([[0, mid - 1.2, w + 0.12], [0, mid, w + 0.36], [0, mid + 1.2, w + 0.12]], 0.05, WORN, 5).tube([[-0.95, mid, w + 0.12], [0, mid, w + 0.36], [0.95, mid, w + 0.12]], 0.05, WORN, 5)
  s.lathe([[0.3, mid - 0.24], [0.33, mid], [0.3, mid + 0.24]], 10, WORN, 0, w + 0.24, 0.6)
  for (const e of [-1, 1]) {
    const roll = (u: number, y: number, r: number, from: number, turns: number, thick: number) => s.tube(Array.from({ length: 15 }, (_, i): P3 => { const t = i / 14, a = from + turns * Math.PI * 2 * t, d = r * (1 - t * 0.78); return [e * (u + Math.cos(a) * d), y + Math.sin(a) * d, w + 0.08 + 0.12 * t] }), Array.from({ length: 15 }, (_, i) => thick * (1 - 0.5 * (i / 14))), WORN, 6)
    roll(1.32, mid + 0.95, 0.42, -2.2, 1.3, 0.14); roll(1.45, mid - 0.95, 0.46, 2.4, -1.35, 0.15); roll(0.62, v + 0.72, 0.3, 0.6, 1.2, 0.11)
    // Leaves that spread to the side, and a lion's paw of drapery down to the ledge.
    for (const [a, long] of [[0.95, 1.05], [0.55, 1.2], [0.1, 1.15], [-0.35, 1.05], [-0.8, 0.95]]) { const c = Math.cos(a), z = Math.sin(a); s.tube([[e * (1.15 + c * 0.1), mid + z * 1.15, w], [e * (1.15 + c * long * 0.6), mid + z * (1.15 + long * 0.55), w + 0.16], [e * (1.15 + c * long * 0.95), mid + z * (1.15 + long * 0.7) - 0.05, w + 0.08], [e * (1.1 + c * long), mid + z * (1.15 + long * 0.62) - 0.2, w + 0.02]], [0.08, 0.17, 0.12, 0.02], WORN, 6) }
    s.tube([[e * 1.5, v + 0.42, w + 0.05], [e * 1.62, v + 1.1, w + 0.12], [e * 1.4, v + 1.7, w + 0.05]], [0.3, 0.22, 0.1], WORN, 7)
  }
  // The crown.
  const low = mid + 1.62
  s.lathe([[0.6, low], [0.68, low + 0.04], [0.68, low + 0.24], [0.6, low + 0.28], [0.52, low + 0.28]], 14, WORN, 0, w)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a), p = (r: number, y: number): P3 => [c * r, low + y, w + z * r]; s.tube([p(0.64, 0.26), p(0.84, 0.62), p(0.7, 0.98), p(0.36, 1.1), p(0.02, 1.02)], [0.06, 0.055, 0.05, 0.045, 0.04], WORN, 5).tube([p(0.68, 0.26), p(0.76, 0.42), p(0.74, 0.54)], [0.07, 0.09, 0.02], WORN, 5) }
  s.lathe(Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i / 6) * Math.PI; return [Math.cos(a) * 0.2, low + 1.2 + Math.sin(a) * 0.2] as const }), 10, WORN, 0, w).box(-0.05, low + 1.38, w - 0.05, 0.05, low + 1.85, w + 0.05, WORN).box(-0.17, low + 1.56, w - 0.045, 0.17, low + 1.66, w + 0.045, WORN)
}

const LEAF = paint([0.6, 0.6, 0.575], 'plain', { rough: 0.6 }), DARK = paint([0.02, 0.021, 0.022], 'plain', { rough: 0.4 }), WROUGHT = paint([0.022, 0.024, 0.023], 'plain', { rough: 0.45, metal: 0.25 })
export const GOLD = paint([0.68, 0.46, 0.12], 'plain', { rough: 0.32, metal: 0.25 }), GREEN = paint([0.03, 0.085, 0.045], 'plain', { rough: 0.35, metal: 0.2 }), GLOBE = paint([1, 0.8, 0.52], 'lamp', { glow: 2.2 })
/** The door: half as wide, up to its lintel, the round over it; the masonry it is set in stands so far before the wall. */
const DOOR = { half: 1.62, high: 5.1, r: 1.72, wide: 3.02, top: 8.9, out: 1.0, deep: 0.55 }
/** The lamps on both sides of it, metres from its middle and before the wall. */
export const TORCHES = [-2.75, 2.75].map((w) => at(MIDDLE.u + 3.1, CENTRE + w))

/** Masonry in deep courses round an arch, two leaves of white wood, a fan of iron with a crown of gold, a mask on the keystone. */
function door(s: Shape) {
  const { half, high, r, wide, top, out, deep } = DOOR, from = high + 0.42
  arch(s, { c: 0, r, from, u0: -wide, u1: wide, top, w0: out - deep, w1: out }, EVEN, 18, 'f')
  s.box(-wide, 0, 0, -wide, top, out, EVEN, 'frtbk').box(wide, 0, 0, wide, top, out, EVEN, 'fltbk').flat([[-wide, top, out], [wide, top, out], [wide, top, 0], [-wide, top, 0]], EVEN)
  // Courses, cut into the round above.
  for (let v = 0.75; v < top - 0.4; v += 0.72) {
    const near = Math.max(...[v, v + 0.6].map((y) => (y < from ? r : Math.sqrt(Math.max((r + 0.02) ** 2 - (y - from) ** 2, 0))))) + 0.42
    for (const e of [-1, 1]) { const [a, b] = [e * near, e * wide].sort((p, q) => p - q); s.box(a, v, out, b, v + 0.6, out + 0.09, EVEN, 'k') }
  }
  ring(s, 0, r, from, 0.36, out, 0.14, LIME, 18)
  for (const e of [-1, 1]) { const [a, b] = [e * r, e * (r + 0.36)].sort((p, q) => p - q); s.box(a, 0, out, b, from, out + 0.1, LIME, 'kb') }
  const w = out - deep
  s.flat([[-r, 0, w], [r, 0, w], [r, from, w], ...Array.from({ length: 17 }, (_, i): P3 => { const a = (i / 16) * Math.PI; return [Math.cos(a) * r, from + Math.sin(a) * r, w] })], DARK)
  s.box(-r, high, w, r, from, w + 0.3, LIME, 'klr')
  for (const e of [-1, 1]) {
    const [a, b] = [0.012 * e, half * e].sort((p, q) => p - q), m = (a + b) / 2, k = (b - a) / 2
    s.box(a, 0.02, w, b, high, w + 0.1, LEAF, 'kb').box(e > 0 ? half : -r, 0, w, e > 0 ? r : -half, high, w + 0.2, LIME, 'kb')
    // Panels, one over the other, and the small door in the leaf on the right.
    for (const [lo, hi] of e > 0 ? [[0.25, 2.15], [2.45, 3.15], [3.45, 4.85]] : [[0.25, 0.75], [0.95, 3.15], [3.45, 4.85]]) { s.box(m - k + 0.16, lo, w + 0.1, m + k - 0.16, hi, w + 0.135, LEAF, 'k').box(m - k + 0.32, lo + 0.14, w + 0.135, m + k - 0.32, hi - 0.14, w + 0.165, LEAF, 'k') }
  }
  for (let i = 1; i < 16; i++) {
    const a = (i / 16) * Math.PI, c = Math.cos(a), z = Math.sin(a), p = (d: number, side = 0): P3 => [c * d - z * side, from + z * d + c * side, w + 0.12]
    s.bar(p(0.5), p(r - 0.03), 0.022, 0.022, WROUGHT, [0, 0, 1])
    if (i % 2) for (const e of [-1, 1]) s.tube([p(r - 0.5, e * 0.02), p(r - 0.32, e * 0.1), p(r - 0.16, e * 0.09), p(r - 0.2, e * 0.03)], 0.014, WROUGHT, 4)
  }
  // The crown in the middle of the fan.
  s.tube([[-0.4, from + 0.1, w + 0.16], [0.4, from + 0.1, w + 0.16]], 0.055, GOLD, 6)
  for (const u of [-0.36, -0.18, 0, 0.18, 0.36]) s.tube([[u, from + 0.12, w + 0.16], [u * 1.3, from + 0.34, w + 0.17], [u * 0.5, from + 0.52, w + 0.16], [0, from + 0.55, w + 0.16]], 0.026, GOLD, 5)
  // The keystone with its mask, brackets under the cornice on both sides.
  s.box(-0.3, from + r - 0.05, out, 0.3, top, out + 0.26, LIME, 'k').lathe([[0.001, from + r + 0.12], [0.16, from + r + 0.2], [0.22, from + r + 0.42], [0.2, from + r + 0.6], [0.001, from + r + 0.72]], 8, WORN, 0, out + 0.26, 0.7)
  for (const e of [-1, 1]) moulding(s, e * 2.5 - 0.36, e * 2.5 + 0.36, [[0.12, 6.2], [0.2, 6.3], [0.16, 6.5], [0.2, 8.1], [0.45, 8.6], [0.45, top]].map(([o, v]) => [out + o, v] as const), LIME)
  moulding(s, -wide - 0.25, wide + 0.25, [[out, top - 0.3], [out + 0.3, top - 0.15], [out + 0.36, top + 0.1], [out + 0.2, top + 0.14], [0, top + 0.3]], LIME)
  // Two steps of granite.
  s.box(-half - 0.6, -0.25, out - deep, half + 0.6, 0.02, out + 0.5, EVEN, 'kb')
}
/** Green iron with rings of gold, a globe in a golden cup, a pine cone on its point. */
function torch(s: Shape) {
  s.box(-0.36, -0.2, -0.36, 0.36, 0.12, 0.36, EVEN, 'b')
  s.lathe([[0.22, 0.12], [0.22, 0.2], [0.14, 0.3], [0.12, 0.9], [0.17, 0.98], [0.17, 1.05], [0.08, 1.2]], 10, GREEN).lathe([[0.19, 0.92], [0.21, 1.0], [0.19, 1.08]], 10, GOLD).lathe([[0.075, 1.2], [0.05, 3.7]], 8, GREEN)
  for (const v of [1.9, 2.9, 3.7]) s.lathe([[0.05, v - 0.05], [0.095, v], [0.05, v + 0.05]], 8, GOLD)
  s.lathe([[0.05, 3.72], [0.06, 3.86], [0.13, 3.98]], 8, GOLD).lathe(Array.from({ length: 7 }, (_, i) => { const a = -1.1 + (i / 6) * 2.2; return [Math.cos(a) * 0.2, 4.13 + Math.sin(a) * 0.2] as const }), 12, GLOBE).lathe([[0.13, 4.3], [0.1, 4.44], [0.05, 4.5], [0.09, 4.66], [0.05, 4.95], [0.1, 5.1], [0.08, 5.28], [0, 5.42]], 8, GOLD)
}

export const palace: Thing = {
  name: 'palace', holes: [], room: [],
  posts: TORCHES.map(([x, z]) => ({ x, z, r: 0.42 })),
  lamps: TORCHES.map(([x, z]) => ({ x, z, high: 4.1, power: 0.45, tone: [1, 0.74, 0.44], reach: 16 })),
  halos: TORCHES.map(([x, z]) => ({ x, y: -0.4 + 4.13, z, r: 0.6, tone: [0.62, 0.44, 0.2] })),
  build(s, ground) {
    const wall = stretch(MIDDLE.u, MIDDLE.from, MIDDLE.to), long = wall.long
    face(s, wall, FLOOR)
    // Four columns two storeys high, and what they carry.
    for (let i = 0; i <= 3; i++) { const u = Math.min(Math.max(WIDE * i, 0.62), long - 0.62); s.box(u - 0.95, 9.1, 0, u + 0.95, 10.4, 1.36, LIME, 'kb'); column(s, u, 0.36, 10.4, 27.4, 0.66, 'rolled', LIME, 14) }
    moulding(s, -0.1, long + 0.1, entablature(27.35, CORNICE, 1.28, OUT), LIME)
    for (const [a, b] of [[0.45, WIDE - 0.45], [WIDE + 0.45, WIDE * 1.5 - 1.95], [WIDE * 1.5 + 1.95, WIDE * 2 - 0.45], [WIDE * 2 + 0.45, long - 0.45]]) balusters(s, a, b, CORNICE + 0.02, EDGE, 1.34, LIME)
    for (let i = 0; i <= 3; i++) s.box(WIDE * i - 0.45, CORNICE, EDGE - 0.4, WIDE * i + 0.45, RAIL + 0.02, EDGE + 0.4, LIME, 'b')
    const [x, z] = at(MIDDLE.u, CENTRE)
    s.stand(x, FLOOR, z, wall.turn); arms(s, RAIL + 0.1, EDGE)
    for (const p of SKYLINE) { const [a, b] = at(p.u, p.w); s.stand(a, FLOOR, b, wall.turn); if (p.king) s.box(-0.5, RAIL - 0.02, -0.5, 0.5, RAIL + 0.42, 0.5, WORN, 'b'); else urn(s, RAIL) }
    const [a, b] = at(MIDDLE.u + 2.2, CENTRE)
    s.stand(x, ground(a, b), z, wall.turn); door(s)
    for (const [p, q] of TORCHES) { s.stand(p, ground(p, q), q, ORIGIN.turn); torch(s) }
    s.stand(0, 0, 0)
  },
  figures: () => SKYLINE.filter((p) => p.king).map(({ u, w }, i): Figure => { const [x, z] = at(u, w); return { name: `king_${WHO[i % WHO.length]}` as Figure['name'], x, y: FLOOR + RAIL + 0.42, z, turn: ORIGIN.turn + Math.PI * 1.5, size: 1.05, of: 'weathered', lit: true } }),
}
