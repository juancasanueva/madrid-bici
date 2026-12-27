/** The long fronts of the bank: bays with an arched window between columns, the pavilions with their loggias and stone women, and the great pavilion in the middle with its three doors, its arch and the arms on the roof. */
import { small } from '../../../core/small'
import { opened, own, rounded } from '../../espana/houses/plan'
import { balusters, framed, glazed, ledge, plain, reveal } from '../../oriente/opera/plan'
import type { P3, Shape } from '../../shape'
import { buds } from '../palace/plan'
import { BASE, bent, carve, cheeks, cornices, EAVES, FIRST, FLOOR, FOOT, footing, globe, GRANITE, grating, IRON, jambs, joints, leaves, overhead, PALE, parapet, PARAPET, pier, SECOND, SMOOTH, standing, STEEL, STONE, TOP, UPPER, type Form, type Part } from './plan'

export type Ground = (u: number) => number
/** The rim of an arch: a flat band with a moulding outside. */
const RIM: Form = [[0, 0], [0, 0.1], [0.12, 0.12], [0.14, 0.18], [0.27, 0.2], [0.3, 0]]

/** Bays from one pavilion to the next. */
export function arches(s: Shape, part: Part, seed: number, grounds: Ground) {
  const { from, to, many } = part, wide = (to - from) / many, line = Array.from({ length: many }, (_, i) => from + wide * (i + 0.5)), r = 1, spring = 10.6, n = small ? 6 : 14
  const low = line.map((c) => [c - 1.05, c + 1.05, 2.5, 5.75]), high = line.flatMap((c) => [-0.84, 0.84].map((d) => [c + d - 0.43, c + d + 0.43, 14.5, 16.2]))
  let mark = s.corners
  footing(s, part); plain(s, from, to, BASE, FIRST, low, GRANITE)
  low.forEach((h, i) => { opened(s, h, 0.5, own(seed, i), SMOOTH, STEEL, 3, [0.74]); s.box(h[0] - 0.22, h[2] - 0.24, 0, h[1] + 0.22, h[2], 0.24, SMOOTH, 'k'); framed(s, h, 0, 0.14, 0.06, SMOOTH); if (grounds(line[i]) < -1.2) grating(s, line[i], -0.95) })
  for (let i = 0; i <= many; i++) { const u = from + wide * i, [a, b] = [Math.max(u - 0.42, from), Math.min(u + 0.42, to)]; s.box(a, BASE, 0, b, 5.75, 0.24, GRANITE, 'ktb').box(a - 0.06, 5.75, 0, b + 0.06, FIRST, 0.32, SMOOTH, 'k').box(a - 0.06, BASE, 0, b + 0.06, BASE + 0.35, 0.32, SMOOTH, 'kb') }
  ledge(s, mark, FOOT, BASE); mark = s.corners
  // The floor of the arches: a column between every two, a balustrade before each window.
  line.forEach((c, i) => {
    const [a, b] = [c - wide / 2, c + wide / 2]
    plain(s, a, b, FIRST, FLOOR + 0.1, [], STONE); plain(s, a, c - r, FLOOR + 0.1, SECOND, [], STONE); plain(s, c + r, b, FLOOR + 0.1, SECOND, [], STONE)
    overhead(s, bent(c, r, spring, r, n), SECOND, 0, 0.6, STONE, RIM); jambs(s, [c - r, c + r, FLOOR + 0.1, spring], 0, 0.6, PALE); rounded(s, c, FLOOR + 0.1, spring, r, -0.6, own(seed + 1, i), STEEL, 6)
    for (const e of [-1, 1]) s.box(c + e * (r + 0.19) - 0.19, spring - 0.12, 0, c + e * (r + 0.19) + 0.19, spring + 0.1, 0.2, PALE, 'k').box(c + e * (r + 0.17) - 0.15, FLOOR, 0, c + e * (r + 0.17) + 0.15, spring - 0.12, 0.09, PALE, 'ktb')
    s.box(c - 0.15, spring + r - 0.08, 0, c + 0.15, SECOND, 0.34, PALE, 'k'); if (!small) { s.box(c - 0.21, SECOND - 0.2, 0, c + 0.21, SECOND, 0.42, PALE, 'k'); globe(s, c, 10.15, -0.25, 0.2) }
    balusters(s, c - wide / 2 + 0.5, c + wide / 2 - 0.5, FLOOR, 0.36, 0.95, PALE, small ? 0.75 : 0.32, small ? 3 : 4)
  })
  for (let i = 0; i <= many; i++) { const u = from + wide * i, c = Math.min(Math.max(u, from + 0.46), to - 0.46); standing(s, c, FLOOR, 8.35, SECOND, 0.25, 0.32, 'plain') }
  // Over them two windows to a bay, between flat piers.
  plain(s, from, to, SECOND, EAVES, high, STONE); high.forEach((h, i) => { opened(s, h, 0.42, own(seed + 2, i), PALE, STEEL, 1, [0.74]); s.box(h[0] - 0.05, UPPER, 0, h[1] + 0.05, UPPER + 0.16, 0.3, PALE, 'k').box(h[0] - 0.05, 14.32, 0, h[1] + 0.05, 14.48, 0.32, PALE, 'k'); const m = small ? 2 : 4; for (let k = 0; k < m; k++) s.lathe([[0.07, UPPER + 0.16], [0.085, UPPER + 0.3], [0.045, UPPER + 0.5], [0.06, 14.32]], 4, PALE, h[0] + ((k + 0.5) * (h[1] - h[0])) / m, 0.17) })
  for (let i = 0; i <= many; i++) { const u = from + wide * i; pier(s, Math.max(u - 0.3, from), Math.min(u + 0.3, to), UPPER, EAVES, 0.2) } line.forEach((c) => pier(s, c - 0.24, c + 0.24, UPPER, EAVES, 0.16))
  cornices(s, part)
  line.forEach((c) => { parapet(s, c - wide / 2 + 0.28, c - 0.25, true); parapet(s, c + 0.25, c + wide / 2 - 0.28, true); s.box(c - 0.25, TOP, 0.1, c + 0.25, TOP + 1.04, 0.56, PALE, 'b') }); for (let i = 0; i <= many; i++) { const u = from + wide * i; s.box(Math.max(u - 0.28, from), TOP, 0.05, Math.min(u + 0.28, to), TOP + 1.08, 0.6, PALE, 'b') }
  ledge(s, mark, FOOT, FLOOR)
}

