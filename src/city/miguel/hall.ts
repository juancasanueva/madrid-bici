/** The hall behind the glass: its floor, the ceiling of thin bricks between trusses, the lanterns that raise it over the two naves, the columns within; and the roof as one sees it from above. */
import { small } from '../../core/small'
import { paint, type P3, type Shape } from '../shape'
import { lid } from '../espana/mould'
import type { Spot } from '../thing'
import { IRON, ring } from './frame'
import { at, axes, BLOCKS, CEILING, CREST, EAVES, FLOOR, HALL, LANTERNS, RIDGE, SIDES } from './places'

/** Inside, everything stands in the light of its lamps, more of it after sunset; near the floor and in corners less. */
export const lit = (tone: readonly number[], glow = 0.8) => paint(tone, 'lamp', { rough: 0.6, glow })
const WAY = lit([0.14, 0.1, 0.07], 0.5), BEAM = lit([0.055, 0.04, 0.033], 0.35), POST = lit([0.075, 0.053, 0.042], 0.5), TILES = paint([0.36, 0.145, 0.08], 'brick', { rough: 0.85 }), CLAY = paint([0.34, 0.13, 0.07], 'plain', { rough: 0.85 })
/** Panels of thin bricks, each fired a little differently. */
const BRICKS = [0.82, 0.93, 1, 1.1].map((k) => lit([0.5 * k, 0.2 * k, 0.07 * k], 0.62)), PANE = lit([1, 0.72, 0.38], 0.9)
const brick = (k: number) => BRICKS[Math.floor((Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1) * 4)]

const U = [LANTERNS[0][0], LANTERNS[3][1]], W = [LANTERNS[0][2], LANTERNS[4][3]]
/** A place on the edge of the field of lanterns, as near as can be to a place of the outline. */
const near = (x: number, z: number): Spot => { const [u, w] = axes(x, z); return [Math.min(Math.max(u, U[0]), U[1]), Math.min(Math.max(w, W[0]), W[1])] }

/** Everything in the axes of the hall. */
export function hall(s: Shape) {
  s.stand(0, FLOOR, 0)
  lid(s, ring(-0.6), 0.004, WAY); s.stand(HALL.x, FLOOR, HALL.z, HALL.turn)
  paving(s)
  ceiling(s); LANTERNS.forEach((l, i) => lantern(s, l, i))
  for (const { u, w, h, d, turn } of BLOCKS) { const [x, z] = at(u, w); s.stand(x, FLOOR, z, turn); for (const e of [-1, 1]) for (const f of w > -2 && w < 2 ? [-1, 1] : [w > 0 ? -1 : 1]) post(s, e * h, f * (d - 0.1)) }
  s.stand(HALL.x, FLOOR, HALL.z, HALL.turn)
}
/** How bright the floor is at a place: before the counters most, dark along their feet and between them. */
function bright(u: number, w: number) {
  const off = Math.min(...BLOCKS.map((b) => { const c = Math.cos(b.turn - HALL.turn), n = Math.sin(b.turn - HALL.turn), x = u - b.u, y = w - b.w, p = Math.abs(x * c + y * n) - b.h, q = Math.abs(y * c - x * n) - b.d; return Math.max(p, q) < 0 ? Math.max(p, q) : Math.hypot(Math.max(p, 0), Math.max(q, 0)) }))
  return off < 0 ? 0.25 : 0.35 + 0.75 * Math.min(off / 0.6, 1) * Math.max(0.35, 1 - Math.max(off - 0.6, 0) * 0.45)
}
/** Bricks in fields within the ring of stalls, slabs along the glass. */
function paving(s: Shape) {
  const line = ring(-0.72).map(([x, z]) => axes(x, z)), step = small ? 1.6 : 0.8, u0 = -25.6, w0 = -13, inside = (u: number, w: number) => line.every(([a, b], i) => { const [c, d] = line[(i + 1) % line.length]; return (c - a) * (w - b) - (d - b) * (u - a) <= 1e-6 })
  const TONES = [[0.2, 0.115, 0.068], [0.26, 0.19, 0.125]], shades = new Map<number, ReturnType<typeof lit>>(), of = (kind: number, k: number) => { const q = Math.round(k * 12), key = kind * 100 + q; let p = shades.get(key); if (!p) shades.set(key, (p = lit(TONES[kind].map((c) => (c * q) / 12), 0.6))); return p }
  for (let i = 0; i * step < 54; i++) for (let j = 0; j * step < 27; j++) {
    const a = u0 + i * step, b = w0 + j * step, kind = a > -21.4 && a < 21.8 && b > -9.8 && b < 9.8 ? 0 : 1, own = 0.86 + 0.28 * (Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1), corners: Spot[] = [[a, b + step], [a + step, b + step], [a + step, b], [a, b]]
    if (!corners.every(([u, w]) => inside(u, w))) continue
    const k = corners.map(([u, w]) => s.corner([u, 0.012, w], [0, 1, 0], of(kind, bright(u, w) * own)))
    s.idx.push(k[0], k[1], k[2], k[0], k[2], k[3])
  }
}
/** A column of the hall, plainer than those of its fronts. */
function post(s: Shape, u: number, w: number) {
  s.lathe(small ? [[0.15, 0], [0.12, 0.35], [0.075, 0.45], [0.07, CEILING - 0.6], [0.16, CEILING - 0.25]] : [[0.15, 0], [0.15, 0.12], [0.11, 0.18], [0.11, 0.9], [0.135, 0.93], [0.135, 1], [0.08, 1.06], [0.072, CEILING - 0.72], [0.1, CEILING - 0.68], [0.08, CEILING - 0.6], [0.16, CEILING - 0.25]], 8, POST, u, w).box(u - 0.17, CEILING - 0.25, w - 0.17, u + 0.17, CEILING, w + 0.17, POST, 't')
}

