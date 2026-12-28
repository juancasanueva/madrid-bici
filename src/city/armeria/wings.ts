/** The low houses round the great court: their closed ends beside the arches, their fronts to the square and to the street, and what the park sees of them, on walls that reach down its slope. */
import type { Lamp } from '../../light/lamps'
import { lid } from '../espana/mould'
import { arch } from './doors'
import { paint, type Shape } from '../shape'
import type { Halo, Spot, Thing } from '../thing'
import { here, PALE } from './iron'
import { at, COURT, ORIGIN } from './places'
import { turned } from '../thing'
import { banded, CORNICE, courses, crowned, EAVES, FOOT, footed, GREY, INNER, parapet, SCONCE, sconce, spared, window_ } from './walls'

const LEAD = paint([0.2, 0.205, 0.215], 'plain', { rough: 0.7 })
/** A front: its left and right end as one sees it from outside, in the axes of the square; its windows; bays of the balustrade; lamps at these places; how far its foundations go down; the park sees it from far away. */
interface Front { name: string; left: Spot; right: Spot; windows: number; lamps?: boolean; gates?: [number, number]; deep?: number; far?: boolean }

export const FRONTS: Front[] = [
  { name: 'court, south-west', left: [COURT.west, 0.15], right: [COURT.west, -20.5], windows: 3, lamps: true },
  { name: 'court, north-west', left: [COURT.west, -128.3], right: [COURT.west, -141.5], windows: 2, lamps: true },
  { name: 'court, south-east', left: [COURT.east, -20.5], right: [COURT.east, -0.45], windows: 3, lamps: true },
  { name: 'square, west', left: [-81.3, 0.15], right: [COURT.west, 0.15], windows: 5, lamps: true, deep: 14 },
  { name: 'square, east', left: [COURT.east, -0.45], right: [82, -0.45], windows: 5, lamps: true },
  { name: 'street', left: [82, -0.45], right: [82, -94.3], windows: 16, lamps: true, gates: [11, 13] },
  { name: 'park, armoury', left: [-81.3, -45.5], right: [-81.3, 0.15], windows: 8, deep: 14, far: true },
  { name: 'park, north of the armoury', left: [-61, -45.5], right: [-81.3, -45.5], windows: 3, deep: 14, far: true },
  { name: 'park, south of the wing', left: [-82, -85.3], right: [-61, -85.3], windows: 3, deep: 14, far: true },
  { name: 'park, wing', left: [-82, -146], right: [-82, -85.3], windows: 10, deep: 14, far: true },
  { name: 'park, north', left: [-64.6, -146], right: [-82, -146], windows: 3, deep: 15, far: true },
]
/** What lies over them: flat roofs of lead behind the balustrades. */
const ROOFS: Spot[][] = [[[-82, -146], [-64.6, -146], [-64.6, -141.5], [-54.2, -141.5], [-54.2, -128.3], [-60, -128.3], [-60, -85.3], [-82, -85.3]], [[-81.3, -45.5], [-60, -45.5], [-60, -20.5], [-54.2, -20.5], [-54.2, 0.15], [-81.3, 0.15]], [[55.45, -20.5], [60.6, -20.5], [60.6, -94.3], [82, -94.3], [82, -0.45], [55.45, -0.45]]]

const long = ({ left, right }: Front) => Math.hypot(right[0] - left[0], right[1] - left[1]), way = ({ left, right }: Front) => Math.atan2(right[1] - left[1], right[0] - left[0])
const middles = (f: Front) => Array.from({ length: f.windows }, (_, i) => ((i + 0.5) * long(f)) / f.windows)
/** Lamps hang between the windows, on every other pier of a long front. */
const lamps = (f: Front) => (f.lamps ? Array.from({ length: f.windows - 1 }, (_, i) => i + 1).filter((i) => f.windows < 6 || (i % 2 && !(f.gates && i > f.gates[0] && i <= f.gates[1]))).map((i) => (i * long(f)) / f.windows) : [])
const spot = (f: Front, u: number, w: number): Spot => { const [x, z] = at(...f.left); return turned({ x, z, turn: ORIGIN.turn + way(f) }, u, w) }

function build(s: Shape, f: Front, y: number, seed: number) {
  const l = long(f), step = l / f.windows, all = middles(f), gate = (i: number) => f.gates && i >= f.gates[0] && i <= f.gates[1], tall = all.filter((_, i) => !gate(i)), open = all.filter((_, i) => gate(i))
  here(s, ...f.left, y, way(f))
  const from = open.length ? open[0] - step / 2 : l, to = open.length ? open[open.length - 1] + step / 2 : l
  for (const [a, b] of [[0, from], [to, l]]) if (b - a > 0.1) {
    footed(s, a, b); banded(s, a, b)
    courses(s, a, b, FOOT, EAVES - 0.3, spared(tall), 0, GREY, f.far ? 2.2 : 1)
  }
  tall.forEach((c, i) => window_(s, c, (seed + i * 0.618) % 1, 0, f.far))
  // The way into the court from the street: arches with gates of oak in them.
  open.forEach((c) => arch(s, c, step))
  crowned(s, 0, l)
  const n = Math.max(1, Math.round(l / 5.99)); for (let i = 0; i < n; i++) parapet(s, (i * l) / n, ((i + 1) * l) / n, 0.1, f.far)
  // Down the slope: walls of large blocks, leaning a little.
  if (f.deep) { const d = f.deep, foot = 0.13; s.flat([[-foot * 2, -d, 0.9], [l + foot * 2, -d, 0.9], [l + foot, -0.4, foot], [-foot, -0.4, foot]], INNER).box(-0.2, -0.45, 0, l + 0.2, -0.1, 0.22, PALE, 'k') }
  for (const u of lamps(f)) sconce(s, u)
}
const TONE: Halo['tone'] = [0.6, 0.41, 0.19], WARM: Lamp['tone'] = [1, 0.74, 0.44]
const wing = (name: string, own: Front[], roofs: Spot[][]): Thing => ({
  name, holes: [], posts: [], room: [],
  lamps: own.flatMap((f) => lamps(f).map((u) => { const [x, z] = spot(f, u, SCONCE.out + 0.1); return { x, z, high: SCONCE.high + 0.2, power: 0.75, tone: WARM, reach: 16 } })),
  halos: own.flatMap((f) => lamps(f).flatMap((u) => [-1, 1].map((e): Halo => { const [x, z] = spot(f, u + e * SCONCE.side, SCONCE.out); return { x, y: 0.13 + SCONCE.high + 0.26, z, r: 0.62, tone: TONE } }))),
  build(s) {
    own.forEach((f, i) => build(s, f, 0.13, (i * 0.31) % 1))
    here(s, 0, 0, 0.13); for (const r of roofs) lid(s, r, CORNICE + 0.05, LEAD)
    s.stand(0, 0, 0)
  },
})
const of = (e: number) => FRONTS.filter((f) => Math.sign(f.left[0]) === e)
export const wings: Thing[] = [wing('west wing of the court', of(-1), ROOFS.slice(0, 2)), wing('east wing of the court', of(1), ROOFS.slice(2))]