/** Three lights under one beam behind slim columns, a balustrade before them, globes that hang between. */
function loggia(s: Shape, c: number, half: number, v0: number, v1: number, seed: number, deep = 0.9) {
  const hole = [c - half, c + half, v0, v1], cut = half * 0.38
  reveal(s, hole, 0, deep, PALE)
  for (const [i, [a, b]] of ([[c - half, c - cut], [c - cut, c + cut], [c + cut, c + half]] as const).entries()) glazed(s, [a, b, v0, v1], -deep, own(seed, i), small || b - a < 1.4 ? 1 : 2, small ? [] : [v1 - v0 > 3 ? 0.68 : 0.7], 0.07, STEEL)
  for (const e of [-1, 1]) { const u = c + e * cut; s.box(u - 0.08, v0, -deep, u + 0.08, v1, -0.3, STEEL, 'ktb').lathe([[0.13, v0 + 0.9], [0.13, v0 + 1], [0.085, v0 + 1.08], [0.075, v1 - 0.4], [0.16, v1 - 0.12], [0.16, v1]], small ? 4 : 7, PALE, u, -0.14).box(u - 0.14, v0, -0.28, u + 0.14, v0 + 0.92, 0.02, PALE, 'kb') }
  balusters(s, c - half, c + half, v0 - 0.02, -0.12, 0.94, PALE, small ? 0.75 : 0.32, small ? 3 : 4)
  s.box(c - half, v1 - 0.18, -0.24, c + half, v1, 0.04, PALE, 'k'); if (!small) { leaves(s, c - half, c + half, v1 - 0.17, v1 - 0.02, 0.04, PALE, 0.3); for (const u of [c - half * 0.7, c, c + half * 0.7]) globe(s, u, v1 - 0.95, -0.42, 0.18) }
}

