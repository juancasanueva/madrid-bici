/** The Casa Gallardo, 1914, the most playful house on the square: cream walls under white stone that flows, bays of glass that swell out of the front, gables like horseshoes, and a round tower with a pointed dome on the corner. */
import { small } from '../../../core/small'
import { arch, lit, ring } from '../../mayor/arcades'
import { balusters, entablature, IRON, ledge, moulding, plain, strip, type Wall } from '../../oriente/opera/plan'
import { paint, type P3, type Shape } from '../../shape'
import type { Spot, Thing } from '../../thing'
import { run, slab } from '../mould'
import { balcony, before, bowed, bracket, carving, framed, glassy, LEAD, NIGHT, opened, own, railing, round, rounded, SASH, SLATE, street, WHITE } from './plan'

/** Corners from left to right as seen from the street: the front on the Calle de Ferraz, the corner, the front on the square, the back. */
export const HULL: Spot[] = [[-1007.5, -592.7], [-989.7, -568], [-987.1, -567.5], [-965, -583.7], [-982.3, -607.1], [-986.8, -607.6], [-988.7, -606.1]]
export const FOOT = -8.4, STOREYS = [6.1, 10.4, 15], EAVES = 19.2, TERRACE = 20, TOP = 24
export const TOWER = { x: -986.9, z: -571.2, r: 4.3, turn: 0.16, belt: 24.4, dome: 28.4 }
const CREAM = lit(paint([0.63, 0.555, 0.42], 'plain', { rough: 0.85 })), COURSED = lit(paint([0.6, 0.525, 0.395], 'blocks', { rough: 0.82 })), GRANITE = lit(paint([0.36, 0.355, 0.345], 'blocks', { rough: 0.8 })), BLIND = paint([0.42, 0.29, 0.24], 'plain', { rough: 0.8 }), WOOD = paint([0.09, 0.045, 0.025], 'plain', { rough: 0.5 })