/** From the eaves it rises to the field of the lanterns; a truss runs in from every column of the fronts. */
function ceiling(s: Shape) {
  const low = EAVES + 0.12, into = ([x, z]: Spot, v: number): P3 => { const [u, w] = axes(x, z); return [u, v, w] }
  SIDES.forEach((side, i) => {
    const c = Math.cos(side.turn), n = Math.sin(side.turn), on = (u: number, out: number): Spot => [side.x + u * c - out * n, side.z + u * n + out * c], { columns } = side, inner = columns.map((u) => { const p = on(u, 0); return near(p[0], p[1]) })
    for (let k = 0; k + 1 < columns.length; k++) {
      const a = into(on(columns[k], -0.05), low), b = into(on(columns[k + 1], -0.05), low), q0 = inner[k], q1 = inner[k + 1], parts = small ? 1 : 3
      for (let j = 0; j < parts; j++) {
        const mix = (p: P3, q: Spot, t: number): P3 => [p[0] + (q[0] - p[0]) * t, low + (CEILING - low) * t, p[2] + (q[1] - p[2]) * t], t0 = j / parts, t1 = (j + 1) / parts, quad = [mix(a, q0, t0), mix(a, q0, t1), mix(b, q1, t1), mix(b, q1, t0)]
        s.flat(quad.filter((p, m) => m === 0 || Math.hypot(p[0] - quad[m - 1][0], p[2] - quad[m - 1][2]) > 1e-3), brick(k * 3.1 + j * 7.7 + i * 17))
      }
      if (k) truss(s, a, [q0[0], CEILING, q0[1]])
    }
  })
  // Flat between the lanterns.
  const cells: [number, number, number, number][] = [[U[0], U[1], -1.1, 1]]
  for (const [w0, w1] of [[W[0], -1.1], [1, W[1]]]) for (let k = 0; k < 3; k++) cells.push([LANTERNS[k][1], LANTERNS[k + 1][0], w0, w1])
  for (const [u0, u1, w0, w1] of cells) s.flat([[u0, CEILING, w0], [u1, CEILING, w0], [u1, CEILING, w1], [u0, CEILING, w1]], brick(u0 + w0))
}
/** Rafter, tie and struts between them, from a at the eaves up to b. */
function truss(s: Shape, a: P3, b: P3) {
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]), on = (t: number, down: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - down, a[2] + (b[2] - a[2]) * t]
  if (long < 1.2) return
  s.bar(on(0, 0.06), on(1, 0.06), 0.1, 0.12, BEAM); s.bar(on(0, 0.55), on(1, 0.75), 0.07, 0.08, BEAM)
  const n = Math.max(2, Math.round(long / 1.1))
  for (let k = 0; k < n; k++) { const t = k / n, u = (k + 0.5) / n, v = (k + 1) / n; s.bar(on(t, 0.56 + 0.2 * t), on(u, 0.1), 0.035, 0.05, BEAM); if (!small) s.bar(on(u, 0.1), on(v, 0.56 + 0.2 * v), 0.035, 0.05, BEAM) }
}

