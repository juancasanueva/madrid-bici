/** The square before the Encarnación: lawns behind low rails of iron hoops, the walk of pebbles up to the forecourt between kerbs of granite, a low wall to the street, lanterns; and among the cedars Lope de Vega in bronze, cast by Mateo Inurria in 1902, on a pedestal of pink and white stone with masks, a lyre and the arms of the town. */
import { small } from '../../core/small'
import { along, coin } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { HIGH as SEAT, LONG, wooden } from '../oriente/benches'
import { lanterns } from '../oriente/lamps'
import { row } from '../oriente/seating'
import { paint, type P3, type Shape } from '../shape'
import { write } from '../strokes'
import { fence, type Spot, type Thing } from '../thing'
import { crowned } from '../villa/plan'
import { fine, IRON, on, wall } from './plan'
import { at, CHURCH, LOPE, WALK } from './places'

type Ground = (x: number, z: number) => number
/** The lawns, on the ground that the street map gives them, their corners in the axes of the church, against the clock as seen from above. The path to the statue runs into the left one. */
export const LAWNS: Spot[][] = [
  [[2.55, 20.6], [2.55, 37.9], [13, 37.9], [13.3, 16.7], [8.1, 16.6], [7.9, 20.5]],
  [[-34.9, 19.6], [-34.1, 20.9], [-15.4, 37.7], [-2.55, 37.9], [-2.55, 29.7], [-10.8, 29.9], [-19, 25.9], [-20.8, 26.9], [-23, 27.1], [-24.7, 25.9], [-25.3, 24.6], [-25.5, 22.8], [-24.5, 21.3], [-22.8, 20.1], [-21.6, 20.1], [-20.5, 20.3], [-19.1, 21.5], [-18.7, 23.7], [-17.7, 24.5], [-10.1, 27.7], [-2.55, 28.1], [-2.55, 20.6], [-8.9, 20.5], [-8.9, 16.6], [-31.5, 16.1]],
]
/** Where the statue stands in the axes of the church; how high its pedestal is. */
export const PLACE: Spot = [-21.85, 23.63], TALL = 5.15
/** Along the walk, and between the lawns and the street. */
const KERBS: [Spot, Spot][] = [[[-2.34, 20.7], [-2.34, WALK[2] + 0.2]], [[2.34, WALK[2] + 0.2], [2.34, 20.7]]], WALLS: [Spot, Spot][] = [[[-15.5, 37.95], [-2.2, 37.95]], [[2.2, 37.95], [13.05, 37.95]]]
/** Lanterns on the lawns, and how high the ground lies under each. */
export const LANTERNS = [[-747.6, -184.6, 0.9], [-737.2, -171.3, 0.01], [-749.4, -174.7, 0.32]] as const
/** Benches about the statue: place, and which way they look. */
const BENCHES = [[-24.35, 22.35, Math.atan2(-2.5, 1.28)], [-19.3, 25.05, Math.atan2(2.55, -1.42)]] as const

const PINK = lit(paint([0.47, 0.365, 0.32], 'stone', { rough: 0.75 })), WHITE = lit(paint([0.66, 0.64, 0.59], 'plain', { rough: 0.72 })), SHADE = lit(paint([0.5, 0.485, 0.45], 'plain', { rough: 0.8 })), BRONZE = paint([0.075, 0.135, 0.115], 'plain', { rough: 0.55, metal: 0.45 })
/** Red barberry at the ends of the lawns, late in the year: more canes than leaves. */
const CANE = paint([0.1, 0.062, 0.045], 'plain', { rough: 0.95 }), RED = paint([0.15, 0.035, 0.028], 'plain', { rough: 0.9 }), SHRUBS = [[-4.1, 36.7, 0.8, 1.3], [3.9, 36.5, 0.75, 1.2], [12, 36.5, 0.65, 1.15], [-14.6, 36.2, 0.7, 1.25]] as const
const GRANITE = lit(paint([0.4, 0.385, 0.355], 'stone', { rough: 0.86 }))

