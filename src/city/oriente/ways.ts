/** Ways down under the Plaza de Oriente: the two ramps of the car park beside the curve with a dark lift each, and four stairs in the pavement before the palace. */
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, ORIGIN } from './places'

const WALL = paint([0.36, 0.352, 0.33], 'blocks', { rough: 0.8 }), CAP = paint([0.5, 0.485, 0.445], 'stone', { rough: 0.74 }), WAY = paint([0.15, 0.147, 0.14], 'plain', { rough: 0.92 }), STEP = paint([0.38, 0.37, 0.345], 'stone', { rough: 0.8, shade: 0.15 })
const DARK = paint([0.006, 0.006, 0.007], 'plain', { rough: 0.95 }), IRON = paint([0.02, 0.023, 0.023], 'plain', { rough: 0.48, metal: 0.5 }), STEEL = paint([0.1, 0.105, 0.108], 'plain', { rough: 0.42, metal: 0.55 }), PANE = paint([0.05, 0.058, 0.062], 'plain', { rough: 0.1, metal: 0.4 })
const LINE = paint([0.42, 0.33, 0.07], 'plain', { rough: 0.7 }), RED = paint([0.5, 0.03, 0.02], 'plain', { rough: 0.45 }), WHITE = paint([0.72, 0.72, 0.7], 'plain', { rough: 0.45 }), LIGHT = paint([1, 0.9, 0.7], 'lamp', { glow: 2 })

/** Both edges of a ramp from the street down to the gate, on the left and on the right as one drives down; how deep it gets. */
export interface Ramp { left: Spot[]; right: Spot[]; deep: number }
const ONE: Ramp = { left: [[52.9, -42.6], [52.3, -39.9], [54.1, -36], [58.9, -27.6]], right: [[48.5, -43.6], [48.7, -38.5], [51, -34.4], [55.4, -25.9]], deep: 2.9 }
/** The other one is its mirror image: left and right change sides. */
export const RAMPS: Ramp[] = [ONE, { left: ONE.right.map(([u, w]) => [u - 0.4, -w - 0.2]), right: ONE.left.map(([u, w]) => [u - 0.4, -w - 0.2]), deep: 2.9 }]
/** The lifts: middle, and the turn of their door. */
export const LIFTS: [number, number, number][] = [[55.4, -40.6, -0.5], [54.7, 39.7, Math.PI + 0.5]]
/** Stairs before the palace, from and to along the street; one goes down from the first to the second. */
export const STAIRS: Spot[] = [[-34.6, -41.4], [-28.2, -21.8], [28.2, 21.8], [34.6, 41.4]].map(([a, b]): Spot => [a, b])
const WIDE = { u0: -59.6, u1: -57 }

