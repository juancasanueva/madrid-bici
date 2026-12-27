/** The walls of the Puerta de Alcalá: arches with stones that fan out about them, coffered vaults, the two doors with their carved fields, the ends. */
import { small } from '../../../core/small'
import { slab } from '../../espana/mould'
import { dragged } from '../../cibeles/masonry'
import { moulding, plain } from '../../oriente/opera/plan'
import type { P3, Paint, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { across, ARCH, ARCHES, BEAM, BLOCK, carve, DOOR, DOORS, EAST, END, FOOT, front, HIDDEN, joints, PALE, RIB as VAULT, SMOOTH, STEPPED, STONE, SUNK, WEST, type Form } from './plan'

/** So far the walls go down into the ground. */
const DOWN = -0.7
/** Round a vault: rows of coffers, and how much of each row is rib. */
const ROWS = small ? 5 : 9, RIB = 0.17
/** Places round an arch, from its left end to its right: the edges of the ribs and the middle of every coffer. */
const BOW = Array.from({ length: ROWS }, (_, i) => [i, i + RIB / 2, i + 0.5, i + 1 - RIB / 2]).flat().concat(ROWS).map((k) => Math.PI * (1 - k / ROWS))
const on = (c: number, r: number, a: number): Spot => [c + Math.cos(a) * r, ARCH.from + Math.sin(a) * r]
const bow = (c: number, r: number = ARCH.half) => BOW.map((a) => on(c, r, a))
const TOP = ARCH.from + ARCH.half + 0.2

/** The wall about an arch, the stones that fan out over it and those at its sides, and the ledges it springs from. */
function arched(s: Shape, c: number, west: boolean, reach: number) {
  const { half: r, from } = ARCH, line = bow(c)
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; s.flat([[...a, 0], [...b, 0], [b[0], TOP, 0], [a[0], TOP, 0]], STONE) }
  const ledge: Form = [[0, from - 0.3], [0.08, from - 0.3], [0.08, from - 0.18], [0.12, from - 0.16], [0.12, from + 0.06], [0.2, from + 0.12], [0.22, from + 0.26], [0, from + 0.28]]
  for (const e of [-1, 1]) moulding(s, e < 0 ? c - r - reach : c + r, e < 0 ? c - r : c + r + reach, ledge, PALE)
  if (west) {
    // A round moulding, pale fields in the corners over it, and a stone for the lion.
    dragged(s, line.map(([u, v]): Spot => [u, v]), [[0, 0], [0, 0.07], [0.22, 0.08], [0.23, 0.12], [0.48, 0.13], [0.5, 0.19], [0.64, 0.21], [0.68, 0.15], [0.68, 0]], SMOOTH, false)
    for (const e of [-1, 1]) { const wide = r + reach * 0.75, q = [0.62, 0.78, 0.94, 1.1, 1.26].map((a): Spot => { const p = on(0, r + 0.86, a); return [c + e * p[0], p[1]] }), corner: Spot = [c + e * wide, 10.95], shape = [...q, [q[4][0], 10.95] as Spot, corner, [c + e * wide, q[0][1]] as Spot]; slab(s, e > 0 ? shape.reverse() : shape, 0, 0.035, PALE, false, 'k') }
    slab(s, [[c - 0.32, 9.62], [c + 0.32, 9.62], [c + 0.42, 10.75], [c - 0.42, 10.75]], 0, 0.3, SMOOTH, false, 'k'); carve(s, 'lionhead', c, 10.72, 0.2)
    return
  }
  // The first stones lie level, the next ones lean more and more; each ends at a corner of its own.
  const angles = [0.283, 0.565, 0.848, 1.131, 1.4], tops = [8.12, 9.2, 10.15, 10.72], lines: Spot[][] = []
  for (const e of [-1, 1]) {
    const far = (a: number, y: number): Spot => { const x = (y - from) / Math.tan(a); return [c + e * x, y] }
    angles.slice(0, 4).forEach((a, i) => { const p = on(0, r, a), q = far(a, tops[i]); lines.push([[c + e * p[0], p[1]], q, i < 3 ? [q[0], Math.min(tops[i] + 0.5, 11)] : [q[0], q[1]]]) })
    // And down to the ground every second one is longer.
    const high = 0.62, n = Math.floor((from - 0.4 - FOOT) / high)
    for (let i = 0; i <= n; i++) { const v = FOOT + 0.35 + i * high, long = Math.min(i % 2 ? 0.4 : 0.78, reach - 0.05), next = Math.min(i % 2 ? 0.78 : 0.4, reach - 0.05), x = c + e * r; lines.push([[x, v], [x + e * long, v]]); if (i < n) lines.push([[x + e * next, v], [x + e * next, v + high]]) }
  }
  joints(s, lines)
  slab(s, [[c - 0.3, 9.62], [c + 0.3, 9.62], [c + 0.4, 9.98], [c - 0.4, 9.98]], 0, 0.24, PALE, false, 'k'); carve(s, 'satyr', c, 9.92, 0.03)
}