/** The hoops: a flat rail on posts, and out of every post two horns of iron that curl over it. */
function hoops(s: Shape, line: Spot[], ground: Ground) {
  line.forEach((a, k) => {
    const b = line[(k + 1) % line.length], long = wall(s, a, b, 0), n = Math.max(1, Math.round(long / (small ? 0.9 : 0.42))), low = (t: number) => ground(...at(a[0] + ((b[0] - a[0]) * t) / long, a[1] + ((b[1] - a[1]) * t) / long))
    const parts = Math.max(1, Math.round(long / 3)); for (let i = 0; i < parts; i++) { const [p, q] = [(i * long) / parts, ((i + 1) * long) / parts]; s.bar([p, low(p) + 0.2, 0], [q, low(q) + 0.2, 0], 0.012, 0.035, IRON) }
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * long) / n, v = low(u); s.box(u - 0.011, v - 0.05, -0.011, u + 0.011, v + 0.24, 0.011, IRON, 'tb')
      for (const e of [-1, 1]) if (small) s.bar([u, v + 0.23, 0], [u + e * 0.1, v + 0.34, 0], 0.018, 0.018, IRON); else s.tube([[u, v + 0.22, 0], [u + e * 0.035, v + 0.32, 0], [u + e * 0.095, v + 0.345, 0], [u + e * 0.135, v + 0.29, 0], [u + e * 0.115, v + 0.25, 0]], 0.0105, IRON, 3)
    }
  })
}
/** A shrub of thin canes that lean out from one foot, small leaves along the upper half of each. */
function shrub(s: Shape, r: number, high: number, k: number) {
  const n = small ? 22 : 54
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + own(i, k), out = Math.sqrt((i + 0.5) / n) * r, top = high * (1 - 0.32 * (out / r) ** 2) * (0.82 + 0.3 * own(i, k + 7)), [c, d] = [Math.cos(a), Math.sin(a)], way = (t: number): P3 => [c * (0.1 * r + out * t ** 1.4) + Math.sin(t * 5 + i) * 0.02, top * t - 0.04, d * (0.1 * r + out * t ** 1.4) + Math.cos(t * 4 + i) * 0.02]
    s.tube([way(0), way(0.35), way(0.7), way(1)], small ? 0.011 : 0.0075, CANE, 3)
    for (let j = 0; j < (small ? 3 : 9); j++) { const [x, y, z] = way(0.42 + (0.58 * (j + own(i * 9 + j, k))) / (small ? 3 : 9)), t = own(j * 5 + i, k + 3) * 6.28, q = (small ? 0.06 : 0.034) * (0.8 + own(i + j * 7, k) * 0.6), [e, f] = [Math.cos(t) * q, Math.sin(t) * q], up = (own(j, i + k) - 0.3) * q; s.flat([[x, y, z], [x + e - f * 0.45, y + up, z + f + e * 0.45], [x + e * 1.9, y + up * 1.4, z + f * 1.9], [x + e + f * 0.45, y + up, z + f - e * 0.45]], RED, true) }
  }
}
/** A kerb or a low wall that follows the ground: so wide, so high over it, with a coping where it is a wall. */
function low(s: Shape, [a, b]: [Spot, Spot], ground: Ground, wide: number, high: number, cope = false) {
  const long = wall(s, a, b, 0), n = Math.max(1, Math.round(long / 1.25)), y = (t: number) => ground(...at(a[0] + ((b[0] - a[0]) * t) / long, a[1] + ((b[1] - a[1]) * t) / long)), h = wide / 2
  for (let i = 0; i < n; i++) {
    const [p, q] = [(i * long) / n + 0.004, ((i + 1) * long) / n - 0.004], [v, w] = [y(p) + high, y(q) + high], part = (o: number, d0: number, d1: number) => { const c = (u: number, d: number, z: number): P3 => [u, (u === p ? v : w) + d, z]; s.flat([c(p, d0, o), c(q, d0, o), c(q, d1, o), c(p, d1, o)], GRANITE).flat([c(q, d0, -o), c(p, d0, -o), c(p, d1, -o), c(q, d1, -o)], GRANITE).flat([c(p, d1, o), c(q, d1, o), c(q, d1, -o), c(p, d1, -o)], GRANITE); if (!i) s.flat([c(p, d0, -o), c(p, d0, o), c(p, d1, o), c(p, d1, -o)], GRANITE); if (i === n - 1) s.flat([c(q, d0, o), c(q, d0, -o), c(q, d1, -o), c(q, d1, o)], GRANITE) }
    part(h, -high - 0.35, cope ? -0.12 : 0); if (cope) part(h + 0.05, -0.12, 0)
  }
}
const square_ = (r: number): Spot[] => [[-r, r], [r, r], [r, -r], [-r, -r]]
/** The pedestal, from the ground up: its front looks away from the convent. */
function pedestal(s: Shape, y: number) {
  const face = (k: number, out = 0) => on(s, PLACE[0] + Math.sin((k * Math.PI) / 2) * out, PLACE[1] + Math.cos((k * Math.PI) / 2) * out, (k * Math.PI) / 2, y), mid = () => on(s, ...PLACE, 0, y), one = (r: number, form: Spot[], what = WHITE) => run(s, square_(r), form.map(([o, v]): Spot => [o - r, v]), what)
  // Two battered steps of pink stone, over them a ledge with a block in the middle of each side.
  mid(); one(1, [[1.38, -0.3], [1.36, 0.36], [1.24, 0.46], [1.14, 0.5], [1.05, 1.16], [1.12, 1.2], [1.26, 1.3], [1.3, 1.34], [1.3, 1.52], [1.24, 1.56], [1.02, 1.74], [0.9, 1.75]], PINK)
  // The wreath of laurel, a course with rosettes, the shaft.
  one(1, [[0.9, 1.74], [0.98, 1.76], [1.1, 1.82], [1.15, 1.93], [1.1, 2.04], [0.98, 2.1], [0.9, 2.12], [0.92, 2.2], [0.84, 2.24], [0.84, 2.52], [0.92, 2.56], [0.95, 2.64], [0.84, 2.7], [0.78, 2.74], [0.65, 4.08], [0.69, 4.1], [0.69, 4.16], [0.62, 4.2], [0.66, 4.74]])
  one(1, [[0.7, 4.74], [0.86, 4.76], [0.9, 4.84], [0.9, 4.92], [0.7, 4.98], [0.62, 5], [0.62, 5.04], [0.56, 5.08], [0.56, TALL], [0, TALL]])
  for (let k = 0; k < 4; k++) {
    face(k); s.box(-0.3, 1.22, 1, 0.3, 1.74, 1.38, PINK, 'kb'); s.flat([[-0.2, 1.22, 1.36], [0, 0.86, 1.12], [0.2, 1.22, 1.36]], PINK)
    face(k, 1.38); s.stand(...s.place([0, 1.47, 0]) as [number, number, number], s.turn); stud(s, 0.17)
    face(k); if (!small) for (const e of [-1, 1]) for (const u of [0.46, 0.68]) { const p = s.place([e * u, 2.38, 0.84]), t = s.turn; s.stand(...p as [number, number, number], t); stud(s, 0.075); face(k) }
    // Leaves of the wreath.
    if (!small) along(-1.05, 1.05, 0.13, (u, i) => { for (const [v, w] of [[1.84, 1.12], [1.95, 1.155], [2.03, 1.105]]) s.flat([[u - 0.05, v, w], [u + 0.01, v - 0.035, w + 0.012], [u + 0.07, v + (i % 2 ? 0.03 : 0.01), w + 0.022], [u + 0.01, v + 0.035, w + 0.014]], SHADE) })
    // Scrolls at the corners of the capital, a fan between them, a mask in the middle.
    for (const e of [-1, 1]) { const c: Spot = [e * 0.74, 4.52]; s.tube([[c[0] - e * 0.34, 4.7, 0.7], [c[0] - e * 0.12, 4.74, 0.78], [c[0] + e * 0.08, 4.67, 0.84], [c[0] + e * 0.12, 4.5, 0.86], [c[0] - e * 0.02, 4.4, 0.85], [c[0] - e * 0.12, 4.5, 0.84], [c[0] - e * 0.02, 4.58, 0.86]], [0.05, 0.06, 0.065, 0.065, 0.06, 0.05, 0.05], WHITE, 6); if (!small) for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.34; s.flat([[e * 0.5, 4.24, 0.68], [e * (0.5 + Math.sin(a - 0.13) * 0.24), 4.24 + Math.cos(a - 0.13) * 0.24, 0.75], [e * (0.5 + Math.sin(a + 0.13) * 0.24), 4.24 + Math.cos(a + 0.13) * 0.24, 0.75]], SHADE, true) } }
    if (k === 0) lyre(s); else if (k !== 2) arms(s)
  }
  // Its words, a star under them.
  const lean = (v: number) => 0.78 - ((v - 2.74) * 0.13) / 1.34 + 0.004; on(s, ...PLACE, 0, y); for (const [text, v, high] of [['A', 3.78, 0.1], ['LOPE DE VEGA', 3.58, 0.125], ['LA VILLA DE MADRID', 3.41, 0.09], ['MCMII', 3.24, 0.09]] as const) write(s, text, 0, v, lean(v), high, 0.016, BRONZE, 0.008)
  s.flat(Array.from({ length: 12 }, (_, i): P3 => { const a = Math.PI / 2 + (i * Math.PI) / 6, r = i % 2 ? 0.045 : 0.1; return [Math.cos(a) * r, 3.1 + Math.sin(a) * r, lean(3.05) + 0.02] }), BRONZE, true); if (!small) for (const e of [-1, 1]) { const p = s.place([e * 0.56, 3.95, lean(3.95)]), t = s.turn; s.stand(...p as [number, number, number], t); stud(s, 0.04); on(s, ...PLACE, 0, y) }
}
/** A round stud of bronze with a flower on it, on what stands before it. */
function stud(s: Shape, r: number) {
  const n = fine(14), ring = (k: number, o: number): P3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r * k, Math.sin(a) * r * k, o] }), [a, b, c] = [ring(1, 0), ring(0.92, r * 0.28), ring(0.6, r * 0.2)]
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; s.flat([a[i], a[j], b[j], b[i]], BRONZE).flat([b[i], b[j], c[j], c[i]], BRONZE) } coin(s, 0, 0, r * 0.2, r * 0.62, BRONZE, n); coin(s, 0, 0, r * 0.34, r * 0.24, BRONZE, 6)
}
/** A lyre among leaves, its horns bent outwards. */
function lyre(s: Shape) {
  const w = 1.1; for (const e of [-1, 1]) s.tube([[e * 0.06, 1.9, w + 0.12], [e * 0.3, 2.02, w + 0.1], [e * 0.36, 2.3, w - 0.06], [e * 0.24, 2.6, w - 0.12], [e * 0.26, 2.84, w - 0.16], [e * 0.4, 2.98, w - 0.16], [e * 0.44, 2.9, w - 0.14]], [0.07, 0.075, 0.07, 0.055, 0.05, 0.045, 0.03], WHITE, 6)
  s.box(-0.34, 2.8, w - 0.2, 0.34, 2.88, w - 0.12, WHITE); for (const u of [-0.12, -0.04, 0.04, 0.12]) s.bar([u, 2.02, w + 0.04], [u, 2.82, w - 0.15], 0.02, 0.02, WHITE); s.lathe([[0.2, 1.74], [0.24, 1.82], [0.16, 1.94], [0.05, 2]], fine(10), WHITE, 0, w + 0.02, 0.6)
  for (const e of [-1, 1]) s.tube([[e * 0.12, 1.86, w + 0.14], [e * 0.4, 1.74, w + 0.12], [e * 0.6, 1.86, w + 0.04], [e * 0.5, 1.96, w + 0.04]], [0.06, 0.07, 0.05, 0.02], WHITE, 5)
}
/** The town's shield on a curled slab, a crown of bronze over it. */
function arms(s: Shape) {
  const w = 1.02, shape: Spot[] = [[-0.12, 1.72], [0.12, 1.72], [0.34, 1.84], [0.3, 2.06], [0.36, 2.3], [0.42, 2.62], [0.5, 2.76], [0.34, 2.86], [0.16, 2.78], [0, 2.82], [-0.16, 2.78], [-0.34, 2.86], [-0.5, 2.76], [-0.42, 2.62], [-0.36, 2.3], [-0.3, 2.06], [-0.34, 1.84]]
  slab(s, shape, 0.8, w, WHITE, false, 'k'); s.lathe([[0.001, 2.12], [0.2, 2.2], [0.25, 2.4], [0.24, 2.64], [0.001, 2.68]], fine(12), WHITE, 0, w, 0.22, [0.5, 1]); for (const e of [-1, 1]) s.tube([[e * 0.14, 1.78, w + 0.02], [e * 0.36, 1.9, w + 0.04], [e * 0.28, 2.04, w + 0.03], [e * 0.2, 1.96, w + 0.04]], 0.04, WHITE, 5)
  crowned(s, 0, 2.3, w - 0.14, 0.92, BRONZE)
}

