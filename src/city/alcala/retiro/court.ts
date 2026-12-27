/** The small square behind the gate of the Retiro: the pool in its bed of flowers, the wall with the arch the water springs in, steps on both sides of it, low walls of brick with hedges behind them, benches of white stone and the lamps along the avenue. */
import { small } from '../../../core/small'
import { fall, type Jet } from '../../jets'
import { BOX, clipped, hedge } from '../../leafy'
import { grown, lid, oblong, run, slab } from '../../espana/mould'
import { low } from '../../cibeles/masonry'
import { HIGH, lantern, post } from '../../oriente/lamps'
import type { P3, Shape } from '../../shape'
import { fence, type Halo, type Spot, type Thing } from '../../thing'
import type { Lamp } from '../../../light/lamps'
import type { Seat } from '../../seats'
import { joints } from '../gate/plan'
import { BED, BENCHES, COURT, HEDGES, LAWNS, PARK, POOL, STEPS, walked } from '../places'
import { BRICK, DARK, GRANITE, inside, IRON, lifted, PEBBLES, SMOOTH, WATER, WHITE, type Ground } from './plan'

/** Places of the square in the frame of the gate, from metres walked in and to the right. */
const flat = (line: readonly Spot[]): Spot[] => line.map(([a, v]) => [v, -a])
const [LEFT, RIGHT] = [COURT.flights[0][1], COURT.flights[1][0]]
/** The wall of water: its front and its back, how high it is over the square, the arch in it. */
const WALL = { front: 30.4, back: 31.65, high: 1.5, coping: 0.24 } as const, ARCH = { at: (LEFT + RIGHT) / 2, half: 1.75, from: 0.28, rise: 0.78 } as const
/** The outline of the pool, its corners towards the gate cut off; how far in the water begins; heights over the ground at its middle. */
const CUT = 0.85, RIM: Spot[] = flat([[POOL.from, -POOL.side + CUT], [POOL.from, POOL.side - CUT], [POOL.from + CUT, POOL.side], [POOL.to, POOL.side], [POOL.to, -POOL.side], [POOL.from + CUT, -POOL.side]])
const KERB = 0.34, EDGE = 0.29, IN = 0.86, LEVEL = 0.1, SPRING = { a: 24.3, v: 0 } as const
const SEAT = 0.45

/** How high the last step before a place lies. */
export function tread(ground: Ground, a: number, v: number) {
  const from = ground(...walked(STEPS[0] - 0.2, v)), to = ground(...walked(40.2, v))
  return from + ((to - from) * STEPS.filter((s) => s <= a).length) / STEPS.length + 0.012
}
function steps(s: Shape, ground: Ground, y: number) {
  const ends = [...STEPS, 40.16]
  for (const [v0, v1] of COURT.flights) for (let i = 0; i < STEPS.length; i++) {
    const [a, b] = [ends[i], ends[i + 1]], on = (k: number, v: number) => (k < 0 ? ground(...walked(STEPS[0] - 0.2, v)) - 0.05 : tread(ground, ends[k] + 0.01, v)) - y, n = 3
    for (let k = 0; k < n; k++) {
      const [p, q] = [v0 + ((v1 - v0) * k) / n, v0 + ((v1 - v0) * (k + 1)) / n], [h0, h1, l0, l1] = [on(i, p), on(i, q), on(i - 1, p), on(i - 1, q)]
      s.flat([[p, l0, -a], [q, l1, -a], [q, h1 - 0.045, -a], [p, h0 - 0.045, -a]], SMOOTH).flat([[p, h0 - 0.045, -a], [q, h1 - 0.045, -a], [q, h1 - 0.045, -a + 0.025], [p, h0 - 0.045, -a + 0.025]].reverse() as unknown as P3[], DARK)
      s.flat([[p, h0 - 0.045, -a + 0.025], [q, h1 - 0.045, -a + 0.025], [q, h1 - 0.008, -a + 0.025], [p, h0 - 0.008, -a + 0.025]], SMOOTH).flat([[p, h0 - 0.008, -a + 0.025], [q, h1 - 0.008, -a + 0.025], [q, h1, -a + 0.01], [p, h0, -a + 0.01]], SMOOTH)
      s.flat([[p, h0, -a + 0.01], [q, h1, -a + 0.01], [q, h1, -b], [p, h0, -b]], SMOOTH)
    }
    // Every step is laid of stones as long as a man, no joint over another.
    if (!small) for (let v = v0 + 0.9 + (i % 3) * 0.55; v < v1 - 0.4; v += 1.75) { const h = on(i, v); s.flat([[v - 0.006, h + 0.003, -a + 0.01], [v + 0.006, h + 0.003, -a + 0.01], [v + 0.006, h + 0.003, -b + 0.01], [v - 0.006, h + 0.003, -b + 0.01]], DARK).flat([[v - 0.006, h - 0.17, -a + 0.0285], [v + 0.006, h - 0.17, -a + 0.0285], [v + 0.006, h, -a + 0.0285], [v - 0.006, h, -a + 0.0285]], DARK) }
  }
  // The grating that catches the rain at their head.
  const [a0, a1] = [40.26, 40.56], [l, r] = [COURT.flights[0][0], COURT.flights[1][1]], up = lifted(ground, y)
  for (let u = l; u < r - 0.1; u += 1) {
    const e = Math.min(u + 1, r), v = Math.max(up(u, -a0), up(u, -a1), up(e, -a0), up(e, -a1)) + 0.012
    s.flat([[u, v, -a0], [e, v, -a0], [e, v, -a1], [u, v, -a1]], DARK)
    if (!small) for (let k = 0; k < 9; k++) { const x = u + ((k + 0.5) / 9) * (e - u); s.flat([[x - 0.032, v + 0.008, -a0], [x + 0.032, v + 0.008, -a0], [x + 0.032, v + 0.008, -a1], [x - 0.032, v + 0.008, -a1]], IRON) }
  }
}

