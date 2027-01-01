/** The monument to Alfonso XII on the far shore, as it is seen over the water: a half circle of columns between two carved ends, broad steps down to the pond with lions on their blocks, in its middle a tower with a rider of bronze. Nobody comes nearer than the breadth of the pond; what is carved here is no more than its outline. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import { posts } from '../cibeles/masonry'
import { lit } from '../mayor/arcades'
import { grown, lid, oblong, outwards, run } from '../espana/mould'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { FLOOR, MONUMENT, RADIUS, STEPS, WATER } from './places'
import { ball, both, fine } from './plan'

/** Lamps at its feet shine up at the stone after sunset. */
const STONE = lit(paint([0.52, 0.475, 0.39], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.4, 0.365, 0.3], 'stone', { rough: 0.85, shade: 0.35 })), SHAFT = lit(paint([0.46, 0.45, 0.42], 'stone', { rough: 0.7 })), MARBLE = lit(paint([0.66, 0.64, 0.6], 'stone', { rough: 0.6 })), WALL = paint([0.47, 0.435, 0.365], 'stone', { rough: 0.84 }), STEP = paint([0.33, 0.315, 0.285], 'stone', { rough: 0.85 })
const BRONZE = lit(paint([0.05, 0.055, 0.05], 'stone', { rough: 0.45, metal: 0.5 })), GREEN = lit(paint([0.1, 0.15, 0.115], 'stone', { rough: 0.6, metal: 0.25 })), DARK = paint([0.06, 0.055, 0.05], 'plain', { rough: 0.9, shade: 0.6 })

/** It looks over the water to the west: u to the south, w towards the water, heights from its floor. */
const FRAME = { x: MONUMENT.x, z: MONUMENT.z, turn: Math.PI / 2 + MONUMENT.turn }, WET = WATER - FLOOR
const RAD = Math.PI / 180
/** So many degrees from the way to the land, to the south, and metres from the middle. */
const round = (a: number, r: number): Spot => [Math.sin(a * RAD) * r, -Math.cos(a * RAD) * r]
const arc = (r: number, from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => round(from + ((to - from) * i) / n, r))
/** An outline against the clock, however it was given. */
const ccw = (line: Spot[]): Spot[] => { const o = outwards(line), c = [0, 1].map((k) => line.reduce((t, p) => t + p[k], 0) / line.length); return line.reduce((t, p, i) => t + o[i][0] * (p[0] - c[0]) + o[i][1] * (p[1] - c[1]), 0) > 0 ? line : line.slice().reverse() }