const outline = ({ left, right }: Ramp): Spot[] => [...left, ...right.slice().reverse()]
/** The same in pieces with four corners: holes in the floor must not have corners that point inwards. */
const pieces = ({ left, right }: Ramp): Spot[][] => left.slice(1).map((p, i) => [left[i], p, right[i + 1], right[i]])
const map = (line: Spot[]) => line.map(([u, w]) => at(u, w))
/** How far along the way each corner lies, 0 to 1. */
const shares = (line: Spot[]) => { const d = [0]; for (let i = 1; i < line.length; i++) d.push(d[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return d.map((x) => x / d[d.length - 1]) }

/** A railing of upright bars along the places, between piers of stone; the places are corners in the axes of the garden, seen from a stand at the origin. */
function rail(s: Shape, line: Spot[], v: number, high = 0.92) {
  line.forEach(([u, w], i) => {
    s.box(u - 0.2, v - 0.25, w - 0.2, u + 0.2, v + high + 0.05, w + 0.2, CAP, 'b').box(u - 0.25, v + high + 0.05, w - 0.25, u + 0.25, v + high + 0.13, w + 0.25, CAP)
    if (!i) return
    const [a, b] = line[i - 1], long = Math.hypot(u - a, w - b), [du, dw] = [(u - a) / long, (w - b) / long], p = (d: number, y: number): P3 => [a + du * d, v + y, b + dw * d], n = Math.max(2, Math.round((long - 0.4) / 0.14))
    s.bar(p(0.2, high - 0.02), p(long - 0.2, high - 0.02), 0.055, 0.025, IRON).bar(p(0.2, high - 0.16), p(long - 0.2, high - 0.16), 0.016, 0.018, IRON).bar(p(0.2, 0.1), p(long - 0.2, 0.1), 0.03, 0.02, IRON)
    for (let k = 1; k < n; k++) { const d = 0.2 + ((long - 0.4) * k) / n; s.bar(p(d, 0.02), p(d, high - 0.02), 0.015, 0.015, IRON, [du, 0, dw]) }
  })
}

function ramp(s: Shape, { left, right, deep }: Ramp) {
  const t = shares(left), n = left.length - 1, y = (i: number) => (i ? -deep * (i === n ? 1 : t[i] ** 1.05) : -0.02), p = ([u, w]: Spot, v: number): P3 => [u, v, w]
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [left[i], left[i + 1], right[i + 1], right[i]]
    s.flat([p(d, y(i)), p(a, y(i)), p(b, y(i + 1)), p(c, y(i + 1))].reverse(), WAY)
    // Walls to both sides, seen from the way, and their caps.
    s.flat([p(b, y(i + 1)), p(a, y(i)), p(a, 0.12), p(b, 0.12)].reverse(), WALL, true).flat([p(c, y(i + 1)), p(d, y(i)), p(d, 0.12), p(c, 0.12)], WALL, true)
    // A yellow line down the middle of the way.
    const m = (q: Spot, r: Spot, k: number): Spot => [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]
    s.flat([p(m(a, d, 0.486), y(i) + 0.012), p(m(b, c, 0.486), y(i + 1) + 0.012), p(m(b, c, 0.514), y(i + 1) + 0.012), p(m(a, d, 0.514), y(i) + 0.012)], LINE, true)
  }
  // The gate: dark, with a beam over it and a lamp inside.
  const [a, b] = [left[n], right[n]], [du, dw] = [b[0] - a[0], b[1] - a[1]], q = (k: number): Spot => [a[0] + du * k, a[1] + dw * k]
  s.flat([p(a, -deep), p(b, -deep), p(b, -0.55), p(a, -0.55)], DARK, true).flat([p(a, -0.55), p(b, -0.55), p(b, 0.12), p(a, 0.12)], WALL, true)
  s.bar(p(q(0.3), -0.66), p(q(0.7), -0.66), 0.1, 0.06, LIGHT, [0, 1, 0], true)
}
/** Before the ramp a box with a button, and an arm across the way. */
function barrier(s: Shape, { left, right }: Ramp) {
  const a = left[0], b = right[0], [du, dw] = [(b[0] - a[0]), (b[1] - a[1])], long = Math.hypot(du, dw), p = (d: number, v: number): P3 => [a[0] + (du / long) * d, v, a[1] + (dw / long) * d]
  s.box(a[0] - 0.42, -0.1, a[1] - 0.18, a[0] - 0.08, 1.05, a[1] + 0.18, STEEL, 'b').box(a[0] - 0.44, 1.05, a[1] - 0.2, a[0] - 0.06, 1.1, a[1] + 0.2, RED, 'b')
  for (let i = 0; i < 8; i++) s.bar(p(-0.2 + ((long + 0.1) * i) / 8, 0.93), p(-0.2 + ((long + 0.1) * (i + 1)) / 8, 0.93), 0.035, 0.09, i % 2 ? RED : WHITE, [0, 1, 0], true)
}

/** A house of dark steel and glass for the lift, with a low gable. */
function lift(s: Shape) {
  const h = 1.55, top = 3.05
  s.box(-h - 0.12, -0.2, -h - 0.12, h + 0.12, 0.1, h + 0.12, CAP, 'b')
  for (const u of [-1, 1]) for (const w of [-1, 1]) s.box(u * (h - 0.16) - 0.16, 0.1, w * (h - 0.16) - 0.16, u * (h - 0.16) + 0.16, top, w * (h - 0.16) + 0.16, STEEL, 'tb')
  for (let k = 0; k < 4; k++) {
    const c = [1, 0, -1, 0][k], d = [0, 1, 0, -1][k], p = (u: number, v: number, w: number): P3 => [u * c - w * d, v, u * d + w * c], quad = (u0: number, v0: number, u1: number, v1: number, w: number, of: typeof PANE) => s.flat([p(u0, v0, w), p(u1, v0, w), p(u1, v1, w), p(u0, v1, w)], of)
    quad(-h + 0.3, 0.1, h - 0.3, top, h - 0.12, PANE)
    for (const u of k ? [-0.42, 0.42] : [0]) s.bar(p(u, 0.1, h - 0.1), p(u, top, h - 0.1), 0.06, 0.06, STEEL, p(0, 0, 1))
    for (const v of [0.32, 2.35]) s.bar(p(-h + 0.3, v, h - 0.1), p(h - 0.3, v, h - 0.1), 0.05, 0.1, STEEL)
    // The gable, low as on a temple.
    s.flat([p(-h - 0.14, top + 0.3, h + 0.14), p(h + 0.14, top + 0.3, h + 0.14), p(0, top + 0.72, h + 0.14)], STEEL)
  }
  s.box(-h - 0.05, top, -h - 0.05, h + 0.05, top + 0.18, h + 0.05, STEEL).box(-h - 0.18, top + 0.18, -h - 0.18, h + 0.18, top + 0.3, h + 0.18, STEEL)
  for (let k = 0; k < 4; k++) { const c = [1, 0, -1, 0][k], d = [0, 1, 0, -1][k], p = (u: number, v: number, w: number): P3 => [u * c - w * d, v, u * d + w * c]; for (const m of [-1, 1]) s.flat(m > 0 ? [p(h + 0.14, top + 0.3, h + 0.14), p(h + 0.14, top + 0.3, h + 0.14), p(0, top + 0.72, 0), p(0, top + 0.72, h + 0.14)] : [p(-h - 0.14, top + 0.3, h + 0.14), p(0, top + 0.72, h + 0.14), p(0, top + 0.72, 0)], STEEL, true) }
  s.box(-0.3, top - 0.24, h - 0.02, 0.3, top - 0.1, h + 0.03, LIGHT)
}

/** Stairs between walls, a railing on three sides. */
function stairs(s: Shape, [from, to]: Spot) {
  const { u0, u1 } = WIDE, way = Math.sign(to - from), long = Math.abs(to - from), n = Math.floor(long / 0.31), deep = n * 0.165, w = (d: number) => from + way * d
  const box = (d0: number, d1: number, v0: number, v1: number, of: typeof CAP, a = u0, b = u1) => s.box(a, v0, Math.min(w(d0), w(d1)), b, v1, Math.max(w(d0), w(d1)), of, 'b')
  for (let i = 0; i < n; i++) box(i * 0.31, (i + 1) * 0.31, -(i + 1) * 0.165 - 0.3, -(i + 1) * 0.165 + 0.0, STEP)
  for (const u of [u0, u1]) s.flat([[u, -deep, w(long)], [u, -deep, w(0)], [u, 0.2, w(0)], [u, 0.2, w(long)]], WALL, true)
  s.flat([[u0, -deep, w(long)], [u1, -deep, w(long)], [u1, -0.35, w(long)], [u0, -0.35, w(long)]], DARK, true).flat([[u0, -0.35, w(long)], [u1, -0.35, w(long)], [u1, 0.2, w(long)], [u0, 0.2, w(long)]], WALL, true)
  // A sill of stone round it on three sides, railing and piers on top.
  box(-0.1, long + 0.4, -0.1, 0.2, CAP, u0 - 0.4, u0); box(-0.1, long + 0.4, -0.1, 0.2, CAP, u1, u1 + 0.4); box(long, long + 0.4, -0.1, 0.2, CAP)
  rail(s, [[u0 - 0.2, w(0.1)], [u0 - 0.2, w(long / 2)], [u0 - 0.2, w(long + 0.2)], [u1 + 0.2, w(long + 0.2)], [u1 + 0.2, w(long / 2)], [u1 + 0.2, w(0.1)]], 0.2)
}

const pit = ([from, to]: Spot): Spot[] => [[WIDE.u0, from], [WIDE.u1, from], [WIDE.u1, to], [WIDE.u0, to]]
/** Round the deep end from the street to the street: the way in stays open. */
const sides = ({ left, right }: Ramp): Spot[] => [...left, ...right.slice().reverse()]

export const ways: Thing = {
  name: 'ways down',
  holes: [...RAMPS.flatMap(pieces).map(map), ...STAIRS.map((p) => map(pit(p)))],
  posts: [...RAMPS.flatMap((r) => fence(map(outline(r)), 0.35, true)), ...STAIRS.flatMap((p) => fence(map(pit(p)), 0.4, true)), ...LIFTS.flatMap(([u, w]) => { const h = 1.3; return fence(map([[u - h, w - h], [u + h, w - h], [u + h, w + h], [u - h, w + h]]), 0.45, true) })],
  shut: LIFTS.map(([u, w]) => map([[u - 1.3, w - 1.3], [u + 1.3, w - 1.3], [u + 1.3, w + 1.3], [u - 1.3, w + 1.3]])),
  room: [...RAMPS.flatMap(({ left, right }) => left.map((p, i) => { const [x, z] = at((p[0] + right[i][0]) / 2, (p[1] + right[i][1]) / 2); return { x, z, r: 4 } })), ...LIFTS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 3 } }), ...STAIRS.map(([a, b]) => { const [x, z] = at(-58, (a + b) / 2); return { x, z, r: 4.5 } })],
  lamps: [...RAMPS.map(({ left, right }) => { const a = left[left.length - 1], b = right[right.length - 1], [x, z] = at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return { x, z, high: 1, power: 0.25, tone: [1, 0.86, 0.62] as [number, number, number], reach: 6 } }), ...LIFTS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 2.8, power: 0.3, tone: [1, 0.9, 0.72] as [number, number, number], reach: 7 } })],
  build(s, ground) {
    const low = ground(ORIGIN.x + 56, ORIGIN.z), here = () => s.stand(ORIGIN.x, low, ORIGIN.z, ORIGIN.turn)
    here()
    for (const r of RAMPS) { ramp(s, r); barrier(s, r); rail(s, sides(r), 0.12) }
    for (const p of STAIRS) stairs(s, p)
    for (const [u, w, turn] of LIFTS) { const [x, z] = at(u, w); s.stand(x, ground(x, z), z, ORIGIN.turn + turn); lift(s) }
    s.stand(0, 0, 0)
  },
}