/** The wall between the two flights, and those that run back from it beside the steps. */
function spring(s: Shape, ground: Ground, y: number) {
  const { front, back, high, coping } = WALL, w = -front, top = high - coping, { at: c, half, from, rise } = ARCH, arc = low(c, from, half, rise, small ? 10 : 20)
  slab(s, [[LEFT, -0.4], [c - half, -0.4], ...arc, [c + half, -0.4], [RIGHT, -0.4], [RIGHT, top], [LEFT, top]], -back, w, GRANITE, false, 'k')
  // In the arch the back wall, dark from the water that runs down it.
  s.flat([[c - half, -0.1, -back + 0.12], [c + half, -0.1, -back + 0.12], [c + half, 1.2, -back + 0.12], [c - half, 1.2, -back + 0.12]], DARK)
  if (!small) {
    // The stones of the arch, the courses beside it.
    const r = (half * half + rise * rise) / (2 * rise), m = from + rise - r, wide = Math.asin(half / r), lines: Spot[][] = []
    for (let i = 0; i <= 10; i++) { const a = (i / 5 - 1) * wide; lines.push([[c + Math.sin(a) * r, m + Math.cos(a) * r], [c + Math.sin(a) * (r + 0.36), Math.min(m + Math.cos(a) * (r + 0.36), top)]]) }
    lines.push(low(c, from, half, rise, 20).map(([u, v]): Spot => { const k = (r + 0.36) / r; return [c + (u - c) * k, Math.min(m + (v - m) * k, top)] }))
    for (const [a, b] of [[LEFT, c - 2.35], [c + 2.35, RIGHT]]) for (const v of [0.3, 0.98]) lines.push([[a, v], [b, v]])
    joints(s, lines, w + 0.005, 0.022)
  }
  // A panel of red brick to either side, sunk into a frame.
  for (const e of [-1, 1]) {
    const m = e < 0 ? (LEFT + 0.65 + c - half - 0.95) / 2 : (RIGHT - 0.65 + c + half + 0.95) / 2, h = (e < 0 ? c - half - 0.95 - LEFT - 0.65 : RIGHT - 0.65 - c - half - 0.95) / 2
    s.box(m - h, 0.32, w - 0.05, m + h, 1.1, w + 0.012, BRICK, 'kb'); joints(s, [[[m - h - 0.02, 0.3], [m + h + 0.02, 0.3], [m + h + 0.02, 1.12], [m - h - 0.02, 1.12], [m - h - 0.02, 0.3]]], w + 0.006, 0.03)
  }
  const lay = (line: Spot[]) => { run(s, line, [[0, top], [0.06, top + 0.02], [0.06, high - 0.03], [0.04, high]], SMOOTH); lid(s, grown(line, 0.04), high, SMOOTH) }
  lay(oblong(LEFT, RIGHT, -back, w))
  // Beside the steps: brick on the side of the steps, a slab over it that ends in a block.
  for (const [u0, u1] of [[LEFT, LEFT + 0.5], [RIGHT - 0.5, RIGHT]]) { s.box(u0, -0.4, -40.1, u1, top, -back, BRICK, 'tbf'); lay(oblong(u0, u1, -39.9, -back - 0.06)); s.box(u0 - 0.12, 0.6, -40.75, u1 + 0.12, high + 0.12, -39.9, GRANITE, 'b') }
  // The basin under the arch bulges out over the end of the pool.
  const lip = Array.from({ length: 15 }, (_, i): Spot => { const t = i / 14; return [c - half - 0.12 + (half * 2 + 0.24) * t, w + Math.sin(Math.PI * t) ** 0.7 * 0.42] })
  run(s, lip, [[0, -0.3], [0, 0.2], [0.05, 0.24], [0.05, 0.31], [0.02, 0.33], [-0.2, 0.33], [-0.22, 0.3], [-0.22, 0.1]], SMOOTH, false)
  lid(s, [...lip.map(([u, v]): Spot => [u, v - 0.06]), [c + half, -back + 0.12], [c - half, -back + 0.12]], 0.27, WATER)
  s.tube([[c, high - 0.32, w - 0.1], [c, high - 0.3, w + 0.12], [c, high - 0.34, w + 0.2]], 0.035, IRON, 8)
  for (const e of [-1, 1]) s.tube([[c + e * (half - 0.05), 0.34, w - 0.25], [c + e * (half - 0.16), 0.46, w - 0.24], [c + e * (half - 0.26), 0.5, w - 0.23]], 0.022, IRON, 6)
}