/** The pavilion near a corner: a door in an arch between two heads in the granite, two loggias, pairs of columns, stone women over them. */
export function pavilion(s: Shape, part: Part, seed: number, grounds: Ground) {
  const { from, to, by } = part, c = (from + to) / 2, r = 1.65, ground = grounds(c), spring = 3.55, n = small ? 8 : 18, half = 2.95, deep = 0.9
  let mark = s.corners
  // Granite in deep courses; the door goes down to the street.
  for (const e of [-1, 1]) footing(s, { ...part, from: e < 0 ? from : c + r, to: e < 0 ? c - r : to })
  for (const [a, b] of [[from, c - r], [c + r, to]]) { plain(s, a, b, BASE, FIRST, [], GRANITE); joints(s, a, b, BASE + 0.36, FIRST) }
  cheeks(s, from, to, BASE, FIRST, by, GRANITE); overhead(s, bent(c, r, spring, r, n), FIRST, 0, deep, GRANITE, [[-0.02, 0], [-0.02, 0.1], [0.2, 0.12], [0.24, 0]], SMOOTH); jambs(s, [c - r, c + r, ground - 0.4, spring], 0, deep, SMOOTH)
  door(s, c, r, ground, spring, -0.7, seed); s.box(c - 0.34, spring + r + 0.05, 0, c + 0.34, FIRST, 0.3, SMOOTH, 'k'); carve(s, 'bracket', c, FIRST - 0.02, 0.2, 0.72)
  s.box(c - r - 0.5, ground - 1, 0, c + r + 0.5, ground + 0.1, 0.7, GRANITE, 'kb')
  carve(s, seed % 2 ? 'medal_a' : 'medal_b', c - 4, 4, 0.02); carve(s, seed % 2 ? 'medal_b' : 'medal_a', c + 4, 4, 0.02)
  ledge(s, mark, FOOT, BASE); mark = s.corners
  const first = [c - half, c + half, 7.45, 11.75], second = [c - half, c + half, 13.8, 16.3]
  plain(s, from, to, FIRST, SECOND, [first], STONE); plain(s, from, to, SECOND, EAVES, [second], STONE); cheeks(s, from, to, FIRST, PARAPET, by, STONE)
  loggia(s, c, half, first[2], first[3], seed + 3); loggia(s, c, half, second[2], second[3], seed + 4)
  for (const e of [-1, 1]) {
    const m = c + e * 4.45
    for (const d of [-0.98, 0.98]) { standing(s, m + d, FLOOR, 8.6, SECOND, 0.27, 0.3); s.box(m + d - 0.42, UPPER, 0, m + d + 0.42, UPPER + 0.42, 0.82, PALE, 'kb'); carve(s, 'maid', m + d, UPPER + 0.42, 0.42, 1.05); s.box(m + d - 0.34, 16.45, 0, m + d + 0.34, EAVES, 0.66, PALE, 'k') }
    // A carved field between the columns, a smaller one between the women.
    s.box(m - 0.52, 8.5, 0, m + 0.52, 11.75, 0.05, PALE, 'k'); carve(s, 'pillar', m, 8.6, 0.05, 0.36); carve(s, 'escut', m, 15.2, 0.05, 0.62)
    s.box(m - 1.35, PARAPET, -0.9, m + 1.35, PARAPET + 0.24, 0.55, PALE, 'b'); s.box(m - 1.15, TOP, -0.75, m + 1.15, PARAPET, 0.62, PALE, 'b'); carve(s, 'medusa', m, PARAPET + 0.24, -0.1)
  }
  cornices(s, part); parapet(s, from + 0.1, to - 0.1, false); s.box(from + 0.1, TOP, -by - 0.2, from + 0.3, PARAPET, 0.4, PALE, 'b').box(to - 0.3, TOP, -by - 0.2, to - 0.1, PARAPET, 0.4, PALE, 'b'); ledge(s, mark, FOOT, FLOOR)
}

