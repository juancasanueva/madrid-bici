/** The roofs of the Casón: zinc with standing seams, hipped over the blocks at both ends and over the middle, skylights let into it, a terrace behind each parapet. */
import { small } from '../../core/small'
import { lid } from '../espana/mould'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { HOUSES } from './places'
import { both, box, GLASS, on, SLAB, ZINC } from './plan'
import { EAVES, GALLERY } from './sides'

const TOP = EAVES.top
/** A hipped roof over a square on the plan: its eaves, its ridge, along which way that runs; lights: where along it a pane lies in each long slope, from 0 to 1. */
export function hip(s: Shape, [u0, w0, u1, w1]: readonly [number, number, number, number], v: number, top: number, way: 'u' | 'w', lights: number[] = []) {
  const wide = way === 'u' ? (w1 - w0) / 2 : (u1 - u0) / 2, m = way === 'u' ? (w0 + w1) / 2 : (u0 + u1) / 2, [f, t] = way === 'u' ? [u0, u1] : [w0, w1], at = (k: number, x: number, y: number): P3 => (way === 'u' ? [k, y, x] : [x, y, k]), l = at(f + wide, m, top), r = at(t - wide, m, top), seam = small ? 2.4 : 0.9
  for (const e of [-1, 1]) {
    const a = at(f, m + e * wide, v), b = at(t, m + e * wide, v), flip = way === 'u' ? e < 0 : e > 0; s.flat(flip ? [b, a, l, r] : [a, b, r, l], ZINC)
    for (let k = f + seam; k < t - 0.2; k += seam) { const up = Math.min((k - f) / wide, (t - k) / wide, 1), foot = at(k, m + e * wide, v + 0.02), head = at(k, m + e * wide * (1 - up), v + (top - v) * up + 0.02); s.bar(foot, head, 0.05, 0.07, ZINC) }
    for (const q of lights) { const c = f + wide + (t - f - 2 * wide) * q, p = (d: number, z: number): P3 => at(c + d, m + e * wide * (1 - z), v + (top - v) * z + 0.09), [x, y] = [-1.1, 1.1], pane = [p(x, 0.3), p(y, 0.3), p(y, 0.72), p(x, 0.72)]; s.flat(flip ? [pane[1], pane[0], pane[3], pane[2]] : pane, GLASS); for (let i = 0; i < 4; i++) s.bar(pane[i], pane[(i + 1) % 4], 0.12, 0.12, ZINC) }
  }
  for (const [k, end] of [[f, l], [t, r]] as [number, P3][]) { const a = at(k, m - wide, v), b = at(k, m + wide, v), flip = way === 'u' ? k === t : k === f; s.flat(flip ? [b, a, end] : [a, b, end], ZINC); for (const c of [a, b]) s.bar([c[0], c[1] + 0.03, c[2]], [end[0], end[1] + 0.03, end[2]], 0.14, 0.1, ZINC); for (let q = seam; q < 2 * wide - 0.2; q += seam) { const up = Math.min(q, 2 * wide - q) / wide; s.bar(at(k, m - wide + q, v + 0.02), at(k + (k === f ? 1 : -1) * wide * up, m - wide + q, v + (top - v) * up + 0.02), 0.05, 0.07, ZINC) } }
  s.bar([l[0], l[1] + 0.05, l[2]], [r[0], r[1] + 0.05, r[2]], 0.2, 0.12, ZINC)
}
export function roofs(s: Shape) {
  on(s, 0, 0); hip(s, [-13.4, -65.3, 13.1, -49.1], TOP, 23.1, 'u', [0.02, 0.5, 0.98]); lid(s, HOUSES.west.ring as Spot[], TOP - 0.03, ZINC)
  both((e) => hip(s, e < 0 ? [-13.2, -29.4, -5.8, -7.6] : [5.8, -29.4, 13.1, -7.7], TOP, 22.1, 'w', [0.2, 0.8])); hip(s, [-5.7, -29.4, 5.7, -13.6], TOP, 22.4, 'w', [0.3])
  // The middle: terraces of slabs behind the parapets, a wall of zinc, a low roof.
  lid(s, HOUSES.middle.ring as Spot[], GALLERY.floor + 0.05, SLAB); s.box(-8.7, GALLERY.floor, -49.6, 8.5, GALLERY.top + 0.3, -29, ZINC, 'tbfk'); hip(s, [-8.9, -50, 8.7, -28.6], GALLERY.top + 0.3, 19.7, 'w', [0.25, 0.75])
  lid(s, box(-6.7, -12.7, 6.7, -7.9), TOP - 1.72, ZINC)
}
