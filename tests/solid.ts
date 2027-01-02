/** What is built in code, seen as a solid: its corners in the axes of a house, how high it stands over a place. */
import type { Shape } from '../src/city/shape'
import { axes, type Axes } from '../src/city/villa/places'
import type { Round, Straight } from '../src/city/wound'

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
/** How high everything lies that is over or under a place. */
export function levels(s: Shape, all: Point[], u: number, w: number) {
  const list: number[] = []
  for (let i = 0; i < s.idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => all[s.idx[i + k]]), d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-6) continue
    const p = ((b[2] - c[2]) * (u - c[0]) + (c[0] - b[0]) * (w - c[2])) / d, q = ((c[2] - a[2]) * (u - c[0]) + (a[0] - c[0]) * (w - c[2])) / d; if (p >= 0 && q >= 0 && p + q <= 1) list.push(p * a[1] + q * b[1] + (1 - p - q) * c[1])
  }
  return list
}
export const near = (all: Point[], u: number, w: number, r: number) => all.filter((p) => Math.hypot(p[0] - u, p[2] - w) < r)
export const highest = (list: Point[]) => list.reduce((m, p) => Math.max(m, p[1]), -Infinity)
/** How far out the nearest thing stands where one looks straight at a wall, at so many places that its facets are first laid out in stripes; nearest: only what stands no further out than that. */
export function sight(s: { idx: number[] }, all: Point[]) {
  const wide = 0.5, stripes = new Map<number, number[]>()
  for (let i = 0; i < s.idx.length; i += 3) { const us = [0, 1, 2].map((k) => all[s.idx[i + k]][0]); for (let j = Math.floor(Math.min(...us) / wide); j <= Math.floor(Math.max(...us) / wide); j++) { const list = stripes.get(j); if (list) list.push(i); else stripes.set(j, [i]) } }
  return (u: number, v: number, nearest = Infinity) => {
    let best = -Infinity
    for (const i of stripes.get(Math.floor(u / wide)) ?? []) {
      const a = all[s.idx[i]], b = all[s.idx[i + 1]], c = all[s.idx[i + 2]], d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-7) continue
      const p = ((b[1] - c[1]) * (u - c[0]) + (c[0] - b[0]) * (v - c[1])) / d, q = ((c[1] - a[1]) * (u - c[0]) + (a[0] - c[0]) * (v - c[1])) / d; if (p < 0 || q < 0 || p + q > 1) continue
      const w = p * a[2] + q * b[2] + (1 - p - q) * c[2]; if (w < nearest) best = Math.max(best, w)
    }
    return best
  }
}

/** A house seen from one of its fronts: its corners laid out flat along that wall, straight or bent, over its foot; and a look straight at it. Of what stands on the far side of a round tower nothing is seen. */
export function facing(s: Shape, front: Round | Straight, base: number) {
  const far = 'r' in front ? Math.abs(front.r) * 1.2 : Infinity, all = Array.from({ length: s.corners }, (_, i): Point => {
    const [x, y, z] = [s.pos[i * 3], s.pos[i * 3 + 1] - base, s.pos[i * 3 + 2]]
    if (!('r' in front)) { const [a, b, c, n] = [x - front.from[0], z - front.from[1], Math.cos(front.turn), Math.sin(front.turn)]; return [a * c + b * n, y, -a * n + b * c] }
    const e = Math.sign(front.r), a = (x - front.x) * e, b = (z - front.z) * e, t = front.turn - Math.atan2(-a, b); return [Math.atan2(Math.sin(t), Math.cos(t)) * front.r, y, e * Math.hypot(a, b) - front.r]
  }), idx: number[] = []
  for (let i = 0; i < s.idx.length; i += 3) { const k = s.idx.slice(i, i + 3), us = k.map((j) => all[j][0]); if (Math.max(...us) - Math.min(...us) < far && k.every((j) => Math.abs(all[j][2]) < 12)) idx.push(...k) }
  return { all, idx, see: sight({ idx }, all) }
}
/** Of the faces that end at a ring on a wall, how many of their corners look out to the street and how many into the wall, where nobody would see them. */
export function looking({ all, idx }: { all: Point[]; idx: number[] }, u: number, v: number, r: number) {
  let out = 0, back = 0; const on = (p: Point) => Math.abs(Math.hypot(p[0] - u, p[1] - v) - r) < 0.01
  for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => all[idx[i + k]]); if (![a, b, c].some((p) => on(p) && p[2] > 0 && p[2] < 0.3)) continue; const n = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (n > 1e-5) out++; else if (n < -1e-5) back++ }
  return { out, back }
}
