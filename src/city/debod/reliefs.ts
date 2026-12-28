/** Low reliefs as on the walls of the chapel within: a king brings his gifts to the gods, columns of signs stand over them. Shaped by formulas after the canon, copied from no wall. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import { unit, type Paint, type Shape } from '../shape'

type Line = readonly (readonly [number, number])[]
/** What swells out of a wall along a line: half as wide as `half` says at each point, and d high in the middle. */
export function swell(s: Shape, line: Line, half: number | readonly number[], d: number, what: Paint, w = 0) {
  const last = line.length - 1
  const rows = line.map(([u, v], i) => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, last)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = typeof half === 'number' ? half : half[i], x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l
    return [-1, 0, 1].map((e) => s.corner([u + x * h * e, v + y * h * e, w + (e ? 0 : d)], e ? unit([x * e * 0.8, y * e * 0.8, 0.6]) : [0, 0, 1], what))
  })
  for (let i = 0; i < last; i++) for (const k of [0, 1]) s.idx.push(rows[i][k], rows[i + 1][k + 1], rows[i][k + 1], rows[i][k], rows[i + 1][k], rows[i + 1][k + 1])
}
/** A disc that swells out of a wall. */
export function disc(s: Shape, u: number, v: number, r: number, d: number, what: Paint, w = 0, n = small ? 8 : 14) {
  const m = s.corner([u, v, w + d], [0, 0, 1], what), rim = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return s.corner([u + Math.cos(a) * r, v + Math.sin(a) * r, w], unit([Math.cos(a), Math.sin(a), 0.5]), what) })
  for (let i = 0; i < n; i++) s.idx.push(m, rim[i], rim[(i + 1) % n])
}

