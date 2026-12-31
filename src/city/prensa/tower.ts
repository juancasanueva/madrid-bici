/** The tower: on each of its two street fronts a bay of cream stone, seven storeys high, under a giant round arch cut deep into the brick; at its corners round bays with bow windows and a round light under the great cornice; over that columns, arched windows and a balustrade. */
import { small } from '../../core/small'
import { coin, curl, teeth } from '../cortes/plan'
import { slab } from '../espana/mould'
import { pierced } from '../jeronimos/gothic'
import { ring } from '../mayor/arcades'
import { plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { shield } from './shield'
import { arched, balusters, block, both, BOWED, BRICK, CREAM, CROWN, DEEP, fine, GREAT, guard, hood, LEDGE, light, MAIN, moulding, own, PAIR, PLASTER, RAIL, ROWS, SHADED, SLAB, STEEL, STRING, TOP, UPPER, glazed, quad } from './plan'

/** The giant arch: half as wide as it is open on the front, where its curve begins, how deep it is cut in; the foot of what it frames; how wide the bay under it is. */
export const ARCH = { r: 3, from: 35.3, deep: 0.95, foot: 31.15, bay: 3.5 } as const
/** The foot of the brick. */
export const FOOT = 8.15
const STEP = 3.3

/** One street front of the tower, `half` as long as it is; k: how much narrower the bay is than on the plaza. */
export function front(s: Shape, half: number, k: number, seed: number) {
  const r = ARCH.r * k, bay = ARCH.bay * k, top = GREAT[0], hole = { c: 0, foot: ARCH.foot, from: ARCH.from, r, rise: r }
  // The storey of the great arches, all of stone, its balcony.
  const wide = bay + 0.45, m0 = FOOT, m1 = MAIN[0] + 0.1, mid = { c: 0, foot: SLAB[1] + 0.25, from: 11.2, r: 0.95 * (k < 1 ? 0.86 : 1), rise: 0.95 * (k < 1 ? 0.86 : 1) }, side = 2.5 * k, thin = 0.5 * (k < 1 ? 0.8 : 1)
  plain(s, -half, half, FOOT, ARCH.foot, [[-bay, bay, m1, ARCH.foot], [-wide, wide, FOOT, m1]], BRICK); pierced(s, -half, half, ARCH.foot, top, [hole], BRICK, ARCH.deep, DEEP)
  pierced(s, -mid.r - 0.42, mid.r + 0.42, m0, m1, [mid], CREAM, 0.42, PLASTER, 0.12); arched(s, mid, -0.3, seed, [-0.34, 0.34]); ring(s, 0, mid.r, mid.from, 0.18, 0.12, 0.05, CREAM, fine(14)); block(s, -0.1, 0.1, mid.from + mid.r - 0.04, m1 - 0.05, 0.26, CREAM, 'kt', 0.12)
  both((e) => { const [a, b] = [Math.min(e * (mid.r + 0.42), e * wide), Math.max(e * (mid.r + 0.42), e * wide)], h = [e * side - thin, e * side + thin, SLAB[1] + 0.25, 11.9]; plain(s, a, b, m0, m1, [h], CREAM, 0.12); reveal(s, h, 0.12, 0.42, PLASTER); glazed(s, h, -0.3, own(seed + e), 2, [0.35, 0.72], 0.06, STEEL); moulding(s, h[0] - 0.12, h[1] + 0.12, [[0.12, 11.95], [0.24, 12], [0.24, 12.12], [0.3, 12.18], [0.12, 12.2]], CREAM)
    // Flat pillars beside the windows, a small head on each.
    for (const u of [mid.r + 0.24, wide - 0.2]) { block(s, e * u - 0.17, e * u + 0.17, m0, 12.15, 0.22, CREAM, 'ktb', 0.12); block(s, e * u - 0.22, e * u + 0.22, 12.15, 12.6, 0.27, CREAM, 'k', 0.12); if (!small) curl(s, e * u, 12.6, 0.42, 0.14, 0.3, 0.27, CREAM) }
    s.flat(e > 0 ? [[wide, m0, 0.12], [wide, m0, 0], [wide, m1, 0], [wide, m1, 0.12]] : [[-wide, m0, 0], [-wide, m0, 0.12], [-wide, m1, 0.12], [-wide, m1, 0]], CREAM) })
  moulding(s, -wide, wide, [[0.12, m1], [0.2, m1 + 0.04], [0.2, m1 + 0.18], [0.14, m1 + 0.2], [0.14, m1 + 0.72], [0.3, m1 + 0.82], [0.5, m1 + 0.94], [0.52, m1 + 1.1], [0, m1 + 1.2]], CREAM); teeth(s, -wide, wide, m1 + 0.72, m1 + 0.84, 0.14, 0.36, 0.26, CREAM)
  const out = 1.05; s.box(-wide - 0.1, SLAB[0] + 0.1, 0, wide + 0.1, SLAB[1], out, CREAM, 'k'); moulding(s, -wide - 0.14, wide + 0.14, [[out, SLAB[1] - 0.14], [out + 0.07, SLAB[1] - 0.1], [out + 0.07, SLAB[1]], [out - 0.4, SLAB[1]]], CREAM); for (let i = 0; i <= 3; i++) { const u = -wide + 0.2 + ((2 * wide - 0.4) * i) / 3; block(s, u - 0.2, u + 0.2, SLAB[1], RAIL + 0.08, out, CREAM, '', out - 0.34); if (i < 3) balusters(s, u + 0.22, u + (2 * wide - 0.4) / 3 - 0.22, SLAB[1], out - 0.17, RAIL - SLAB[1], CREAM) }
  // Three strips of windows with thin lines of brick between them; five rows.
  const foot = m1 + 1.2, wideS = 0.42 * (k < 1 ? 0.85 : 1), mids = [{ c: 0, half: 1.5 * k, light: 1.28 * k, cols: 4 }, { c: 2.62 * k, half: 0.76 * k, light: wideS, cols: 1 }, { c: -2.62 * k, half: 0.76 * k, light: wideS, cols: 1 }], rows = [...ROWS, [BOWED[0], BOWED[0] + 2.05]] as const, edge = 0.06
  plain(s, -bay, bay, m1, ARCH.foot, mids.map((m) => [m.c - m.half, m.c + m.half, foot, ARCH.foot - 0.5]), DEEP, -0.1)
  mids.forEach((m, j) => {
    const holes = rows.map(([a, b]) => [m.c - m.light, m.c + m.light, a, b]); plain(s, m.c - m.half, m.c + m.half, foot, ARCH.foot - 0.5, holes, CREAM, edge)
    s.flat([[m.c - m.half, foot, -0.1], [m.c - m.half, foot, edge], [m.c - m.half, ARCH.foot, edge], [m.c - m.half, ARCH.foot, -0.1]], CREAM).flat([[m.c + m.half, foot, edge], [m.c + m.half, foot, -0.1], [m.c + m.half, ARCH.foot, -0.1], [m.c + m.half, ARCH.foot, edge]], CREAM)
    holes.forEach((h, i) => { reveal(s, h, edge, 0.26, PLASTER); light(s, m.c, m.light, h[2], h[3], edge - 0.24, seed + j * 11 + i * 5, m.cols); block(s, h[0] - 0.1, h[1] + 0.1, h[2] - 0.1, h[2], edge + 0.09, CREAM, 'k', edge); if (i) guard(s, m.c, m.light - 0.02, h[2] + 0.05, edge - 0.02); if (i && !small) block(s, h[0] + 0.08, h[1] - 0.08, rows[i - 1][1] + 0.3, h[2] - 0.3, edge + 0.035, PLASTER, 'k', edge) })
    // Each strip has a small cornice of its own.
    moulding(s, m.c - m.half - 0.04, m.c + m.half + 0.04, [[edge, ARCH.foot - 0.9], [edge + 0.08, ARCH.foot - 0.85], [edge + 0.08, ARCH.foot - 0.6], [edge + 0.24, ARCH.foot - 0.5], [edge + 0.26, ARCH.foot - 0.32], [edge + 0.02, ARCH.foot - 0.3], [edge + 0.02, ARCH.foot]], CREAM); s.flat([[m.c - m.half, ARCH.foot, edge + 0.02], [m.c + m.half, ARCH.foot, edge + 0.02], [m.c + m.half, ARCH.foot, -0.3], [m.c - m.half, ARCH.foot, -0.3]], CREAM)
  })
  // Rings of brick about the arch, down to brackets of stone; its keystone reaches the cornice.
  for (const [a, w, d] of [[0, 0.34, 0.05], [0.34, 0.32, 0.1], [0.66, 0.26, 0.15]] as const) { ring(s, 0, r + a, ARCH.from, w, 0, d, a === 0.34 ? DEEP : BRICK, fine(28)); both((e) => block(s, e * (r + a), e * (r + a + w), ARCH.foot - 0.2, ARCH.from, d, a === 0.34 ? DEEP : BRICK, 'kt')) }
  both((e) => { const c = e * (r + 0.46); slab(s, [[c - 0.34, ARCH.foot - 0.2], [c - 0.18, ARCH.foot - 0.75], [c + 0.18, ARCH.foot - 0.75], [c + 0.34, ARCH.foot - 0.2]], 0, 0.24, CREAM, false, 'k'); block(s, c - 0.4, c + 0.4, ARCH.foot - 0.2, ARCH.foot - 0.05, 0.28, CREAM) })
  const crown = ARCH.from + r; slab(s, [[-0.24, crown - 0.12], [0.24, crown - 0.12], [0.36, crown + 0.98], [-0.36, crown + 0.98]], -0.2, 0.3, CREAM, false, 'k'); block(s, -0.42, 0.42, crown + 0.98, crown + 1.12, 0.36, CREAM)
  // What is behind it: small arched windows, over them two rows of plain ones, the wall drawn back each time.
  const deep = -ARCH.deep, row = [-1.95, 0, 1.95].map((d) => d * k), a0 = ARCH.foot; s.flat([[-r, a0, -0.1], [r, a0, -0.1], [r, a0, deep], [-r, a0, deep]], CREAM)
  const low = row.map((c) => ({ c, foot: a0 + 0.35, from: a0 + 1.45, r: 0.48 * (k < 1 ? 0.85 : 1), rise: 0.48 * (k < 1 ? 0.85 : 1) })); pierced(s, -r, r, a0, ARCH.from - 0.9, low, CREAM, 0.14, PLASTER, deep + 0.02); low.forEach((h, i) => { arched(s, h, deep - 0.1, seed + 61 + i, [0]); ring(s, h.c, h.r, h.from, 0.12, deep + 0.02, 0.04, CREAM, fine(8)) })
  moulding(s, -r, r, [[deep + 0.02, ARCH.from - 0.9], [deep + 0.3, ARCH.from - 0.78], [deep + 0.34, ARCH.from - 0.6], [deep, ARCH.from - 0.56]], CREAM); quad(s, -r, r, ARCH.from - 0.56, ARCH.from + r, deep, PLASTER)
  for (const [v, h, list] of [[ARCH.from - 0.25, 1.1, [-1.5, -0.5, 0.5, 1.5]], [ARCH.from + 1.25, 0.9, [-0.9, 0, 0.9]]] as const) for (const c of list) { block(s, c * k - 0.36, c * k + 0.36, v - 0.08, v + h + 0.08, deep + 0.05, CREAM, 'k', deep); light(s, c * k, 0.28, v, v + h, deep + 0.055, seed + 71 + Math.round(c * 4 + v), 1) }
  both((e) => { const c = e * r * 0.62; s.lathe([[0.16, a0 + 0], [0.16, a0 + 0.3], [0.1, a0 + 0.36], [0.2, a0 + 0.7], [0.12, a0 + 0.95], [0.05, a0 + 1.25], [0, a0 + 1.4]], fine(8), CREAM, c * 1.3, deep + 0.35) })
}

/** What crowns a wall over the great cornice, `half` as long as it is; list: the middles of its windows. */
export function upper(s: Shape, half: number, k: number, seed: number, list: number[] = [-2.5 * k, 0, 2.5 * k]) {
  const wide = Math.abs(list[0]) + 1.18 * Math.min(k + 0.15, 1), t = Math.min(k + 0.12, 1), h = 0.66 * t, low = UPPER[0][0] - 0.3, high = LEDGE[0]
  const lights = list.map((c) => [c - 0.42, c + 0.42, GREAT[1] + 0.55, STRING[0] - 0.3]); plain(s, -half, half, GREAT[1], STRING[0], lights, BRICK); lights.forEach((q, i) => { block(s, q[0] - 0.14, q[1] + 0.14, q[2] - 0.14, q[2], 0.07); block(s, q[0] - 0.14, q[1] + 0.14, q[3], q[3] + 0.12, 0.05); for (const [a, b] of [[q[0] - 0.14, q[0]], [q[1], q[1] + 0.14]]) block(s, a, b, q[2], q[3], 0.05); reveal(s, q, 0, 0.2, PLASTER); light(s, list[i], 0.42, q[2], q[3], -0.18, seed + i, 1) })
  // Windows in two rows between half columns.
  plain(s, -half, half, STRING[1], high, [[-wide, wide, STRING[1], high]], BRICK); const holes = list.flatMap((c) => UPPER.map(([a, b]) => [c - h, c + h, a, b])); plain(s, -wide, wide, STRING[1], high, holes, CREAM, 0.06); holes.forEach((q, i) => { reveal(s, q, 0.06, 0.26, PLASTER); light(s, (q[0] + q[1]) / 2, h, q[2], q[3], -0.18, seed + 9 + i * 3, 2); guard(s, (q[0] + q[1]) / 2, h - 0.02, q[2] + 0.04, 0.02, 0.8) })
  if (!small) for (const c of list) block(s, c - h, c + h, UPPER[0][1] + 0.2, UPPER[1][0] - 0.2, 0.1, PLASTER, 'k', 0.06)
  const r = 0.2 * t; for (let i = 0; i <= list.length; i++) { const at = i === 0 ? [list[0] - h - 0.28 * t] : i === list.length ? [list[i - 1] + h + 0.28 * t] : (() => { const m = (list[i - 1] + list[i]) / 2; return [m - 0.26 * t, m + 0.26 * t] })(); for (const u of at) { s.lathe([[r * 1.3, low], [r * 1.3, low + 0.12], [r * 1.05, low + 0.2], [r, low + 0.32], [r, low + 2], [r * 0.86, high - 0.5], [r * 1.15, high - 0.42], [r * 1.15, high - 0.34], [r * 0.9, high - 0.3], [r * 1.3, high - 0.16]], fine(10), CREAM, u, 0.12, 1); block(s, u - r * 1.4, u + r * 1.4, high - 0.16, high, 0.12 + r * 1.4, CREAM, 'k') } }
  s.box(-wide, STRING[1], 0, wide, low, 0.4, CREAM, 'kb')
  // Needles of stone on the brick beside them.
  if (half - wide > 1.1) both((e) => { const c = e * (wide + (half - wide) * 0.62); slab(s, [[c - 0.3, STRING[1] + 0.42], [c + 0.3, STRING[1] + 0.42], [c + 0.13, 47.6], [c, 48], [c - 0.13, 47.6]], 0, 0.14, CREAM, false, 'k'); block(s, c - 0.4, c + 0.4, STRING[1] + 0.05, STRING[1] + 0.42, 0.22) })
  moulding(s, -wide - 0.1, wide + 0.1, [[0, LEDGE[0]], [0.34, LEDGE[0] + 0.02], [0.34, LEDGE[0] + 0.3], [0.44, LEDGE[0] + 0.36], [0.44, LEDGE[0] + 0.5], [0.66, LEDGE[0] + 0.64], [0.7, LEDGE[1] - 0.05], [0, LEDGE[1]]], CREAM); teeth(s, -wide, wide, LEDGE[0] + 0.5, LEDGE[0] + 0.62, 0.34, 0.6, 0.3, CREAM); both((e) => { const [a, b] = [Math.min(e * (wide + 0.1), e * half), Math.max(e * (wide + 0.1), e * half)]; if (b > a) moulding(s, a, b, [[0, LEDGE[0]], [0.12, LEDGE[0] + 0.36], [0.12, LEDGE[0] + 0.5], [0.3, LEDGE[0] + 0.64], [0.32, LEDGE[1] - 0.05], [0, LEDGE[1]]], CREAM) })
  // Arched windows in frames of stone that run together, small coins between them.
  const a = 0.72 * t, tops = list.map((c) => ({ c, foot: LEDGE[1] + 0.35, from: 53.2, r: a, rise: a })), rim = 0.3; pierced(s, -half, half, LEDGE[1] - 0.05, CROWN[0], tops, BRICK, 0.3, PLASTER)
  tops.forEach((q, i) => { arched(s, q, -0.24, seed + 31 + i, [0]); ring(s, q.c, q.r, q.from, rim, 0, 0.09, CREAM, fine(16)); both((e) => block(s, q.c + e * q.r, q.c + e * (q.r + rim), LEDGE[1], q.from, 0.09, CREAM, 'ktb')); block(s, q.c - q.r, q.c + q.r, LEDGE[1], q.foot, 0.09, CREAM, 'k'); if (i) coin(s, (tops[i - 1].c + q.c) / 2, 54.55, 0.06, 0.2, CREAM) })
  parapet(s, -half, half)
}
/** The last cornice and the balustrade on it. */
export function parapet(s: Shape, u0: number, u1: number, solid = false) {
  moulding(s, u0, u1, [[0, CROWN[0]], [0.08, CROWN[0] + 0.04], [0.08, CROWN[0] + 0.24], [0.3, CROWN[0] + 0.42], [0.36, CROWN[0] + 0.62], [0.42, CROWN[0] + 0.68], [0.42, CROWN[1] - 0.06], [-0.4, CROWN[1]]], CREAM, 0, 0, ''); if (!small && !solid) teeth(s, u0, u1, CROWN[0] + 0.24, CROWN[0] + 0.4, 0.08, 0.28, 0.32, CREAM)
  if (solid) { s.box(u0, CROWN[1] - 0.05, -0.3, u1, TOP + 0.1, 0.06, CREAM, 'lrb'); moulding(s, u0, u1, [[0.06, TOP + 0.1], [0.16, TOP + 0.16], [0.16, TOP + 0.28], [-0.3, TOP + 0.3]], CREAM, 0, 0, ''); return }
  const n = Math.max(1, Math.round((u1 - u0) / 2.6)), d = (u1 - u0) / n; for (let i = 0; i <= n; i++) block(s, u0 + d * i - (i ? 0.26 : 0), u0 + d * i + (i < n ? 0.26 : 0), CROWN[1] - 0.05, TOP + 0.08, 0.1, CREAM, 'b', -0.28); for (let i = 0; i < n; i++) balusters(s, u0 + d * i + 0.26, u0 + d * (i + 1) - 0.26, CROWN[1] - 0.05, -0.1, TOP - CROWN[1], CREAM)
}

/** A round corner, built straight and laid about its axis afterwards; `half` as long as its arc. from: up from the street, or only what stands over the wing. */
export function corner(s: Shape, half: number, from: 'street' | 'roof', low: number, seed: number) {
  const w = 1.36, first = from === 'street' ? low - 0.6 : 34, top = GREAT[0], fill = (u0: number, u1: number, v0: number, v1: number) => quad(s, u0, u1, v0, v1, 0, BRICK)
  if (from === 'street') {
    // A door on the pavement, the shield over it, a small balcony, a bow window; five more; all in one strip of stone.
    const door = [-0.85, 0.85, low + 0.05, 3.5]; plain(s, -half, half, first, SLAB[0], [door], PLASTER); reveal(s, door, 0, 0.3, PLASTER); glazed(s, door, -0.26, own(seed), 2, [0.8], 0.06, STEEL); shield(s, 0, 5.85, 0, 0.9)
    moulding(s, -half, half, [[0, 4.15], [0.1, 4.18], [0.1, 4.3], [0.2, 4.36], [0.2, 4.4], [0, 4.45]], CREAM); s.box(-half + 0.05, SLAB[0], 0, half - 0.05, SLAB[1], 0.8, CREAM, 'k'); balusters(s, -half + 0.1, half - 0.1, SLAB[1], 0.66, RAIL - SLAB[1], CREAM); s.flat([[-half + 0.05, SLAB[0], 0], [half - 0.05, SLAB[0], 0], [half - 0.05, SLAB[0], 0.8], [-half + 0.05, SLAB[0], 0.8]], SHADED)
    const main = [-0.85, 0.85, SLAB[1] + 0.25, 12], end = MAIN[0]; plain(s, -half, half, SLAB[0], end, [main], CREAM, 0.05); reveal(s, main, 0.05, 0.3, PLASTER); glazed(s, main, -0.22, own(seed + 2), 3, [0.4, 0.74], 0.06, STEEL); both((e) => block(s, e * 1.05, e * 1.32, SLAB[1], 12.3, 0.14, CREAM, 'ktb')); moulding(s, -half, half, [[0.05, end], [0.16, end + 0.05], [0.16, end + 0.5], [0.36, end + 0.7], [0.42, end + 0.9], [0, end + 1]], CREAM)
    const holes = ROWS.map(([a, b]) => [-0.98, 0.98, a, b]), foot = end + 1, bow = { c: 0, foot: BOWED[0], from: BOWED[1], r: 0.98, rise: 0.42 }, pair = [-0.5, 0.5].map((c) => ({ c, foot: PAIR[0] + 0.1, from: PAIR[1] + 0.2, r: 0.37, rise: 0.37 })), split = BOWED[0] - 0.7, mid = PAIR[0] - 0.55, close = 34
    both((e) => fill(Math.min(e * w, e * half), Math.max(e * w, e * half), foot, top)); plain(s, -w, w, foot, split, holes, CREAM, 0.05); pierced(s, -w, w, split, mid, [bow], CREAM, 0.2, PLASTER, 0.05); pierced(s, -w, w, mid, close, pair, CREAM, 0.2, PLASTER, 0.05)
    holes.forEach((h, i) => { reveal(s, h, 0.05, 0.2, PLASTER); light(s, 0, 0.98, h[2], h[3], -0.14, seed + 5 + i); block(s, -1.08, 1.08, h[2] - 0.1, h[2], 0.13, CREAM, 'k', 0.05); if (i) guard(s, 0, 0.98, h[2] + 0.04, 0.06) }); arched(s, bow, -0.14, seed + 13, [-0.34, 0.34]); guard(s, 0, 0.98, BOWED[0] + 0.04, 0.06); hood(s, 0, 1.05, bow.from + 0.38, 0.36, 0.05, 0.26); pair.forEach((h, i) => arched(s, h, -0.14, seed + 15 + i, []))
    moulding(s, -w - 0.06, w + 0.06, [[0.05, close - 0.7], [0.14, close - 0.66], [0.14, close - 0.4], [0.34, close - 0.2], [0.38, close], [0, close + 0.06]], CREAM); teeth(s, -w, w, close - 0.4, close - 0.24, 0.1, 0.3, 0.26, CREAM); both((e) => block(s, e * w, e * (w - 0.12), foot, close - 0.7, 0.12, CREAM, 'ktb', 0.05)); fill(-w, w, close, top)
  } else fill(-half, half, first, top)
  // The round light in a ring of brick, four stones in it.
  const c = 37.8, r = 0.92, n = fine(24), disc = (q: number, d: number, what: typeof CREAM) => s.flat(Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * q * 0.92, c + Math.sin(a) * q * 1.08, d] }), what), hoop = (a: number, b: number, d: number, what: typeof CREAM) => { for (let i = 0; i < n; i++) { const [p, q] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2], at = (x: number, l: number, y: number): P3 => [Math.cos(x) * l * 0.92, c + Math.sin(x) * l * 1.08, y]; s.flat([at(p, a, d), at(p, b, d), at(q, b, d), at(q, a, d)], what).flat([at(p, b, 0), at(q, b, 0), at(q, b, d), at(p, b, d)], what) } }
  disc(r, 0.01, STEEL); glassy(s, c, r - 0.08, 0.02, seed); hoop(r, r + 0.14, 0.16, CREAM); hoop(r + 0.14, r + 0.52, 0.1, DEEP); for (const a of [0, 1, 2, 3]) { const [x, y] = [[0, 1], [1, 0], [0, -1], [-1, 0]][a], l = r + 0.42; block(s, x * l * 0.9 - (x ? 0.32 : 0.17), x * l * 0.9 + (x ? 0.32 : 0.17), c + y * l * 1.08 - (y ? 0.32 : 0.17), c + y * l * 1.08 + (y ? 0.32 : 0.17), 0.22) } for (const [a, b] of [[-0.02, 0.02]]) { s.box(a, c - r, 0.02, b, c + r, 0.06, STEEL, 'k'); s.box(-r * 0.9, c + a, 0.02, r * 0.9, c + b, 0.06, STEEL, 'k') }
  // Over the great cornice: a small window, two tall ones between needles, a balcony of stone, and at the top two round lights.
  const smallest = [-0.42, 0.42, GREAT[1] + 0.55, STRING[0] - 0.3]; plain(s, -half, half, GREAT[1], STRING[0], [smallest], BRICK); reveal(s, smallest, 0, 0.2, PLASTER); light(s, 0, 0.42, smallest[2], smallest[3], -0.18, seed + 21, 1); block(s, -0.56, 0.56, smallest[2] - 0.12, smallest[2], 0.07); block(s, -0.56, 0.56, smallest[3], smallest[3] + 0.12, 0.05); for (const e of [-1, 1]) block(s, e * 0.42, e * 0.56, smallest[2], smallest[3], 0.05)
  const holes = UPPER.map(([a, b]) => [-0.62, 0.62, a, b]), h1 = LEDGE[0] - 0.2; both((e) => fill(Math.min(e * 0.9, e * half), Math.max(e * 0.9, e * half), STRING[1], h1)); plain(s, -0.9, 0.9, STRING[1], h1, holes, CREAM, 0.05); holes.forEach((h, i) => { reveal(s, h, 0.05, 0.22, PLASTER); light(s, 0, 0.62, h[2], h[3], -0.16, seed + 23 + i, 2); guard(s, 0, 0.6, h[2] + 0.04, 0.06, 0.8) }); both((e) => { block(s, e * 0.9, e * 0.78, STRING[1], h1, 0.12, CREAM, 'ktb', 0.05); if (half > 1.5) slab(s, [[e * 1.3 - 0.2, STRING[1] + 0.3], [e * 1.3 + 0.2, STRING[1] + 0.3], [e * 1.3 + 0.08, 47.6], [e * 1.3, 48], [e * 1.3 - 0.08, 47.6]], 0, 0.12, CREAM, false, 'k') })
  moulding(s, -half, half, [[0, h1], [0.1, h1 + 0.05], [0.16, h1 + 0.24], [0.42, h1 + 0.42], [0.46, h1 + 0.56], [0.36, h1 + 0.6], [0.36, LEDGE[1] + 0.95], [0.46, LEDGE[1] + 1], [0.46, LEDGE[1] + 1.12], [0.16, LEDGE[1] + 1.14], [0, LEDGE[1] + 1]], CREAM, 0, 0, '')
  const v0 = LEDGE[1] + 0.9, slots = [-0.6, 0.6].map((u) => [u - 0.24, u + 0.24, v0 + 0.3, 53.1]); plain(s, -half, half, v0, CROWN[0], slots, CREAM); slots.forEach((q, i) => { reveal(s, q, 0, 0.24, PLASTER); light(s, (q[0] + q[1]) / 2, 0.24, q[2], q[3], -0.2, seed + 27 + i, 1); coin(s, (q[0] + q[1]) / 2, 54.2, 0.05, 0.42, PLASTER, fine(18)); coin(s, (q[0] + q[1]) / 2, 54.2, 0.06, 0.29, STEEL, fine(16)) }); parapet(s, -half, half, true)
}
function glassy(s: Shape, c: number, r: number, w: number, seed: number) { light(s, 0, r * 0.62, c - r * 0.68, c + r * 0.68, w, seed + 41, 2) }

