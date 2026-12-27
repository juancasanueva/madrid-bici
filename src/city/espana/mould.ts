/** Mouldings of stone round any outline, lids over it, slabs cut to a shape: what the walls of the Plaza de España are put together from. */
import { ShapeUtils, Vector2 } from 'three/webgpu'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'

/** Bends flatter than this are round, sharper ones are edges: the cosine between two faces. */
const ROUND = 0.8
const way = (a: Spot, b: Spot): Spot => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(a[1] - b[1]) / l, (b[0] - a[0]) / l] }
const mean = (a: Spot, b: Spot): Spot => { if (a[0] * b[0] + a[1] * b[1] < ROUND) return b; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l] }

/** The way out at every point of an outline, so long that its sides stay parallel. An outline runs along its front from left to right, then round: seen from above against the clock. */
export function outwards(line: Spot[], closed = true): Spot[] {
  const n = line.length
  return line.map((p, i) => {
    const before = closed || i > 0 ? way(line[(i + n - 1) % n], p) : way(p, line[i + 1]), after = closed || i + 1 < n ? way(p, line[(i + 1) % n]) : before, more = 1 / Math.max(1 + before[0] * after[0] + before[1] * after[1], 0.3)
    return [(before[0] + after[0]) * more, (before[1] + after[1]) * more]
  })
}

/** Goes round an outline: `form` from below upwards, metres out from it, and up. Bends are drawn smooth, edges sharp, both ways. lift: how much higher it lies there, where it follows the ground. */
export function run(s: Shape, line: Spot[], form: readonly (readonly [number, number])[], what: Paint, closed = true, lift: (u: number, w: number) => number = () => 0) {
  const n = line.length, out = outwards(line, closed), many = closed ? n : n - 1, on = (i: number) => way(line[i % n], line[(i + 1) % n])
  /** Which way a piece of the section looks: out, and up. */
  const face = form.slice(1).map((b, k): Spot => { const a = form[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l] })
  const at = (i: number, [o, v]: readonly [number, number]): P3 => { const u = line[i % n][0] + out[i % n][0] * o, w = line[i % n][1] + out[i % n][1] * o; return [u, v + lift(u, w), w] }
  for (let i = 0; i < many; i++) {
    const own = on(i), left = closed || i > 0 ? mean(on(i + n - 1), own) : own, right = closed || i + 1 < many ? mean(on(i + 1), own) : own
    for (let k = 0; k + 1 < form.length; k++) {
      if (Math.hypot(form[k + 1][0] - form[k][0], form[k + 1][1] - form[k][1]) < 1e-6) continue
      const low = k ? mean(face[k - 1], face[k]) : face[k], high = k + 2 < form.length ? mean(face[k + 1], face[k]) : face[k]
      const put = (j: number, f: number, h: Spot, v: Spot) => s.corner(at(j, form[f]), [h[0] * v[0], v[1], h[1] * v[0]], what)
      const [a, b, c, d] = [put(i, k, left, low), put(i + 1, k, right, low), put(i + 1, k + 1, right, high), put(i, k + 1, left, high)]
      s.idx.push(a, b, c, a, c, d)
    }
  }
}
/** An outline pushed out by so much. */
export const grown = (line: Spot[], by: number): Spot[] => outwards(line).map(([x, y], i) => [line[i][0] + x * by, line[i][1] + y * by])

/** A level floor over an outline, whatever its shape; down: a ceiling, seen from below. lift: as with `run`. */
export function lid(s: Shape, line: Spot[], v: number, what: Paint, down = false, lift: (u: number, w: number) => number = () => 0) {
  const points = line.map(([u, w]) => new Vector2(u, w)), k = line.map(([u, w]) => s.corner([u, v + lift(u, w), w], [0, down ? -1 : 1, 0], what))
  for (const [a, b, c] of ShapeUtils.triangulateShape(points, [])) {
    const [p, q, r] = [points[a], points[b], points[c]], up = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x) < 0
    s.idx.push(k[a], ...(up !== down ? [k[b], k[c]] : [k[c], k[b]]))
  }
}

/** A slab cut to a shape: `shape` runs to the right and up, and it is set up between two depths. across: it stands sideways, the first number runs to the front and the depths to the right. */
export function slab(s: Shape, shape: Spot[], from: number, to: number, what: Paint, across = false, skip = '') {
  const at = ([a, v]: Spot, d: number): P3 => (across ? [d, v, a] : [a, v, d]), points = shape.map(([a, v]) => new Vector2(a, v)), n = shape.length
  for (const [d, out] of [[to, 1], [from, -1]] as const) {
    if (skip.includes(out > 0 ? 'f' : 'k')) continue
    const k = shape.map((p) => s.corner(at(p, d), across ? [out, 0, 0] : [0, 0, out], what))
    for (const [a, b, c] of ShapeUtils.triangulateShape(points, [])) {
      const [p, q, r] = [points[a], points[b], points[c]], ccw = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x) > 0
      s.idx.push(k[a], ...(ccw === (across ? out < 0 : out > 0) ? [k[b], k[c]] : [k[c], k[b]]))
    }
  }
  // The rim all round, smooth where it bends.
  const turn = ShapeUtils.area(points) > 0 ? 1 : -1, look = (i: number): Spot => { const w = way(shape[(i + n) % n], shape[(i + 1 + n) % n]); return [-w[0] * turn, -w[1] * turn] }
  for (let i = 0; i < n; i++) {
    const own = look(i), a = mean(look(i - 1), own), b = mean(look(i + 1), own), j = (i + 1) % n, put = (p: Spot, d: number, [x, y]: Spot) => s.corner(at(p, d), across ? [0, y, x] : [x, y, 0], what)
    const [p, q, r, t] = [put(shape[i], from, a), put(shape[i], to, a), put(shape[j], to, b), put(shape[j], from, b)]
    s.idx.push(...((turn > 0) !== across ? [p, r, q, p, t, r] : [p, q, r, p, r, t]))
  }
}

/** A skin over a grid of places, one-sided and smooth; `points[j][i]` runs to the right with i and away from the eye above it with j. */
export function grid(s: Shape, points: P3[][], what: Paint) {
  const rows = points.length, cols = points[0].length, at = (j: number, i: number) => points[Math.min(Math.max(j, 0), rows - 1)][Math.min(Math.max(i, 0), cols - 1)]
  const k = points.map((row, j) => row.map((p, i) => { const [a, b, c, d] = [at(j, i - 1), at(j, i + 1), at(j - 1, i), at(j + 1, i)], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1; return s.corner(p, [m[0] / l, m[1] / l, m[2] / l], what) }))
  for (let j = 0; j + 1 < rows; j++) for (let i = 0; i + 1 < cols; i++) s.idx.push(k[j][i], k[j][i + 1], k[j + 1][i + 1], k[j][i], k[j + 1][i + 1], k[j + 1][i])
}

/** Part of a circle on the ground, its middle before the thing: `half` radians to either side of the way to the front, from left to right. */
export const arc = (r: number, w: number, half: number, steps: number): Spot[] => Array.from({ length: steps + 1 }, (_, i) => { const a = (i / steps - 0.5) * 2 * half; return [Math.sin(a) * r, w + Math.cos(a) * r] })
export const oblong = (left: number, right: number, back: number, front: number): Spot[] => [[left, front], [right, front], [right, back], [left, back]]