/** An arch in the ground storey: a window over a foot of granite, or a door. */
function vault(s: Shape, u0: number, u1: number, c: number, r: number, seed: number, door = false) {
  const from = r > 1.1 ? 2.9 : 3.3
  arch(s, { c, r, from, u0, u1, top: STOREYS[0] - 0.5, w0: -0.45, w1: 0 }, COURSED, small ? 8 : 14, 'f')
  if (!door) s.box(c - r, 0, -0.45, c + r, 1.25, -0.03, GRANITE, 'klrb')
  rounded(s, c, door ? 0 : 1.25, from, r, -0.4, own(seed, 0), door ? WOOD : IRON, 5)
  ring(s, c, r, from, 0.26, 0, 0.12, WHITE, small ? 8 : 14); for (const e of [-1, 1]) s.box(c + e * (r + 0.13) - 0.13, 1.3, 0, c + e * (r + 0.13) + 0.13, from, 0.12, WHITE, 'k')
  carving(s, c, from + r + 0.34, 0.1, 0.42, WHITE)
}
/** One or two windows with white stone about them, a balcony of iron before them. */
function windows(s: Shape, c: number, v: number, floor: number, double: boolean, seed: number) {
  const holes = (double ? [-0.86, 0.86] : [0]).map((d) => [c + d - 0.56, c + d + 0.56, v + 0.3, v + 3.05]), half = double ? 1.95 : 1.12
  holes.forEach((h, i) => {
    opened(s, h, 0.3, own(seed + i, floor), WHITE); framed(s, h, 0, 0.17, 0.07, WHITE)
    // The head: a bowed ledge on the upper storeys, a flat one below.
    const m = (h[0] + h[1]) / 2
    if (floor === 1) s.box(m - 0.86, h[3] + 0.3, 0, m + 0.86, h[3] + 0.44, 0.22, WHITE, 'k'); else ring(s, m, 0.62, h[3] + 0.1, 0.13, 0, 0.18, WHITE, small ? 6 : 10, 0.34)
    carving(s, m, h[3] + 0.38, 0.05, 0.3, WHITE)
  })
  if (double) s.lathe([[0.17, v + 0.3], [0.13, v + 0.6], [0.12, v + 2.6], [0.19, v + 3]], 8, WHITE, c, 0.1)
  balcony(s, c, half, v + 0.24, 0.78, WHITE)
  return holes
}
/** The arch over a horseshoe: from `low` degrees under its middle on one side round to the other. */
const shoe = (c: number, v: number, r: number, n: number, low = 0.55): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = -low + ((Math.PI + 2 * low) * i) / n; return [c + Math.cos(a) * r, v + Math.sin(a) * r] })
/** A gable like a horseshoe, `deep` metres back, a window under its round. */
function horseshoe(s: Shape, c: number, foot: number, v: number, r: number, w: number, deep: number, seed: number) {
  const n = small ? 12 : 24, wide = r * 0.3, line = shoe(c, v, r, n), inner = shoe(c, v, r - wide, n), at = (p: [number, number], o: number): P3 => [p[0], p[1], w + o], neck = line[0][0] - c
  slab(s, [[c - neck, foot], [c + neck, foot], ...line], w - deep, w, WHITE, false, 'k')
  // The ring, thick as a rope, and a slimmer one inside it.
  for (let i = 0; i < n; i++) s.flat([at(inner[i], 0.16), at(line[i], 0.2), at(line[i + 1], 0.2), at(inner[i + 1], 0.16)], WHITE).flat([at(line[i], 0.2), at(line[i], -0.05), at(line[i + 1], -0.05), at(line[i + 1], 0.2)], WHITE).flat([at(inner[i], 0), at(inner[i], 0.16), at(inner[i + 1], 0.16), at(inner[i + 1], 0)], WHITE)
  s.tube(shoe(c, v, r - wide * 0.45, n).map(([a, b]): P3 => [a, b, w + 0.2]), 0.075, WHITE, 5)
  const half = r * 0.36
  rounded(s, c, foot + 0.35, v + r * 0.05, half, w + 0.03, own(seed, 8), SASH, 3); ring(s, c, half, v + r * 0.05, 0.12, w, 0.12, WHITE, small ? 8 : 12)
  for (const e of [-1, 1]) s.lathe([[0.13, foot + 0.3], [0.1, foot + 0.5], [0.09, v - 0.15], [0.15, v + 0.05]], 7, WHITE, c + e * (half + 0.17), w + 0.1)
  // Roses that spill over it, and a crown.
  carving(s, c, v + r - 0.1, w + 0.16, 0.62, WHITE)
  for (const a of small ? [] : [0.35, 0.8, 1.2]) for (const e of [-1, 1]) { const x = c + e * Math.cos(a) * r * 0.86, y = v + Math.sin(a) * r * 0.86; s.lathe([[0.001, -0.17], [0.15, -0.09], [0.18, 0.02], [0.11, 0.13], [0.001, 0.17]].map(([k, h]) => [k, y + h] as const), 6, WHITE, x, w + 0.2) }
}
/** Three storeys of glass that swell out of the wall; on each a railing of iron. */
function swelling(s: Shape, c: number, half: number, seed: number) {
  const n = small ? 6 : 10, out = 1.02, line = bowed(c, half, out, n), inner = bowed(c, half - 0.12, out - 0.12, n), band = (form: [number, number][]) => run(s, line, form, WHITE, false)
  const base = STOREYS[0]
  // The bracket it stands on, leaves under it.
  run(s, line, [[-0.8, base - 1.3], [-0.55, base - 0.9], [-0.18, base - 0.5], [0.04, base - 0.34], [0.12, base - 0.12], [0.12, base + 0.05], [0, base + 0.09]], WHITE, false); carving(s, c, base - 0.75, 0.5, 0.6, WHITE)
  STOREYS.forEach((v, i) => {
    const next = STOREYS[i + 1] ?? EAVES, sill = v + (i ? 0.2 : 0.95), head = next - 0.95
    band([[0, v], [0, sill - 0.08], [0.06, sill - 0.05], [0.06, sill], [-0.12, sill + 0.01]]); glassy(s, inner, sill, head, seed + i * 7, i === 1 ? IRON : SASH, [0.66])
    band([[-0.12, head], [0, head], [0, next - 0.42], [0.12, next - 0.3], [0.16, next - 0.1], [0.16, next], [0, next + 0.02]])
    // White posts between the middle light and the two at the sides.
    for (const k of [Math.round(n * 0.3), Math.round(n * 0.7)]) { const [u, w] = line[k]; s.lathe([[0.17, v + 0.04], [0.13, v + 0.3], [0.12, head - 0.3], [0.2, head]], 7, WHITE, u, w - 0.03) }
    if (i) railing(s, bowed(c, half + 0.12, out + 0.14, n).slice(1, -1), v + 0.04, 0.98); else balusters(s, c - half * 0.7, c + half * 0.7, v + 0.09, out * 0.92, 0.84, WHITE, small ? 0.7 : 0.3, 5)
    carving(s, c, next - 0.62, out - 0.02, 0.36, WHITE)
  })
}

