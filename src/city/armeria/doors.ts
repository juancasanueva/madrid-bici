/** Gates of oak in the arches between the street and the court. */
import { small } from '../../core/small'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { run } from '../espana/mould'
import { along, GOLD, IRON, PALE } from './iron'
import { BAND, EAVES, FOOT, INNER } from './walls'

const OAK = paint([0.115, 0.062, 0.032], 'plain', { rough: 0.5 }), INSIDE = paint([0.075, 0.04, 0.021], 'plain', { rough: 0.6 })
const R = 1.88, DEEP = 0.9

/** A bay of a front with an arch in it, its middle at c, its gate shut. */
export function arch(s: Shape, c: number, step: number) {
  const from = BAND[1], n = small ? 8 : 14, top = EAVES - 0.3, at = (r: number, t: number): Spot => [c + Math.cos(t * Math.PI) * r, from + Math.sin(t * Math.PI) * r], half = step / 2
  for (const e of [-1, 1]) {
    const a = e < 0 ? c - half : c + R, b = e < 0 ? c - R : c + half, ring: Spot[] = [[a, 0], [b, 0], [b, -DEEP], [a, -DEEP]]
    run(s, ring, [[0.13, -0.5], [0.13, 0.62], [0.1, 0.7], [0.14, 0.78], [0.02, 0.92], [0, FOOT]], PALE); run(s, ring, [[0, FOOT], [0, BAND[0]]], INNER)
    run(s, ring, [[0, BAND[0]], [0.07, BAND[0] + 0.03], [0.07, BAND[0] + 0.24], [0.14, BAND[1] - 0.08], [0.14, BAND[1] - 0.02], [0, BAND[1]]], PALE)
    s.flat(e < 0 ? [[a, from, 0], [b, from, 0], [b, top, 0], [a, top, 0]] : [[a, from, 0], [b, from, 0], [b, top, 0], [a, top, 0]], INNER)
  }
  for (let i = 0; i < n; i++) {
    const p = at(R, i / n), q = at(R, (i + 1) / n), P = at(R + 0.42, i / n), Q = at(R + 0.42, (i + 1) / n)
    s.flat([[...p, 0], [p[0], top, 0], [q[0], top, 0], [...q, 0]], INNER).flat([[...p, 0], [...q, 0], [...q, -DEEP], [...p, -DEEP]], INNER)
    s.flat([[...p, 0.08], [...P, 0.08], [...Q, 0.08], [...q, 0.08]], PALE).flat([[...P, 0.08], [...P, 0], [...Q, 0], [...Q, 0.08]], PALE).flat([[...p, 0], [...p, 0.08], [...q, 0.08], [...q, 0]], PALE)
  }
  leaves(s, c, -DEEP, R, from, n)
}
/** Two leaves with sunk panels and nails, a beam over them, and rays of oak in the round. */
function leaves(s: Shape, c: number, w: number, r: number, from: number, n: number) {
  s.flat([[c - r, 0, w], [c + r, 0, w], [c + r, from, w], [c - r, from, w]], INSIDE).flat(along(n, (t): P3 => [c + Math.cos(t * Math.PI) * r, from + Math.sin(t * Math.PI) * r, w]), INSIDE)
  s.box(c - r, from - 0.16, w, c + r, from + 0.1, w + 0.16, OAK, 'klr').box(c - r, 0.02, w, c + r, 0.34, w + 0.1, OAK, 'klrb').box(c - 0.07, 0, w, c + 0.07, from, w + 0.14, OAK, 'ktb')
  const rows = [0.34, 1.6, 2.9, 4.2, from - 0.16]
  for (const e of [-1, 1]) {
    for (const u of [0.07, r / 2, r - 0.02]) s.box(c + e * u - 0.09, 0.3, w, c + e * u + 0.09, from, w + 0.08, OAK, 'ktb')
    for (const v of rows.slice(1, 4)) s.box(e < 0 ? c - r : c, v - 0.09, w, e < 0 ? c : c + r, v + 0.09, w + 0.08, OAK, 'klr')
    if (!small) for (let i = 0; i < 4; i++) for (const k of [0, 1]) { const u = c + e * (0.07 + r / 4 + (k * r) / 2 - 0.04), v = (rows[i] + rows[i + 1]) / 2; s.lathe([[0.09, v - 0.05], [0.09, v + 0.05]], 6, IRON, u, w + 0.03).box(u - 0.24, v - 0.4, w, u + 0.24, v + 0.4, w + 0.04, OAK, 'k') }
  }
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI, x = Math.cos(a), y = Math.sin(a); s.bar([c + x * 0.4, from + 0.1 + y * 0.4, w + 0.04], [c + x * r, from + y * r, w + 0.04], 0.07, 0.08, OAK, [0, 0, 1]) }
  s.tube(along(8, (t): P3 => [c + Math.cos(t * Math.PI) * 0.42, from + 0.1 + Math.sin(t * Math.PI) * 0.42, w + 0.05]), 0.045, GOLD, 5)
}