const lope: Thing = {
  name: 'Lope de Vega', holes: [], lamps: [], room: [{ ...LOPE, r: 3.4 }], posts: [{ ...LOPE, r: 1.75 }],
  build(s, ground) { pedestal(s, ground(LOPE.x, LOPE.z)); s.stand(0, 0, 0) },
  figures: (ground) => {
    const y = ground(LOPE.x, LOPE.z), masks = [0, 1, 2, 3].map((k) => { const a = (k * Math.PI) / 2, [x, z] = at(PLACE[0] + Math.sin(a) * 0.68, PLACE[1] + Math.cos(a) * 0.68); return { name: 'mask' as const, x, y: y + 4.42, z, turn: CHURCH.turn - a, size: 0.62, of: 'marble' as const, lit: true } })
    return [{ name: 'lope', ...LOPE, y: y + TALL, turn: CHURCH.turn, of: 'umber' }, ...masks]
  },
  tours: [[-21.6, 26.4, 0.1]].map(([u, w, turn]) => { const [x, z] = at(u, w); return { x, z, look: CHURCH.turn + turn, room: 4, tour: true } }),
}
const green: Thing = {
  name: 'lawns of the Encarnación', holes: [], lamps: [], room: [], shut: LAWNS.map((line) => line.map(([u, w]) => at(u, w))),
  posts: [...LAWNS.flatMap((line) => fence(line.map(([u, w]) => at(u, w)), 0.3, true)), ...KERBS.flatMap((line) => fence(line.map(([u, w]) => at(u, w)), 0.22))],
  build(s, ground) {
    for (const line of LAWNS) hoops(s, line, ground); for (const line of KERBS) low(s, line, ground, 0.24, 0.2); for (const line of WALLS) low(s, line, ground, 0.34, 0.46, true)
    // Edges of granite across the walk, where it takes a step.
    for (let w = WALK[1] + 0.4; w < WALK[2]; w += 3.4) low(s, [[-2.2, w], [2.2, w]], ground, 0.3, 0.025)
    SHRUBS.forEach(([u, w, r, high], k) => { const [x, z] = at(u, w); s.stand(x, ground(x, z), z, k); shrub(s, r, high, k) }); s.stand(0, 0, 0)
  },
}
const benches: Thing = {
  name: 'benches about Lope de Vega', holes: [], lamps: [], room: BENCHES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.2 } }),
  posts: BENCHES.flatMap(([u, w, turn]) => { const c = Math.cos(turn) * LONG, k = Math.sin(turn) * LONG; return fence([at(u - c, w - k), at(u + c, w + k)], 0.34) }),
  seats: (ground) => BENCHES.flatMap(([u, w, turn]) => row(ground, u, w, turn, LONG * 2, SEAT, { back: -0.06, step: 0.6, of: 'bench', from: CHURCH })),
  build(s, ground) { for (const [u, w, turn] of BENCHES) { const [x, z] = at(u, w); s.stand(x, ground(x, z), z, CHURCH.turn + turn); wooden(s) } s.stand(0, 0, 0) },
}
export const square: Thing[] = [lope, green, benches, ...LANTERNS.map(([x, z, y], i) => lanterns(`lantern ${i + 1} of the Encarnación`, [{ x, z }], y, CHURCH.turn))]
