/** Over the middle of the cross: a square with a balustrade where twelve apostles of bronze stand, the drum with its four great windows, the dome with its ribs, the lantern with a golden ball and a cross. */
import { small } from '../../core/small'
import { along, here } from '../armeria/iron'
import { edged } from '../armeria/walls'
import { lid, run, slab } from '../espana/mould'
import { balusters, framed, pane } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { arched, cell, CROSS, facade, finial, hoop, type Opening } from './body'
import { cast, DARK, FLOOR, GOLD, IRON, LEAD, PALE, quad, SLATE, WARMER } from './plan'
import { ball, cross } from './towers'

/** The twelve on the balustrade, from Peter with his keys on. */
const APOSTLES = ['peter', 'john', 'james', 'scribe', 'paul', 'john', 'james', 'scribe', 'john', 'james', 'paul', 'scribe'] as const
/** The cornice of the square and the rail on it; the foot of the drum, its cornice; the foot of the dome and of the lantern, how wide both are; the lantern's cornice, its ball, the point of the cross. */
export const LEVEL = 36.1, RAIL = 37.4, CORNICE = 44, DOME = 46.4, NECK = 56.6, HEAD = 62.6, BALL = 69.7, POINT = 74.8
/** The eight corners of the drum, from the middle: four broad sides, four narrow ones. */
const A = 6.8, B = 10.35
export const DRUM: Spot[] = [[-A, B], [A, B], [B, A], [B, -A], [A, -B], [-A, -B], [-B, -A], [-B, A]]
const scaled = (k: number): Spot[] => DRUM.map(([u, w]) => [u * k, w * k])
const LIGHT = paint([0.215, 0.235, 0.26], 'plain', { rough: 0.4, metal: 0.25 }), BLUE = paint([0.1, 0.112, 0.13], 'plain', { rough: 0.5 })

function square(s: Shape) {
  const h = CROSS.half, m = CROSS.w, corners: Spot[] = [[-h, h], [h, h], [h, -h], [-h, -h]]
  corners.forEach(([u, w], i) => {
    const [p, q] = corners[(i + 1) % 4], l = facade(s, [u, m + w], [p, m + q])
    // Two little windows near every corner; between them the roofs of the nave and of the arms lean on.
    const holes = [2.2, l - 2.2].map((c) => [c - 0.62, c + 0.62, 31.6, 33.9])
    let at = 0; for (const [a, b, c, d] of holes) { quad(s, at, a, 14, LEVEL - 1, 0, WARMER); quad(s, a, b, 14, c, 0, WARMER); quad(s, a, b, d, LEVEL - 1, 0, WARMER); s.box(a, c, -0.3, b, d, -0.28, DARK, 'k'); pane(s, [a, b, c, d], -0.24, (0.17 + i * 0.23) % 1); framed(s, [a, b, c, d], 0, 0.3, 0.12, PALE, 0.24); edged(s, a - 0.45, b + 0.45, 0, [[0.12, d + 0.3], [0.32, d + 0.42], [0.34, d + 0.56], [0, d + 0.62]], PALE); at = b }
    quad(s, at, l, 14, LEVEL - 1, 0, WARMER)
    for (const e of [0, 1]) s.box(e ? l - 0.9 : 0, 14, 0, e ? l : 0.9, LEVEL - 1, 0.12, WARMER, 'ktb'); for (const c of [4.55, l - 4.55]) s.box(c - 0.5, 14, 0, c + 0.5, LEVEL - 1, 0.16, WARMER, 'ktb')
  })
  here(s, 0, m, FLOOR)
  run(s, corners, [[0, LEVEL - 1.02], [0.16, LEVEL - 0.95], [0.16, LEVEL - 0.6], [0.24, LEVEL - 0.5], [0.52, LEVEL - 0.28], [0.58, LEVEL - 0.05], [0.58, LEVEL], [-0.8, LEVEL + 0.02]], PALE); lid(s, corners, LEVEL, PALE)
  // The balustrade, a pedestal at every corner and two on each side.
  for (const [i, [u, w]] of corners.entries()) {
    const [p, q] = corners[(i + 1) % 4], l = facade(s, [u, m + w], [p, m + q]), z = -0.42, stops = [0.42, 9.1, l - 9.1, l - 0.42]
    for (const [k, c] of stops.entries()) { if (k < 3) s.box(c - 0.5, LEVEL, z - 0.5, c + 0.5, RAIL + 0.35, z + 0.5, PALE, 'b').box(c - 0.6, RAIL + 0.35, z - 0.6, c + 0.6, RAIL + 0.55, z + 0.6, PALE); if (k < 3) { const [a, b] = [c + 0.5, stops[k + 1] - 0.5], n = 2, step = (b - a) / n; for (let j = 0; j < n; j++) { balusters(s, a + j * step + (j ? 0.22 : 0), a + (j + 1) * step - (j + 1 < n ? 0.22 : 0), LEVEL, z, RAIL - LEVEL, PALE, small ? 0.75 : 0.5); if (j) s.box(a + j * step - 0.22, LEVEL, z - 0.22, a + j * step + 0.22, RAIL, z + 0.22, PALE, 'b') } } }
    for (const [k, c] of stops.slice(0, 3).entries()) cast.put(s, APOSTLES[i * 3 + k], c, RAIL + 0.63, z, 1.5)
  }
}

