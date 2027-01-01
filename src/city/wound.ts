/** Walls that are put together straight and then laid about a round tower, or along a front that swings in or out. */
import type { Carver } from './cibeles/masonry'
import { small } from '../core/small'
import { Shape, type P3 } from './shape'
import type { Spot } from './thing'

/** Its axis on the map, how far the wall stands from it (less than nothing: the wall is hollow, its axis lies before it), and which way the wall looks where u is 0. */
export interface Round { x: number; z: number; r: number; turn: number }
/** A place u along the wall and w before it, and which way the wall looks there. */
export const about = ({ x, z, r, turn }: Round, u: number, w = 0): [x: number, z: number, turn: number] => { const t = turn - u / r; return [x - Math.sin(t) * (r + w), z + Math.cos(t) * (r + w), t] }

/** Lays what was built in `flat` (u along the wall, up, w before it) about the axis; what is wider than `step` is cut into pieces of that width. */
export function wound(s: Shape, flat: Shape, m: Round, step: number) {
  const { pos, nor, tone, feel, idx } = flat, known = new Int32Array(flat.corners).fill(-1)
  s.stand(0, 0, 0)
  /** Place, way out, colour and feel of a corner in one row. */
  type Row = number[]
  const row = (i: number): Row => { const k = i * 3, f = i * 4; return [pos[k], pos[k + 1], pos[k + 2], nor[k], nor[k + 1], nor[k + 2], tone[k], tone[k + 1], tone[k + 2], feel[f], feel[f + 1], feel[f + 2], feel[f + 3]] }
  const put = (q: Row) => {
    const [x, z, t] = about(m, q[0], q[2]), c = Math.cos(t), n = Math.sin(t), l = Math.hypot(q[3], q[4], q[5]) || 1
    return s.corner([x, q[1], z], [(q[3] * c - q[5] * n) / l, q[4] / l, (q[3] * n + q[5] * c) / l] as P3, { tone: [q[6], q[7], q[8]], feel: [q[9], q[10], q[11], q[12]] })
  }
  const own = (i: number) => { let k = known[i]; if (k < 0) known[i] = k = put(row(i)); return k }
  /** What of a piece lies to one side of u. */
  const cut = (piece: Row[], u: number, side: 1 | -1): Row[] => piece.flatMap((a, i) => {
    const b = piece[(i + 1) % piece.length], p = (a[0] - u) * side, q = (b[0] - u) * side, out: Row[] = p >= 0 ? [a] : []
    if (p * q < 0) { const t = p / (p - q); out.push(a.map((v, k) => (k === 0 ? u : k === 12 ? v : v + (b[k] - v) * t))) }
    return out
  })
  for (let i = 0; i < idx.length; i += 3) {
    const a = pos[idx[i] * 3], b = pos[idx[i + 1] * 3], c = pos[idx[i + 2] * 3], from = Math.floor(Math.min(a, b, c) / step + 1e-4), to = Math.ceil(Math.max(a, b, c) / step - 1e-4)
    if (to - from < 2) { s.idx.push(own(idx[i]), own(idx[i + 1]), own(idx[i + 2])); continue }
    let rest = [0, 1, 2].map((k) => row(idx[i + k]))
    for (let k = from + 1; k <= to; k++) {
      const piece = k < to ? cut(rest, k * step, -1) : rest
      if (k < to) rest = cut(rest, k * step, 1)
      const at = piece.map(put); for (let j = 1; j + 1 < at.length; j++) s.idx.push(at[0], at[j], at[j + 1])
    }
  }
  return s
}

/** Where a straight wall begins, and which way it looks. */
export interface Straight { from: Spot; turn: number }
/** Puts a wall up where it belongs: `draw` builds it straight; what it carves is carried along. `least`: how wide a piece may be at least before it is cut to follow a bend. */
export function raised(s: Shape, at: Round | Straight, carver: Carver, draw: (s: Shape) => void, least = 0.42) {
  if ('r' in at) {
    const flat = new Shape(), first = carver.list.length
    draw(flat); wound(s, flat, at, Math.max(Math.abs(at.r) * 0.03, small ? 0.9 : least))
    for (const f of carver.list.slice(first)) { const [x, z, turn] = about(at, f.x, f.z); Object.assign(f, { x, z, turn: turn + f.turn }) }
  } else { s.stand(at.from[0], 0, at.from[1], at.turn); draw(s) }
  s.stand(0, 0, 0)
}
/** A wall within a wall, from p to q on its plan: what `draw` builds has its left end in p. */
export function facet(s: Shape, p: Spot, q: Spot, draw: (long: number) => void) {
  const [x, y, z] = s.place([0, 0, 0]), turn = s.turn, [a, , b] = s.place([p[0], 0, p[1]])
  s.stand(a, y, b, turn + Math.atan2(q[1] - p[1], q[0] - p[0])); draw(Math.hypot(q[0] - p[0], q[1] - p[1])); s.stand(x, y, z, turn)
}