function pool(s: Shape, ground: Ground, y: number) {
  const up = lifted(ground, y), bed = flat(BED)
  run(s, bed, [[0, -0.3], [0, KERB - 0.03], [-0.025, KERB], [-0.3, KERB], [-0.32, KERB - 0.02], [-0.32, -0.05]], SMOOTH, true, up)
  if (!small) for (let i = 0; i < bed.length; i++) { const [a, b] = [bed[i], bed[(i + 1) % bed.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.5)), [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let k = 1; k < n; k++) { const u = a[0] + (b[0] - a[0]) * (k / n), w = a[1] + (b[1] - a[1]) * (k / n), v = up(u, w), at = (o: number, h: number, d: number): P3 => [u + x * d - z * o, v + h, w + z * d + x * o]; s.flat([at(0.004, 0, -0.006), at(0.004, 0, 0.006), at(0.004, KERB - 0.03, 0.006), at(0.004, KERB - 0.03, -0.006)], DARK, true).flat([at(-0.02, KERB + 0.003, -0.006), at(-0.02, KERB + 0.003, 0.006), at(-0.3, KERB + 0.003, 0.006), at(-0.3, KERB + 0.003, -0.006)], DARK, true) } }
  // A low kerb, pebbles between, and the edge of the pool, brick on its inner side.
  run(s, RIM, [[0, -0.3], [0, 0.19], [-0.02, 0.21], [-0.2, 0.21], [-0.22, 0.19], [-0.22, 0.12]], SMOOTH, true, up); run(s, RIM, [[-0.19, 0.15], [-0.43, 0.15]], PEBBLES, true, up)
  run(s, RIM, [[-0.42, 0.12], [-0.42, EDGE - 0.02], [-0.44, EDGE], [-IN + 0.02, EDGE], [-IN, EDGE - 0.02], [-IN, EDGE - 0.12]], SMOOTH, true, up); run(s, RIM, [[-IN - 0.03, EDGE - 0.1], [-IN - 0.03, -0.1]], BRICK, true, up)
  lid(s, grown(RIM, -IN - 0.02), LEVEL, WATER)
}
/** The white stone in the pool the water leaps from. */
function stone(s: Shape) {
  const w = -SPRING.a, o = (h: number) => oblong(-h, h, w - h, w + h)
  run(s, o(0.27), [[0, 0], [0, 0.36], [-0.03, 0.38], [-0.07, 0.38], [-0.07, 0.44], [-0.1, 0.46]], WHITE); lid(s, o(0.17), 0.46, WHITE)
  s.lathe([[0.17, 0.46], [0.15, 0.5], [0.05, 0.62], [0.035, 0.64], [0, 0.64]], 14, WHITE, 0, w)
}

