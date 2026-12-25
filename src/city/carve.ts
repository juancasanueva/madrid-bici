/** Tools to cut stone with: faces that turn the right way by themselves, mouldings, things made on a lathe, leaves. */
import { c, f, ONLY, type Piece, type X, type Y, type Z } from './piece'

export type Spot = [X, Y, Z]
/** A usual cell. Which side of a face is its front is found out by placing it in this one. */
const USUAL = { wide: 3.4, high: 3.45, openW: 1.6, openH: 2.3, sill: 0.4, depth: 0.3, reach: 1.7 }
const placed = ([x, y, z]: Spot) => [
  (x[0] * USUAL.openW + x[1] * USUAL.wide) / 2 + x[2], y[0] * USUAL.openH + y[1] * USUAL.high + y[2] * USUAL.sill + y[3], z[0] + z[1] * USUAL.depth + z[2] * USUAL.reach,
]
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const unit = (v: number[]) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l) }

/** A face of four corners in their order round it. out: roughly where it looks, or the normal of each corner. */
export function face(p: Piece, spots: Spot[], part: number, out: number[] | number[][], only?: number[]) {
  const q = spots.map(placed), u = [0, 1, 2].map((k) => q[2][k] - q[0][k]), v = [0, 1, 2].map((k) => q[3][k] - q[1][k])
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  if (Math.hypot(...n) < 1e-9) return
  const each = Array.isArray(out[0]) ? (out as number[][]) : null, way = each ? [0, 1, 2].map((k) => each.reduce((s, e) => s + e[k], 0)) : (out as number[])
  const back = dot(n, way) < 0, real = unit(n.map((x) => (back ? -x : x))), order = back ? [3, 2, 1, 0] : [0, 1, 2, 3]
  p.corners(order.map((i) => [...spots[i], each ? each[i] : real, only?.[i]] as [X, Y, Z, number[], number?]), part)
}

/** A flat place to build on. u: along it, y: up, d: metres out of it. */
export interface Frame { at: (u: X, y: Y, d: number) => Spot; out: (u: number, y: number, d: number) => number[] }
/** The wall itself, or a plane before it. */
export const flat = (x: X = c(0), before = 0): Frame => ({ at: (u, y, d) => [[x[0] + u[0], x[1] + u[1], x[2] + u[2]], y, [before + d, 0, 0]], out: (u, y, d) => [u, y, d] })
/** One side of something round: `turn` to the right of straight ahead, m metres and k times the reach away from its axis. Lengths along it know no share of the opening. */
export const round = (turn: number, m: number, k = 0, x: X = c(0), before = 0): Frame => {
  const s = Math.sin(turn), o = Math.cos(turn)
  return { at: (u, y, d) => [[x[0], x[1] + o * u[1] + s * k, x[2] + o * u[2] + s * (m + d)], y, [before + o * (m + d) - s * u[2], 0, o * k - s * u[1]]], out: (u, y, d) => [o * u + s * d, y, o * d - s * u] }
}

/** A box on a frame. faces: f front, l left, r right, t top, b bottom. */
export function block(p: Piece, on: Frame, u0: X, u1: X, y0: Y, y1: Y, d0: number, d1: number, part: number, faces = 'flrtb') {
  const at = on.at
  if (faces.includes('f')) face(p, [at(u0, y0, d1), at(u1, y0, d1), at(u1, y1, d1), at(u0, y1, d1)], part, on.out(0, 0, 1))
  if (faces.includes('l')) face(p, [at(u0, y0, d0), at(u0, y0, d1), at(u0, y1, d1), at(u0, y1, d0)], part, on.out(-1, 0, 0))
  if (faces.includes('r')) face(p, [at(u1, y0, d1), at(u1, y0, d0), at(u1, y1, d0), at(u1, y1, d1)], part, on.out(1, 0, 0))
  if (faces.includes('t')) face(p, [at(u0, y1, d1), at(u1, y1, d1), at(u1, y1, d0), at(u0, y1, d0)], part, on.out(0, 1, 0))
  if (faces.includes('b')) face(p, [at(u0, y0, d0), at(u1, y0, d0), at(u1, y0, d1), at(u0, y0, d1)], part, on.out(0, -1, 0))
}

/**
 * A moulding drawn along the wall. line: its outline from below upwards, [metres out, metres up]. Without x it runs from cell
 * to cell, round the corners of the house, and is closed only where the row ends; with x it has sides of its own; open leaves them out.
 */
export function run(p: Piece, line: [number, number][], part: number, { y = (m: number): Y => f(0, m), x, back = 0, on = flat(), open = false }: { y?: (m: number) => Y; x?: [X, X]; back?: number; on?: Frame; open?: boolean } = {}) {
  const [x0, x1] = x ?? [c(-1), c(1)], turns = x ? undefined : Array(4).fill(ONLY.mitre)
  for (let i = 1; i < line.length; i++) {
    const [d0, y0] = line[i - 1], [d1, y1] = line[i]
    face(p, [on.at(x0, y(y0), d0), on.at(x1, y(y0), d0), on.at(x1, y(y1), d1), on.at(x0, y(y1), d1)], part, on.out(0, d0 - d1, y1 - y0), turns)
    if (!open) for (const [e, side] of [[x0, -1], [x1, 1]] as const) face(p, [on.at(e, y(y0), back), on.at(e, y(y0), d0), on.at(e, y(y1), d1), on.at(e, y(y1), back)], part, on.out(side, 0, 0), x ? undefined : Array(4).fill(ONLY.solid))
  }
}

