/** The Plaza de las Cortes: Cervantes on his pedestal, the long bed with its hedge and the step of granite one sits on, cubes of granite along both kerbs, lamps, benches, and those who are shown the place. */
import { small } from '../../core/small'
import type { Place } from '../crowd'
import { grown, lid, oblong, run } from '../espana/mould'
import { BOX, hedge } from '../leafy'
import { lettered } from '../letters'
import { HIGH, LONG, slab, SLAB, wooden } from '../oriente/benches'
import type { Figure } from '../oriente/figures'
import { candelabra, lanterns } from '../oriente/lamps'
import { row } from '../oriente/seating'
import type { Seat } from '../seats'
import { paint, type Shape } from '../shape'
import { divided, fence, turned, type Spot, type Thing } from '../thing'
import { at, BED, CERVANTES, HEDGE, ORIGIN } from './places'
import { BASE } from './plan'

type Ground = (x: number, z: number) => number
type Line = (readonly [number, number])[]
const STONE = paint([0.42, 0.4, 0.37], 'stone', { rough: 0.78 }), EDGE = paint([0.47, 0.45, 0.415], 'stone', { rough: 0.74 }), BRONZE = paint([0.115, 0.165, 0.128], 'plain', { rough: 0.6, metal: 0.35 }), RIM = paint([0.075, 0.11, 0.085], 'plain', { rough: 0.55, metal: 0.4 })
const GRANITE = paint([0.37, 0.36, 0.34], 'stone', { rough: 0.8 }), JOINT = paint([0.11, 0.107, 0.1], 'plain', { rough: 0.95 }), SOIL = paint([0.07, 0.052, 0.036], 'plain', { rough: 1 })

/** He looks over the street at the house, a little to its right. */
export const LOOKS = Math.PI + 0.44
/** The rings of steps, [how far they reach, how high]; on the second four blocks as high as the third, between the ways up, half as wide as BLOCKS says; and the heights of the pedestal: its block, the foot of its die, the band of flutes, the cornice, the stone under his feet. */
export const RINGS = [[3.1, 0.24], [2.62, 0.46], [2.18, 0.68]] as const, BLOCKS = 0.52, UP = { block: 1.36, die: 1.7, flutes: 3.46, cornice: 3.8, top: 4.5 } as const
const DIE = 0.7, [CX, CZ] = at(...CERVANTES), TURN = ORIGIN.turn + LOOKS
const ring = (r: number, n = small ? 24 : 48): Spot[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r] })
const square = (half: number) => oblong(-half, half, -half, half)

