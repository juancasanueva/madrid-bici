/** What is clipped in the Jardines de Sabatini: four mazes of box, each about a small fountain and with pairs of cypresses at its paths, low hedges in the shape of a key, those about the basin, and a high one before the court of the palace. */
import { dice } from '../../core/dice'
import { small } from '../../core/small'
import { clipped, hedge, LAUREL, leaf } from '../leafy'
import type { Paint, Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import type { Town } from '../data'
import { at, CUT, GAP, INNER, KEY, KEYS, LEVEL, OUTER, PARTERRES, REACH, RIM, SCREEN } from './places'
import { kept } from './stone'

const BOX = leaf([0.094, 0.128, 0.032], 0.9), CYPRESS = leaf([0.066, 0.108, 0.03], 0.6, 1), BLUE = leaf([0.07, 0.1, 0.066], 0.4, 1)
const STEP = small ? 2.4 : 0.8

/** A line with a place just before and after each of its corners, so that the hedge turns there and not on the way. */
function crisp(line: Spot[], closed: boolean): Spot[] {
  const out: Spot[] = [], n = line.length
  line.forEach((p, i) => {
    const toward = (q: Spot): Spot => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) / l) * 0.12, p[1] + ((q[1] - p[1]) / l) * 0.12] }, open = !closed && (i === 0 || i === n - 1)
    out.push(...(open ? [p] : [toward(line[(i + n - 1) % n]), p, toward(line[(i + 1) % n])]))
  })
  return out
}
const grown = (s: Shape, line: Spot[], wide: number, high: number, paint: Paint, closed = false) => hedge(s, crisp(line, closed).map((p) => at(...p)), LEVEL, wide, high, paint, { closed, step: STEP })

/** Of a bed, metres from its one path and from the other one: where its hedges begin, where they step back for the round about the fountain, and where for the magnolia at the far corner. */
const BED = { path: 1.2, step: 3.65, notch: 9.3, pitch: 0.95, wide: 0.52, high: 0.68 }
/** The hedges of a bed that reaches so far from the middle of the maze along both paths: three rings, one within the other, and in them two square ones about a patch of open ground. */
export function rings(r: number, s: number): Spot[][] {
  const { path, step, notch, pitch } = BED, out: Spot[][] = []
  for (let k = 0; k < 3; k++) { const o = k * pitch, a = path + o, b = step + o, c = notch - o, p = r - o, q = s - o; out.push([[a, q], [a, b], [b, b], [b, a], [p, a], [p, c], [c, c], [c, q]]) }
  const o = 3 * pitch, a = path + o, b = step + o, c = notch - o
  return [...out, [[a, s - o], [a, b], [c, b], [c, s - o]], [[b, a], [r - o, a], [r - o, c], [b, c]]]
}
/** The four beds of a maze: which way they lie from its middle, and how far they reach. */
const BEDS = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([e, f]) => ({ e, f, r: (e > 0 ? REACH.east : REACH.west) - 0.45, s: (f > 0 ? REACH.south : REACH.north) - 0.45 }))
/** Cypresses cut like drums that widen upwards: a pair where each path comes in, a pair where it reaches the round; how thick and how high. */
const aside = 1.95
export const CYPRESSES: [u: number, w: number, r: number, high: number][] = [
  ...[-aside, aside].flatMap((v): [number, number, number, number][] => [[REACH.east + 0.05, v, 1.24, 3.7], [-REACH.west - 0.05, v, 1.2, 3.6], [v, REACH.south + 0.05, 1.22, 3.65], [v, -REACH.north - 0.05, 1.26, 3.75]]),
  ...[-aside, aside].flatMap((v): [number, number, number, number][] => [[4.75, v, 1.08, 3.35], [-4.75, v, 1.1, 3.4], [v, 4.75, 1.06, 3.3], [v, -4.75, 1.1, 3.45]]),
]
/** Thin at the foot, flat on top, its rim worn. */
const drum = (r: number, high: number): [number, number][] => [[r * 0.7, 0], [r * 0.84, high * 0.22], [r * 0.95, high * 0.52], [r, high * 0.86], [r * 0.97, high * 0.955], [r * 0.84, high * 0.995], [0.01, high * 1.01]]

const maze = ([u, w]: Spot, i: number): Thing => ({
  name: `maze ${i + 1}`, holes: [], lamps: [], room: [],
  posts: [...BEDS.flatMap(({ e, f, r, s }) => { const { path: a, step: b, notch: c } = BED; return kept(([[a, s], [a, b], [b, b], [b, a], [r, a], [r, c], [r, s], [c, s]] as Spot[]).map(([p, q]): Spot => [u + e * p, w + f * q]), 0.36, true) }), ...CYPRESSES.map(([a, b, r]) => { const [x, z] = at(u + a, w + b); return { x, z, r: r * 0.78 } })],
  shut: BEDS.map(({ e, f, r, s }) => ([[0.95, 0.95], [r, 0.95], [r, s], [0.95, s]] as Spot[]).map(([p, q]) => at(u + e * p, w + f * q))),
  build() {},
  leafy(s) {
    const r = dice(1933 + i)
    for (const b of BEDS) for (const ring of rings(b.r, b.s)) { const k = r.range(0.92, 1.1); grown(s, ring.map(([p, q]): Spot => [u + b.e * p, w + b.f * q]), BED.wide, BED.high * r.range(0.95, 1.05), { ...BOX, tone: BOX.tone.map((t) => t * k) }, true) }
    for (const [a, b, wide, high] of CYPRESSES) { const [x, z] = at(u + a, w + b), k = r.range(0.96, 1.05); clipped(s, x, z, LEVEL, drum(wide * k, high * r.range(0.94, 1.06)), CYPRESS, { n: small ? 12 : 22, turn: r.range(0, 3) }) }
  },
})

