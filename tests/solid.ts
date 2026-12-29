/** What is built in code, seen as a solid: its corners in the axes of a house, how high it stands over a place. */
import type { Shape } from '../src/city/shape'
import { axes, type Axes } from '../src/city/villa/places'

export type Point = readonly [number, number, number]
/** The corners of a thing in the axes of a house: across, over its base, out to the square. */
export const measured = (s: Shape, a: Axes, base: number): Point[] => Array.from({ length: s.corners }, (_, i) => { const [u, w] = axes(a, s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1] - base, w] as const })
/** The highest roof or wall over a place, or nothing. */
export function over(s: Shape, all: Point[], u: number, w: number) {
  let top = -Infinity
  for (let i = 0; i < s.idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => all[s.idx[i + k]]), d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-6) continue
    const p = ((b[2] - c[2]) * (u - c[0]) + (c[0] - b[0]) * (w - c[2])) / d, q = ((c[2] - a[2]) * (u - c[0]) + (a[0] - c[0]) * (w - c[2])) / d; if (p < 0 || q < 0 || p + q > 1) continue
    top = Math.max(top, p * a[1] + q * b[1] + (1 - p - q) * c[1])
  }
  return top
}
export const near = (all: Point[], u: number, w: number, r: number) => all.filter((p) => Math.hypot(p[0] - u, p[2] - w) < r)
export const highest = (list: Point[]) => list.reduce((m, p) => Math.max(m, p[1]), -Infinity)
