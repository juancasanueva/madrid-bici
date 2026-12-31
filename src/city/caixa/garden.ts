/** The garden that grows straight up the wall of the house beside the square: some hundred and fifty beds of one plant each, in long slanting strokes, cushions, creepers and grasses that hang over. Which plants grow where is this game's own. */
import { small } from '../../core/small'
import { noiseAt } from '../../look/noise'
import { leaf } from '../leafy'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { FOOT, GARDEN } from './places'
import { own } from './plan'

const [[AX, AZ], [BX, BZ]] = GARDEN
/** How long the wall is; which way it runs, to the right as one looks at it, and which way it faces. */
export const LONG = Math.hypot(BX - AX, BZ - AZ)
const [DX, DZ] = [(BX - AX) / LONG, (BZ - AZ) / LONG], [NX, NZ] = [-DZ, DX]
/** A place u along the wall and w before it, on the map. */
export const before = (u: number, w: number): Spot => [AX + DX * u + NX * w, AZ + DZ * u + NZ * w]
/** How high the green goes over the pavement of the square: it hides the edge of the roof and steps up towards the Paseo. */
export const top = (u: number) => (u < 1.7 ? 22.5 : u < 6.5 ? 25.75 : u < 14.8 ? 26.1 : 26.9) + (noiseAt(u * 1.3, 4.5) - 0.5) * 0.7

/** What grows in a bed: its leaves, how far it stands out, whether it hangs over in blades, how often it is planted. */
interface Green { paint: Paint; out: number; blades: number; often: number }
const GREENS: Green[] = [
  { paint: leaf([0.112, 0.142, 0.034], 0.95), out: 0.1, blades: 0, often: 4 }, { paint: leaf([0.038, 0.058, 0.026], 0.35), out: 0.42, blades: 0, often: 4 },
  { paint: leaf([0.075, 0.104, 0.034], 0.7), out: 0.3, blades: 0, often: 4 }, { paint: leaf([0.06, 0.082, 0.028], 0.5, 1), out: 0.5, blades: 0.34, often: 3 },
  { paint: leaf([0.165, 0.176, 0.046], 1), out: 0.16, blades: 0.5, often: 3 }, { paint: leaf([0.1, 0.112, 0.045], 0.6), out: 0.24, blades: 0.62, often: 3 },
  { paint: leaf([0.142, 0.162, 0.122], 0.4), out: 0.26, blades: 0, often: 2 }, { paint: leaf([0.108, 0.08, 0.036], 0.3), out: 0.2, blades: 0, often: 2 },
]
const RED: Green = { paint: leaf([0.3, 0.022, 0.016], 0.3), out: 0.16, blades: 0, often: 0 }
const CHOICE = GREENS.flatMap((g) => Array.from({ length: g.often }, () => g))
/** The middles of the beds, in rows that lean; the axes in which one is told from the next: along a stroke and across it. */
const LEAN = 1.02, across = (u: number, v: number): Spot => [u * Math.cos(LEAN) + v * Math.sin(LEAN), (v * Math.cos(LEAN) - u * Math.sin(LEAN)) * 2.1]
const BEDS = Array.from({ length: 11 * 15 }, (_, k) => { const i = k % 11, j = Math.floor(k / 11), u = (i + 0.5 + (j % 2) * 0.5 + (own(i, j) - 0.5) * 0.95) * 1.95 - 1, v = (j + 0.5 + (own(j + 5, i) - 0.5) * 0.95) * 1.86; return { at: across(u, v), u, v, green: (i === 8 && j === 10) || (i === 1 && j === 8) ? RED : CHOICE[Math.floor(own(i + 2, j * 3 + 1) * CHOICE.length)], hue: 0.82 + own(j, i + 8) * 0.36 } })
/** The bed at a place, and how far its edge is, 0 on it to 1 well inside. */
function bed(u: number, v: number) {
  const wild = (noiseAt(u * 0.9 + 3, v * 0.9) - 0.5) * 1.5, [a, b] = across(u + wild, v + (noiseAt(u * 0.9, v * 0.9 + 9) - 0.5) * 1.5)
  let one = BEDS[0], near = Infinity, next = Infinity
  for (const k of BEDS) { const d = Math.hypot(k.at[0] - a, k.at[1] - b); if (d < near) { next = near; near = d; one = k } else if (d < next) next = d }
  const t = Math.min((next - near) / 1.1, 1); return { ...one, deep: t * t * (3 - 2 * t) }
}
/** How far the green stands out from the wall there, in metres. */
export function out(u: number, v: number) { const { green, deep } = bed(u, v); return 0.16 + green.out * deep + (noiseAt(u * 1.1 + 20, v * 1.1) - 0.3) * 0.3 * (0.4 + deep * 0.6) + (noiseAt(u * 3.4, v * 3.4 + 7) - 0.5) * 0.2 }