function pedestal(s: Shape, low: number) {
  s.stand(CX, low, CZ, TURN)
  let y = -0.6
  for (const [r, top] of RINGS) { run(s, ring(r), [[0, y], [0, top - 0.02], [-0.02, top]], STONE); lid(s, ring(r - 0.02), top, STONE); y = top - 0.01 }
  for (let i = 0; i < 4; i++) {
    const [from, to] = [(i + 0.5) * (Math.PI / 2) - BLOCKS, (i + 0.5) * (Math.PI / 2) + BLOCKS], n = small ? 6 : 12, bow = (r: number): Spot[] => Array.from({ length: n + 1 }, (_, k) => { const a = from + ((to - from) * k) / n; return [Math.sin(a) * r, Math.cos(a) * r] })
    const edge = [...bow(RINGS[1][0]), ...bow(RINGS[2][0] - 0.03).reverse()]; run(s, edge, [[0, RINGS[1][1] - 0.03], [0, RINGS[2][1] - 0.02], [-0.02, RINGS[2][1]]], STONE); lid(s, grown(edge, -0.02), RINGS[2][1], STONE)
  }
  const form = (half: number, line: Line, what = STONE) => run(s, square(half), line, what)
  form(0.98, [[0, y], [0, UP.block - 0.02], [-0.02, UP.block]]); lid(s, square(0.96), UP.block, STONE)
  form(0.88, [[0, UP.block], [0, 1.5], [-0.04, 1.53], [-0.06, 1.6], [-0.14, 1.66], [DIE - 0.88, UP.die]], EDGE); form(DIE, [[0, UP.die], [0, 3.36]])
  // Under the band of flutes a ledge, above it the cornice, and the stone he stands on.
  form(DIE, [[0, 3.36], [0.05, 3.38], [0.06, 3.43], [0, UP.flutes]], EDGE); form(DIE - 0.06, [[0, UP.flutes - 0.01], [0, UP.cornice]]); lid(s, square(DIE), UP.flutes, EDGE)
  form(DIE, [[-0.06, UP.cornice - 0.04], [0, UP.cornice - 0.02], [0.03, UP.cornice + 0.05], [0.16, UP.cornice + 0.15], [0.2, UP.cornice + 0.17], [0.23, UP.cornice + 0.18], [0.24, UP.cornice + 0.28], [0.18, UP.cornice + 0.33]], EDGE); lid(s, square(DIE + 0.18), UP.cornice + 0.33, STONE)
  form(0.56, [[0, UP.cornice + 0.32], [0, UP.top - 0.14], [-0.08, UP.top]], STONE); lid(s, square(0.48), UP.top, STONE)
  for (let side = 0; side < 4; side++) {
    s.stand(CX, low, CZ, TURN + (side * Math.PI) / 2)
    // Flutes: between ribs that are closed above and below.
    const n = 9, wide = (DIE * 2 - 0.06) / n; for (let i = 0; i <= n; i++) { const u = -DIE + 0.03 + i * wide; s.box(u - 0.024, UP.flutes, DIE - 0.07, u + 0.024, UP.cornice - 0.02, DIE - 0.004, EDGE, 'ktb') }
    // A sunk field with a plate of bronze: his name in front, scenes from his book on both sides.
    const [w, v0, v1] = [DIE, 1.86, 3.22], h = 0.5
    for (const [a, b, c, d] of [[-h, v0, h, v0 + 0.05], [-h, v1 - 0.05, h, v1], [-h, v0 + 0.05, -h + 0.05, v1 - 0.05], [h - 0.05, v0 + 0.05, h, v1 - 0.05]]) s.box(a, b, w, c, d, w + 0.022, EDGE, 'k')
    s.box(-0.43, v0 + 0.07, w, 0.43, v1 - 0.07, w + 0.012, BRONZE, 'k')
    if (side % 2) for (const [a, b, c, d] of [[-0.43, v0 + 0.07, 0.43, v0 + 0.11], [-0.43, 2.53, 0.43, 2.57], [-0.43, v1 - 0.11, 0.43, v1 - 0.07]]) s.box(a, b, w, c, d, w + 0.045, RIM, 'k')
    else for (const [x, v] of [[-0.38, v0 + 0.13], [0.38, v0 + 0.13], [-0.38, v1 - 0.13], [0.38, v1 - 0.13]]) s.box(x - 0.02, v - 0.02, w + 0.01, x + 0.02, v + 0.02, w + 0.03, RIM, 'k')
    if (!side && !small) for (const [text, v] of [['MICHAELI DE CERVANTES', 3], ['SAAVEDRA', 2.87], ['HISPANIAE SCRIPTORUM', 2.74], ['PRINCIPI', 2.61], ['ANNO', 2.36], ['M D CCC XXXV', 2.23]] as const) lettered(s, text, 0, v, w + 0.012, 0.042, 0.006)
  }
  s.stand(0, 0, 0)
}

const monument: Thing = {
  name: 'Cervantes in the Plaza de las Cortes', holes: [], lamps: [], room: [{ x: CX, z: CZ, r: 5 }],
  posts: fence(ring(2.75, 14).map(([u, w]): Spot => [CX + u, CZ + w]), 0.4, true), shut: [ring(3.1, 14).map(([u, w]): Spot => [CX + u, CZ + w])],
  seats: (ground) => { const list: Seat[] = [], y = ground(CX, CZ); for (let i = 0; i < 12; i++) { const a = Math.PI - TURN + (Math.floor(i / 3) + 0.5) * (Math.PI / 2) + ((i % 3) - 1) * 0.31, [x, z] = [CX + Math.sin(a) * 2.44, CZ - Math.cos(a) * 2.44]; list.push({ x, z, high: y + RINGS[2][1], look: a, of: 'ledge', with: list, taken: null }) } return list },
  build: (s, ground) => pedestal(s, ground(CX, CZ)),
  figures: (ground) => {
    const y = ground(CX, CZ), out: Figure[] = [{ name: 'cervantes_b', x: CX, y: y + UP.top + 0.17, z: CZ, turn: TURN, of: 'patina', lit: 'ledge' }]
    for (const side of [1, 3]) for (const [i, v] of [1.98, 2.59].entries()) { const turn = TURN + (side * Math.PI) / 2; out.push({ name: (side + i) % 4 > 1 ? 'relief_a' : 'relief_b', x: CX - Math.sin(turn) * (DIE + 0.012), y: y + v, z: CZ + Math.cos(turn) * (DIE + 0.012), turn, size: 0.52, of: 'verdigris' }) }
    return out
  },
}