/** A door: the stones over it, the pale band that lies on them, the carved field. */
function doorway(s: Shape, c: number, west: boolean) {
  const { half, high } = DOOR, lines: Spot[][] = []
  if (!west) for (const e of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const v = FOOT + 0.2 + i * 0.68, long = i % 2 ? 0.28 : 0.56; lines.push([[c + e * half, v], [c + e * (half + long), v], [c + e * (half + long), v + 0.68]]) }
    lines.push([[c + e * 0.32, high], [c + e * 0.42, 6.8]], [[c + e * 0.98, high], [c + e * 1.22, 6.8]])
  }
  joints(s, lines)
  const [a, b] = [c - 2.28, c + 2.28]
  moulding(s, a, b, [[0, 6.85], [0.05, 6.85], [0.05, 7], [0.09, 7.03], [0.09, 7.24], [0.2, 7.34], [0.22, 7.48], [0, 7.52]], PALE)
  const [wide, y0, y1] = west ? [1.52, 8.1, 10.55] : [1.62, 8.02, 9.86]
  s.box(c - wide, y0, 0, c + wide, y1, 0.05, PALE, 'k')
  for (const [u0, v0, u1, v1] of [[c - wide, y0, c + wide, y0 + 0.07], [c - wide, y1 - 0.07, c + wide, y1], [c - wide, y0, c - wide + 0.07, y1], [c + wide - 0.07, y0, c + wide, y1]]) s.box(u0, v0, 0.05, u1, v1, 0.09, PALE, 'k')
  carve(s, west ? 'horns' : 'festoon', c, (y0 + y1) / 2, 0.05)
}

/** What one sees going through an arch: walls with sunk fields, a pale ledge, coffers in the vault. */
function vault(s: Shape, y: number, c: number, e: number, w: number) {
  const { half: r, from } = ARCH, long = e + w, deep = 0.16
  // Fields along the way: a wide one at either end and narrow ones between them.
  const ends = Math.min(1.25, long * 0.17), rib = 0.42, gap = 0.18, many = small ? 1 : Math.max(2, Math.round((long - 2 * (ends + rib * 2)) / 1.15)), inner = (long - 2 * (ends + rib * 2) - gap * (many - 1)) / many
  const fields: Spot[] = [[rib, rib + ends], ...Array.from({ length: many }, (_, i): Spot => { const a = rib * 2 + ends + i * (inner + gap); return [a, a + inner] }), [long - rib - ends, long - rib]]
  for (const side of [-1, 1] as const) {
    across(s, y, c + side * r, side < 0 ? 1 : -1)
    // On the wall to the right, that looks to the left, the way runs to the east; on the other one to the west.
    const [from0, to0] = side > 0 ? [-w, e] : [-e, w]
    plain(s, from0, to0, DOWN, from, [], STONE)
    s.box(from0, DOWN, 0, to0, 0.3, 0.05, PALE, 'klrb').box(from0, from - 0.3, 0, to0, from + 0.02, 0.05, PALE, 'klr')
    if (small) continue
    for (const [a, b] of [[0.9, 2.1], [long / 2 - 1.25, long / 2 + 1.25], [long - 2.1, long - 0.9]]) joints(s, [[[from0 + a, 1.1], [from0 + b, 1.1], [from0 + b, from - 0.75], [from0 + a, from - 0.75], [from0 + a, 1.1]]], 0.004, 0.07)
  }
  across(s, y, 0, -1)
  // Seen from below: along the vault the front looks to the middle.
  const at = (a: number, rr: number, t: number): P3 => { const [u, v] = on(c, rr, a); return [t - w, v, -u] }
  const face = (points: P3[], what: Paint) => s.flat(points, what)
  for (let i = 0; i < ROWS; i++) {
    const [a0, a1, am, a2, a3] = [BOW[i * 4], BOW[i * 4 + 1], BOW[i * 4 + 2], BOW[i * 4 + 3], BOW[i * 4 + 4]]
    // The ribs along the vault.
    for (const [p, q] of [[a0, a1], [a2, a3]]) face([at(p, r, 0), at(q, r, 0), at(q, r, long), at(p, r, long)], VAULT)
    let t = 0
    for (const [f, g] of [...fields, [long, long] as Spot]) {
      for (const [p, q] of [[a1, am], [am, a2]]) face([at(p, r, t), at(q, r, t), at(q, r, f), at(p, r, f)], VAULT)
      if (g > f) {
        const k = r + deep
        for (const [p, q] of [[a1, am], [am, a2]]) { face([at(p, k, f), at(q, k, f), at(q, k, g), at(p, k, g)], SUNK); face([at(p, r, f), at(q, r, f), at(q, k, f), at(p, k, f)], HIDDEN); face([at(p, k, g), at(q, k, g), at(q, r, g), at(p, r, g)], HIDDEN) }
        face([at(a1, r, f), at(a1, k, f), at(a1, k, g), at(a1, r, g)], HIDDEN); face([at(a2, k, f), at(a2, r, f), at(a2, r, g), at(a2, k, g)], HIDDEN)
      }
      t = g
    }
  }
}
/** Through a door: two walls and a level ceiling. */
function passage(s: Shape, y: number, c: number) {
  const { half, high } = DOOR, { side: e } = EAST, { side: w } = WEST
  for (const side of [-1, 1] as const) { across(s, y, c + side * half, side < 0 ? 1 : -1); const [a, b] = side > 0 ? [-w, e] : [-e, w]; plain(s, a, b, DOWN, high, [], STONE); s.box(a, DOWN, 0, b, 0.3, 0.05, PALE, 'klrb') }
  front(s, y, 0).flat([[c - half, high, -w], [c + half, high, -w], [c + half, high, e], [c - half, high, e]], SMOOTH)
}