export function garden(s: Shape) {
  const n = small ? 34 : 62, m = small ? 44 : 84, first = s.corners, map = (u: number, v: number, w: number): P3 => { const [x, z] = before(u, w); return [x, FOOT - 0.9 + v, z] }
  // Its foot follows no slope: the wall stands in the ground, so does the green.
  for (let j = -1; j <= m + 1; j++) for (let i = -1; i <= n + 1; i++) {
    const u = (Math.min(Math.max(i, 0), n) / n) * LONG, high = top(u) + 0.9, v = (Math.min(Math.max(j, 0), m) / m) * high, rim = i < 0 || i > n || j > m, w = rim ? -0.12 : out(u, v), { green, deep, hue } = bed(u, v), e = 0.12
    const [du, dv] = [(out(u + e, v) - out(u - e, v)) / (2 * e), (out(u, v + e) - out(u, v - e)) / (2 * e)], a = i < 0 ? -1 : i > n ? 1 : -du, b = j > m ? 1 : -dv, l = Math.hypot(a, b, 1), hue_ = hue * (0.66 + noiseAt(u * 2.3, v * 2.3 + 30) * 0.36 + noiseAt(u * 7, v * 7 + 11) * 0.32)
    s.corner(map(u, v, w), [(DX * a + NX) / l, b / l, (DZ * a + NZ) / l], { tone: green.paint.tone.map((c) => c * hue_), feel: [green.paint.feel[0], green.paint.feel[1], 0.42 + deep * 0.58, 1] })
  }
  const row = n + 3; for (let j = 0; j < m + 2; j++) for (let i = 0; i < n + 2; i++) { const a = first + j * row + i, b = a + 1, c = b + row, d = a + row; s.idx.push(a, b, c, a, c, d) }
  // Grasses and ferns that lean out and hang over.
  const step = small ? 0.95 : 0.52
  for (let j = 0; j * step < 27; j++) for (let i = 0; i * step < LONG; i++) {
    const u = (i + own(i, j + 40)) * step, v = (j + own(j + 40, i)) * step, b = bed(u, v); if (!b.green.blades || b.deep < 0.12 || v > top(u) + 0.7 || u > LONG) continue
    const many = small ? 5 : 8, w = out(u, v) - 0.06
    for (let k = 0; k < many; k++) {
      const c = (own(i * 7 + k, j * 5) - 0.5) * 2.4, far = b.green.blades * (0.8 + own(k + i, j * 3 + k) * 0.8), side = Math.sin(c) * far * 0.62, forth = Math.cos(c) * far * 0.72, up = far * (0.34 - own(j + k, i) * 0.3), wide = 0.03 + own(i, k) * 0.026
      const p = [[0, 0, 0, 1], [side * 0.55, up, forth * 0.6, 0.85], [side, up - far * 0.62, forth, 0.12]].map(([x, y, z, thick]): [P3, P3] => [map(u + x - wide * thick, v + y, w + z), map(u + x + wide * thick, v + y, w + z)]), f = s.corners, tone = b.green.paint.tone.map((t) => t * b.hue * (0.95 + own(k, i + j) * 0.5))
      p.forEach(([l, r], q) => { for (const x of [l, r]) s.corner(x, q < 2 ? [NX * 0.6, 0.8, NZ * 0.6] : [NX * 0.9, 0.44, NZ * 0.9], { tone, feel: [b.green.paint.feel[0], 1, 0.7 + q * 0.15, 1] }) })
      for (let q = 0; q < 2; q++) { const a = f + q * 2; s.idx.push(a, a + 1, a + 3, a, a + 3, a + 2) }
    }
  }
}