/** The wall about the bed, how high; outside a step to sit on: how far it reaches from the middle, and how high. */
export const WALL = { off: BED + 0.12, high: 0.5 } as const, STEP = { off: 1.34, high: 0.37 } as const
const LINE = divided(HEDGE.map(([u, w]) => at(u, w)), 1.5)
/** To the right as one walks along the bed: into the square. */
const beside = (i: number, off: number): Spot => { const [a, b] = [LINE[Math.max(i - 1, 0)], LINE[Math.min(i + 1, LINE.length - 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [LINE[i][0] - ((b[1] - a[1]) / l) * off, LINE[i][1] + ((b[0] - a[0]) / l) * off] }
const bed: Thing = {
  name: 'hedge of the Plaza de las Cortes', holes: [], lamps: [], room: LINE.map(([x, z]) => ({ x, z, r: 2.2 })),
  posts: [...fence(LINE, 0.72), ...fence(LINE.map((_, i) => beside(i, -1)), 0.34)], shut: [[...LINE.map((_, i) => beside(i, -STEP.off)), ...LINE.map((_, i) => beside(i, WALL.off)).reverse()]],
  seats: (ground) => LINE.slice(1).flatMap((_, k) => {
    const [a, b] = [beside(k, -1.12), beside(k + 1, -1.12)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), look = Math.atan2(b[1] - a[1], b[0] - a[0]), list: Seat[] = []
    for (const t of l > 1.1 ? [0.26, 0.74] : [0.5]) { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; list.push({ x, z, high: ground(x, z) + STEP.high, look, of: 'ledge', with: list, taken: null }) }
    return list
  }),
  build(s, ground) {
    const low = LINE.map(([x, z]) => ground(x, z)), { off, high } = WALL, inner = off - 0.13
    s.stand(0, 0, 0)
    s.drawn(LINE, low, [[off, -0.5], [off, high - 0.02], [off - 0.02, high], [inner, high], [inner, high - 0.08]], GRANITE).drawn(LINE, low, [[inner, high - 0.08], [-inner, high - 0.08]], SOIL)
    s.drawn(LINE, low, [[-inner, high - 0.08], [-inner, high], [0.02 - off, high], [-off, high - 0.02], [-off, STEP.high], [0.02 - STEP.off, STEP.high], [-STEP.off, STEP.high - 0.02], [-STEP.off, -0.6]], GRANITE)
    LINE.forEach(([x, z], i) => {
      const [a, b] = [LINE[Math.max(i - 1, 0)], LINE[Math.min(i + 1, LINE.length - 1)]]; s.stand(x, low[i], z, Math.atan2(b[1] - a[1], b[0] - a[0]))
      if (i && i + 1 < LINE.length) s.box(-0.005, -0.3, -STEP.off - 0.0015, 0.005, STEP.high + 0.0015, -off, JOINT, 'bk').box(-0.005, STEP.high, -off - 0.0015, 0.005, high + 0.0015, 0.13 - off, JOINT, 'b').box(-0.005, -0.3, off - 0.1, 0.005, high + 0.0015, off + 0.0015, JOINT, 'bk')
      else s.box(-0.06, -0.6, -STEP.off, 0.06, STEP.high, -off, GRANITE, 'b').box(-0.06, -0.6, -off, 0.06, high, off, GRANITE, 'b')
    })
    s.stand(0, 0, 0)
  },
  leafy(s, ground) { hedge(s, LINE, (x, z) => ground(x, z) + WALL.high - 0.12, 0.98, 0.92, BOX) },
}

/** Along the kerbs before the house and before the square. */
export const CUBES: Spot[] = [...Array.from({ length: 17 }, (_, i): Spot => [-20.6 + i * 2.6, 11.2 + (-20.6 + i * 2.6) * 0.022]), ...Array.from({ length: 27 }, (_, i): Spot => [-19.4 + i * 2.6, 20.25 + (-19.4 + i * 2.6) * 0.018])]
const cubes: Thing = {
  name: 'cubes of the Plaza de las Cortes', holes: [], lamps: [], posts: CUBES.map((c) => { const [x, z] = at(...c); return { x, z, r: 0.27 } }), room: CUBES.map((c) => { const [x, z] = at(...c); return { x, z, r: 1.4 } }),
  build(s, ground) { for (const c of CUBES) { const [x, z] = at(...c); s.stand(x, ground(x, z), z, ORIGIN.turn); run(s, square(0.22), [[0, -0.2], [0, 0.4], [-0.03, 0.43]], GRANITE); lid(s, grown(square(0.22), -0.03), 0.43, GRANITE) } s.stand(0, 0, 0) },
}

/** Benches: of stone, one sits on both sides; of wood, they look at a place. */
export const STONES: Spot[] = [[-6, 24.8], [4.6, 24.6], [13.4, 24.4], [21.4, 24.2]], WOODEN: [number, number, Spot][] = [[23.6, 31.4, CERVANTES], [24.8, 39.2, CERVANTES], [36.8, 40.2, CERVANTES], [40.6, 31.8, CERVANTES], [11.4, 40.6, [5, 60]], [3, 47, [20, 40]], [12.8, 54.6, [30, 40]]]
const facing = ([u, w, [a, b]]: [number, number, Spot]) => Math.atan2(u - a, b - w)
const across = (u: number, w: number, turn: number, long: number) => fence([-1, 1].map((d): Spot => at(u + Math.cos(turn) * long * d, w + Math.sin(turn) * long * d)), 0.34)
const benches: Thing = {
  name: 'benches of the Plaza de las Cortes', holes: [], lamps: [],
  posts: [...STONES.flatMap(([u, w]) => across(u, w, 0, SLAB.long)), ...WOODEN.flatMap((b) => across(b[0], b[1], facing(b), LONG))], room: [...STONES, ...WOODEN].map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.4 } }),
  seats: (ground) => [...STONES.flatMap(([u, w]) => row(ground, u, w, 0, SLAB.long * 2, SLAB.high, { back: 0.16, both: true, from: ORIGIN })), ...WOODEN.flatMap((b) => row(ground, b[0], b[1], facing(b), LONG * 2, HIGH, { back: -0.06, step: 0.6, of: 'bench', from: ORIGIN }))],
  build(s, ground: Ground) {
    for (const [u, w] of STONES) { const [x, z] = at(u, w); s.stand(x, ground(x, z), z, ORIGIN.turn); slab(s) }
    for (const b of WOODEN) { const [x, z] = at(b[0], b[1]); s.stand(x, ground(x, z), z, ORIGIN.turn + facing(b)); wooden(s) }
    s.stand(0, 0, 0)
  },
}

