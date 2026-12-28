/** The terrace before the north front of the Royal Palace: a wall of pale blocks with barred windows and a door in its middle, a double flight of steps towards both ends, and a balustrade over it all. */
import { small } from '../../core/small'
import { arch, ring } from '../mayor/arcades'
import { framed, glazed, moulding, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { at, FRONT, LEVEL, TERRACE } from './places'
import { BLOCKS, DEEP, GRANITE, here, IRON, kept, newel, PALE, PAVED, rail } from './stone'

/** How high the terrace lies over the court. */
export const HIGH = TERRACE - LEVEL
/** The middles of the two stairs, seen from the gardens (right is west); how far they reach to both sides, how deep one flight is. */
export const ZONES = [-28.4, 28.4], ZONE = { half: 11.75, deep: 1.65 }
/** The bends of a flight on one side of the middle: the lower one from the court up to the landing, the upper one from there to the terrace. */
export const LOWER: Spot[] = [[2, HIGH / 2], [4.24, HIGH / 4], [5.44, HIGH / 4], [7.68, 0]], UPPER: Spot[] = [[2, HIGH / 2], [4.24, (HIGH * 3) / 4], [5.44, (HIGH * 3) / 4], [7.68, HIGH], [ZONE.half, HIGH]]
const TREADS = 7
/** Barred windows and those in the shape of an egg, right of the middle; and the same to the left. */
const BARRED = [4.9, 12.9, 46, 57.4, 68.2], ROUND = [8.9, 51.7, 62.8]
/** One reaches from the terrace on to the stairs here: no balustrade. */
const open = (u: number) => ZONES.some((c) => Math.abs(u - c) > LOWER[3][0] && Math.abs(u - c) < ZONE.half)

/** A window with bars before it, a flat frame about it; keyed: with a stone in the middle over it. */
function barred(s: Shape, hole: number[], w: number, own: number, keyed = false) {
  const [a, b, c, d] = hole, n = Math.round((b - a) / 0.17)
  reveal(s, hole, w, 0.4, DEEP); glazed(s, hole, w - 0.4, own, 2, [0.5], 0.045); framed(s, hole, w, 0.2, 0.05, PALE, 0.14)
  if (keyed) s.flat([[(a + b) / 2 - 0.14, d, w + 0.1], [(a + b) / 2 + 0.14, d, w + 0.1], [(a + b) / 2 + 0.24, d + 0.42, w + 0.1], [(a + b) / 2 - 0.24, d + 0.42, w + 0.1]], PALE)
  for (let i = 1; i < n; i++) { const u = a + ((b - a) * i) / n; s.box(u - 0.012, c, w - 0.1, u + 0.012, d, w - 0.076, IRON, 'tbk') }
  for (const t of small ? [0.5] : [0.25, 0.5, 0.75]) s.box(a, c + (d - c) * t - 0.014, w - 0.105, b, c + (d - c) * t + 0.014, w - 0.07, IRON, 'lrk')
}
const EGG = { u: 0.5, v: 0.68, from: 2.25, box: 0.86 }
/** A window like an egg in a square of blocks, two rolls of stone at its shoulders. */
function egg(s: Shape, c: number, own: number) {
  const { u, v, from, box } = EGG, n = small ? 12 : 20, rim = (k: number, w: number): P3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * u * k, from + Math.sin(a) * v * k, w] })
  const a = rim(1, 0), deep = rim(1, -0.4), square = a.map(([x, y]): P3 => { const p = (x - c) / u, q = (y - from) / v, m = Math.max(Math.abs(p), Math.abs(q)); return [c + (p / m) * box, from + (q / m) * box, 0] })
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; s.flat([a[i], square[i], square[j], a[j]], BLOCKS).flat([a[j], deep[j], deep[i], a[i]], DEEP) }
  glazed(s, [c - u, c + u, from - v, from + v], -0.41, own, 2, [0.5], 0.045)
  const ringed = rim(1.12, 0.04); s.tube([...ringed, ringed[0]], 0.075, PALE, small ? 4 : 6)
  for (const e of [-1, 1]) for (const f of [-1, 1]) s.tube([[c + e * u * 0.86, from + f * v * 0.8, 0.05], [c + e * u * 1.24, from + f * v * 1.02, 0.05], [c + e * u * 1.3, from + f * v * 1.2, 0.05], [c + e * u * 1.12, from + f * v * 1.24, 0.05]], [0.06, 0.055, 0.045, 0.02], PALE, 5)
  for (let i = 1; i < 6; i++) { const x = -u + (i / 6) * 2 * u, h = v * Math.sqrt(1 - (x / u) ** 2); s.box(c + x - 0.012, from - h, -0.1, c + x + 0.012, from + h, -0.076, IRON, 'tbk') }
}

