/** The two cut corners of the bank. On the Plaza de Cibeles: piers carved from foot to head, the tall window with its lamps, the clock between two children, and over the roof the tower of iron with the golden ball. In the west the arms take the place of the clock. */
import { small } from '../../../core/small'
import { slab } from '../../espana/mould'
import { entablature, framed, glazed, ledge, moulding, plain, reveal } from '../../oriente/opera/plan'
import { paint, type P3, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { dragged } from '../masonry'
import { lattice, tall, type Ground } from './fronts'
import { BASE, carve, cornices, DARK, EAVES, FIRST, FLOOR, FOOT, footing, globe, GOLD, GRANITE, IRON, joints, PALE, parapet, PARAPET, SMOOTH, standing, STONE, TOP, type Part } from './plan'

const DIAL = paint([0.72, 0.7, 0.63], 'plain', { rough: 0.55 })
/** Where the tower stands behind the clock, and where its ball ends. */
const TOWER = { back: -3.4, foot: TOP, neck: 26.3, ball: 27.9, r: 1.02 }

export function corner(s: Shape, part: Part, seed: number, grounds: Ground, square: boolean, l: number, r: number) {
  const { from, to } = part, c = (from + to) / 2, half = (to - from) / 2, wide = square ? 2 : 2.4, spring = square ? 13.7 : 13.3, sill = 7.4, ground = grounds(c), gate = 1.85, pier = half - (square ? 1.62 : 2)
  let mark = s.corners
  for (const [a, b, p, q] of [[from, c - gate, l, 0], [c + gate, to, 0, r]]) { footing(s, { ...part, from: a, to: b }, p, q); plain(s, a, b, BASE, FIRST, [], GRANITE); joints(s, a, b, BASE + 0.36, FIRST) }
  const door = [c - gate, c + gate, ground - 0.3, 5.5]
  plain(s, c - gate, c + gate, door[3], FIRST, [], SMOOTH); reveal(s, door, 0, 1.2, SMOOTH); glazed(s, [door[0], door[1], ground, 5.5], -1.2, 0.7, 2, [], 0.05, IRON); lattice(s, door[0], door[1], ground, 4.3, -1.05, 4); s.box(door[0], 4.3, -1.2, door[1], 4.5, -0.95, IRON, 'klr')
  if (!small) for (const e of [-1, 1]) s.tube([[c, 4.6, -1.05], [c + e * 0.7, 5.2, -1.05], [c + e * 1.25, 5, -1.05], [c + e * 0.95, 4.65, -1.05], [c + e * 0.65, 4.85, -1.05]], 0.028, IRON, 4)
  carve(s, 'escut', c, 4.95, -1.05, 0.42); s.box(c - gate - 0.9, ground - 1, -0.2, c + gate + 0.9, ground + 0.12, 0.85, GRANITE, 'kb')
  for (const e of [-1, 1]) { standing(s, c + e * (gate + 0.5), ground - 0.6, ground + 1.2, 5.6, 0.38, 0.24, 'plain', SMOOTH); carve(s, e < 0 ? 'medal_a' : 'medal_b', c + e * (pier + 0.25), 3.9, 0.02) }
  s.box(c - gate - 1, 5.6, 0, c + gate + 1, FIRST, 0.5, SMOOTH, 'k'); carve(s, 'bracket', c, FIRST + 0.5, 0.4, 0.78)
  ledge(s, mark, FOOT, BASE); mark = s.corners
  plain(s, from, c - wide, FIRST, EAVES, [], STONE); plain(s, c + wide, to, FIRST, EAVES, [], STONE); plain(s, c - wide, c + wide, FIRST, sill, [], STONE); tall(s, c, wide, sill, spring, EAVES, small ? 10 : 26, seed)
  for (const e of [-1, 1]) {
    const m = c + e * pier
    s.box(m - 1.05, FLOOR, 0, m + 1.05, EAVES, 0.3, PALE, 'k').box(m - 1.15, FLOOR, 0, m + 1.15, 8.2, 0.38, PALE, 'k'); framed(s, [m - 0.76, m + 0.76, 8.45, 16.65], 0.3, 0.12, 0.05, PALE); carve(s, 'pillar', m, 8.45, 0.35, 0.95); carve(s, 'escut', c + e * (wide + 0.42), 15.7, 0.1, 0.6)
    // Over them the great cornice stands out as they do.
    moulding(s, m - 0.75, m + 0.75, entablature(EAVES, TOP, 1.12).map(([out, v]) => [out + 0.3, v] as const), PALE, 1, 1, '')
    for (let i = 0; i < 4; i++) { const u = m + (i - 1.5) * 0.6; s.box(u - 0.15, EAVES + 1.62, 0.4, u + 0.15, EAVES + 1.96, 1.14, PALE, 'kt') }
    s.box(m - 1.15, TOP, -0.85, m + 1.15, PARAPET + 0.24, 0.7, PALE, 'b'); carve(s, 'medusa', m, PARAPET + 0.24, -0.05, 1.08); obelisk(s, m, -2.6)
  }
  cornices(s, part, l, r, [[c - pier - 1.05, c + pier + 1.05]]); parapet(s, from, to, false, l, r); candelabrum(s, c, FLOOR + 0.9, 0.55)
  if (square) { clock(s, c, 22.85); tower(s, c, TOWER.back) } else { s.box(c - 4.3, TOP, -0.9, c + 4.3, PARAPET + 0.3, 0.85, PALE, 'b'); carve(s, 'wealth', c, PARAPET + 0.25, 0.02, 0.9) }
  ledge(s, mark, FOOT, FLOOR)
}

/** A pointed stone on a block, at the ends of the slate roof. */
function obelisk(s: Shape, u: number, w: number) {
  s.box(u - 0.62, TOP, w - 0.62, u + 0.62, 21.6, w + 0.62, PALE, 'b').box(u - 0.72, 21.6, w - 0.72, u + 0.72, 21.8, w + 0.72, PALE, ''); s.lathe([[0.62, 21.8], [0.6, 22.2], [0.42, 22.3], [0.12, 24.6], [0.001, 24.9]], 4, PALE, u, w)
}
/** Lamps of iron before the tall window. */
function candelabrum(s: Shape, u: number, v: number, w: number) {
  s.lathe([[0.3, v], [0.3, v + 0.2], [0.12, v + 0.35], [0.2, v + 0.7], [0.08, v + 0.95], [0.13, v + 1.7], [0.06, v + 1.9], [0.05, v + 3.4], [0.11, v + 3.5], [0.04, v + 3.65]], small ? 5 : 9, IRON, u, w); globe(s, u, v + 3.95, w, 0.22)
  for (const e of [-1, 1]) { s.tube([[u, v + 2.1, w], [u + e * 0.4, v + 1.95, w], [u + e * 0.8, v + 2.3, w], [u + e * 0.82, v + 2.72, w]], 0.035, IRON, 5); if (!small) s.tube([[u, v + 2.9, w], [u + e * 0.35, v + 2.7, w], [u + e * 0.45, v + 2.4, w], [u + e * 0.25, v + 2.3, w]], 0.022, IRON, 4); globe(s, u + e * 0.82, v + 2.2, w, 0.2) }
}
function clock(s: Shape, c: number, v: number) {
  const n = small ? 16 : 36, r = 1.12, y = v, round = (q: number, w: number, what = DIAL) => s.flat(Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * q, y + Math.sin(a) * q, w] }), what)
  s.box(c - 3.6, TOP, -0.9, c + 3.6, PARAPET + 0.1, 0.75, PALE, 'b')
  // The drum that carries the dial, its rim, the scrolls it rests on.
  slab(s, Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5] }), -0.5, 0.35, PALE); slab(s, [[c - 1.5, PARAPET + 0.1], [c + 1.5, PARAPET + 0.1], [c + 1.05, y - 0.9], [c - 1.05, y - 0.9]], -0.45, 0.3, PALE)
  dragged(s, Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * 2 * (1 - i / n); return [c + Math.cos(a) * r, y + Math.sin(a) * r] }), [[0, 0.35], [0, 0.55], [0.1, 0.6], [0.2, 0.52], [0.32, 0.54], [0.4, 0.42], [0.42, 0.34]], PALE, false); round(r, 0.46)
  const hand = (a: number, p: number, q: number, wide: number, w: number) => { const [x, z] = [Math.sin(a), Math.cos(a)]; s.flat([[c + x * p + z * wide, y + z * p - x * wide, w], [c + x * q + z * wide * 0.4, y + z * q - x * wide * 0.4, w], [c + x * q - z * wide * 0.4, y + z * q + x * wide * 0.4, w], [c + x * p - z * wide, y + z * p + x * wide, w]], DARK, true) }
  for (let i = 0; i < 12; i++) for (const d of i % 3 ? [-0.035, 0.035] : [-0.07, 0, 0.07]) hand((i * Math.PI) / 6 + d, 0.74, 0.98, 0.018, 0.47)
  round(0.5, 0.468, PALE); hand(5.35, -0.14, 0.6, 0.05, 0.5); hand(0.55, -0.2, 0.9, 0.036, 0.51)
  carve(s, 'cartouche', c, 21.15, 0.62, 1.15); carve(s, 'genius_a', c - 2.05, PARAPET + 0.1, 0, 0.98); carve(s, 'genius_b', c + 2.05, PARAPET + 0.1, 0, 0.98); if (!small) for (const e of [-1, 1]) carve(s, 'escut', c + e * 1.25, y + 1.1, 0.3, 0.5)
}
/** Four legs of iron that lean together, tied by bars; a band with leaves, and the ball. */
function tower(s: Shape, c: number, w: number) {
  const { foot, neck, ball, r } = TOWER, at = (e: number, f: number, v: number): P3 => { const k = 1.15 - (0.55 * (v - foot)) / (neck - foot); return [c + e * k, v, w + f * k] }, legs = [[1, 1], [1, -1], [-1, -1], [-1, 1]] as const, rows = small ? 3 : 6, step = (neck - foot) / rows
  legs.forEach(([e, f], i) => {
    const [g, h] = legs[(i + 1) % 4]; s.bar(at(e, f, foot), at(e, f, neck), 0.16, 0.16, IRON)
    for (let j = 1; j <= rows; j++) { const v = foot + step * j; s.bar(at(e, f, v), at(g, h, v), 0.1, 0.1, IRON); s.bar(at(e, f, v - step), at(g, h, v), 0.05, 0.05, IRON).bar(at(g, h, v - step), at(e, f, v), 0.05, 0.05, IRON); if (!small && j > 2) { const [a, b] = [at(e, f, v - step * 0.5), at(e, f, v)]; s.tube([a, [a[0] + e * 0.3, a[1] + 0.1, a[2] + f * 0.3], [a[0] + e * 0.34, a[1] + 0.42, a[2] + f * 0.34], [b[0] + e * 0.12, b[1] - 0.1, b[2] + f * 0.12]], 0.04, IRON, 4) } }
  })
  s.box(c - 0.72, neck, w - 0.72, c + 0.72, neck + 0.16, w + 0.72, IRON, '').box(c - 0.6, neck + 0.16, w - 0.6, c + 0.6, neck + 0.52, w + 0.6, GOLD, 'tb').box(c - 0.74, neck + 0.52, w - 0.74, c + 0.74, neck + 0.66, w + 0.74, IRON, '')
  const n = small ? 8 : 12; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s.tube([[c + Math.cos(a) * 0.5, neck + 0.6, w + Math.sin(a) * 0.5], [c + Math.cos(a) * 1.0, neck + 0.75, w + Math.sin(a) * 1.0], [c + Math.cos(a) * 1.16, neck + 1.15, w + Math.sin(a) * 1.16]], [0.06, 0.05, 0.02], IRON, 4) }
  const m = small ? 8 : 16; s.lathe(Array.from({ length: m + 1 }, (_, i) => { const a = -Math.PI / 2 + (i / m) * Math.PI; return [Math.max(Math.cos(a) * r, 0.001), ball + Math.sin(a) * r] as const }), small ? 12 : 26, GOLD, c, w); s.lathe([[0.1, ball + r - 0.03], [0.05, ball + r + 0.2], [0.02, ball + r + 0.7]], 5, GOLD, c, w)
}