export type Who = 'king' | 'god' | 'goddess' | 'seated'
/** Somebody `k` metres high to the top of the head, the feet at v, looking to the right, or to the left where `to` is -1. */
export function figure(s: Shape, u: number, v: number, k: number, to: 1 | -1, who: Who, what: Paint, d = 0.022) {
  const seated = who === 'seated', part = (line: Line, half: number | readonly number[], deep = 1) => {
    const p = line.map(([a, b]) => [u + a * k * to, v + b * k] as const), h = typeof half === 'number' ? half * k : half.map((x) => x * k)
    swell(s, p, h, d * deep, what)
  }
  const low = seated ? -0.13 : 0
  if (seated) {
    part([[-0.27, 0.14], [0.03, 0.14]], 0.14, 0.5); part([[-0.255, 0.27], [-0.265, 0.42]], 0.018); part([[-0.3, 0.012], [0.32, 0.012]], 0.012, 0.6)
    part([[-0.1, 0.36], [0.08, 0.35], [0.15, 0.33]], [0.075, 0.06, 0.045]); part([[0.14, 0.35], [0.15, 0.18], [0.135, 0.04]], [0.048, 0.042, 0.026]); part([[0.12, 0.035], [0.27, 0.03]], [0.022, 0.012])
  } else if (who === 'goddess') {
    part([[0, 0.55], [0.015, 0.42], [0.01, 0.2], [0.005, 0.05]], [0.068, 0.088, 0.066, 0.058]); part([[-0.06, 0.018], [0.06, 0.018], [0.14, 0.012]], [0.018, 0.018, 0.008])
  } else {
    part([[-0.02, 0.46], [-0.07, 0.25], [-0.1, 0.03]], [0.06, 0.042, 0.026]); part([[-0.13, 0.016], [0.02, 0.012]], [0.02, 0.01])
    part([[0.03, 0.46], [0.09, 0.25], [0.11, 0.03]], [0.06, 0.042, 0.026]); part([[0.08, 0.016], [0.24, 0.012]], [0.02, 0.01])
    part([[-0.005, 0.56], [0.02, 0.46], [0.06, 0.35]], [0.066, 0.098, 0.135], 1.25)
  }
  part([[0, 0.55 + low], [0, 0.66 + low], [0, 0.765 + low], [0, 0.8 + low]], [0.062, 0.072, 0.125, 0.09], 1.2)
  // The wig falls to the shoulder, the face looks out of it.
  part([[0, 0.79 + low], [0.012, 0.86 + low], [0.02, 0.915 + low], [0.008, 0.97 + low]], [0.032, 0.036, 0.056, 0.036], 1.3); part([[-0.05, 0.775 + low], [-0.05, 0.9 + low], [-0.03, 0.965 + low]], [0.026, 0.036, 0.03], 1.1)
  if (who === 'king') {
    // The white crown; a jar in either hand.
    part([[-0.012, 0.95], [-0.03, 1.07], [-0.045, 1.17], [-0.05, 1.2]], [0.058, 0.052, 0.022, 0.026])
    part([[0.1, 0.765], [0.18, 0.64], [0.34, 0.7]], [0.026, 0.022, 0.017]); part([[-0.1, 0.765], [-0.03, 0.62], [0.3, 0.6]], [0.026, 0.022, 0.017])
    for (const [a, b] of [[0.36, 0.72], [0.33, 0.62]]) { part([[a, b], [a, b + 0.045], [a, b + 0.075]], [0.03, 0.026, 0.01]) }
  } else {
    if (who === 'goddess') { part([[-0.05, 0.98], [-0.075, 1.05], [-0.06, 1.13]], 0.011); part([[0.055, 0.98], [0.08, 1.05], [0.065, 1.13]], 0.011); disc(s, u + 0.002 * k * to, v + 1.065 * k, 0.052 * k, d, what) }
    else for (const e of [-0.026, 0.016]) part([[e, 0.96 + low], [e - 0.004, 1.13 + low], [e - 0.012, 1.27 + low]], [0.022, 0.022, 0.012])
    const staff = seated ? 0.3 : 0.27
    part([[staff, 0.01], [staff, 0.78 + low], [staff + 0.035, 0.81 + low]], [0.009, 0.009, 0.014]); part([[0.1, 0.765 + low], [0.17, 0.63 + low], [staff, 0.67 + low]], [0.026, 0.022, 0.016])
    if (!seated) { part([[-0.12, 0.765], [-0.15, 0.6], [-0.135, 0.46]], [0.026, 0.022, 0.016]); disc(s, u - 0.135 * k * to, v + 0.425 * k, 0.018 * k, d * 0.7, what, 0, 8) }
  }
}
/** Columns of signs between lines, from u0 to u1. */
export function signs(s: Shape, u0: number, u1: number, v0: number, v1: number, seed: number, what: Paint, d = 0.012) {
  const r = dice(seed), many = Math.max(1, Math.round((u1 - u0) / 0.17)), wide = (u1 - u0) / many
  for (let i = 0; i <= many; i++) swell(s, [[u0 + i * wide, v0], [u0 + i * wide, v1]], 0.006, d * 0.7, what)
  for (let i = 0; i < many; i++) for (let v = v1 - 0.05; v > v0 + 0.05; v -= small ? 0.17 : 0.1) {
    const u = u0 + (i + 0.5) * wide, h = wide * 0.27, kind = r.next()
    if (kind < 0.22) disc(s, u, v, h * 0.8, d, what, 0, 7)
    else if (kind < 0.45) swell(s, [[u - h, v], [u, v + r.range(-0.02, 0.02)], [u + h, v]], 0.012, d, what)
    else if (kind < 0.62) { swell(s, [[u - h * 0.6, v - 0.03], [u - h * 0.6, v + 0.03]], 0.009, d, what); swell(s, [[u + h * 0.5, v - 0.03], [u + h * 0.5, v + 0.03]], 0.009, d, what) }
    // A bird: its body, its legs and its head.
    else if (kind < 0.82) { swell(s, [[u - h, v - 0.012], [u, v + 0.005], [u + h * 0.6, v + 0.026]], [0.006, 0.018, 0.012], d, what); swell(s, [[u, v - 0.005], [u + 0.004, v - 0.034]], 0.006, d, what) }
    else swell(s, [[u - h * 0.8, v - 0.028], [u, v + 0.03], [u + h * 0.8, v - 0.028]], 0.01, d, what)
  }
}
/** The sun with two cobras between its wings; each wing `span` long, or broken off where less of it is left. */
export function sun(s: Shape, u: number, v: number, r: number, span: [number, number], what: Paint, w: (v: number) => number, d = 0.05) {
  disc(s, u, v, r, d, what, w(v), small ? 10 : 18)
  for (const [e, long] of [[-1, span[0]], [1, span[1]]] as const) {
    swell(s, [[u + e * r * 1.02, v + r * 0.4], [u + e * r * 1.34, v - r * 0.1], [u + e * r * 1.16, v - r * 0.9]], [r * 0.1, r * 0.2, r * 0.13], d * 0.7, what, w(v))
    for (let k = 0; k < 3; k++) { const h = v + r * (0.5 - k * 0.42), l = long * (1 - k * 0.16); if (l > r * 1.6) swell(s, [[u + e * r * 1.5, h], [u + e * (r * 1.5 + l * 0.5), h + r * 0.1], [u + e * (r * 1.5 + l), h + r * 0.04]], [r * 0.2, r * 0.2, r * 0.1], d * 0.55, what, w(h)) }
  }
}
