/** The garden of the Plaza de Oriente: seven beds framed by box with scrolls inside, drums and columns of yew, six lawns with small scrolls and cones, trees cut like tables. Everything stands where the picture from the air has it. */
import { BOX, clipped, column, cone, drum, hedge, LAUREL, leaf, table, YEW } from '../leafy'
import { paint } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, ORIGIN } from './places'

type Line = Spot[]
const turn = Math.PI * 2

/** From the heart of a scroll outwards: so many turns from radius `inner` to `outer`, begun at the angle `from`; then along the places of its arm. */
function scroll([u, w]: Spot, inner: number, outer: number, from: number, turns: number, arm: Line = []): Line {
  const n = Math.max(8, Math.round(Math.abs(turns) * 18)), coil = Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n, a = from + turns * turn * t, r = inner + (outer - inner) * Math.pow(t, 0.8); return [u + Math.cos(a) * r, w + Math.sin(a) * r] })
  return arm.length ? [...coil, ...round([coil[coil.length - 2], coil[coil.length - 1], ...arm]).slice(4)] : coil
}
/** A smooth line through places. */
export function round(line: Line, n = 4): Line {
  const out: Line = [], p = (i: number) => line[Math.min(Math.max(i, 0), line.length - 1)]
  for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)) as Spot)
  }
  return [...out, line[line.length - 1]]
}
/** Two scrolls with one back, like a C: its back at u, between w0 and w1, open to the right (1) or to the left (-1). */
function cee(u: number, w0: number, w1: number, r: number, open: 1 | -1): Line {
  const half = (w: number, way: 1 | -1) => scroll([0, w], r * 0.24, r, Math.PI + way * 1.35 * turn, -way * 1.35).map(([a, b]): Spot => [u + (a + r) * open, b])
  return [...half(w0 + r, 1), ...half(w1 - r, -1).reverse()]
}
/** Mirrored to the other side of the middle way. */
const over = (line: Line, by = 0): Line => line.map(([u, w]) => [u, -w + by])
/** The outline of a bed with straight sides, drawn in by so many metres. */
export function inset(line: Line, by: number): Line {
  const area = line.reduce((s, [u, w], i) => { const [a, b] = line[(i + 1) % line.length]; return s + u * b - a * w }, 0), way = Math.sign(area)
  const side = (i: number) => { const [a, b] = [line[(i + line.length) % line.length], line[(i + 1) % line.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: Spot = [(-(b[1] - a[1]) / l) * way, ((b[0] - a[0]) / l) * way]; return { n, d: a[0] * n[0] + a[1] * n[1] + by } }
  return line.map((_, i) => { const p = side(i - 1), q = side(i), k = p.n[0] * q.n[1] - p.n[1] * q.n[0]; return [(p.d * q.n[1] - q.d * p.n[1]) / k, (p.n[0] * q.d - q.n[0] * p.d) / k] as Spot })
}

/** A round thing cut from yew: place, radius, height, and whether it is slender. */
type Drum = [u: number, w: number, r: number, high: number, slender?: 1]
interface Bed { name: string; /** Its edge, open where one walks in. */ edge: Line; open?: true; scrolls: Line[]; drums: Drum[] }

const E1: Line = [[-33.6, -34.7], [-50, -34.7], [-50, -15.3], [-33.6, -15.3]], E2: Line = [[-31.6, -34.7], [-15.6, -34.7], [-15.6, -15.2], [-31.6, -15.2]]
const ring = (u: number, w: number, r: number, from: number, turns: number) => scroll([u, w], r * 0.4, r, from, turns)
export const BEDS: Bed[] = [
  { name: 'north-west, by the palace', edge: E1, open: true, scrolls: [cee(-47.4, -32.2, -18, 3.1, 1), ring(-35.6, -30.2, 1.9, 1.6, 1.2), ring(-35.6, -19.9, 1.8, 4.7, -1.2)],
    drums: [[-49, -33.6, 1.75, 2.2], [-41, -34.4, 0.75, 2.9, 1], [-49.2, -24.8, 0.6, 1.5, 1]] },
  { name: 'north-west', edge: E2, open: true, scrolls: [cee(-17.8, -32.2, -18, 3.2, -1), ring(-29.4, -30.1, 2.1, 1.5, -1.2), ring(-29.5, -19.8, 1.9, 4.8, 1.2)],
    drums: [[-16.4, -33.9, 1.9, 2.3], [-15.2, -28.9, 0.95, 3.1, 1], [-15.2, -23.2, 0.95, 3, 1], [-28.9, -16.4, 1.6, 2.1], [-28.4, -34.5, 0.8, 2.7, 1], [-21.6, -34.3, 0.85, 2.9, 1]] },
  { name: 'north', edge: [[-10.1, -35.1], [9.3, -35], [9.2, -15], [-10.1, -15]], scrolls: [cee(-7.4, -32.3, -18, 2.7, 1), cee(6.9, -32.3, -18, 2.7, -1), [[-1.4, -32.6], [0, -30.9], [1.2, -32.6]]],
    drums: [[-9, -33.9, 1.75, 2.2], [8.4, -33.9, 1.75, 2.3], [-9.9, -21.2, 0.9, 2.8, 1], [9.8, -23.3, 0.95, 3, 1], [-8.8, -16, 2, 2.1], [-3.5, -15.6, 1.25, 1.9], [2.8, -15.6, 1.2, 1.9], [8.5, -16, 1.6, 2.1]] },
  { name: 'north-east', edge: [[14.7, -34.9], [36.8, -34.6], [43.8, -23.8], [46.4, -17.3], [28.4, -12.6], [26.6, -15], [14.8, -15]], scrolls: [
    scroll([21.2, -28], 0.5, 2.7, 0.4, 1.6, [[18, -30.6], [20.3, -32.3], [23.4, -31.7], [25.8, -29.6], [28.4, -26.4]]), scroll([21.2, -22.2], 0.5, 2.6, 5.4, -1.6, [[18.2, -19.4], [20.6, -17.8], [24.2, -17.9], [27, -19.4]]),
    [[18.4, -25], [20.4, -25.3], [23, -25.5], [25.8, -25.3]], scroll([38.2, -21.6], 0.45, 2.3, 0.6, 1.5, [[35.8, -19.2], [38, -18.4], [40.8, -19.2]]),
    scroll([29.5, -30], 0.5, 1.7, 2.6, 0.8, [[31.4, -31.6], [33, -29.6], [34.2, -27]]), scroll([36.4, -28.2], 0.5, 1.7, 1.6, 0.9, [[33.8, -30.6], [36, -31.6], [38.6, -30], [39.8, -27.4]]), [[26, -32.6], [28.2, -29.9], [28.2, -32.6]], [[27.6, -17.6], [30.8, -16.6], [34.6, -17.2]]],
    drums: [[16.4, -33.9, 2, 2.3], [15.3, -26.3, 2.45, 2.6], [15.5, -21.2, 1, 2.9, 1], [15.7, -15.9, 1.9, 2.2], [28, -13.6, 2.2, 2.3], [29.6, -34.6, 1.2, 2.7, 1], [36.5, -34, 1.5, 2.2], [41.4, -29.9, 1, 3, 1], [44.6, -23.4, 1.7, 2.4], [45, -18.3, 1.8, 2.1]] },
  { name: 'east', edge: [[29.1, -7.1], [47.8, -11.8], [49.4, -1.5], [47.8, 11.7], [29, 6.8]], scrolls: [cee(31.4, -5.6, 5.4, 2.2, 1), cee(46.2, -8.4, 8.2, 2.7, -1), [[35.4, -7.6], [38.6, -8.2], [41.4, -8.9]], [[35.4, 7.2], [38.6, 7.9], [41.4, 8.7]]],
    drums: [[29.6, -6, 1.85, 2.2], [48.4, -10.6, 1.1, 2.8, 1], [49.4, -3, 1.45, 2.3], [48.2, -0.8, 1, 3.1, 1], [49.4, 2.4, 1.5, 2.3], [30, 6, 1.8, 2.2], [36.2, 9, 0.9, 2.8, 1], [48.2, 9.6, 1.6, 2.1]] },
  { name: 'south-west, by the palace', edge: over(E1), open: true, scrolls: [cee(-47.6, 18, 32, 3.1, 1), ring(-36.4, 19.4, 1.9, 4.7, -1.2), ring(-36.2, 29.8, 2, 1.6, 1.2)],
    drums: [[-49.6, 15.9, 2.1, 2.3], [-51, 21.1, 1.2, 2.9, 1], [-50.8, 27.6, 0.8, 2.8, 1], [-49.6, 33.2, 1.3, 2.1], [-42.5, 33.6, 1.3, 2], [-37, 33.3, 0.85, 2.7, 1], [-37.3, 15.4, 0.8, 2.8, 1]] },
  { name: 'south-west', edge: over(E2), open: true, scrolls: [cee(-18, 18, 32, 3.2, -1), ring(-29.5, 30, 2, 1.5, -1.2), ring(-30, 19.6, 1.8, 4.8, 1.2)],
    drums: [[-16.9, 16, 2.15, 2.3], [-16.5, 22, 1.45, 2.3], [-25.2, 33.4, 0.85, 2.8, 1], [-31, 33.4, 0.75, 2.6, 1], [-17.2, 33.3, 2.3, 2.4]] },
  { name: 'south', edge: over([[-10.2, -35], [9.4, -35], [9.4, -15.5], [-10.2, -15.5]]), scrolls: [cee(-7.6, 17.6, 32, 2.7, 1), cee(6.6, 17.6, 32, 2.7, -1), [[-1.8, 32.2], [-0.4, 30.4], [0.9, 32.2]]],
    drums: [[-9.7, 16, 2.2, 2.3], [8, 16, 2.15, 2.3], [8.4, 27, 1, 2.9, 1], [-9.6, 34.2, 0.8, 2.6, 1]] },
  { name: 'south-east', edge: [[14.7, 15.4], [26, 15.4], [27.6, 12.3], [46.2, 17.3], [43.1, 25.1], [36.6, 34.6], [14.8, 34.9]], scrolls: [
    scroll([20.8, 21.9], 0.45, 2.3, 0.8, 1.5, [[18.8, 24.4], [21.4, 25]]), scroll([20.8, 28.2], 0.55, 2.9, 5.6, -1.75, [[17.8, 30.4], [20.4, 32], [24, 31.4], [26.4, 29.2], [27.2, 26]]),
    scroll([37.8, 21.2], 0.4, 2.1, 2.2, -1.5, [[37.4, 23.8], [40, 23.8], [41.6, 21.8]]), round([[27.4, 19.4], [28.6, 17], [31.6, 15.8], [35, 16.4], [37.2, 18.2]]), scroll([29.6, 29.6], 0.45, 1.5, 0.4, 0.9, [[31.6, 31.4], [33.2, 29.8], [33.6, 27.6]]), scroll([36.6, 28], 0.4, 1.4, 3.4, 0.9, [[34.8, 26.2], [36.6, 25.4], [39, 26]]), [[25.6, 32.4], [27, 30.6], [28.8, 32.5]]],
    drums: [[15.4, 16, 2.05, 2.3], [21.6, 15.6, 2.2, 2.5], [27.6, 13.2, 2.2, 2.3], [32.2, 14.2, 1.6, 2.2], [37.8, 16, 1.9, 2.4], [43.6, 17.6, 2.2, 2.3], [14.6, 28, 1.3, 2.7, 1], [15.8, 33, 2.1, 2.3], [35.3, 32.8, 2.1, 2.4]] },
]

/** The scrolls of the southern lawns as the map has them, tenths of metres. */
const SMALL: number[][] = [
  [-435, 520, -436, 525, -439, 530, -443, 532, -448, 531, -452, 526, -455, 515, -456, 500, -455, 488, -451, 478, -444, 476, -438, 476, -436, 480, -436, 485, -438, 488, -442, 491],
  [-392, 489, -394, 485, -392, 479, -387, 476, -381, 476, -377, 479, -374, 486, -374, 496, -375, 517, -376, 524, -380, 529, -385, 531, -390, 530, -393, 526, -394, 520, -391, 517],
  [-352, 487, -351, 482, -353, 479, -357, 476, -361, 475, -365, 477, -368, 480, -370, 486, -370, 516, -370, 523, -367, 527, -363, 529, -358, 529, -354, 528, -351, 523, -352, 519, -355, 517, -359, 518],
  [-306, 486, -308, 483, -308, 478, -304, 476, -299, 475, -295, 478, -292, 483, -290, 489, -290, 494, -291, 524, -292, 529, -295, 533, -299, 533, -303, 531, -306, 525, -305, 521, -303, 519, -298, 519],
  [-267, 486, -267, 482, -269, 478, -273, 476, -277, 476, -280, 479, -283, 485, -285, 489, -285, 523, -283, 528, -280, 531, -277, 532, -271, 532, -268, 528, -267, 524, -268, 521, -271, 519],
  [-220, 487, -221, 484, -221, 481, -219, 478, -215, 476, -211, 477, -208, 479, -205, 485, -204, 490, -204, 520, -206, 524, -209, 529, -213, 531, -217, 531, -221, 529, -223, 526, -223, 523, -221, 520, -218, 519],
  [195, 482, 197, 478, 201, 475, 206, 475, 209, 478, 212, 483, 213, 491, 213, 514, 212, 523, 209, 528, 205, 531, 199, 531, 195, 528, 193, 523, 195, 519, 198, 518],
  [232, 490, 235, 489, 237, 485, 237, 481, 234, 477, 231, 475, 227, 476, 222, 478, 219, 483, 218, 487, 218, 521, 219, 527, 221, 531, 225, 532, 231, 531, 235, 529, 236, 524, 234, 521, 232, 519],
  [282, 487, 281, 482, 284, 478, 288, 476, 293, 476, 297, 481, 300, 487, 302, 494, 302, 523, 300, 529, 297, 532, 293, 534, 288, 533, 286, 530, 284, 526, 286, 521, 288, 517, 291, 516],
  [323, 487, 322, 483, 320, 480, 316, 478, 312, 478, 309, 480, 307, 485, 305, 489, 305, 494, 305, 522, 306, 528, 308, 531, 311, 533, 317, 532, 320, 529, 322, 525, 321, 521],
  [-64, 519, -57, 515, -50, 513, -41, 511, -34, 511, -24, 513, -20, 517, -17, 523, -16, 528, -17, 533, -20, 536, -27, 538, -33, 538, -38, 538, -42, 535, -44, 532, -43, 528, -40, 525, -36, 524, -32, 524],
  [-63, 490, -57, 493, -48, 495, -40, 496, -30, 495, -23, 493, -19, 490, -16, 485, -15, 481, -16, 476, -19, 473, -24, 469, -29, 468, -35, 468, -39, 470, -42, 472, -44, 476, -44, 480, -41, 483, -38, 484, -33, 485],
  [52, 490, 47, 492, 41, 495, 35, 496, 26, 496, 18, 495, 12, 493, 8, 490, 5, 485, 5, 480, 7, 475, 11, 472, 15, 470, 19, 469, 24, 469, 29, 472, 31, 475, 32, 478, 31, 480, 29, 482, 26, 482, 22, 481, 19, 480],
  [20, 524, 25, 524, 29, 525, 32, 527, 33, 530, 32, 534, 29, 538, 24, 540, 18, 539, 13, 538, 8, 536, 6, 532, 4, 528, 4, 524, 6, 518, 10, 514, 14, 512, 19, 511, 25, 511, 31, 511, 36, 512, 44, 514, 51, 517],
]
/** The lawns, from and to along u; they reach from 45.6 to 55.4 on both sides. */
export const LAWNS: Spot[] = [[-50, -15.9], [-10.2, 9], [14.8, 37.1]]
const SHRUBS: Spot[] = [[-41.5, 50.3], [-47.8, 47.8], [-47.8, 53.3], [-33.1, 50.6], [-24.3, 50.5], [-18.3, 53.7], [-18, 47.9], [-8.3, 47.4], [-8.1, 53.4], [6.4, 48], [6.6, 53.5], [17.4, 53.8], [17.2, 48.2], [35, 54], [34.9, 48.1], [25.9, 50.9]]
/** How far the lawns in the north lie nearer to the middle than those in the south, mirrored. */
const NORTH = -0.6
/** Trees cut like tables on thin trunks in the strip before the lawns: place, reach, height. */
export const TABLES: [number, number, number, number][] = [
  [-43, -43, 3, 4.4], [-37.4, -42.8, 2.4, 4.2], [-31, -43, 3.5, 4.8], [-18.5, -43, 3.3, 4.6], [-10, -43, 3.3, 4.6], [15.5, -43, 2.9, 4.3], [22, -43, 3.3, 4.6], [29.5, -43, 3.1, 4.5],
  [-50, 42.6, 3.4, 4.7], [-38, 42.8, 2.9, 4.3], [-25, 43, 3.7, 4.8], [-4.6, 42.8, 3.8, 4.9], [4.6, 42.8, 3.8, 4.9], [17.5, 43, 3.7, 4.8], [31.5, 43, 2.2, 4], [36, 42.8, 1.9, 3.9],
]

/** Hedges about the woods on both sides of the square. */
const SIDES: Line[] = [
  [[-2.8, 63.1], [-2.8, 76.5], [-39.4, 76.7], [-39.5, 63], [-2.8, 63.1]], [[-68.4, 62.9], [-44.5, 62.9], [-44.5, 76.4], [-52.4, 76.4], [-52.2, 102.9], [-46.2, 102.9], [-46.1, 115.7], [-68.4, 115.9]], [[33.5, 63.1], [1.6, 63.1], [1.4, 76.2], [33.5, 76.3]],
  [[-2.3, -64.6], [-2.5, -78.1], [-45.8, -77.4], [-45.6, -64.4], [-2.3, -64.6]], [[41.8, -64.6], [1, -64.6], [0.6, -77.8], [23.5, -77.8], [23.4, -91.2], [41.9, -91.7]], [[41.8, -97], [23.8, -96.7], [23.6, -110.1], [1.4, -109.7], [1.1, -124.7]], [[-48, -124.6], [-48.2, -109.5], [-58.3, -109.6], [-58.8, -77.8], [-49.7, -77.6], [-49.9, -64.5], [-69.8, -64.5]], [[-44, -124.6], [-44, -110], [-2.5, -110], [-2.5, -124.6]],
]

const map = (line: Line) => line.map(([u, w]) => at(u, w)), WOOD = paint([0.1, 0.085, 0.066], 'plain', { rough: 0.92 }), MEADOW = leaf([0.075, 0.115, 0.03], 0.7)
const empty = { holes: [], room: [], lamps: [], build() {} }

const beds: Thing[] = BEDS.map(({ name, edge, open, scrolls, drums: cut }): Thing => {
  // A drum at a corner takes in the whole corner of the hedge.
  const drums = cut.map(([u, w, r, ...rest]): Drum => { const d = Math.min(...edge.map((p) => Math.hypot(p[0] - u, p[1] - w))); return [u, w, d < r + 0.3 && d > r - 0.2 ? d + 0.2 : r, ...rest] })
  const drawn = (by: number): Line => { if (!open) return inset(edge, by); const [a, b, c, d] = inset(edge, by); return [[edge[0][0], a[1]], b, c, [edge[3][0], d[1]]] }
  const outer = drawn(0.42), inner = drawn(1.95)
  return {
    ...empty, name: `bed ${name}`, shut: [map(outer)],
    posts: [...fence(map(open ? outer : [...outer, outer[0]]), 0.42), ...drums.map(([u, w, r]) => ({ x: at(u, w)[0], z: at(u, w)[1], r: r + 0.05 }))],
    leafy(s, ground) {
      const low = ground(...at(edge[1][0], edge[1][1]))
      hedge(s, map(outer), low, 0.78, 0.52, BOX, { closed: !open })
      hedge(s, map(inner), low, 0.84, 0.74, BOX, { closed: !open })
      if (open) for (const k of [0, 3]) hedge(s, map([outer[k], inner[k]]), low, 0.7, 0.62, BOX)
      for (const line of scrolls) hedge(s, map(line), low, 0.82, 0.6, BOX, { step: 0.36 })
      for (const [u, w, r, high, slender] of drums) { const [x, z] = at(u, w); clipped(s, x, z, low, slender ? column(r, high) : drum(r, high), YEW) }
    },
  }
})

/** The strip where the table trees stand lies a step higher between edges of stone, with a square of earth about every trunk. */
const EDGE = paint([0.5, 0.485, 0.45], 'stone', { rough: 0.8 }), BARE = paint([0.17, 0.125, 0.085], 'plain', { rough: 0.98 })
const strips: Thing[] = [-1, 1].map((side): Thing => ({
  ...empty, name: `strip ${side > 0 ? 'south' : 'north'}`, posts: [],
  build(s, ground) {
    const from = 40.4, to = 45.2, up = 0.13
    for (const [u0, u1] of LAWNS) {
      const [x, z] = at((u0 + u1) / 2, (side * (from + to)) / 2), long = (u1 - u0) / 2, deep = (to - from) / 2
      s.stand(x, ground(x, z), z, ORIGIN.turn)
      for (const w of [-1, 1]) s.box(-long, -0.1, w * (deep - 0.17) - 0.17, long, up, w * (deep - 0.17) + 0.17, EDGE, 'b')
      for (const u of [-1, 1]) s.box(u * (long - 0.17) - 0.17, -0.1, -deep + 0.34, u * (long - 0.17) + 0.17, up, deep - 0.34, EDGE, 'b')
      for (const [a, w] of TABLES) if (a > u0 - 1 && a < u1 + 1 && w * side > 0) { const m = Math.min(Math.max(a - (u0 + u1) / 2, -long + 1.6), long - 1.6), c = w - (side * (from + to)) / 2; s.box(m - 1.2, -0.1, c - 1.2, m + 1.2, 0.05, c + 1.2, BARE, 'b') }
    }
    s.stand(0, 0, 0)
  },
}))

const lawns: Thing[] = ([1, -1] as const).flatMap((side) => LAWNS.map(([u0, u1], k): Thing => {
  const lie = (line: Line) => (side > 0 ? line : over(line, NORTH)), edge = lie([[u0, 45.6], [u1, 45.6], [u1, 55.4], [u0, 55.4]]), mine = (u: number) => u > u0 && u < u1
  const shrubs = lie(SHRUBS.filter(([u]) => mine(u))), curls = SMALL.map((row) => lie(row.reduce<Line>((l, v, i) => (i % 2 ? [...l.slice(0, -1), [l[l.length - 1][0], v / 10]] : [...l, [v / 10, 0]]), []))).filter(([[u]]) => mine(u))
  return {
    ...empty, name: `lawn ${side > 0 ? 'south' : 'north'} ${k}`,
    posts: fence(map([...edge, edge[0]]), 0.42),
    leafy(s, ground) {
      const low = ground(...at(...edge[0]))
      hedge(s, map(edge), low, 0.55, 0.6, BOX, { closed: true })
      for (const line of curls) hedge(s, map(line), low, 0.42, 0.38, MEADOW, { step: 0.34 })
      for (const [u, w] of shrubs) { const [x, z] = at(u, w); clipped(s, x, z, low, cone(0.62, 1.45), BOX) }
    },
  }
}))

const tables: Thing[] = [-1, 1].map((side): Thing => {
  const mine = TABLES.filter(([, w]) => w * side > 0)
  return {
    ...empty, name: `table trees ${side > 0 ? 'south' : 'north'}`,
    posts: mine.map(([u, w]) => ({ x: at(u, w)[0], z: at(u, w)[1], r: 0.2 })),
    build(s, ground) {
      for (const [u, w, r, high] of mine) {
        const [x, z] = at(u, w), low = ground(x, z), lean = Math.sin(u * 7) * 0.12
        s.stand(x, low, z)
        s.tube([[0, -0.1, 0], [lean * 0.4, 0.9, 0.03], [lean, high * 0.55, 0], [lean * 0.7, high * 0.68, 0]], [0.125, 0.095, 0.085, 0.07], WOOD, 8)
        // Limbs that carry the table, seen from below.
        for (let k = 0; k < 7; k++) { const a = (k / 7) * turn + u, c = Math.cos(a), d = Math.sin(a); s.tube([[lean, high * 0.5, 0], [lean + c * r * 0.3, high * 0.58, d * r * 0.3], [lean + c * r * 0.72, high * 0.66, d * r * 0.72]], [0.06, 0.042, 0.018], WOOD, 5) }
      }
      s.stand(0, 0, 0)
    },
    leafy(s, ground) { for (const [u, w, r, high] of mine) { const [x, z] = at(u, w); clipped(s, x, z, ground(x, z), table(r, high * 0.56, high), LAUREL, { foot: high * 0.56 }) } },
  }
})

const sides: Thing[] = SIDES.map((line, k): Thing => ({
  ...empty, name: `wood hedge ${k}`, posts: fence(map(line), 0.45),
  leafy(s, ground) { hedge(s, map(line), ground(...at(...line[0])), 0.75, 0.95, LAUREL, { step: 0.8 }) },
}))

export const garden: Thing[] = [...beds, ...lawns, ...strips, ...tables, ...sides]