/** Leaves of wrought iron in four fields, a fan over them. */
function door(s: Shape, c: number, r: number, ground: number, spring: number, w: number, seed: number) {
  rounded(s, c, ground, spring, r, w - 0.1, 0.7, IRON, 8); s.box(c - r, spring - 0.28, w - 0.1, c + r, spring + 0.05, w + 0.14, IRON, 'klr')
  lattice(s, c - r, c + r, ground, spring - 0.28, w, 4); if (small) return
  const p = (x: number, y: number): P3 => [c + x * r, spring + 0.05 + y * r, w]
  for (const e of [-1, 1]) for (const [a, b, d] of [[0.12, 0.3, 0.5], [0.4, 0.2, 0.42], [0.68, 0.12, 0.3]]) s.tube([p(e * a, 0.05), p(e * (a + 0.16), b), p(e * (a + 0.04), d), p(e * (a - 0.08), d * 0.75), p(e * a, d * 0.5)], 0.022, IRON, 4)
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; s.bar(p(Math.cos(a) * 0.62, Math.sin(a) * 0.62), p(Math.cos(a) * 0.95, Math.sin(a) * 0.95), 0.03, 0.03, IRON, [0, 0, 1]) }
}
/** Iron scrolls between bars: so many fields side by side, from the ground to the lintel. */
export function lattice(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, many: number) {
  const wide = (u1 - u0) / many, high = v1 - v0
  for (let i = 0; i <= many; i++) { const u = u0 + wide * i, t = i % 2 ? 0.045 : 0.075; s.box(Math.max(u - t, u0), v0, w - 0.05, Math.min(u + t, u1), v1, w + 0.07, IRON, 'ktb') }
  for (const [q, t] of [[0.03, 0.12], [0.3, 0.06], [0.98, 0.07]]) s.box(u0, v0 + high * q - t, w - 0.05, u1, v0 + high * q + t, w + 0.06, IRON, 'klr')
  if (small) { for (let i = 0; i < many * 3; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / (many * 3); s.box(u - 0.018, v0, w, u + 0.018, v1, w + 0.03, IRON, 'ktb') } return }
  for (let i = 0; i < many; i++) {
    const c = u0 + wide * (i + 0.5), k = wide * 0.36, rows = Math.max(2, Math.round((high * 0.66) / (wide * 1.35))), step = (high * 0.66) / rows
    s.box(c - 0.014, v0, w - 0.014, c + 0.014, v1, w + 0.014, IRON, 'ktb')
    for (let j = 0; j < rows; j++) for (const e of [-1, 1]) { const v = v0 + high * 0.31 + step * j, p = (x: number, y: number): P3 => [c + e * x * k, v + y * step, w]; s.tube([p(0.05, 0.05), p(0.85, 0.2), p(0.9, 0.42), p(0.42, 0.44), p(0.4, 0.26)], 0.018, IRON, 3).tube([p(0.05, 0.98), p(0.85, 0.84), p(0.9, 0.6), p(0.42, 0.58), p(0.4, 0.76)], 0.018, IRON, 3) }
    for (const e of [-1, 1]) s.tube([[c, v0 + high * 0.08, w], [c + e * k * 0.95, v0 + high * 0.13, w], [c + e * k * 0.8, v0 + high * 0.24, w], [c + e * k * 0.25, v0 + high * 0.2, w]], 0.018, IRON, 3)
  }
}