/** The outline of a key, and what grows within its two broad ends. */
const { wide: K, long: L } = KEY, IN = { from: 4.3, to: 7.3 }
const key = (u: number, w: number): Spot[] => ([[0.4, 0.4], [K - 0.4, 0.4], [K - 0.4, IN.from - 0.4], [K - 1.1, IN.from - 0.4], [K - 1.1, IN.to + 0.4], [K - 0.4, IN.to + 0.4], [K - 0.4, L - 0.4], [0.4, L - 0.4], [0.4, IN.to + 0.4], [1.1, IN.to + 0.4], [1.1, IN.from - 0.4], [0.4, IN.from - 0.4]] as Spot[]).map(([a, b]) => [u + a, w + b])
/** Half a hedge about the basin, open in the middle of both ends; and what is cut in the corners of its rim: a scroll, and an arc about it. */
const about = (e: number, half: number, north: number, south: number, gap: number): Spot[] => [[e * gap, north], [e * half, north], [e * half, south], [e * gap, south]]
const corner = (e: number, w: number, f: number, line: Spot[]): Spot[] => line.map(([a, b]) => at(e * (RIM.half - a), w - f * b))
const turning = (n: number, of: (t: number) => Spot): Spot[] => Array.from({ length: n + 1 }, (_, i) => of(i / n))
const COIL = turning(small ? 13 : 25, (t) => { const a = t * Math.PI * 3.2, r = 0.08 + t * 0.72; return [1.02 + Math.cos(a) * r, 1.02 + Math.sin(a) * r] }), ARC = turning(small ? 6 : 12, (t) => { const a = 0.07 + t * (Math.PI / 2 - 0.14); return [Math.cos(a) * (CUT - 0.34), Math.sin(a) * (CUT - 0.34)] })
/** Blue lilies between the two hedges, but for the kings. */
export const LILIES: Town['beds'] = [1, -1].flatMap((e) => {
  const x0 = INNER.half + 0.8, x1 = OUTER.half - 0.85, n = INNER.north - 0.85, s = INNER.south + 0.85
  return ([[x0, -23.4, x1, -11.6], [x0, -8.2, x1, 8.1], [x0, 11.6, x1, 27.2], [GAP + 0.3, OUTER.north + 0.85, x1, n], [GAP + 0.3, s, 11.2, OUTER.south - 0.85]] as const).map(([a, b, c, d]): Town['beds'][number] => ['lily', ([[a, b], [c, b], [c, d], [a, d]] as Spot[]).map(([u, w]) => at(e * u, w))])
})

export const low: Thing = {
  name: 'hedges about the basin', holes: [], lamps: [], room: [],
  posts: [...KEYS.flatMap(([u, w]) => kept([[u + 0.4, w + 0.4], [u + K - 0.4, w + 0.4], [u + K - 0.4, w + L - 0.4], [u + 0.4, w + L - 0.4]], 0.42, true)), ...[1, -1].flatMap((e) => kept(about(e, OUTER.half - 0.4, OUTER.north + 0.4, OUTER.south - 0.4, GAP + 0.3), 0.42))],
  shut: [...KEYS.map(([u, w]) => ([[0, 0], [K, 0], [K, L], [0, L]] as Spot[]).map(([a, b]) => at(u + a, w + b))), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => at(e * OUTER.half, f > 0 ? OUTER.south : OUTER.north))],
  build() {},
  leafy(s) {
    const r = dice(1978)
    for (const [u, w] of KEYS) {
      grown(s, key(u, w), 0.78, 0.8 * r.range(0.95, 1.05), BOX, true)
      for (const v of [0.4, IN.to + 0.4]) grown(s, [[u + K / 2, w + v + 0.95], [u + K / 2, w + v + 2.55]], 0.62, 0.55, BOX)
    }
    for (const e of [1, -1]) {
      grown(s, about(e, INNER.half + 0.42, INNER.north - 0.42, INNER.south + 0.42, GAP + 0.1), 0.78, 0.74, BOX)
      grown(s, about(e, OUTER.half - 0.45, OUTER.north + 0.45, OUTER.south - 0.45, GAP + 0.1), 0.78, 0.7, BOX)
      for (const [w, f] of [[RIM.north, -1], [RIM.south, 1]]) for (const line of [COIL, ARC]) hedge(s, corner(e, w, f, line), LEVEL, 0.22, 0.36, BOX, { step: 0.3 })
    }
  },
}

/** Two rows, the one behind of another green and higher. */
export const screen: Thing = {
  name: 'high hedge', holes: [], lamps: [], room: [],
  posts: kept([[SCREEN.west + 0.4, SCREEN.north + 0.5], [SCREEN.east - 0.4, SCREEN.north + 0.5], [SCREEN.east - 0.4, SCREEN.south - 0.5], [SCREEN.west + 0.4, SCREEN.south - 0.5]], 0.5, true),
  shut: [([[SCREEN.west, SCREEN.north], [SCREEN.east, SCREEN.north], [SCREEN.east, SCREEN.south], [SCREEN.west, SCREEN.south]] as Spot[]).map((p) => at(...p))],
  build() {},
  leafy(s) {
    grown(s, [[SCREEN.west + 0.2, SCREEN.north + 1.15], [SCREEN.east - 0.2, SCREEN.north + 1.15]], 2.2, 2.1, LAUREL)
    grown(s, [[SCREEN.west + 0.6, SCREEN.south - 1.5], [SCREEN.east - 0.6, SCREEN.south - 1.5]], 2.7, 2.65, BLUE)
  },
}
export const hedges: Thing[] = [screen, ...PARTERRES.map(maze), low]