/** The half circle: degrees from its gap to its ends, its two rows of columns, the beam over them. */
const OPEN = 6, END = 91, ROWS = [25.95, 28.65] as const, BEAM = { in: 25.3, out: 29.3, from: 4.45, to: 5.85 } as const, FOOT = 0.42
function colonnade(s: Shape) {
  const n = small ? 12 : 26, many = 14
  both((e) => {
    const [a, b] = [e * OPEN, e * END], belt = (r0: number, r1: number) => ccw([...arc(r1, a, b, n), ...arc(r0, b, a, n)])
    const floor = belt(BEAM.in - 0.5, BEAM.out + 0.4); run(s, floor, [[0.32, -0.2], [0.32, 0.2], [0, 0.2], [0, FOOT]], STEP); lid(s, floor, FOOT, STEP)
    for (let i = 0; i < many; i++) for (const r of ROWS) {
      const [u, w] = round(a + e * 2 + ((b - a - e * 3.4) * i) / (many - 1), r)
      s.box(u - 0.36, FOOT, w - 0.36, u + 0.36, FOOT + 0.14, w + 0.36, STONE, 'b').lathe([[0.34, FOOT + 0.14], [0.29, FOOT + 0.3], [0.27, FOOT + 1.4], [0.225, BEAM.from - 0.34], [0.3, BEAM.from - 0.2], [0.34, BEAM.from - 0.08], [0.34, BEAM.from]], 9, SHAFT, u, w)
    }
    const beam = belt(BEAM.in, BEAM.out), { from, to } = BEAM
    run(s, beam, [[0, from], [0, from + 0.3], [0.05, from + 0.32], [0.05, from + 0.5], [0, from + 0.52], [0, from + 0.92], [0.12, from + 0.98], [0.42, from + 1.08], [0.42, from + 1.24], [0.5, to]], STONE); lid(s, beam, from, SHADED, true); lid(s, grown(beam, 0.5), to, STONE)
    for (const r of [BEAM.in, BEAM.out]) {
      const line = arc(r, a, b, n); posts(s, line, to, 0.92, STONE, small ? 1.2 : 0.55, 0.17)
      for (let i = 0; i <= 7; i++) { const [u, w] = round(a + ((b - a) * i) / 7, r); s.box(u - 0.26, to, w - 0.26, u + 0.26, to + 1, w + 0.26, STONE, 'b').lathe([[0.16, to + 1], [0.1, to + 1.1], [0.27, to + 1.35], [0.2, to + 1.55], [0.08, to + 1.62], [0.14, to + 1.75], [0, to + 1.95]], 7, STONE, u, w) }
    }
    // The carved end: a block with pilasters, a doorway's shadow, and on it a great heap of scrolls and shields.
    const [u, w] = round(e * 95.2, (BEAM.in + BEAM.out) / 2), c = 2.15, d = 2.45, block = oblong(u - d, u + d, w - c, w + c)
    run(s, block, [[0.35, -0.2], [0.35, 0.8], [0.12, 0.95], [0, 1], [0, from - 0.3], [0.1, from - 0.2], [0.1, from], [0, from + 0.02], [0, from + 0.9], [0.45, from + 1.1], [0.55, to], [0.1, to + 0.1], [0.1, to + 0.7], [0.3, to + 0.85], [0.3, to + 1]], STONE); lid(s, grown(block, 0.3), to + 1, STONE)
    for (const k of [-1.75, 1.75]) s.box(u + k - 0.38, 1, w + c, u + k + 0.38, from - 0.3, w + c + 0.14, STONE, 'kb')
    s.box(u - 1, 1, w + c, u + 1, 1.5, w + c + 1.2, STONE, 'kb'); crowd(s, [[u, 1.5, w + c + 0.55, 1.5]], GREEN, 5 + e)
    const t = to + 1; s.lathe([[1.9, t], [1.75, t + 0.5], [1.95, t + 0.9], [1.6, t + 1.5], [1.15, t + 2], [1.25, t + 2.3], [0.7, t + 2.8], [0, t + 3.1]], fine(14), STONE, u, w)
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ball(s, u + Math.cos(a) * 1.75, t + 0.7 + (i % 2) * 0.55, w + Math.sin(a) * 1.75, 0.42, STONE, 6) }
  })
}
/** Groups of people in stone or bronze, each told by its place and how high it is: draped bodies that lean to one another. */
function crowd(s: Shape, all: readonly (readonly [number, number, number, number])[], what: Paint, seed: number) {
  const r = dice(seed)
  for (const [u, v, w, high] of all) {
    const k = high / 1.75, lean = (r.next() - 0.5) * 0.35, side = (r.next() - 0.5) * 0.3, top: P3 = [u + lean * k, v + 1.38 * k, w + side * k], arm = r.next() > 0.5 ? 1 : -1
    s.tube([[u, v, w], [u + lean * 0.2 * k, v + 0.5 * k, w], [u + lean * 0.6 * k, v + 0.95 * k, w + side * 0.5 * k], top], [0.36 * k, 0.27 * k, 0.2 * k, 0.15 * k], what, 7); ball(s, top[0], top[1] + 0.2 * k, top[2], 0.13 * k, what, 6)
    s.tube([[top[0] + arm * 0.14 * k, top[1] - 0.05 * k, top[2]], [top[0] + arm * 0.42 * k, top[1] - 0.18 * k, top[2] + 0.1 * k], [top[0] + arm * 0.56 * k, top[1] + (r.next() - 0.3) * 0.6 * k, top[2] + 0.12 * k]], [0.08 * k, 0.07 * k, 0.05 * k], what, 5)
  }
}
/** A shape with four arms and re-entrant corners: half of an arm, how far it reaches, where its corner lies. */
const cross = (half: number, far: number, near: number): Spot[] => ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).flatMap(([a, b], i): Spot[] => { const q: Spot[] = [[half, far], [half, near], [near, near], [near, half], [far, half]], turned = (i % 2 ? q.slice().reverse() : q).map(([x, y]): Spot => [a * x, b * y]); return turned })
function tower(s: Shape) {
  // Four steps, then the foot with a picture of bronze on every side.
  for (let i = 0; i < 4; i++) { const h = 7.2 - i * 0.4, line = oblong(-h, h, -h, h); run(s, line, [[0, i * 0.24 - 0.1], [0, i * 0.24 + 0.24]], STEP); lid(s, line, i * 0.24 + 0.24, STEP) }
  const base = ccw(cross(2.3, 4.5, 3.25)), v = 0.96
  run(s, base, [[0.55, v], [0.55, v + 0.75], [0.3, v + 0.85], [0.36, v + 1], [0.28, v + 1.15], [0.05, v + 1.3], [-0.16, v + 3.1], [0, v + 3.2], [0.08, v + 3.45], [0.42, v + 3.6], [0.42, v + 3.9], [-0.55, v + 4.1]], STONE); lid(s, grown(base, -0.55), v + 4.1, STONE)
  for (const [c, d] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const o = (a: number, b: number, y: number): P3 => [c * a + d * b, y, d * a - c * b]; s.flat([o(4.5, -1.75, v + 1.4), o(4.5, 1.75, v + 1.4), o(4.4, 1.75, v + 2.95), o(4.4, -1.75, v + 2.95)], BRONZE, true) }
  const mid = ccw(cross(1.75, 3.3, 2.5)), t = v + 4.1
  run(s, mid, [[0.1, t], [0.1, t + 0.25], [0, t + 0.35], [-0.12, t + 2], [0.18, t + 2.15], [0.22, t + 2.4], [-0.35, t + 2.5]], STONE); lid(s, grown(mid, -0.35), t + 2.5, STONE)
  for (const e of [1, -1]) s.box(-0.95, t + 0.6, e * 3.25 - 0.08, 0.95, t + 1.7, e * 3.25 + 0.08, BRONZE)
  const up = t + 2.5
  // People of bronze before and behind, of marble at both sides.
  for (const e of [1, -1]) { crowd(s, [[0, up, e * 2.6, 2.9], [-0.95, up, e * 2.5, 2.3], [0.95, up, e * 2.5, 2.4], [-1.5, up - 0.3, e * 2.9, 1.6], [1.5, up - 0.3, e * 2.9, 1.5]], BRONZE, 31 + e); crowd(s, [[e * 3.9, t, 0, 3.1], [e * 3.7, t, -1, 2.6], [e * 3.8, t, 1, 2.7], [e * 4.3, t - 0.2, 0.7, 1.8]], MARBLE, 47 + e); s.lathe([[1.5, t - 0.1], [1.3, t + 0.5], [0.7, t + 1.1], [0, t + 1.3]], 9, MARBLE, e * 3.6, 0) }
  // The shaft with its columns in pairs: bronze at their feet and heads.
  const top = up + 7.9, core = oblong(-1.5, 1.5, -1.5, 1.5); run(s, core, [[0.2, up], [0.2, up + 0.5], [0, up + 0.6], [0, top]], STONE)
  for (const a of [-1.72, 1.72]) for (const b of [-1.72, -0.78, 0.78, 1.72]) { s.lathe([[0.44, up], [0.42, up + 0.2], [0.37, up + 0.3], [0.39, up + 1.7], [0.35, up + 1.8]], 10, BRONZE, a, b).lathe([[0.33, up + 1.8], [0.32, up + 4], [0.28, top - 0.85]], 12, SHAFT, a, b).lathe([[0.29, top - 0.85], [0.31, top - 0.5], [0.46, top - 0.1], [0.46, top]], 10, BRONZE, a, b) }
  both((e) => { s.lathe([[0.55, up + 3.4], [0.8, up + 4], [0.8, up + 5], [0.45, up + 5.6], [0, up + 5.8]], 10, STONE, 0, e * 1.35, 0.35); s.lathe([[0.1, up + 3], [0.6, up + 4], [0.6, up + 5], [0, up + 5.8]], 10, STONE, e * 1.45, 0, 1) })
  const brow = oblong(-2.12, 2.12, -2.12, 2.12); lid(s, brow, top, SHADED, true)
  run(s, brow, [[0, top], [0, top + 0.4], [0.06, top + 0.45], [0, top + 0.5], [0, top + 1.15], [0.16, top + 1.25], [0.2, top + 1.45], [0.66, top + 1.6], [0.66, top + 1.85], [0.76, top + 2.1]], STONE); lid(s, grown(brow, 0.76), top + 2.1, STONE); lid(s, grown(brow, 0.66), top + 1.6, SHADED, true)
  const k = top + 2.1, plinth = oblong(-1.95, 1.95, -2.1, 2.1); run(s, plinth, [[0.1, k], [0.1, k + 0.35], [-0.1, k + 0.45], [-0.25, k + 1.35], [0, k + 1.5], [0, k + 1.65], [-0.4, k + 1.75]], BRONZE); lid(s, grown(plinth, -0.4), k + 1.75, BRONZE)
  for (const a of [-1, 1]) for (const b of [-1, 1]) { ball(s, a * 2, k + 0.55, b * 2.15, 0.38, BRONZE, 6); s.tube([[a * 2, k + 0.8, b * 2.15], [a * 2.2, k + 1.5, b * 2.35]], [0.2, 0.08], BRONZE, 5) }
  s.lathe([[1.55, k + 1.7], [1.35, k + 2], [0.8, k + 2.2], [0, k + 2.3]], 9, BRONZE, 0, 0, 1.15)
  rider(s, k + 2.1)
}
/** A horse that stands with one leg forward and its neck arched, on it a man in uniform with his staff lowered: drawn with tubes, by eye for the proportions of a horse. */
function rider(s: Shape, v: number) {
  const b = BRONZE, r = small ? 6 : 9, p = (u: number, y: number, w: number): P3 => [u, v + y, w]
  s.tube([p(0, 2.15, -1.3), p(0, 2.3, -0.95), p(0, 2.2, -0.2), p(0, 2.25, 0.5), p(0, 2.35, 0.95)], [0.3, 0.56, 0.52, 0.56, 0.4], b, r)
  s.tube([p(0, 2.45, 0.8), p(0, 3, 1.2), p(0, 3.5, 1.38), p(0, 3.72, 1.5)], [0.46, 0.34, 0.24, 0.2], b, r).tube([p(0, 3.72, 1.42), p(0, 3.58, 1.78), p(0, 3.2, 2.08)], [0.19, 0.17, 0.1], b, r)
  both((e) => s.tube([p(e * 0.1, 3.8, 1.42), p(e * 0.13, 4, 1.45)], [0.06, 0.01], b, 4)); s.tube([p(0, 3.85, 1.4), p(0, 3.5, 1.12), p(0, 3, 0.8)], [0.06, 0.14, 0.08], b, 5)
  // Legs: the near fore one stepping out.
  for (const [u, w, line] of [[0.24, 0.72, [[0, 2.1], [0.25, 1.35], [0.15, 0.75], [0.3, 0.1]]], [-0.24, 0.72, [[0, 2.1], [0, 1.25], [0, 0.6], [0.05, 0]]], [0.26, -1, [[0, 2.2], [0.05, 1.45], [-0.2, 0.9], [-0.1, 0]]], [-0.26, -1, [[0, 2.2], [0.25, 1.45], [0.05, 0.9], [0.25, 0]]]] as const) s.tube((line as readonly (readonly [number, number])[]).map(([d, y]) => p(u, y, w + d)), [0.26, 0.16, 0.09, 0.12], b, 6)
  s.tube([p(0, 2.5, -1.35), p(0, 2.4, -1.7), p(0, 1.6, -1.85), p(0, 0.9, -1.7)], [0.1, 0.16, 0.16, 0.04], b, 6)
  s.tube([p(0, 2.55, -0.2), p(0, 3.1, -0.15), p(0, 3.75, -0.05), p(0, 4.05, -0.05)], [0.34, 0.28, 0.33, 0.12], b, r); ball(s, 0, v + 4.3, 0, 0.2, b, 8); s.lathe([[0.24, v + 4.38], [0.2, v + 4.5], [0.17, v + 4.66], [0, v + 4.72]], 8, b, 0, 0)
  both((e) => { s.tube([p(e * 0.3, 2.75, -0.15), p(e * 0.58, 2.3, 0.28), p(e * 0.6, 1.55, 0.12), p(e * 0.6, 1.4, 0.4)], [0.22, 0.17, 0.12, 0.08], b, 6); s.tube([p(e * 0.34, 3.72, -0.05), p(e * 0.5, 3.25, 0.05), e > 0 ? p(0.15, 3.05, 0.55) : p(-0.75, 2.85, 0.35)], [0.13, 0.11, 0.07], b, 6) })
  s.tube([p(-0.75, 2.85, 0.35), p(-1.25, 2.35, 0.95)], [0.04, 0.02], b, 4)
}
/** The steps into the water, and the blocks that part them: how far from the middle of the steps, and half as wide. */
const SIDE = 44, BLOCKS = [15, 43] as const
function steps(s: Shape) {
  const many = 14, n = small ? 10 : 26, deep = (STEPS.out - STEPS.in) / (many - 1), rise = (0.2 - WET) / many, edge = (r: number, i: number): Spot => round(180 - SIDE + (2 * SIDE * i) / n, r)
  for (let k = 0; k < many; k++) { const r = STEPS.in + deep * k, y = -rise * k; for (let i = 0; i < n; i++) { const [a, b, c, d] = [edge(r, i), edge(r, i + 1), edge(r + deep, i), edge(r + deep, i + 1)]; s.flat([[a[0], y, a[1]], [a[0], y - rise, a[1]], [b[0], y - rise, b[1]], [b[0], y, b[1]]], STEP, true); s.flat([[a[0], y - rise, a[1]], [c[0], y - rise, c[1]], [d[0], y - rise, d[1]], [b[0], y - rise, b[1]]], STEP, true) } }
  both((e) => { for (const a of BLOCKS) {
    const [x, z] = round(180 - e * a, 25.3), turn = -e * a * RAD * -1, place = (u: number, w: number): [number, number] => [x + u * Math.cos(turn) - w * Math.sin(turn), z + u * Math.sin(turn) + w * Math.cos(turn)], box = (l: number, r: number, b: number, f: number) => ccw([place(l, f), place(r, f), place(r, b), place(l, b)])
    const line = box(-1.6, 1.6, -3.2, 2.6), low = box(-1.9, 1.9, 2.4, 4.6)
    run(s, line, [[0.1, WET - 0.5], [0.1, -0.4], [0, -0.3], [0, 0.75], [0.14, 0.85], [0.14, 1.05]], STONE); lid(s, grown(line, 0.14), 1.05, STONE); run(s, low, [[0, WET - 0.5], [0, -1], [0.1, -0.9], [0.1, -0.75]], STONE); lid(s, grown(low, 0.1), -0.75, STONE)
    const to = (u: number, y: number, w: number): P3 => { const [p, q] = place(u, w); return [p, y, q] }
    // A lion on it, somebody of the sea at its foot.
    s.tube([to(0, 2.5, -2.35), to(0, 2.6, -1.7), to(0, 2.45, -0.5), to(0, 2.7, 0.7), to(0, 3.05, 1.2)], [0.3, 0.52, 0.45, 0.6, 0.55], GREEN, 8); const [p, q] = place(0, 1.55); ball(s, p, 3.35, q, 0.62, GREEN, 9); s.tube([to(0, 3.4, 1.8), to(0, 3.25, 2.3), to(0, 3.2, 2.5)], [0.36, 0.26, 0.14], GREEN, 6)
    for (const [h, a, b] of [[-0.34, 0.75, 1.35], [0.34, 0.75, 0.6], [-0.34, -1.9, -1.6], [0.34, -1.9, -2.3]] as const) s.tube([to(h, 2.5, a), to(h, 1.75, (a + b) / 2), to(h, 1.15, b), to(h, 1.1, b + 0.25)], [0.3, 0.2, 0.15, 0.17], GREEN, 6)
    s.tube([to(0, 2.7, -2.5), to(0, 2.1, -3), to(0, 1.5, -2.95)], [0.09, 0.07, 0.12], GREEN, 5)
    const [m, o] = place(0, 3.4); crowd(s, [[m, -0.75, o, 1.9]], GREEN, 70 + a + e); s.tube([to(0, -0.4, 3.4), to(e * 0.9, -0.55, 3.9), to(e * 1.5, -0.3, 3.5), to(e * 1.8, 0.1, 3.7)], [0.34, 0.28, 0.16, 0.05], GREEN, 6)
  } })
}
/** A terrace over the water beside the steps, as the picture from the air shows the northern one. */
const TERRACE: Spot[] = [[40, 12.3], [36.7, 25.3], [28.1, 23.2], [26.9, 25.4], [23.6, 26.1], [20.1, 24], [18.1, 22], [18.7, 20.9], [13, 18.2], [24, 4]]
function terraces(s: Shape) {
  // The low wall that holds its floor towards the trees.
  s.drawn(arc(RADIUS - 0.2, -128, 128, small ? 16 : 40), arc(0, -128, 128, small ? 16 : 40).map(() => 0), [[-0.1, -2.2], [-0.1, 0.1], [0.3, 0.1]], WALL)
  both((e) => {
    const line = ccw(TERRACE.map(([u, w]): Spot => [e * u, w]))
    run(s, line, [[0.25, WET - 0.6], [0.25, WET + 0.5], [0.08, WET + 0.65], [0.08, -0.35], [0.24, -0.25], [0.24, -0.02]], WALL); lid(s, grown(line, 0.24), -0.02, STEP)
    const front = TERRACE.slice(0, 7).map(([u, w]): Spot => [e * u, w]); posts(s, front, 0, 1, STONE, small ? 1.1 : 0.5, 0.2)
    for (const [u, w] of front) s.box(u - 0.34, 0, w - 0.34, u + 0.34, 1.12, w + 0.34, STONE, 'b')
    // A mouth in the wall from which the pond is filled.
    s.box(e * 32.6 - 0.9, WET + 0.5, 24.2, e * 32.6 + 0.9, WET + 1.5, 24.9, DARK, 'k')
  })
}

export const monument: Thing = {
  name: 'monument to Alfonso XII', holes: [], posts: [], room: [], lamps: [],
  build(s) { s.stand(FRAME.x, FLOOR, FRAME.z, FRAME.turn); steps(s); terraces(s); colonnade(s); tower(s); s.stand(0, 0, 0) },
}