/** Low walls along both sides, brick between blocks of granite; they climb with the steps. */
const SIDES = [-1, 1].map((e) => ({ e, from: 15.12, to: 15.5 }))
function side(s: Shape, ground: Ground, y: number, e: number, from: number, to: number) {
  const parts: [number, number][] = [[1.4, 11], [11, 20.7], [20.7, 30.4], [30.4, 33.5], [33.5, 36.5], [36.5, 40.1]], h = (a: number) => (a < STEPS[0] ? ground(...walked(a, e * 15)) : tread(ground, a, e * 15)) - y
  for (const [a, b] of parts) {
    const n = Math.max(1, Math.round((b - a) / 3.2)), [u0, u1] = e < 0 ? [-to, -from] : [from, to], top = h(b - 0.05) + 0.62
    s.box(u0, h(a) - 0.7, -b, u1, top - 0.12, -a, BRICK, 'tb').box(u0 - 0.03, h(a) - 0.7, -b, u1 + 0.03, h(a) + 0.1, -a, GRANITE, 'b')
    const o = oblong(u0 - 0.05, u1 + 0.05, -b, -a); run(s, o, [[0, top - 0.12], [0.012, top - 0.11], [0.012, top - 0.02], [0, top]], SMOOTH); lid(s, o, top, SMOOTH)
    for (let k = 0; k <= n; k++) { const m = Math.min(Math.max(a + ((b - a) * k) / n, a + 0.22), b - 0.22); s.box(u0 - 0.025, h(a) - 0.7, -m - 0.22, u1 + 0.025, top - 0.12, -m + 0.22, GRANITE, 'tb') }
  }
}
function bench(s: Shape, ground: Ground, y: number, a0: number, a1: number, v: number) {
  const g = ground(...walked((a0 + a1) / 2, v)) - y, o = oblong(v - 0.26, v + 0.26, -a1, -a0)
  run(s, o, [[-0.04, g + SEAT - 0.17], [0, g + SEAT - 0.15], [0, g + SEAT - 0.02], [-0.02, g + SEAT]], WHITE); lid(s, grown(o, -0.02), g + SEAT, WHITE)
  for (const m of [a0 + 0.55, (a0 + a1) / 2, a1 - 0.55]) s.box(v - 0.19, g - 0.2, -m - 0.17, v + 0.19, g + SEAT - 0.16, -m + 0.17, WHITE, 'tb')
}