/** The middle of a front: five fields between four piers, three doors, a great arch; the arms of the realm on the roof. */
export function middle(s: Shape, part: Part, seed: number, grounds: Ground) {
  const { from, to, by } = part, c = (from + to) / 2, r = 1.9, sill = 7.4, spring = 13.75, n = small ? 10 : 24, ground = grounds(c)
  const doors = [-7.3, 0, 7.3].map((d) => [c + d - 1.65, c + d + 1.65, ground - 0.3, 5.5]), solid = [[from, doors[0][0]], [doors[0][1], doors[1][0]], [doors[1][1], doors[2][0]], [doors[2][1], to]]
  let mark = s.corners
  for (const [a, b] of solid) { footing(s, { ...part, from: a, to: b }); plain(s, a, b, BASE, FIRST, [], GRANITE); joints(s, a, b, BASE + 0.36, FIRST) }
  cheeks(s, from, to, BASE, FIRST, by, GRANITE)
  doors.forEach(([a, b, , d], i) => {
    const m = (a + b) / 2, glass = [a, b, ground, d]
    plain(s, a, b, d, FIRST, [], SMOOTH); reveal(s, [a, b, ground - 0.3, d], 0, 1.1, SMOOTH); glazed(s, glass, -1.1, 0.7, 2, [], 0.05, IRON); lattice(s, a, b, ground, d - 1.05, -0.95, 4); s.box(a, d - 1.05, -1.1, b, d - 0.85, -0.85, IRON, 'klr')
    if (!small) for (const e of [-1, 1]) s.tube([[m, d - 0.75, -0.95], [m + e * 0.6, d - 0.2, -0.95], [m + e * 1.1, d - 0.45, -0.95], [m + e * 0.8, d - 0.7, -0.95], [m + e * 0.55, d - 0.5, -0.95]], 0.025, IRON, 4).tube([[m + e * 1.5, d - 0.78, -0.95], [m + e * 1.35, d - 0.2, -0.95], [m + e * 1.1, d - 0.12, -0.95]], 0.022, IRON, 4)
    carve(s, 'escut', m, d - 0.45, -0.95, 0.4); s.box(a - 0.3, ground - 1, -0.2, b + 0.3, ground + 0.12, 0.75, GRANITE, 'kb')
    // A pillar of granite on a block to either side.
    for (const u of [a - 0.42, b + 0.42]) standing(s, u, ground - 0.6, ground + 1.25, 5.6, 0.36, 0.2, 'plain', SMOOTH)
    s.box(a - 0.85, 5.6, 0, b + 0.85, FIRST, 0.42, SMOOTH, 'k'); carve(s, 'bracket', m, FIRST + 0.5, 0.34, i === 1 ? 0.75 : 0.5)
  })
  for (const e of [-1, 1]) carve(s, e < 0 ? 'medal_a' : 'medal_b', c + e * 11.1, 4, 0.02)
  ledge(s, mark, FOOT, BASE); mark = s.corners
  // White stone from here on. The arch cuts through both storeys, a loggia over a loggia beside it.
  const holes = [-1, 1].flatMap((e) => [[c + e * 7.3 - 1.95, c + e * 7.3 + 1.95, 7.45, 11.75], [c + e * 7.3 - 1.95, c + e * 7.3 + 1.95, 13.8, 16.3]])
  for (const [a, b] of [[from, c - r], [c + r, to]]) { plain(s, a, b, FIRST, SECOND, holes.filter((h) => h[0] > a && h[1] < b && h[3] < SECOND), STONE); plain(s, a, b, SECOND, EAVES, holes.filter((h) => h[0] > a && h[1] < b && h[2] > SECOND), STONE) }
  plain(s, c - r, c + r, FIRST, sill, [], STONE); cheeks(s, from, to, FIRST, PARAPET, by, STONE)
  tall(s, c, r, sill, spring, EAVES, n, seed)
  for (const e of [-1, 1]) {
    const m = c + e * 7.3
    loggia(s, m, 1.95, 7.45, 11.75, seed + 5 + e); loggia(s, m, 1.95, 13.8, 16.3, seed + 8 + e)
    for (const d of [-2.42, 2.42]) { standing(s, m + d, FLOOR, 8.6, SECOND, 0.25, 0.28); s.box(m + d - 0.4, UPPER, 0, m + d + 0.4, UPPER + 0.42, 0.8, PALE, 'kb'); carve(s, 'maid', m + d, UPPER + 0.42, 0.4, 1.05) }
    // The inner pier with a small carved field, over it a woman with wings in the corner of the arch; the outer pier, carved from foot to head.
    s.box(c + e * 3.75 - 0.72, FLOOR, 0, c + e * 3.75 + 0.72, SECOND, 0.18, PALE, 'k'); carve(s, 'pillar', c + e * 3.75, 8.55, 0.18, 0.38); carve(s, e < 0 ? 'victory_a' : 'victory_b', c + e * 3.35, 14.15, 0.04, 0.4)
    s.box(c + e * 11.2 - 1.15, FLOOR, 0, c + e * 11.2 + 1.15, EAVES, 0.32, PALE, 'k').box(c + e * 11.2 - 0.85, 8.35, 0.3, c + e * 11.2 + 0.85, 16.75, 0.36, STONE, 'k'); carve(s, 'pillar', c + e * 11.2, 8.4, 0.38, 0.95)
    s.box(c + e * 11.2 - 1.2, TOP, -0.8, c + e * 11.2 + 1.2, PARAPET + 0.24, 0.75, PALE, 'b'); carve(s, 'medusa', c + e * 11.2, PARAPET + 0.24, -0.02, 1.06)
  }
  cornices(s, part, 0, 0, [[c - 2.95, c + 2.95]]); parapet(s, from + 0.1, to - 0.1, false)
  // Under the arms the parapet comes forward and rises.
  s.box(c - 4.9, TOP, -0.9, c + 4.9, PARAPET + 0.1, 0.85, PALE, 'b').box(c - 4.6, PARAPET + 0.1, -0.8, c + 4.6, PARAPET + 0.35, 0.7, PALE, 'b'); carve(s, 'wealth', c, PARAPET + 0.3, 0.02, 0.98)
  ledge(s, mark, FOOT, FLOOR)
}

