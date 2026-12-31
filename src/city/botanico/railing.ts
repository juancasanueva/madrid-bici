/** What goes round the garden: iron between pillars of granite on a low wall along the promenade and towards the Prado Museum, with stone benches before it; a plain railing on the street behind the pavilion; a rendered wall along the gardens of the houses. */
import { small } from '../../core/small'
import { band, scrolls } from '../armeria/iron'
import { grown, lid, oblong, run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { paint, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { axes } from './places'
import { END, GRANITE, IRON, SMOOTH, WORN, type Garden, type Ground } from './plan'

/** Half of the royal gate with its wings, half of the Puerta de Murillo, and where their middles are. */
export const ROYAL = { u: -86.4, w: 0.65, half: 6 } as const, MURILLO = { u: -37.85, w: -153.95, half: 9.55, deep: 4.1 } as const
/** From one pillar to the next; half a pillar, how high; the low wall, the iron on it. */
const BAY = 4.3, HALF = 0.31, HIGH = 3.02, WALL = 0.78, TOP = 2.6, BAR = small ? 0.31 : 0.152
const RENDER = lit(paint([0.5, 0.42, 0.31], 'plain', { rough: 0.92 }))

type Kind = 'fine' | 'plain' | 'wall'
export interface Side { a: Spot; b: Spot; kind: Kind }
const mix = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** The sides of the garden, each from left to right as one sees it from the street; the gates are left out. */
export function around(rim: Spot[]): Side[] {
  return rim.flatMap((a, i): Side[] => {
    let b = rim[(i + 1) % rim.length]
    if (a[1] > END && b[1] > END) return []
    if (b[1] > END) b = mix(a, b, (END - a[1]) / (b[1] - a[1]))
    if (a[1] > END) a = mix(a, b, (END - a[1]) / (b[1] - a[1]))
    const [u0, w0] = axes(...a), [u1, w1] = axes(...b), u = (u0 + u1) / 2, w = (w0 + w1) / 2, long = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (Math.hypot(u - MURILLO.u, w - MURILLO.w) < 3 && long < 22 || long < 0.5) return []
    const kind: Kind = u < -80 || w < -150 && u < 22 ? 'fine' : u > 170 || u > 150 && w > 0 ? 'plain' : 'wall'
    // The royal gate parts the long side along the promenade.
    if (u < -80 && long > 60) { const t = (q: number) => (q - w0) / (w1 - w0); return [{ a, b: mix(a, b, t(ROYAL.w - ROYAL.half)), kind }, { a: mix(a, b, t(ROYAL.w + ROYAL.half)), b, kind }] }
    return [{ a, b, kind }]
  })
}

/** A pillar on a foot, with a moulded head and a flat block on it. */
function pillar(s: Shape, u: number, half = HALF) {
  const line = oblong(u - half, u + half, -half, half)
  run(s, line, [[0.05, -0.6], [0.05, 0.62], [0.02, 0.68], [0, 0.7], [0, HIGH - 0.46]], GRANITE)
  run(s, line, [[0, HIGH - 0.46], [0.025, HIGH - 0.44], [0.025, HIGH - 0.4], [0, HIGH - 0.39], [0, HIGH - 0.27], [0.04, HIGH - 0.25], [0.085, HIGH - 0.18], [0.1, HIGH - 0.16], [0.1, HIGH - 0.1], [0.02, HIGH - 0.09], [0.02, HIGH]], SMOOTH)
  lid(s, grown(line, 0.1), HIGH - 0.1, SMOOTH); lid(s, grown(line, 0.02), HIGH, SMOOTH)
}
/** How the bars stand between two pillars, and where the lowest rail runs. */
const barred = (a: number, b: number) => { const n = Math.max(2, Math.round((b - a) / BAR)); return { n, step: (b - a) / n, foot: WALL + 0.07 } }
/** Iron from pillar to pillar. */
function iron(s: Shape, a: number, b: number, rich: boolean) {
  const { n, step, foot } = barred(a, b)
  for (const v of rich ? [foot, foot + 0.34, TOP - 0.24, TOP] : [foot, TOP - 0.1]) s.box(a, v - 0.021, -0.026, b, v + 0.021, 0.026, IRON, 'lr')
  for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * step; s.box(u - 0.0125, WALL, -0.0125, u + 0.0125, TOP + (rich ? 0 : 0.12), 0.0125, IRON, 'tb') }
}
/** Between its rails: a band of scrolls, and curls over the topmost. */
function curls(s: Shape, a: number, b: number) {
  const { n, step, foot } = barred(a, b)
  for (let i = 0; i + 2 <= n; i += 2) {
    const c = a + (i + 1) * step
    scrolls(s, c, foot + 0.02, step, 0.3, 0.014, IRON, i % 4 === 2, 0.017)
    // Two horns that curl away from each other.
    for (const e of [-1, 1]) band(s, (small ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((t) => { const k = Math.PI * (1.5 - 1.55 * t), r = 0.075 * (1 - t * 0.35); return [c + e * (0.012 + 0.06 + Math.cos(k) * r), TOP + 0.13 + Math.sin(k) * r + t * 0.03] as const }), 0, 0.016, IRON)
  }
}
/** A bench of one block on two feet, its edge worn round. */
function bench(s: Shape, c: number) {
  for (const e of [-1, 1]) s.box(c + e * 0.95 - 0.2, -0.4, 0.42, c + e * 0.95 + 0.2, 0.3, 0.8, WORN, 'tb')
  const line = oblong(c - 1.3, c + 1.3, 0.34, 0.88); run(s, line, [[-0.05, 0.29], [-0.01, 0.3], [0, 0.33], [0, 0.4], [-0.02, 0.43], [-0.05, 0.445]], SMOOTH); lid(s, grown(line, -0.05), 0.445, SMOOTH); lid(s, grown(line, -0.05), 0.29, WORN, true)
}

const long = ({ a, b }: Side) => Math.hypot(b[0] - a[0], b[1] - a[1]), many = (one: Side) => Math.max(1, Math.round(long(one) / BAY))
/** Bays with a bench: every second one along the promenade. */
const benched = (one: Side, i: number) => one.kind === 'fine' && axes(...one.a)[0] < -80 && axes(...one.b)[0] < -80 && i % 2 === 1 && i + 1 < many(one)

/** How long a side is, its way, and how high the pavement lies before it. */
function lying({ a, b }: Side, ground: Ground) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l
  return { l, dx, dz, turn: Math.atan2(dz, dx), street: (d: number) => ground(a[0] + dx * d - dz * 0.7, a[1] + dz * d + dx * 0.7) }
}
/** From pillar to pillar: where each bay begins, how high it stands and how long it is. */
function bays(one: Side, ground: Ground, put: (x: number, y: number, z: number, turn: number, long: number, i: number) => void) {
  const { l, dx, dz, turn, street } = lying(one, ground), n = many(one), q = l / n
  for (let i = 0; i < n; i++) { const p = q * i; put(one.a[0] + dx * p, Math.max(street(p + 0.1), street(p + q - 0.1)), one.a[1] + dz * p, turn, q, i) }
}
function side(s: Shape, one: Side, ground: Ground) {
  const { a, kind } = one, { l, dx, dz, turn, street } = lying(one, ground)
  if (kind === 'wall') {
    // Rendered, with a slab on top; it steps down with the slope.
    const n = Math.max(1, Math.round(l / 9))
    for (let i = 0; i < n; i++) {
      const p = (l * i) / n, q = (l * (i + 1)) / n; s.stand(a[0] + dx * p, Math.max(street(p + 0.1), street(q - 0.1)), a[1] + dz * p, turn)
      s.box(0, -1.4, -0.16, q - p, 2.5, 0.16, RENDER, 'tb').box(-0.02, 2.5, -0.23, q - p + 0.02, 2.6, 0.23, SMOOTH, '').box(0, -1.4, 0.16, q - p, 0.45, 0.2, GRANITE, 'kb').box(0, -1.4, -0.2, q - p, 0.45, -0.16, GRANITE, 'fb')
    }
    return
  }
  const n = many(one), rich = kind === 'fine'
  for (let i = 0; i <= n; i++) {
    const p = (l * i) / n; s.stand(a[0] + dx * p, street(Math.min(Math.max(p, 0.2), l - 0.2)), a[1] + dz * p, turn); pillar(s, 0)
  }
  bays(one, ground, (x, y, z, turn, q, i) => {
    s.stand(x, y, z, turn)
    s.box(HALF, -0.9, -0.2, q - HALF, WALL - 0.1, 0.2, GRANITE, 'lrtb'); s.box(HALF, WALL - 0.1, -0.24, q - HALF, WALL, 0.24, SMOOTH, 'lr')
    iron(s, HALF, q - HALF, rich)
    if (benched(one, i)) bench(s, q / 2)
  })
}

/** What is bent on the railing, by itself: too fine to be seen from far off. */
export const scrollwork = ({ rim }: Garden): Thing => ({
  name: 'scrolls on the railing of the botanical garden', holes: [], lamps: [], posts: [], room: [], until: 110,
  build(s, ground) {
    for (const one of around(rim)) if (one.kind === 'fine') bays(one, ground, (x, y, z, turn, q) => { s.stand(x, y, z, turn); curls(s, HALF, q - HALF) })
    s.stand(0, 0, 0)
  },
})
export const railing = ({ rim }: Garden): Thing => {
  const all = around(rim), seats = all.flatMap((one) => Array.from({ length: many(one) }, (_, i) => i).filter((i) => benched(one, i)).map((i) => { const l = long(one), n = many(one), dx = (one.b[0] - one.a[0]) / l, dz = (one.b[1] - one.a[1]) / l, at = (d: number, out: number): Spot => [one.a[0] + dx * d - dz * out, one.a[1] + dz * d + dx * out], c = (l * (i + 0.5)) / n; return { at, c, look: [-dz, dx] as Spot } }))
  return {
    name: 'railing of the botanical garden', holes: [], lamps: [],
    posts: [...all.flatMap(({ a, b }) => fence([a, b], 0.4)), ...seats.flatMap(({ at, c }) => divided([at(c - 1.05, 0.6), at(c + 1.05, 0.6)], 0.5).map(([x, z]) => ({ x, z, r: 0.3 })))],
    room: all.flatMap(({ a, b }) => fence([a, b], 0.9)),
    seats: (ground) => seats.flatMap(({ at, c, look }) => { const list: import('../seats').Seat[] = []; for (const d of [-0.7, 0, 0.7]) { const [x, z] = at(c + d, 0.62), [p, q] = at(c + d, 1.1); list.push({ x, z, high: ground(p, q) + 0.445, look: Math.atan2(look[0], -look[1]), of: 'ledge', with: list, taken: null }) } return list }),
    build(s, ground) { for (const one of all) side(s, one, ground); s.stand(0, 0, 0) },
  }
}