export const court: Thing = {
  name: 'square of the Retiro', holes: [], lamps: [],
  shut: [BED.map(([a, v]) => walked(a, v)), [[30.2, LEFT], [30.2, RIGHT], [31.8, RIGHT], [31.8, LEFT]].map(([a, v]) => walked(a, v))],
  posts: [
    ...fence(BED.map(([a, v]) => walked(a, v)), 0.3, true), ...fence([walked(30.9, LEFT + 0.25), walked(30.9, RIGHT - 0.25)], 0.4), ...[LEFT + 0.25, RIGHT - 0.25].flatMap((v) => fence([walked(31, v), walked(40.4, v)], 0.28)),
    ...SIDES.flatMap(({ e, from, to }) => fence([walked(1.4, (e * (from + to)) / 2), walked(40, (e * (from + to)) / 2)], 0.24)), ...BENCHES.flatMap(([a, b, v]) => fence([walked(a + 0.2, v), walked(b - 0.2, v)], 0.3)),
  ],
  room: fence([walked(16, 0), walked(40, 0)], 4),
  seats: (ground) => BENCHES.flatMap(([a, b, v]) => { const list: Seat[] = [], n = Math.floor((b - a - 0.5) / 0.68); for (let i = 0; i < n; i++) { const m = (a + b) / 2 + (i - (n - 1) / 2) * 0.68, [x, z] = walked(m, v - Math.sign(v) * 0.06), c = Math.cos(PARK.turn), d = Math.sin(PARK.turn), to = -Math.sign(v); list.push({ x, z, high: ground(x, z) + SEAT, look: Math.atan2(to * c, -to * d), of: 'ledge', with: list, taken: null }) } return list }),
  build(s, ground) {
    let y = inside(s, ground, STEPS[0] - 0.2); steps(s, ground, y); spring(s, ground, y); for (const { e, from, to } of SIDES) side(s, ground, y, e, from, to); for (const [a, b, v] of BENCHES) bench(s, ground, y, a, b, v)
    y = inside(s, ground, (POOL.from + POOL.to) / 2); pool(s, ground, y); stone(s); s.stand(0, 0, 0)
  },
  jets(ground) {
    const at = (a: number, v: number, h: number, from: number): [number, number, number] => { const [x, z] = walked(a, v); return [x, ground(...walked(from, 0)) + h, z] }, pond = (POOL.from + POOL.to) / 2, wall = STEPS[0] - 0.2, jets: Jet[] = [], n = small ? 4 : 11
    for (let i = 0; i < n; i++) { const t = i * 2.4, r = 0.14 + 0.5 * Math.sqrt(i / n); jets.push({ a: at(SPRING.a, 0, 0.64, pond), b: at(SPRING.a + Math.cos(t) * r, Math.sin(t) * r, LEVEL, pond), top: 0.85 - r * 0.5, share: 0.5 }) }
    // From over the arch a thin thread, from its two ends a low bow each.
    for (const d of [-0.012, 0.012]) jets.push(fall(at(WALL.front - 0.2, ARCH.at + d, WALL.high - 0.36, wall), at(WALL.front - 0.27, ARCH.at + d, 0.28, wall), 0.5, true))
    for (const e of [-1, 1]) for (const k of [0, 1]) jets.push({ a: at(WALL.front + 0.23, ARCH.at + e * (ARCH.half - 0.27), 0.5, wall), b: at(WALL.front + 0.2, ARCH.at + e * (0.5 + k * 0.08), 0.28, wall), top: 0.2, share: 0.5 })
    const [x, z] = walked(27, 0); return [{ x, z, jets }]
  },
  leafy(s, ground) {
    const g = (a: number, v: number) => ground(...walked(a, v)), ball = (r: number): [number, number][] => Array.from({ length: small ? 6 : 9 }, (_, i) => { const t = 0.35 + (i / (small ? 5 : 8)) * (Math.PI - 0.35); return [Math.max(Math.sin(t) * r, 0.01), (1 - Math.cos(t)) * r - 0.06 * r] })
    // Hedges behind the walls, laid out in lengths that follow the ground.
    for (const [from, to, v] of HEDGES) { const n = Math.round((to - from) / 4.8); for (let i = 0; i < n; i++) { const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n, m = Math.min(g(a, v), g(b, v)); hedge(s, [walked(a - 0.06, v), walked(b + 0.06, v)], m - 0.05, 1.25, 1.18 + Math.max(g(a, v), g(b, v)) - m, BOX, { step: 0.5 }) } }
    for (const [a, v, r] of [...[19.5, 25].flatMap((a) => [[a, -3.42, 0.3], [a, 3.42, 0.3]]), [29.2, -3.5, 0.42], [29.2, 3.5, 0.42], ...LAWNS.flatMap(([a, b, l, q]) => [a + 0.6, (a + b) / 2, b - 0.6].flatMap((m) => [[m, l + 0.7, 0.62], [m, q - 0.7, 0.62]]))]) clipped(s, ...walked(a, v), g(a, v), ball(r), BOX)
  },
}

/** Black lamps with a crown: two in the square, the others along the avenue. */
export const LAMPS: Spot[] = [[8.4, -14.2], [8.4, 14.2], ...[42.6, 57, 71, 85, 99, 113].flatMap((a): Spot[] => [[a, -6.5], [a, 6]])], stood = LAMPS.map(([a, v]) => walked(a, v)), TONE: Halo['tone'] = [0.62, 0.42, 0.19]
export const lamps = (land: Ground): Thing => ({
  name: 'lamps of the Retiro', holes: [], posts: stood.map(([x, z]) => ({ x, z, r: 0.27 })), room: stood.map(([x, z]) => ({ x, z, r: 1 })),
  lamps: stood.map(([x, z]): Lamp => ({ x, z, high: HIGH + 0.2, power: 0.62, tone: [1, 0.74, 0.44], reach: 20 })),
  halos: stood.map(([x, z]) => ({ x, y: land(x, z) + HIGH + 0.26, z, r: 0.75, tone: TONE })),
  build(s, ground) { for (const [x, z] of stood) { s.stand(x, ground(x, z), z, PARK.turn); post(s, HIGH, 1); lantern(s, 0, HIGH, 0) } s.stand(0, 0, 0) },
})