interface Bay { from: number; to: number; kind: 'one' | 'two' | 'gable' | 'end' }
const row = (from: number, to: number, n: number): Bay[] => Array.from({ length: n }, (_, i) => ({ from: from + ((to - from) * i) / n, to: from + ((to - from) * (i + 1)) / n, kind: 'one' }))
export const FRONTS: { wall: number; bays: Bay[] }[] = [
  { wall: 0, bays: [{ from: 0.1, to: 4.8, kind: 'end' }, ...row(4.8, 16.2, 3), { from: 16.2, to: 21.4, kind: 'gable' }, { from: 21.4, to: 27.4, kind: 'two' }] },
  { wall: 2, bays: [{ from: 5.7, to: 10.6, kind: 'two' }, { from: 10.6, to: 15.5, kind: 'gable' }, ...row(15.5, 27.3, 4)] },
]

function front(s: Shape, y: number, wall: Wall, bays: Bay[], seed: number) {
  const { long, l, r } = wall, holes: number[][] = [], middle = ({ from, to }: Bay) => (from + to) / 2
  before(s, wall, y)
  const edges = [0, ...bays.slice(1).map((b) => b.from), long]
  bays.forEach((b, i) => vault(s, edges[i], edges[i + 1], middle(b), b.kind === 'one' ? 0.95 : 1.3, seed + i, b.kind === 'two'))
  moulding(s, 0, long, [[0.08, -2], [0.08, 0.95], [0, 1.02]], GRANITE, l, r, ''); moulding(s, 0, long, [[0, STOREYS[0] - 0.55], [0.12, STOREYS[0] - 0.5], [0.16, STOREYS[0] - 0.25], [0.3, STOREYS[0] - 0.12], [0.3, STOREYS[0]], [0, STOREYS[0] + 0.03]], WHITE, l, r, '')
  const from = s.corners
  bays.forEach((b, i) => {
    const c = middle(b), big = b.kind === 'gable' || b.kind === 'end'
    if (big) { swelling(s, c, 1.72, seed + i * 11); holes.push([c - 1.6, c + 1.6, STOREYS[0], EAVES]) }
    else STOREYS.forEach((v, k) => holes.push(...windows(s, c, v, k + 1, b.kind === 'two', seed + i * 11 + k)))
    // The attic over the cornice.
    if (big) { horseshoe(s, c, TERRACE - 0.2, 22.75, 2.05, 0.34, 2, seed + i); if (b.kind === 'gable') turret(s, c) }
    else for (const d of b.kind === 'two' ? [-0.9, 0.9] : [0]) {
      const h = [c + d - 0.52, c + d + 0.52, TERRACE + 0.35, TERRACE + 2.35]
      s.box(h[0], h[2], -0.55, h[1], h[3], -0.42, BLIND, 'klrtb'); framed(s, h, -0.2, 0.16, 0.08, WHITE); holes.push(h)
      s.flat([[h[0], h[2], -0.2], [h[0], h[2], -0.5], [h[0], h[3], -0.5], [h[0], h[3], -0.2]], WHITE).flat([[h[1], h[2], -0.5], [h[1], h[2], -0.2], [h[1], h[3], -0.2], [h[1], h[3], -0.5]], WHITE)
    }
  })
  // Courses of stone on the first storey, plaster over it, smooth white strips between the bays.
  const below = holes.filter((h) => h[2] < EAVES)
  plain(s, 0, long, STOREYS[0], STOREYS[1], below.map((h) => [h[0], h[1], h[2], Math.min(h[3], STOREYS[1])]).filter((h) => h[2] < STOREYS[1]), COURSED); plain(s, 0, long, STOREYS[1], EAVES + 0.1, below.map((h) => [h[0], h[1], Math.max(h[2], STOREYS[1]), h[3]]).filter((h) => h[3] > STOREYS[1]), CREAM)
  plain(s, 0, long, TERRACE - 0.1, TOP, holes.filter((h) => h[2] > EAVES), CREAM, -0.2)
  moulding(s, 0, long, strip(STOREYS[1] - 0.3, STOREYS[1] - 0.05, 0.08), WHITE, l, r, ''); for (const b of bays.slice(1)) if (bays[bays.indexOf(b) - 1].kind !== b.kind) s.box(b.from - 0.24, STOREYS[0], 0, b.from + 0.24, EAVES, 0.09, WHITE, 'kb')
  // The cornice on its curls, a railing on it, and over the attic a lip of lead.
  moulding(s, 0, long, entablature(EAVES - 0.35, TERRACE, 1.0), WHITE, l, r, '')
  for (let u = 0.6; u < long - 0.3; u += small ? 2.4 : 1.18) bracket(s, u, TERRACE - 0.3, 0.24, 1.35, 0.82, WHITE)
  for (const b of bays) if (b.kind !== 'gable' && b.kind !== 'end') { railing(s, [[b.from + 0.2, 0.72], [b.to - 0.2, 0.72]], TERRACE + 0.02, 0.86); s.box(b.from - 0.18, TERRACE, 0.52, b.from + 0.2, TERRACE + 1, 0.92, WHITE, 'b') }
  moulding(s, 0, long, [[-0.2, TOP - 0.6], [-0.08, TOP - 0.5], [-0.06, TOP - 0.2], [0.14, TOP - 0.08], [0.16, TOP + 0.04], [-0.4, TOP + 0.08]], WHITE, l, r, ''); moulding(s, 0, long, [[-0.35, TOP], [-0.5, TOP + 0.5], [-1.5, TOP + 0.95], [-1.6, TOP + 0.95]], SLATE, l, r, '')
  // Low round lights on the roof.
  bays.forEach((b) => { if (b.kind === 'one' || b.kind === 'two') { const c = middle(b); s.lathe([[0.52, TOP + 0.05], [0.56, TOP + 0.45], [0.42, TOP + 0.74], [0.2, TOP + 0.92], [0, TOP + 0.96]], 12, LEAD, c, -0.62); s.box(c - 0.3, TOP + 0.12, -0.5, c + 0.3, TOP + 0.46, -0.04, WHITE, 'kb').box(c - 0.21, TOP + 0.17, -0.1, c + 0.21, TOP + 0.4, -0.03, NIGHT, 'k') } })
  ledge(s, from, y, STOREYS[0])
}
/** The little dome behind a gable, its spike of white stone. */
function turret(s: Shape, c: number) {
  const w = -1.9, v = TOP + 0.3
  s.lathe([[1.85, v - 0.8], [1.85, v + 0.1], [1.95, v + 0.16], [1.95, v + 0.3], [1.72, v + 0.34]], 16, WHITE, c, w).lathe([[1.72, v + 0.34], [1.74, v + 0.8], [1.5, v + 1.5], [1.05, v + 2.1], [0.5, v + 2.5], [0.32, v + 2.56]], 20, SLATE, c, w)
  s.lathe([[0.42, v + 2.5], [0.44, v + 2.62], [0.26, v + 2.72], [0.2, v + 2.95], [0.32, v + 3.15], [0.3, v + 3.35], [0.12, v + 3.55], [0.09, v + 3.9], [0.17, v + 4.05], [0.1, v + 4.22], [0.02, v + 4.35], [0.015, v + 5.4]], 9, WHITE, c, w)
}