/** Two flights before the wall and two behind them, over a niche with a door; c: their middle. */
function stairs(s: Shape, c: number) {
  const { deep, half } = ZONE, [mid, front] = [deep, deep * 2], land = HIGH / 2
  here(s, -c, FRONT.w, LEVEL, Math.PI)
  // Under the landing.
  const door = 0.95; arch(s, { c: 0, r: door, from: 0.95, u0: -2, u1: 2, top: land, w0: mid + 0.35, w1: front }, BLOCKS, small ? 8 : 14, 'f'); ring(s, 0, door, 0.95, 0.2, front, 0.05, PALE, small ? 8 : 14)
  for (const e of [-1, 1]) s.box(e < 0 ? -door - 0.2 : door, 0, front, e < 0 ? -door : door + 0.2, 0.95, front + 0.05, PALE, 'kb')
  s.flat([[-2, 0, mid + 0.35], [2, 0, mid + 0.35], [2, land, mid + 0.35], [-2, land, mid + 0.35]], DEEP); glazed(s, [-0.8, 0.8, 0, 1.84], mid + 0.36, 0.31, 4, [0.3, 0.62], 0.05)
  s.flat([[-2, land + 0.01, front], [2, land + 0.01, front], [2, land + 0.01, 0], [-2, land + 0.01, 0]], PAVED)
  for (const e of [-1, 1]) {
    // Seen from the gardens; on the left side everything runs the other way.
    const quad = (line: Spot[], w: number, foot: (u: number) => number) => { for (let i = 0; i + 1 < line.length; i++) { const [[a, va], [b, vb]] = [line[i], line[i + 1]], p: P3[] = [[e * a, foot(a), w], [e * b, foot(b), w], [e * b, vb, w], [e * a, va, w]]; s.flat(e > 0 ? p : p.reverse(), BLOCKS) } }
    quad(LOWER, front, () => 0); quad(UPPER.slice(0, 4), mid, () => 0)
    const [a, b] = [LOWER[3][0], half], hole = [Math.min(e * 9.1, e * 10.3), Math.max(e * 9.1, e * 10.3), 1.35, 2.85]
    plain(s, Math.min(e * a, e * b), Math.max(e * a, e * b), 0, HIGH, [hole], BLOCKS, mid); barred(s, hole, mid, 0.2 + (e + c / 100) * 0.1)
    s.flat(e > 0 ? [[half, 0, mid], [half, 0, 0], [half, HIGH, 0], [half, HIGH, mid]] : [[-half, 0, 0], [-half, 0, mid], [-half, HIGH, mid], [-half, HIGH, 0]], BLOCKS)
    s.flat([[Math.min(e * a, e * b), HIGH + 0.01, mid], [Math.max(e * a, e * b), HIGH + 0.01, mid], [Math.max(e * a, e * b), HIGH + 0.01, 0], [Math.min(e * a, e * b), HIGH + 0.01, 0]], PAVED)
    for (const [line, w0, w1] of [[LOWER, mid, front], [UPPER, 0, mid]] as const) for (let i = 0; i < 3; i++) {
      const [[p, vp], [q, vq]] = [line[i], line[i + 1]]
      if (vp === vq) { s.flat([[Math.min(e * p, e * q), vp + 0.01, w1], [Math.max(e * p, e * q), vp + 0.01, w1], [Math.max(e * p, e * q), vp + 0.01, w0], [Math.min(e * p, e * q), vp + 0.01, w0]], PAVED); continue }
      const down = vq < vp, run = (q - p) / TREADS, rise = Math.abs(vq - vp) / TREADS
      // Falling away from the middle, or climbing.
      for (let k = 0; k < TREADS; k++) { const x0 = p + k * run, y = down ? vp - k * rise : vp + (k + 1) * rise, u = [e * x0, e * (x0 + run)].sort((m, n) => m - n), face = down ? x0 + run : x0; s.flat([[u[0], y, w1], [u[1], y, w1], [u[1], y, w0], [u[0], y, w0]], GRANITE); const f: P3[] = [[e * face, y - rise, w1], [e * face, y - rise, w0], [e * face, y, w0], [e * face, y, w1]]; s.flat((e > 0) === down ? f : f.reverse(), GRANITE) }
    }
    for (const [line, w] of [[LOWER, front - 0.19], [UPPER, mid - 0.19]] as const) for (let i = 0; i + 1 < line.length; i++) { const [m, n] = [line[i], line[i + 1]], [x, y] = e > 0 ? [m, n] : [[-n[0], n[1]] as Spot, [-m[0], m[1]] as Spot]; rail(s, x, y, w, PALE, 1, small ? 0.6 : 0.36) }
    newel(s, e * (LOWER[3][0] + 0.2), 0, front - 0.19); newel(s, e * (half - 0.19), HIGH, mid - 0.19); newel(s, e * (UPPER[0][0]), land, mid - 0.19)
    // A band under the balustrade along the upper wall, and the short side of it.
    moulding(s, Math.min(e * a, e * b), Math.max(e * a, e * b), [[mid, HIGH - 0.3], [mid + 0.1, HIGH - 0.22], [mid + 0.1, HIGH - 0.02], [mid, HIGH]], PALE, 0, 0, '')
  }
  rail(s, [-2, land], [2, land], front - 0.19, PALE, 1, small ? 0.6 : 0.36)
  for (const e of [-1, 1]) { here(s, -c - e * (half - 0.19), FRONT.w, LEVEL, -Math.PI / 2); rail(s, [0.2, HIGH], [mid - 0.4, HIGH], 0, PALE, 1, 0.36) }
}