/** A window under a flat round, in three lights. */
const great: Opening = { c: 0, half: 4.55, low: () => 37.5, high: (x) => 38.1 + Math.sqrt(Math.max(4.55 ** 2 - x * x, 0)) * 1.0 }
function broad(s: Shape, l: number, seed: number) {
  const c = l / 2, r = great.half, n = small ? 10 : 20, w = -1
  cell(s, 0, l, LEVEL, CORNICE - 0.35, 0, { ...great, c }, 1, WARMER, PALE, n)
  pane(s, [c - r, c + r, 37.5, 42.7], w, seed); hoop(s, c, 38.1, r, 0, 0.95, 0.24, PALE, false, n * 2)
  for (const e of [-1, 1]) {
    const o = [c + e * r, c + e * (r + 0.95)].sort((a, b) => a - b); s.box(o[0], 37.2, 0, o[1], 38.1, 0.24, PALE, 'k')
    s.box(c + e * 1.75 - 0.3, 37.5, w, c + e * 1.75 + 0.3, 42.35, w + 0.62, PALE, 'ktb')
    // Dark panels between the round and the piers.
    const p = along(small ? 4 : 7, (t): P3 => { const a = 0.5 + t * 0.72; return [c + e * Math.cos(a) * (r + 1.22), 38.1 + Math.sin(a) * (r + 1.22), 0.04] }), far = c + e * (l / 2 - 0.98), top = CORNICE - 0.65, f: P3[] = [[far, Math.min(p[0][1], top), 0.04], [far, top, 0.04], [p[p.length - 1][0], top, 0.04], ...[...p].reverse()]
    s.flat(e > 0 ? f : [...f].reverse(), BLUE)
  }
  for (let i = 1; i < 12; i++) { const u = c - r + (i * r * 2) / 12; if (Math.abs(Math.abs(u - c) - 1.75) > 0.35) s.box(u - 0.03, 37.5, w, u + 0.03, 38.1 + Math.sqrt(r * r - (u - c) ** 2), w + 0.05, LEAD, 'ktb') } for (const v of [38.4, 39.4, 40.4, 41.4]) s.box(c - r, v - 0.03, w, c + r, v + 0.03, w + 0.06, LEAD, 'klr')
  // The keystone runs up into the cornice, a shell over it.
  slab(s, [[c - 0.36, 42.5], [c + 0.36, 42.5], [c + 0.5, CORNICE + 0.1], [c - 0.5, CORNICE + 0.1]], 0, 0.62, PALE, false, 'k')
  s.box(c - 0.7, CORNICE + 0.8, -0.4, c + 0.7, CORNICE + 1.5, 0.92, PALE, 'b'); hoop(s, c, CORNICE + 1.45, 0.3, 0.55, 0.4, 0.42, PALE, false, 12)
}
function narrow(s: Shape, l: number, seed: number) {
  const c = l / 2, r = 0.82, foot = 39.4, from = 41.5
  cell(s, 0, l, LEVEL, CORNICE - 0.35, 0, arched(c, r, foot, from), 0.6, WARMER, PALE, small ? 6 : 12); pane(s, [c - r, c + r, foot, from + r], -0.6, seed)
  hoop(s, c, from, r, 0, 0.24, 0.12, PALE, false, 16); s.box(c - r - 0.5, foot - 0.35, 0, c + r + 0.5, foot, 0.4, PALE, 'k'); s.box(c - 0.03, foot, -0.58, c + 0.03, from + r, -0.52, LEAD, 'ktb'); for (const v of [40.2, 41, 41.8]) s.box(c - r, v - 0.025, -0.58, c + r, v + 0.025, -0.52, LEAD, 'klr')
}
/** The piers at the corners sweep out at their feet as far as the balustrade. */
function pier(s: Shape, from: number, to: number) {
  const n = small ? 5 : 9, curve = along(n, (t): Spot => { const a = (t * Math.PI) / 2; return [0.3 + (1 - Math.cos(a)) * 1.75, LEVEL + (1 - Math.sin(a)) * 5.4] })
  s.box(from, LEVEL, 0, to, CORNICE - 0.3, 0.3, WARMER, 'kb').box(from - 0.06, CORNICE - 1.05, 0, to + 0.06, CORNICE - 0.3, 0.42, PALE, 'k')
  slab(s, [[0.2, LEVEL], ...[...curve].reverse(), [0.2, LEVEL + 5.4]], from + 0.08, to - 0.08, WARMER, true)
}
function drum(s: Shape) {
  DRUM.forEach(([u, w], i) => {
    const [p, q] = DRUM[(i + 1) % 8], l = facade(s, [u, CROSS.w + w], [p, CROSS.w + q])
    if (i % 2 === 0) { broad(s, l, (0.12 + i * 0.21) % 1); pier(s, 0, 0.92); pier(s, l - 0.92, l) } else { narrow(s, l, (0.3 + i * 0.17) % 1); s.box(0, LEVEL, 0, 0.7, CORNICE - 0.3, 0.16, WARMER, 'ktb').box(l - 0.7, LEVEL, 0, l, CORNICE - 0.3, 0.16, WARMER, 'ktb') }
  })
  here(s, 0, CROSS.w, FLOOR)
  run(s, DRUM, [[0, CORNICE - 0.36], [0.4, CORNICE - 0.3], [0.44, CORNICE], [0.52, CORNICE + 0.1], [0.98, CORNICE + 0.45], [1.05, CORNICE + 0.75], [1.1, CORNICE + 0.8], [-0.5, CORNICE + 0.95]], PALE)
  // A low step under the dome, a tall vase over every corner.
  run(s, scaled(0.985), [[0, CORNICE + 0.8], [0, DOME - 0.55], [0.1, DOME - 0.5], [0.16, DOME - 0.25], [0.1, DOME], [-0.9, DOME + 0.05]], PALE)
  for (const [u, w] of scaled(1.045)) { s.box(u - 0.42, CORNICE + 0.7, w - 0.42, u + 0.42, CORNICE + 1.5, w + 0.42, PALE, 'b'); finial(s, u, CORNICE + 1.5, w, 1.35) }
}