/** The land falls to the east, more gently before the western wing: how high it lies about the square, for the glow of the lamps. */
export const slope = (u: number, w: number) => BASE - 1.6 - 0.0455 * u - 0.000228 * u * u - Math.max(w - 30, 0) * 0.011 * (u < 30 ? 1 : 0.2) + (w < 15 && u < 0 ? 0.0008 * u * u : 0)
export const LAMPS: Spot[] = [[-24.5, 9.9], [-13.4, 10.2], [13.4, 10.6], [24.5, 10.8], [-9.6, 25.6], [9, 24.9], [3.4, 33.2], [18.6, 37.4], [28.4, 42.4], [-4.2, 42.2], [18.8, 46.4], [9.6, 46.6], [3.4, 53.6]], GREAT: Spot[] = [[24.4, 27.6], [42.4, 28.4]]
const places = ([u, w]: Spot) => { const [x, z] = at(u, w); return [{ x, z }] }
const lamps = [...LAMPS.map((p, i) => lanterns(`lantern ${i + 1} of the Plaza de las Cortes`, places(p), slope(...p), ORIGIN.turn)), ...GREAT.map((p, i) => candelabra(`candelabrum ${i + 1} of the Plaza de las Cortes`, places(p), slope(...p)))]

/** Before the steps, and beside Cervantes: where the one who speaks stands, which way they look (0: at the house, a quarter to the east), and how many there are with them. */
const TOURS: [number, number, number, number][] = [[-3.6, 8.2, Math.PI / 2, 10], [27, 34, -Math.PI / 2, 12]]
const tours = TOURS.map(([u, w, turn, room]): Place => { const [x, z] = turned(ORIGIN, u, w); return { x, z, look: turn + ORIGIN.turn, room, tour: true } })

export const plaza: Thing[] = [{ ...monument, tours }, bed, cubes, benches, ...lamps]