/** The tall arched window, as in the middle and at the corners: columns beside it, circles of iron in its head, a rim of leaves, a head in its crown. */
export function tall(s: Shape, c: number, r: number, sill: number, spring: number, top: number, n: number, seed: number, deep = 1) {
  const line = bent(c, r, spring, r, n)
  overhead(s, line, top, 0, deep, STONE, [[-0.02, 0], [-0.02, 0.2], [0.14, 0.24], [0.18, 0.34], [0.34, 0.36], [0.4, 0.28], [0.74, 0.28], [0.78, 0.4], [0.92, 0.42], [0.96, 0]]); jambs(s, [c - r, c + r, sill, spring], 0, deep, PALE)
  if (!small) buds(s, bent(c, r + 0.56, spring, r + 0.56, 26).slice(1, -1).map(([u, v]): P3 => [u, v, 0.27]), () => 0.13, PALE)
  for (const e of [-1, 1]) { standing(s, c + e * (r + 0.52), FLOOR, 8.6, SECOND, 0.26, 0.32); s.box(c + e * (r + 0.52) - 0.5, SECOND, 0, c + e * (r + 0.52) + 0.5, spring - 0.1, 0.5, PALE, 'k').box(c + e * (r + 0.52) - 0.6, spring - 0.22, 0, c + e * (r + 0.52) + 0.6, spring, 0.62, PALE, 'k') }
  s.box(c - 0.4, spring + r - 0.1, 0, c + 0.4, top, 0.5, PALE, 'k'); carve(s, 'bracket', c, top - 0.05, 0.3, 0.95)
  window(s, c, r, sill, spring, -deep + 0.05, seed); balusters(s, c - r - 0.1, c + r + 0.1, sill - 0.05, 0.3, 0.95, PALE, small ? 0.75 : 0.32, small ? 3 : 4)
}
/** Iron tracery: a ring of round lights about a larger one, upright bars below. */
function window(s: Shape, c: number, r: number, sill: number, spring: number, w: number, seed: number) {
  rounded(s, c, sill, spring, r, w, own(seed, 9), STEEL, 1)
  const ring = (u: number, v: number, q: number, t: number, m = small ? 8 : 18) => s.tube(Array.from({ length: m + 1 }, (_, i): P3 => { const a = (i / m) * Math.PI * 2; return [u + Math.cos(a) * q, v + Math.sin(a) * q, w + 0.05] }), t, STEEL, 4)
  const v = spring - r * 0.08, far = r * 0.7, q = r * 0.215; ring(c, v, r * 0.44, 0.05); ring(c, v, r * 0.14, 0.05, small ? 6 : 10); ring(c, v, r * 0.96, 0.05, small ? 12 : 26)
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.314; ring(c + Math.cos(a) * far, v + Math.sin(a) * far, q, 0.036, small ? 6 : 12); s.bar([c + Math.cos(a + 0.314) * r * 0.15, v + Math.sin(a + 0.314) * r * 0.15, w + 0.05], [c + Math.cos(a + 0.314) * r * 0.44, v + Math.sin(a + 0.314) * r * 0.44, w + 0.05], 0.04, 0.05, STEEL, [0, 0, 1]) }
  const low = v - r * 0.97; for (const [d, t] of [[-0.98, 0.07], [-0.5, 0.045], [0, 0.07], [0.5, 0.045], [0.98, 0.07]]) s.box(c + d * r - t, sill, w, c + d * r + t, low + (Math.abs(d) > 0.9 ? r : Math.abs(d) > 0.3 ? r * 0.13 : 0), w + 0.1, STEEL, 'ktb'); for (const y of [low, sill + (low - sill) * 0.5, sill + 0.08]) s.box(c - r, y - 0.05, w, c + r, y + 0.05, w + 0.09, STEEL, 'klr')
}
/** Bare wall in courses: beside the corners. */
export function bare(s: Shape, part: Part, l: number, r: number) {
  const { from, to } = part; let mark = s.corners
  footing(s, part, l, r); plain(s, from, to, BASE, FIRST, [], GRANITE); joints(s, from, to, BASE + 0.36, FIRST); ledge(s, mark, FOOT, BASE); mark = s.corners
  plain(s, from, to, FIRST, EAVES, [], STONE); cornices(s, part, l, r); parapet(s, from, to, false, l, r); ledge(s, mark, FOOT, FLOOR)
}