/** One of the two ends: between two flat piers a sunk field, and the pale bands that go round. */
function end(s: Shape, y: number, to: 1 | -1) {
  across(s, y, to * END, to)
  // Its left end lies in the east where it looks to the right.
  const [a, b] = to > 0 ? [-EAST.side, WEST.side] : [-WEST.side, EAST.side], c = (a + b) / 2
  plain(s, a, b, DOWN, BEAM, [], STONE)
  moulding(s, c - 1.72, c + 1.72, [[0, 6.85], [0.05, 6.85], [0.05, 7], [0.09, 7.03], [0.09, 7.24], [0.2, 7.34], [0.22, 7.48], [0, 7.52]], PALE)
  joints(s, [[8.05, 10.2], [2.7, 6.3]].map(([v0, v1]): Spot[] => [[c - 1.1, v0], [c + 1.1, v0], [c + 1.1, v1], [c - 1.1, v1], [c - 1.1, v0]]), 0.004, 0.09)
  s.box(c - 1.72, 10.75, 0, c + 1.72, 11.3, 0.06, PALE, 'k')
}

export function walls(s: Shape, y: number) {
  const hole = (c: number): number[] => [c - ARCH.half, c + ARCH.half, DOWN, TOP], door = (c: number): number[] => [c - DOOR.half, c + DOOR.half, DOWN, DOOR.high]
  for (const west of [false, true]) {
    const { side, middle } = west ? WEST : EAST, inner = west ? STEPPED.back : BLOCK, face = west ? STEPPED.front : BLOCK
    front(s, y, side, west); for (const e of [-1, 1]) { const [a, b] = [e < 0 ? -END : inner, e < 0 ? -inner : END]; plain(s, a, b, DOWN, BEAM, [hole(e * ARCHES[2]), door(e * DOORS[1])], STONE); arched(s, e * ARCHES[2], west, 0.62); doorway(s, e * DOORS[1], west) }
    // A thin pale line runs from head to head.
    if (!west) for (const e of [-1, 1]) for (const [a, b] of [[7.9, 14.3], [15.6, 20.2]]) s.box(e < 0 ? -b : a, 11.12, 0, e < 0 ? -a : b, 11.3, 0.07, PALE, 'klr')
    front(s, y, middle, west); plain(s, -face, face, DOWN, BEAM, [hole(0)], STONE); arched(s, 0, west, west ? 1.05 : 0.72)
    if (!west) s.box(-3.3, 11.12, 0, 3.3, 11.3, 0.07, PALE, 'klr')
  }
  // The sides of the block in the middle, and its step in the west.
  for (const e of [-1, 1] as const) for (const [u, w0, w1] of [[BLOCK, EAST.side, EAST.middle], [STEPPED.front, -WEST.middle, -WEST.back], [STEPPED.back, -WEST.back, -WEST.side]]) { across(s, y, e * u, e); const [a, b] = e > 0 ? [-w1, -w0] : [w0, w1]; plain(s, a, b, DOWN, BEAM, [], STONE) }
  front(s, y, WEST.back, true); for (const e of [-1, 1]) plain(s, Math.min(e * STEPPED.front, e * STEPPED.back), Math.max(e * STEPPED.front, e * STEPPED.back), DOWN, BEAM, [], STONE)
  for (const c of ARCHES) vault(s, y, c, c ? EAST.side : EAST.middle, c ? WEST.side : WEST.middle)
  for (const c of DOORS) passage(s, y, c)
  end(s, y, 1); end(s, y, -1)
}