/** How far out the dome reaches at a way round (0: to the south) and a height from 0 to 1 of its curve: nearly round, with a hint of its eight sides. */
const steep = 1.2, shell = (a: number, t: number) => {
  const c = Math.cos(t * steep) * 10.45, k = 0.42, turn = Math.abs(((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2)), q = Math.min(turn, Math.PI / 2 - turn), edge = Math.atan2(A, B)
  // Straight sides, as wide as the drum's.
  const flat = q < edge ? 1 / Math.cos(q) : (Math.hypot(A, B) / B) * (Math.cos(Math.PI / 4 - edge) / Math.cos(Math.PI / 4 - q))
  return { r: c * (1 + (flat - 1) * k), y: DOME + (Math.sin(t * steep) / Math.sin(steep)) * (NECK - DOME) }
}
const on = (a: number, t: number, out = 0): P3 => { const { r, y } = shell(a, t), lean = t * steep; return [Math.sin(a) * (r + Math.cos(lean) * out), y + Math.sin(lean) * out, Math.cos(a) * (r + Math.cos(lean) * out)] }
function dome(s: Shape) {
  here(s, 0, CROSS.w, FLOOR)
  const rows = small ? 7 : 14, edge = Math.atan2(A, B), corners = [0, 1, 2, 3].flatMap((k) => [k * Math.PI / 2 + edge, (k + 1) * Math.PI / 2 - edge]), ways = corners.flatMap((a, i) => { const b = i + 1 < 8 ? corners[i + 1] : corners[0] + Math.PI * 2, n = i % 2 ? (small ? 4 : 8) : small ? 1 : 3; return Array.from({ length: n }, (_, j) => a + ((b - a) * j) / n) })
  s.skin(along(rows, (t) => ways.map((a) => on(a, t))), SLATE)
  // Ribs of lead along its edges.
  for (const a of corners) { const p = along(rows, (t) => on(a, t, 0.05)); for (let i = 0; i < rows; i++) s.bar(p[i], p[i + 1], 0.46, 0.22, LIGHT, [Math.sin(a), 0.6, Math.cos(a)]) }
  // A round eye in the middle of every broad side, under a hood of lead.
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2, t = 0.42, { r, y } = shell(a, t), n = small ? 8 : 14, round = (q: number, z: number): P3[] => along(n, (x): P3 => [Math.cos(x * Math.PI * 2) * q, Math.sin(x * Math.PI * 2) * q, z]).slice(0, n)
    here(s, Math.sin(a) * r, CROSS.w + Math.cos(a) * r, FLOOR + y, -a)
    slab(s, round(0.78, 0).map(([u, v]): Spot => [u, v]), -1.2, 0.4, LEAD); s.flat(round(0.52, 0.42), DARK); s.tube([...round(0.68, 0.42), round(0.68, 0.42)[0]], 0.13, LIGHT, 5)
    s.tube([[-0.9, 0.35, 0.3], [-0.55, 0.86, 0.42], [0, 1.05, 0.46], [0.55, 0.86, 0.42], [0.9, 0.35, 0.3]], 0.12, LIGHT, 5)
  }
}
function lantern(s: Shape) {
  here(s, 0, CROSS.w, FLOOR)
  const ring8 = (r: number): Spot[] => Array.from({ length: 8 }, (_, i) => { const a = -Math.PI / 8 + (i * Math.PI) / 4; return [Math.sin(a) * r, Math.cos(a) * r] }), body = ring8(2.02)
  run(s, ring8(3.95), [[0.1, NECK - 0.9], [0.1, NECK + 0.15], [-0.1, NECK + 0.3], [-0.1, NECK + 0.5], [-0.9, NECK + 0.75]], LIGHT); run(s, ring8(3.1), [[0, NECK + 0.6], [0, NECK + 1], [-0.25, NECK + 1.1], [-1.05, NECK + 1.7]], LEAD)
  body.forEach(([u, w], i) => {
    const [p, q] = body[(i + 1) % 8], l = facade(s, [u, CROSS.w + w], [p, CROSS.w + q]), c = l / 2, o = arched(c, 0.42, NECK + 1.7, NECK + 3.5)
    cell(s, 0, l, NECK + 1, HEAD - 0.6, 0, o, 0.2, BLUE, LEAD, small ? 4 : 8); pane(s, [c - 0.44, c + 0.44, NECK + 1.65, NECK + 3.95], -0.2, (0.2 + i * 0.13) % 1); s.box(c - 0.025, NECK + 1.7, -0.18, c + 0.025, NECK + 3.9, -0.14, IRON, 'ktb')
    s.box(-0.2, NECK + 1, -0.1, 0.2, HEAD - 0.6, 0.16, LEAD, 'ktb').box(c - 0.32, NECK + 4.3, 0, c + 0.32, NECK + 4.95, 0.05, LEAD, 'k')
  })
  here(s, 0, CROSS.w, FLOOR)
  run(s, body, [[0, HEAD - 0.62], [0.2, HEAD - 0.55], [0.22, HEAD - 0.35], [0.62, HEAD - 0.1], [0.68, HEAD + 0.12], [-0.6, HEAD + 0.3]], LEAD)
  for (const [u, w] of ring8(2.42)) { s.lathe([[0.1, HEAD + 0.1], [0.07, HEAD + 0.3]], 6, LEAD, u, w).lathe([[0, HEAD + 0.26], [0.17, HEAD + 0.43], [0, HEAD + 0.6]], 8, GOLD, u, w) }
  run(s, ring8(1.5), [[0, HEAD + 0.2], [0, HEAD + 0.95], [0.16, HEAD + 1.05], [0.2, HEAD + 1.25], [-0.45, HEAD + 1.4]], LIGHT)
  run(s, ring8(1.08), [[0, HEAD + 1.35], [-0.3, HEAD + 2.3], [-0.62, HEAD + 4.2], [-0.94, BALL - 0.42]], SLATE)
  ball(s, BALL, 0.62); cross(s, BALL + 0.55, POINT, 0.95, false)
}

export function crown(s: Shape) { square(s); drum(s); dome(s); lantern(s) }