/** The round tower: its sides swell between white columns; on top gables look out all round under the dome. */
function tower(s: Shape, y: number) {
  const { x, z, r, turn, belt, dome } = TOWER, sides = round(x, z, r, 8, turn)
  sides.forEach((wall, i) => {
    before(s, wall, y)
    const { long, l, r: right } = wall, c = long / 2, way = Math.min(i, 8 - i), front = way === 0
    if (way < 4) {
      if (way < 2) vault(s, 0, long, c, front ? 0.85 : 1.15, 300 + i, way === 1); else plain(s, 0, long, 0, STOREYS[0] - 0.5, [], COURSED)
      moulding(s, 0, long, [[0.08, -2], [0.08, 0.95], [0, 1.02]], GRANITE, l, right, ''); moulding(s, 0, long, [[0, STOREYS[0] - 0.55], [0.2, STOREYS[0] - 0.4], [0.46, STOREYS[0] - 0.14], [0.5, STOREYS[0]], [0, STOREYS[0] + 0.03]], WHITE, l, right, '')
      const from = s.corners
      STOREYS.forEach((v, k) => {
        const next = STOREYS[k + 1] ?? EAVES, wide = front ? 0.62 : 1.18, hole = [c - wide, c + wide, v + (k ? 0.25 : 0.95), next - 1.25]
        plain(s, 0, long, v, next + (k === 2 ? 0.1 : 0), [hole], k ? CREAM : COURSED); opened(s, hole, 0.28, own(i * 5 + k, 31), WHITE, SASH, front ? 2 : 3); framed(s, hole, 0, 0.16, 0.08, WHITE)
        if (k === 1) ring(s, c, wide, hole[3], 0.14, 0, 0.16, WHITE, small ? 6 : 12, 0.5); else s.box(c - wide - 0.24, hole[3] + 0.28, 0, c + wide + 0.24, hole[3] + 0.42, 0.2, WHITE, 'k')
        carving(s, c, hole[3] + 0.42, 0.08, 0.34, WHITE)
        moulding(s, 0, long, [[0, v - 0.24], [0.3, v - 0.12], [0.62, v], [0.62, v + 0.1], [0, v + 0.12]], WHITE, l, right, '')
        if (k) railing(s, [[-l * 0.56, 0.56], [long + right * 0.56, 0.56]], v + 0.1, 1); else balusters(s, -l * 0.5 + 0.12, long + right * 0.5 - 0.12, v + 0.1, 0.44, 0.84, WHITE, small ? 0.7 : 0.3, 5)
        s.lathe([[0.27, v + 0.1], [0.2, v + 0.45], [0.18, next - 1], [0.3, next - 0.55]], 9, WHITE, 0, 0.02)
      })
      moulding(s, 0, long, entablature(EAVES - 0.35, TERRACE, 1.0), WHITE, l, right, ''); for (const u of [0.15, c, long - 0.15]) bracket(s, u, TERRACE - 0.3, 0.26, 1.35, 0.82, WHITE)
      balusters(s, -l * 0.7, long + right * 0.7, TERRACE + 0.02, 0.7, 0.9, WHITE, small ? 0.7 : 0.32, 5)
      ledge(s, from, y, STOREYS[0])
    }
    // Over the cornice, all round.
    const from = s.corners, half = front ? 0.5 : 0.72, hole = [c - half, c + half, TERRACE + 0.3, TERRACE + 2.7]
    plain(s, 0, long, TERRACE - 0.3, dome - 0.1, way < 3 ? [hole] : [], WHITE)
    if (way < 3) {
      opened(s, hole, 0.3, own(i, 41), WHITE, SASH, 2); framed(s, hole, 0, 0.14, 0.08, WHITE)
      for (const e of [-1, 1]) s.lathe([[0.18, TERRACE], [0.14, TERRACE + 0.4], [0.12, TERRACE + 2.9], [0.2, TERRACE + 3.25]], 8, WHITE, c + e * (half + 0.42), 0.34)
      moulding(s, 0, long, [[0, TERRACE + 3.2], [0.5, TERRACE + 3.32], [0.62, TERRACE + 3.55], [0, TERRACE + 3.6]], WHITE, l, right, '')
      if (front) onion(s, c, TERRACE + 3.5); else { horseshoe(s, c, belt - 0.6, 26.55, 1.62, 0.12, 1.4, 60 + i); railing(s, bowed(c, 1.1, 0.95, small ? 4 : 8), TERRACE + 3.6, 0.8); run(s, bowed(c, 1.15, 1, small ? 4 : 8), [[-0.3, TERRACE + 3.3], [0, TERRACE + 3.45], [0, TERRACE + 3.6], [-1, TERRACE + 3.61]], WHITE, false) }
    }
    s.lathe([[0.4, TERRACE], [0.3, TERRACE + 0.5], [0.26, belt], [0.42, belt + 0.5], [0.3, belt + 0.8], [0.26, dome - 1], [0.46, dome - 0.4], [0.2, dome + 0.1], [0, dome + 0.3]], small ? 6 : 9, WHITE, 0, -0.05)
    moulding(s, 0, long, entablature(dome - 0.45, dome, 0.34), WHITE, l, right, ''); if (way % 2 === 0) carving(s, c, dome + 0.1, 0.24, 0.72, WHITE)
    ledge(s, from, y, TERRACE)
  })
  s.stand(x, y, z, turn)
  s.lathe([[r + 0.1, dome - 0.02], [3.55, dome + 0.12], [3.5, dome + 0.5]], 32, WHITE).lathe([[3.5, dome + 0.5], [3.52, dome + 0.95], [3.3, dome + 1.7], [2.86, dome + 2.45], [2.2, dome + 3.1], [1.4, dome + 3.6], [0.85, dome + 3.82]], 32, SLATE)
  // The bottle of white stone on it.
  const t = dome + 3.7
  s.lathe([[1.0, t - 0.1], [1.02, t + 0.12], [0.8, t + 0.24], [0.52, t + 0.5], [0.4, t + 0.95], [0.5, t + 1.2], [0.52, t + 1.55], [0.3, t + 1.9], [0.2, t + 2.35], [0.3, t + 2.55], [0.42, t + 2.8], [0.36, t + 3.05], [0.16, t + 3.25], [0.02, t + 3.4], [0.015, t + 4.8]], 12, WHITE)
}
/** A small round hood like an onion over the middle window of the tower. */
function onion(s: Shape, c: number, v: number) {
  s.lathe([[0.86, v], [0.9, v + 0.14], [0.8, v + 0.2]], 14, WHITE, c, 0.2).lathe([[0.8, v + 0.2], [0.92, v + 0.5], [0.8, v + 0.85], [0.42, v + 1.15], [0.16, v + 1.45], [0.05, v + 1.9], [0, v + 2.1]], 14, LEAD, c, 0.2)
  carving(s, c, v + 2.9, 0.08, 0.8, WHITE)
}

export const gallardo: Thing = {
  name: 'Casa Gallardo', holes: [], lamps: [], room: [], posts: [{ x: TOWER.x, z: TOWER.z, r: 4.7 }],
  build(s) {
    const all = street(HULL, true), y = FOOT
    for (const f of FRONTS) front(s, y, all[f.wall], f.bays, f.wall * 100)
    // The sides that look on the neighbours' roofs: plaster and a few windows.
    for (const k of [3, 4, 5, 6]) {
      const wall = all[k], many = Math.round(wall.long / 5), holes: number[][] = []
      before(s, wall, y)
      if (wall.long > 4) for (let i = 0; i < many; i++) for (const v of STOREYS) { const c = (wall.long * (i + 0.5)) / many, h = [c - 0.5, c + 0.5, v + 1, v + 2.7]; holes.push(h); opened(s, h, 0.2, own(k * 30 + i, v), CREAM) }
      plain(s, 0, wall.long, -2, TOP + 0.02, holes, CREAM); moulding(s, 0, wall.long, strip(TOP - 0.3, TOP + 0.1, 0.16), WHITE, wall.l, wall.r, '')
    }
    tower(s, y)
    s.stand(0, 0, 0)
  },
}
