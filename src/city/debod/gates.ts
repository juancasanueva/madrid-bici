/** The two gates on the causeway: worn blocks without mortar, a beam, the roll and the hollow over it, and a slab whose edges the wind has eaten. The third one was lost. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, GATES, HIGH, LEVEL } from './places'
import { sun } from './reliefs'
import { crown, here, hued, SAND, worn } from './stone'

type Dice = ReturnType<typeof dice>
interface Gate { w: number; /** Half its width at the foot, half the opening, up to the beam, up to the roll. */ half: number; open: number; beam: number; roll: number; seed: number; /** Its cornice is broken: from here to the right only the lowest stones are left. */ broken?: number }
/** How deep a gate is: its front, the narrow part behind it, the passage and the frame at its back. */
const FRONT = 1.5, BEHIND = 0.45, REAR = -0.75, BACK = -1.5, LEAN = 0.045
export const PAIR: Gate[] = [{ w: GATES.outer, half: 2.12, open: 0.84, beam: 4.42, roll: 5.12, seed: 1851 }, { w: GATES.inner, half: 2, open: 0.78, beam: 4.05, roll: 4.66, seed: 1907, broken: -0.35 }]
const DUSK = paint([0.2, 0.135, 0.08], 'stone', { rough: 0.95, shade: 0.35 })

/** One of its two sides, course upon course: a block that frames the opening, some that fill, one at the back. No course is as high as the next. */
function pier(s: Shape, e: number, { half, open, beam, roll }: Gate, r: Dice) {
  const rows = Math.round(beam / 0.46), parts = Array.from({ length: rows }, () => r.range(0.8, 1.22)), all = parts.reduce((a, b) => a + b)
  // What fills the narrow parts was laid without care for the courses before it.
  s.box(e < 0 ? -half + 0.2 : open + 0.3, 0, BACK + 0.15, e < 0 ? -open - 0.3 : half - 0.2, beam, FRONT - 0.15, DUSK, 'lrfk')
  for (let i = 0, v = 0; i < rows; i++) {
    const h = (parts[i] / all) * beam, out = half - LEAN * (v + h / 2), cut = i % 2 ? 0.16 : -0.18, much = 0.055 - (0.02 * i) / rows
    const block = (u0: number, u1: number, w0: number, w1: number, a = r.range(-0.03, 0.03), v0 = v, v1 = v + h) => worn(s, [e < 0 ? -(u1 + a) : u0, v0, w0], [e < 0 ? -u0 : u1 + a, v1, w1], r, hued(r, SAND, 0.05), much)
    // Every other course has two blocks in front.
    if (r.chance(0.45)) { const m = open + (out - open) * r.range(0.3, 0.68); block(open, m, BEHIND + cut, FRONT + r.range(-0.02, 0.02)); block(m, out, BEHIND + cut + 0.1, FRONT + r.range(-0.03, 0.02)) } else block(open, out, BEHIND + cut, FRONT + r.range(-0.03, 0.02))
    for (const [a, b] of r.chance(0.5) ? [[REAR + cut, r.range(-0.35, 0.1)]] : [[REAR + cut, BEHIND + cut]]) {
      const thin = r.chance(0.35) ? r.range(0.4, 0.6) : 1
      block(open + 0.24, out, a, b, r.range(-0.12, 0.06), v, v + h * thin); if (thin < 1) block(open + 0.24, out, a, b, r.range(-0.12, 0.06), v + h * thin, v + h)
      if (b < BEHIND + cut) block(open + 0.24, out, b, BEHIND + cut, r.range(-0.12, 0.06))
    }
    block(open + 0.05, out, BACK, REAR + cut); v += h
  }
  // Over the passage the side walls go on, a course lower than the front.
  const out = half - LEAN * (beam + 0.3)
  for (const [w0, w1, top] of [[REAR, -0.05, roll + 0.05], [-0.05, 0.62, roll + 0.3]]) worn(s, [e < 0 ? -out : open + 0.24, beam, w0], [e < 0 ? -open - 0.24 : out, top, w1], r, hued(r, SAND, 0.2), 0.04)
}
/** A slab with ragged edges, seen from all around. */
function slab(s: Shape, u0: number, u1: number, w0: number, w1: number, v: number, high: number, r: Dice, ragged = 0.07) {
  const step = small ? 0.6 : 0.28, edge: [number, number][] = [], go = (a: [number, number], b: [number, number]) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let i = 0; i < n; i++) edge.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]) }
  go([u0, w1], [u1, w1]); go([u1, w1], [u1, w0]); go([u1, w0], [u0, w0]); go([u0, w0], [u0, w1])
  const m = [(u0 + u1) / 2, (w0 + w1) / 2], bite = edge.map(() => r.next() ** 2 * ragged * 2), ring = (up: number, by: number, wave = 0): P3[] => edge.map(([u, w], i) => { const d = Math.hypot(u - m[0], w - m[1]), k = 1 - (by + bite[i]) / d; return [m[0] + (u - m[0]) * k, v + up + wave * (bite[i] / ragged - 0.4), m[1] + (w - m[1]) * k] })
  const rings = [ring(0, 0.08), ring(0.05, 0), ring(high * 0.7, 0.01, -0.03), ring(high, 0.06, -0.05)], what = hued(r, SAND, 0)
  s.skin(rings, what); const top = s.corner([m[0], v + high + 0.01, m[1]], [0, 1, 0], what), k = rings[3].map((p) => s.corner(p, [0, 1, 0], what)); k.forEach((a, i) => s.idx.push(top, a, k[(i + 1) % k.length]))
  s.flat([...rings[0]].reverse(), what)
}