/** Turned on a lathe about an upright axis. line: from below upwards, [metres from the axis, height, share of the reach]. soft: round upwards as well. */
export function lathe(p: Piece, line: [number, Y, number?][], n: number, part: number, { x = c(0), before = 0, from = 0, to = Math.PI * 2, soft = false }: { x?: X; before?: number; from?: number; to?: number; soft?: boolean } = {}) {
  const at = (a: number, [m, y, k = 0]: [number, Y, number?]): Spot => [[x[0], x[1] + Math.sin(a) * k, x[2] + Math.sin(a) * m], y, [before + Math.cos(a) * m, 0, Math.cos(a) * k]]
  const far = (l: [number, Y, number?]) => { const q = placed([c(0), l[1], [l[0], 0, l[2] ?? 0]]); return [q[2], q[1]] }
  const slopes = line.slice(1).map((l, i) => { const [r0, y0] = far(line[i]), [r1, y1] = far(l); return unit([y1 - y0, r0 - r1]) })
  for (let i = 1; i < line.length; i++) {
    const here = slopes[i - 1], low = soft && i > 1 ? unit([here[0] + slopes[i - 2][0], here[1] + slopes[i - 2][1]]) : here, high = soft && i < slopes.length ? unit([here[0] + slopes[i][0], here[1] + slopes[i][1]]) : here
    for (let j = 0; j < n; j++) {
      const a = from + ((to - from) * j) / n, b = from + ((to - from) * (j + 1)) / n, way = (t: number, s: number[]) => unit([Math.sin(t) * s[0], s[1], Math.cos(t) * s[0]])
      face(p, [at(a, line[i - 1]), at(b, line[i - 1]), at(b, line[i]), at(a, line[i])], part, [way(a, low), way(b, low), way(b, high), way(a, high)])
    }
  }
}

/** A round boss that looks out of the wall. */
export function boss(p: Piece, on: Frame, u: X, y: Y, r: number, d0: number, d1: number, n: number, part: number) {
  const at = (a: number, d: number, k = 1): Spot => on.at([u[0], u[1], u[2] + Math.cos(a) * r * k], [y[0], y[1], y[2], y[3] + Math.sin(a) * r * k], d)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, m = (a + b) / 2
    face(p, [at(a, d0), at(b, d0), at(b, d1, 0.82), at(a, d1, 0.82)], part, on.out(Math.cos(m), Math.sin(m), 0.4))
    face(p, [at(a, d1, 0.82), at(b, d1, 0.82), at(b, d1 + (d1 - d0) * 0.25, 0), at(a, d1 + (d1 - d0) * 0.25, 0)], part, on.out(0, 0, 1))
  }
}

/** A leaf of acanthus that rises along the bell of a capital and bends over. */
export function leaf(p: Piece, on: Frame, u: X, y: (m: number) => Y, wide: number, high: number, curl: number, part: number, rows = 4) {
  const line = rows > 2 ? [[0, 0, 0.8], [0.4, 0.06, 1], [0.76, 0.3, 0.9], [0.98, 0.8, 0.62], [0.86, 1.08, 0.3]] : [[0, 0, 0.9], [0.8, 0.4, 1], [0.95, 1, 0.5]]
  const at = (i: number, s: number): Spot => { const [up, out, w] = line[i]; return on.at([u[0], u[1], u[2] + (s * w * wide) / 2], y(up * high), 0.012 + out * curl + (s ? 0 : wide * 0.12)) }
  for (let i = 1; i < line.length; i++) for (const s of [-1, 1]) face(p, [at(i - 1, 0), at(i - 1, s), at(i, s), at(i, 0)], part, on.out(s * 0.4, i === line.length - 1 ? -1 : -0.3, i === line.length - 1 ? 0.3 : 1))
}

/** Points on the plan of a bay that bulges out of the wall, from its left to its right end: `half` its half width, square from 0 (round) to 1. */
export function bulge(n: number, half: X, square: number): { x: X; k: number; way: [number, number] }[] {
  const at = (t: number) => { const a = Math.PI * t, e = 1 - square * 0.62, bend = (v: number) => Math.sign(v) * Math.abs(v) ** e; return [-bend(Math.cos(a)), bend(Math.sin(a))] }
  return Array.from({ length: n + 1 }, (_, i) => {
    const [x, k] = at(i / n), a = at(Math.max(i / n - 0.02, 0)), b = at(Math.min(i / n + 0.02, 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return { x: [half[0] * x, half[1] * x, half[2] * x] as X, k: Math.max(k, 0), way: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  })
}
/** A band round such a bay, off: metres before its plan, size: how much of the plan it takes. */
export function hoop(p: Piece, plan: ReturnType<typeof bulge>, line: [number, Y, number?][], part: number) {
  const at = (i: number, [off, y, size = 1]: [number, Y, number?]): Spot => { const { x, k, way } = plan[i]; return [[x[0] * size, x[1] * size, x[2] * size + way[0] * off], y, [way[1] * off, 0, k * size]] }
  for (let j = 1; j < line.length; j++) for (let i = 1; i < plan.length; i++) {
    const low = placed(at(i, line[j - 1])), high = placed(at(i, line[j])), mid = placed(at(i, line[j - 1])), way = [(plan[i - 1].way[0] + plan[i].way[0]) / 2, 0, (plan[i - 1].way[1] + plan[i].way[1]) / 2]
    // Where the band runs out or in, it looks down or up.
    const out = (high[0] - low[0]) * way[0] + (high[2] - mid[2]) * way[2], up = high[1] - low[1]
    face(p, [at(i - 1, line[j - 1]), at(i, line[j - 1]), at(i, line[j]), at(i - 1, line[j])], part, [way[0] * up, -out, way[2] * up])
  }
}