function wall(s: Shape) {
  here(s, 0, FRONT.w, LEVEL, Math.PI)
  const [west, east] = [-FRONT.west, -FRONT.east], both = (list: number[]) => list.flatMap((u) => [-u, u]).filter((u) => u > east + 1.6 && u < west - 1.6)
  const windows = both(BARRED).map((c) => [c - 0.58, c + 0.58, 1.45, 3.05]), eggs = both(ROUND), keyed = ZONES.map((c) => [c - 0.72, c + 0.72, HIGH / 2 + 0.55, HIGH / 2 + 1.45]), door = [-0.95, 0.95, 0, 2.75]
  plain(s, east, west, -0.4, HIGH, [...windows, ...keyed, door, ...eggs.map((c) => [c - EGG.box, c + EGG.box, EGG.from - EGG.box, EGG.from + EGG.box])], BLOCKS)
  windows.forEach((h, i) => barred(s, h, 0, (i * 0.37 + 0.13) % 1)); eggs.forEach((c, i) => egg(s, c, (i * 0.23 + 0.4) % 1)); keyed.forEach((h) => barred(s, h, 0, 0.71, true))
  // The door to the vaults, a shield under a crown over it.
  reveal(s, door, 0, 0.5, DEEP); glazed(s, door, -0.5, 0.7, 2, [0.36, 0.72], 0.07); framed(s, door, 0, 0.3, 0.1, PALE)
  moulding(s, -1.5, 1.5, [[0, 3.02], [0.14, 3.06], [0.2, 3.2], [0.3, 3.26], [0.3, 3.36], [0, 3.42]], PALE)
  s.lathe([[0, -0.36], [0.17, -0.24], [0.24, 0], [0.23, 0.2], [0.14, 0.26], [0, 0.27]].map(([r, v]) => [r, 3.78 + v] as const), small ? 8 : 14, PALE, 0, 0.02, 0.45); s.lathe([[0.15, 4.06], [0.2, 4.12], [0.17, 4.2], [0, 4.28]], 10, PALE, 0, 0.04, 0.6)
  for (const e of [-1, 1]) s.tube([[e * 0.24, 3.52, 0.06], [e * 0.42, 3.62, 0.08], [e * 0.4, 3.86, 0.08], [e * 0.28, 3.96, 0.06]], [0.03, 0.06, 0.05, 0.02], PALE, 5)
  // Foot, band and balustrade, left out where the stairs arrive.
  const cuts = [east, ...ZONES.flatMap((c) => [c - ZONE.half, c - LOWER[3][0], c + LOWER[3][0], c + ZONE.half]), west]
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]], zone = ZONES.some((c) => Math.abs((a + b) / 2 - c) < ZONE.half)
    if (!zone) for (const [p, q] of a < 0 && b > 0 ? [[a, -1.25], [1.25, b]] : [[a, b]]) moulding(s, p, q, [[0.1, -0.4], [0.1, 0.42], [0.06, 0.5], [0, 0.52]], GRANITE, 0, 0, '')
    if (open((a + b) / 2)) continue
    moulding(s, a, b, [[0, HIGH - 0.3], [0.1, HIGH - 0.22], [0.1, HIGH - 0.02], [0, HIGH]], PALE, 0, 0, '')
    // Two parts of turned posts to one that is solid.
    const many = Math.max(1, Math.round((b - a) / 2.9)), k = (b - a) / many
    for (let m = 0; m < many; m++) { const u = a + m * k; rail(s, [u, HIGH], [u + 0.62, HIGH], -0.16, PALE, 1, 1, true); rail(s, [u + 0.62, HIGH], [u + k, HIGH], -0.16, PALE, 1, small ? 0.6 : 0.36) }
    newel(s, a, HIGH, -0.16); newel(s, b, HIGH, -0.16)
  }
}

export const terrace: Thing = {
  name: 'terrace of the palace', holes: [], room: [],
  lamps: [-62, -45, -13, 13, 45, 60].map((u) => { const [x, z] = at(u, FRONT.w - 1.6); return { x, z, high: 0.4, power: 0.5, tone: [1, 0.86, 0.66] as [number, number, number], reach: 10 } }),
  posts: [...kept([[FRONT.west, FRONT.w - 0.1], [FRONT.east, FRONT.w - 0.1]], 0.3), ...kept([[FRONT.west, FRONT.w + 0.4], [FRONT.east, FRONT.w + 0.4]], 0.3), ...ZONES.flatMap((c) => kept([[-c - ZONE.half, FRONT.w - 0.3], [-c - ZONE.half, FRONT.w - ZONE.deep], [-c - 7.9, FRONT.w - ZONE.deep * 2 + 0.2], [-c + 7.9, FRONT.w - ZONE.deep * 2 + 0.2], [-c + ZONE.half, FRONT.w - ZONE.deep], [-c + ZONE.half, FRONT.w - 0.3]], 0.3))],
  build(s) { wall(s); for (const c of ZONES) stairs(s, c); s.stand(0, 0, 0) },
}