function gate(s: Shape, g: Gate, foot: number) {
  const r = dice(g.seed), { half, beam, roll, broken } = g, top = half - LEAN * roll, long = FRONT - BEHIND + 0.35, face = FRONT - 0.03
  here(s, 0, g.w, foot)
  for (const e of [-1, 1]) pier(s, e, g, r)
  // The beam in front, one stone from side to side; the lower one over the frame at the back; the ceiling between them.
  worn(s, [-half + LEAN * beam, beam, BEHIND - 0.1], [half - LEAN * beam, roll, face], r, hued(r, SAND, 0), 0.04)
  worn(s, [-half + LEAN * beam + 0.02, beam - 0.42, BACK], [half - LEAN * beam - 0.02, roll - 0.1, BACK + 0.72], r, hued(r, SAND, 0), 0.05)
  s.box(-half + 0.5, beam + 0.02, BACK + 0.5, half - 0.5, beam + 0.3, BEHIND, DUSK, 'lrfk')
  // The cornice: before the opening and round both corners.
  const high = 0.98, out = 0.42, what = () => hued(r, SAND, 0), joints = broken === undefined ? [-top, -0.42, 0.75, top] : [-top, broken - 0.4, broken]
  here(s, 0, g.w + face, foot); joints.slice(1).forEach((b, i) => crown(s, joints[i], b, roll, high - 0.16, out - 0.06, what(), i ? 0 : 1, broken === undefined && i === joints.length - 2 ? 1 : 0, 0.05))
  for (const e of broken === undefined ? [-1, 1] : [-1]) { here(s, e * top, g.w + face, foot, (-e * Math.PI) / 2); crown(s, e < 0 ? -long : 0, e < 0 ? 0 : long, roll, high - 0.16, out - 0.06, what(), e < 0 ? 0 : 1, e < 0 ? 1 : 0, 0.05) }
  here(s, 0, g.w, foot)
  const end = broken ?? top + out
  s.box(-top, roll, face - long, broken ?? top, roll + high - 0.12, face, what(), 'f' + (broken === undefined ? '' : 'l'))
  slab(s, -top - out, end, face - long - 0.04, face + out, roll + high - 0.17, 0.25, r)
  if (broken === undefined) s.box(-0.42, roll + 0.27, face, 0.42, roll + 0.74, face + 0.2, what(), 'k')
  else {
    // What is left of the other half: the roll, and a stone with the sun, one wing of which has gone.
    here(s, 0, g.w + face, foot); crown(s, broken, top, roll, 0.62, 0.1, what(), 0, 1, 0.1)
    here(s, 0, g.w, foot); worn(s, [broken - 0.02, roll + 0.12, face - long], [top, roll + 0.62, face - 0.01], r, what(), 0.06); worn(s, [broken - 0.02, roll + 0.58, face - long * 0.8], [0.52, roll + 0.86, face + 0.06], r, what(), 0.06)
    here(s, 0, g.w + face + 0.11, foot); sun(s, 0.08, roll + 0.42, 0.17, [0.2, 0.62], what(), () => 0, 0.13)
  }
  // At the back a slab of its own, a little lower, over a hollow of which half is left.
  const low = roll - 0.12, wide = top - 0.03
  here(s, 0, g.w + BACK, foot, Math.PI); for (const [a, b] of [[-wide, 0.3], [0.3, wide]]) crown(s, a, b, low, 0.66, 0.32, what(), a === -wide ? 1 : 0, b === wide ? 1 : 0, 0.05)
  here(s, 0, g.w, foot); s.box(-wide, low, BACK, wide, low + 0.64, BACK + 0.7, what(), 'kb')
  slab(s, -wide - (broken === undefined ? 0.36 : 0.32), broken === undefined ? wide + 0.36 : 0.7, BACK - 0.34, BACK + 0.74, low + 0.6, 0.2, r, 0.11)
}

/** Where nobody can walk through its two sides. */
const feet = ({ w, half, open }: Gate) => [-1, 1].flatMap((e) => { const r = 0.42, u = e * ((half + open) / 2), line: Spot[] = [at(u, w + FRONT - r), at(u, w + BACK + r)]; return fence(line, r + 0.18) })
export const gates: Thing = {
  name: 'debod gates', holes: [], room: [], lamps: PAIR.flatMap(({ w, half }) => [-1, 1].map((e) => { const [x, z] = at(e * (half + 0.7), w + FRONT + 1); return { x, z, high: 0.35, power: 0.5, tone: [1, 0.72, 0.44] as [number, number, number], reach: 8 } })),
  posts: PAIR.flatMap(feet),
  build(s) { for (const g of PAIR) gate(s, g, LEVEL + HIGH.causeway); s.stand(0, 0, 0) },
}
