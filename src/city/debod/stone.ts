/** Nubian sandstone of two thousand years: dressed courses, worn blocks, the roll and the hollow over every wall. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import { lit } from '../mayor/arcades'
import { moulding } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { at, ORIGIN } from './places'

type Dice = ReturnType<typeof dice>
const sand = (tone: number[], shade = 0) => lit(paint(tone, 'stone', { rough: 0.9, shade }))
/** The stone as it came from Egypt, blocks cut anew in its place, what lies in the joints and behind, and sheets of lead on the roof. */
export const SAND = sand([0.47, 0.32, 0.185]), NEW = sand([0.55, 0.42, 0.275]), JOINT = sand([0.15, 0.098, 0.058], 0.35), LEAD = lit(paint([0.3, 0.3, 0.3], 'plain', { rough: 0.55, metal: 0.25 }))
/** No two blocks have the same colour: some are baked darker, some paler, one in nine is new. */
export function hued(r: Dice, base = SAND, fresh = 0.11): Paint {
  if (r.chance(fresh)) return { ...NEW, tone: NEW.tone.map((t) => t * r.range(0.9, 1.05)) }
  const k = r.range(0.76, 1.1), warm = r.range(-0.07, 0.07)
  return { ...base, tone: [base.tone[0] * k * (1 + warm * 0.5), base.tone[1] * k, base.tone[2] * k * (1 - warm)] }
}

/** From here on is built in the axes of the temple: u to the north, w to the gates; or turned by so much against them. */
export const here = (s: Shape, u: number, w: number, y: number, turn = 0) => { const [x, z] = at(u, w); return s.stand(x, y, z, ORIGIN.turn + turn) }

/** A wall that leans back: where it begins and ends at a height, and how far back it is there. */
export interface Wall { from: (v: number) => number; to: (v: number) => number; back: (v: number) => number }
/** Leaning in on both sides by so much a metre. */
export const battered = (u0: number, u1: number, l: number, r: number, back: number): Wall => ({ from: (v) => u0 + l * v, to: (v) => u1 - r * v, back: (v) => -back * v })
export const upright = (u0: number, u1: number, w = 0): Wall => ({ from: () => u0, to: () => u1, back: () => w })
/** Courses of dressed blocks over dark joints, from v0 to v1; long: metres of a usual block. */
export function ashlar(s: Shape, wall: Wall, v0: number, v1: number, r: Dice, { course = 0.49, long = 1.15, what = SAND, fresh = 0.11, proud = 0.014 } = {}) {
  const n = Math.max(1, Math.round((v1 - v0) / course)), h = (v1 - v0) / n, g = 0.006
  s.flat([[wall.from(v0), v0, wall.back(v0)], [wall.to(v0), v0, wall.back(v0)], [wall.to(v1), v1, wall.back(v1)], [wall.from(v1), v1, wall.back(v1)]], JOINT)
  for (let i = 0; i < n; i++) {
    const a = v0 + i * h + g, b = v0 + (i + 1) * h - g, wide = wall.to(a) - wall.from(a), many = Math.max(1, Math.round(wide / long / (small ? 1.6 : 1)))
    // Joints stand over the middles of the blocks below, more or less.
    const cuts = [0, ...Array.from({ length: many - 1 + (many > 1 ? i % 2 : 0) }, (_, k) => (k + 1 - (many > 1 && i % 2 ? 0.5 : 0) + r.range(-0.16, 0.16)) / many), 1]
    for (let k = 0; k + 1 < cuts.length; k++) {
      const p = (f: number, v: number, e: number) => wall.from(v) + (wall.to(v) - wall.from(v)) * f + e, d = r.range(0.35, 1.2) * proud, l = k ? g : 0, m = k + 2 < cuts.length ? -g : 0
      s.flat([[p(cuts[k], a, l), a, wall.back(a) + d], [p(cuts[k + 1], a, m), a, wall.back(a) + d], [p(cuts[k + 1], b, m), b, wall.back(b) + d], [p(cuts[k], b, l), b, wall.back(b) + d]], hued(r, what, fresh))
    }
  }
}

/** A block that has stood in wind and sand: its faces are still flat, its edges are rubbed, and here and there a corner has gone. */
export function worn(s: Shape, [u0, v0, w0]: P3, [u1, v1, w1]: P3, r: Dice, what: Paint, much = 0.05) {
  const most = Math.min(u1 - u0, w1 - w0) / 3, e = Math.min(much * 0.5, (v1 - v0) / 5), j = () => r.range(-0.3, 0.3) * much, a = [[u0 + j(), w0 + j()], [u1 + j(), w0 + j()], [u1 + j(), w1 + j()], [u0 + j(), w1 + j()]]
  // How much of each upright corner has gone, below and above.
  const gone = a.map(() => { const c = r.range(0.25, 0.7) * much; return [0, 1].map(() => Math.min(most, r.chance(0.13) ? much * r.range(1.6, 3.4) : c)) })
  const ring = (v: number, by: number, f: number): P3[] => [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]].flatMap(([i, x, z]): P3[] => {
    const c = gone[i][0] + (gone[i][1] - gone[i][0]) * f, [u, w] = [a[i][0] + x * by, a[i][1] + z * by], p: P3 = [u + x * c, v, w], q: P3 = [u, v, w + z * c]
    // Against the clock as seen from above, which has w to the bottom.
    return i % 2 ? [p, q] : [q, p]
  }).reverse()
  const high = [ring(v0 + 0.004, e, 0), ring(v0 + e, 0, 0.1), ring(v1 - e, 0, 0.9), ring(v1 - 0.004, e, 1)]
  s.skin(high, what); s.flat(high[3], what)
}

/** Over a wall that ends at v: the roll, the hollow over it and the slab on top, standing out so far from w = 0; from u0 to u1, cut to fit the next side where l and r say so. */
export const ROLL = 0.17
export function crown(s: Shape, u0: number, u1: number, v: number, high: number, out: number, what: Paint, l = 1, r = 1, slab = high * 0.22) {
  const n = small ? 4 : 7, top = v + high - slab, foot = v + ROLL, round = small ? 3 : 5
  const form: [number, number][] = [
    ...Array.from({ length: round + 1 }, (_, i): [number, number] => { const a = -Math.PI / 2 + (i / round) * Math.PI; return [Math.cos(a) * ROLL * 0.62, v + ROLL / 2 + (Math.sin(a) * ROLL) / 2] }),
    ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = i / n; return [0.015 + (out * 0.86) * (1 - Math.cos((t * Math.PI) / 2)) ** 1.25, foot + (top - foot) * t] }),
    [out, top + 0.015], [out, v + high],
  ]
  moulding(s, u0, u1, form, what, l, r, '')
}
/** The roll that runs up a corner of the walls. */
export const corner = (s: Shape, foot: P3, head: P3, r = 0.075, what = SAND) => s.tube([foot, head], [r * 1.05, r * 0.95], what, small ? 5 : 8)