/** Glowing panes all round, over them a hipped roof on trusses. */
function lantern(s: Shape, [u0, u1, w0, w1]: [number, number, number, number], i: number) {
  const foot = CEILING, sill = foot + 0.28, head = foot + 1.18, m = (w0 + w1) / 2, half = (w1 - w0) / 2, r0 = u0 + half, r1 = u1 - half, rise = RIDGE - head
  // Four walls, seen from within and from without.
  const walls: [Spot, Spot][] = [[[u0, w0], [u1, w0]], [[u1, w0], [u1, w1]], [[u1, w1], [u0, w1]], [[u0, w1], [u0, w0]]]
  walls.forEach(([a, b]) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / long, dw = (b[1] - a[1]) / long, n = Math.round(long / 1.3), on = (d: number, v: number, inn = 0): P3 => [a[0] + du * d - dw * inn, v, a[1] + dw * d + du * inn]
    s.flat([on(0, foot), on(0, sill), on(long, sill), on(long, foot)], BEAM, true).flat([on(0, sill), on(0, head), on(long, head), on(long, sill)], PANE, true)
    for (const v of [sill, head - 0.04]) s.bar(on(0, v, 0.03), on(long, v, 0.03), 0.1, 0.08, BEAM)
    for (let k = 0; k <= n; k++) s.bar(on((k * long) / n, foot, 0.03), on((k * long) / n, head, 0.03), k % 2 ? 0.06 : 0.12, 0.1, BEAM, [du, 0, dw])
  })
  const under = (h: number): P3[][] => [[[u0, h, w1], [r0, RIDGE + h - head, m], [r1, RIDGE + h - head, m], [u1, h, w1]], [[u1, h, w0], [r1, RIDGE + h - head, m], [r0, RIDGE + h - head, m], [u0, h, w0]], [[u0, h, w0], [r0, RIDGE + h - head, m], [u0, h, w1]], [[u1, h, w1], [r1, RIDGE + h - head, m], [u1, h, w0]]]
  under(head).forEach((q, k) => s.flat(q, brick(i * 5 + k)))
  // Tiles outside, a hand over the edge of the walls.
  const o = 0.3, h = head + 0.12, up = h + rise + 0.05, [a0, a1, b0, b1] = [u0 - o, u1 + o, w0 - o, w1 + o], low = h - (o * rise) / half
  s.flat([[a0, low, b1], [a1, low, b1], [r1, up, m], [r0, up, m]], TILES).flat([[a1, low, b0], [a0, low, b0], [r0, up, m], [r1, up, m]], TILES).flat([[a0, low, b0], [a0, low, b1], [r0, up, m]], TILES).flat([[a1, low, b1], [a1, low, b0], [r1, up, m]], TILES)
  s.flat([[a0, low, b0], [a1, low, b0], [a1, low, b1], [a0, low, b1]], IRON)
  for (const [p, q] of [[[r0, up, m], [r1, up, m]], [[a0, low, b0], [r0, up, m]], [[a0, low, b1], [r0, up, m]], [[a1, low, b0], [r1, up, m]], [[a1, low, b1], [r1, up, m]]] as [P3, P3][]) s.bar(p, q, 0.2, 0.12, CLAY)
  // Trusses across: two rafters, a tie, posts and struts; a lamp hangs from every second one.
  const n = Math.max(2, Math.round((r1 - r0) / 2.4))
  for (let k = 0; k <= n; k++) {
    const u = r0 + ((r1 - r0) * k) / n, p = (w: number, v: number): P3 => [u, v, w]
    for (const [e, side] of [[-1, w0], [1, w1]]) {
      s.bar(p(side, head - 0.02), p(m, RIDGE - 0.08), 0.08, 0.12, BEAM).bar(p(side, head - 0.02), p(m + e * half * 0.42, head + 0.55), 0.05, 0.06, BEAM)
      if (!small) s.bar(p(m + e * half * 0.42, head + 0.55), p(m + e * half * 0.5, head + rise * 0.48), 0.035, 0.05, BEAM)
      if (!small) s.bar(p(side, foot + 0.05), p(m + e * half * 0.7, head + 0.32), 0.05, 0.05, BEAM)
    }
    s.bar(p(m - half * 0.42, head + 0.55), p(m + half * 0.42, head + 0.55), 0.05, 0.06, BEAM)
  }
  for (const u of [r0, r1]) for (const [c, d] of [[u === r0 ? u0 : u1, w0], [u === r0 ? u0 : u1, w1]]) s.bar([c, head, d], [u, RIDGE - 0.08, m], 0.08, 0.12, BEAM)
}

/** What lies between the tiles over the eaves and the lanterns: hardly anyone sees it but birds. */
export function roof(s: Shape) {
  s.stand(HALL.x, FLOOR, HALL.z, HALL.turn)
  const outer = ring(-2.4).map(([x, z]) => axes(x, z)), v0 = CREST - 0.5, v1 = CEILING + 0.75, inner = outer.map(([u, w]): Spot => [u < 0 ? U[0] : U[1], w < 0 ? W[0] : W[1]])
  outer.forEach((a, i) => { const j = (i + 1) % outer.length, b = outer[j], p = inner[i], q = inner[j], face: P3[] = [[a[0], v0, a[1]], [b[0], v0, b[1]], [q[0], v1 + 0.2, q[1]], [p[0], v1 + 0.2, p[1]]]; s.flat(p[0] === q[0] && p[1] === q[1] ? face.slice(0, 3) : face, TILES) })
  s.flat([[U[0], v1 + 0.2, W[1]], [U[1], v1 + 0.2, W[1]], [U[1], v1 + 0.2, W[0]], [U[0], v1 + 0.2, W[0]]], TILES)
}