/** Up the plain walls at the back: a window every so many metres on every storey. */
export function rear(s: Shape, long: number, v0: number, v1: number, seed: number, gap = 3.2) {
  const n = Math.floor((long - 0.8) / gap), rows = Math.floor((v1 - v0 - 1.2) / STEP), holes: number[][] = []; for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) { const u = (long * (i + 0.5)) / n; holes.push([u - 0.55, u + 0.55, v0 + 1.3 + k * STEP, v0 + 2.95 + k * STEP]) }
  plain(s, 0, long, v0, v1 - 0.5, holes, BRICK); holes.forEach((h, i) => { reveal(s, h, 0, 0.2, PLASTER); glazed(s, h, -0.18, own(seed + i), 2, [], 0.05, STEEL); block(s, h[0] - 0.1, h[1] + 0.1, h[2] - 0.1, h[2], 0.08) })
  moulding(s, 0, long, [[0, v1 - 0.5], [0.12, v1 - 0.44], [0.12, v1 - 0.2], [0.24, v1 - 0.12], [0.24, v1], [-0.3, v1]], CREAM, 0, 0, '')
}
/** The great cornice and the string over the small windows, all along a wall. */
export function strings(s: Shape, u0: number, u1: number) {
  moulding(s, u0, u1, [[0, GREAT[0]], [0.1, GREAT[0] + 0.04], [0.1, GREAT[0] + 0.3], [0.18, GREAT[0] + 0.34], [0.18, GREAT[0] + 0.5], [0.5, GREAT[0] + 0.78], [0.56, GREAT[0] + 0.98], [0.66, GREAT[0] + 1.04], [0.66, GREAT[1] - 0.04], [0, GREAT[1] + 0.05]], CREAM, 0, 0, ''); if (!small) teeth(s, u0, u1, GREAT[0] + 0.5, GREAT[0] + 0.66, 0.18, 0.46, 0.34, CREAM)
  moulding(s, u0, u1, [[0, STRING[0]], [0.12, STRING[0] + 0.04], [0.12, STRING[0] + 0.26], [0.2, STRING[0] + 0.32], [0.2, STRING[1] - 0.03], [0, STRING[1]]], CREAM, 0, 0, '')
}
