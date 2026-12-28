/** Water and stone of the Jardines de Sabatini: the great basin with a scroll in each corner and three pillars in a row, a small fountain like a star in every maze, the edges of the beds, and benches of granite. */
import { dice } from '../../core/dice'
import { small } from '../../core/small'
import { grey, rim } from '../debod/square'
import { fall, type Fountain, type Jet } from '../jets'
import { slab, SLAB } from '../oriente/benches'
import { row } from '../oriente/seating'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, BASIN, CUT, GAP, INNER, KEY, KEYS, LEVEL, ORIGIN, OUTER, PARTERRES, PATH, REACH, RIM } from './places'
import { GRANITE, here, PALE } from './stone'

const WHITE = paint([0.6, 0.575, 0.52], 'stone', { rough: 0.78 }), WORN = paint([0.42, 0.405, 0.365], 'stone', { rough: 0.88 }), POOL = paint([0.02, 0.036, 0.03], 'water', { rough: 0.08 }), LEAD = paint([0.06, 0.065, 0.06], 'plain', { rough: 0.5, metal: 0.5 })
/** How high the rim of the basin lies over the sand, and its water. */
export const HIGH = { rim: 0.42, water: 0.25 }
/** The pillars that stand in the water. */
export const PILLARS: Spot[] = [[0, -16.6], [0, 0], [0, 17.4]]
const PILLAR = { half: 0.46, high: 1.22, ball: 2.02 }
/** The small fountains: how far from the middle to the hollows between its eight points and to the points, how high the rim and the water, the bowl over it. */
export const STAR = { hollow: 2.25, point: 2.72, thick: 0.26, rim: 0.46, water: 0.34, bowl: 0.62, over: 1.18, spout: 1.5 }

/** Round the basin, its outside to the right: straight sides, and at every corner a quarter round cut out about the corner itself. */
function outline(half: number, north: number, south: number, r: number): Spot[] {
  const n = 5, arc = (u: number, w: number, from: number): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((i / n) * Math.PI) / 2; return [u + Math.cos(a) * r, w + Math.sin(a) * r] })
  return [...arc(-half, south, -Math.PI / 2), ...arc(half, south, Math.PI), ...arc(half, north, Math.PI / 2), ...arc(-half, north, 0)]
}
/** One step of a pillar: from half so wide at a height to half so wide at another. */
const block = (s: Shape, line: [number, number][], what = PALE) => { for (let i = 0; i + 1 < line.length; i++) for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) { const [[r, y], [q, z]] = [line[i], line[i + 1]]; s.flat([[a * r, y, b * r], [c * r, y, d * r], [c * q, z, d * q], [a * q, z, b * q]], what) } }
function pillar(s: Shape) {
  const { half: h, high, ball } = PILLAR, n = small ? 10 : 20
  block(s, [[h + 0.05, -0.2], [h + 0.05, 0.36], [h, 0.4], [h, high - 0.16], [h + 0.05, high - 0.12], [h + 0.05, high - 0.03], [h + 0.02, high], [0.24, high]], GRANITE)
  s.lathe([[0.24, high], [0.24, high + 0.05], [0.17, high + 0.09], [0.13, high + 0.16], [0.2, high + 0.2], [0.3, high + 0.29], [0.36, high + 0.42], [0.34, high + 0.54], [0.24, high + 0.63], [0.12, high + 0.68], [0.09, high + 0.73], [0.06, ball], [0, ball]], n, GRANITE)
  // Leaves that hold the ball from below, and a spout.
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, p = (r: number, y: number): P3 => [Math.cos(a) * r, high + y, Math.sin(a) * r]; s.tube([p(0.15, 0.19), p(0.31, 0.27), p(0.385, 0.4), p(0.37, 0.5)], [0.05, 0.075, 0.06, 0.012], GRANITE, small ? 4 : 5) }
  s.lathe([[0.022, ball - 0.02], [0.022, ball + 0.05], [0, ball + 0.05]], 6, LEAD)
}
/** A ring of the star, grown by so much. */
const star = (by: number, y: number, n = small ? 4 : 8): P3[] => Array.from({ length: 8 * n }, (_, i): P3 => { const t = (i % n) / n, a = -(i / (8 * n)) * Math.PI * 2 + Math.PI / 8, r = STAR.hollow + by + (STAR.point - STAR.hollow) * Math.pow(Math.abs(2 * t - 1), 1.7); return [Math.cos(a) * r, y, Math.sin(a) * r] })
function fountain(s: Shape) {
  const { thick, rim: high, water, bowl, over, spout } = STAR, n = small ? 14 : 28
  s.skin([star(0.03, -0.1), star(0.03, 0.09), star(0, 0.12), star(0, high - 0.12), star(0.06, high - 0.08), star(0.06, high - 0.015), star(0.04, high), star(-thick, high), star(-thick - 0.02, high - 0.03), star(-thick - 0.02, water - 0.1)], WHITE)
  star(-thick + 0.01, water).forEach((p, i, all) => s.flat([[0, water, 0], p, all[(i + 1) % all.length]], POOL))
  s.lathe([[0.34, 0.2], [0.34, 0.5], [0.27, 0.54], [0.2, 0.6], [0.14, 0.7], [0.19, 0.82], [0.17, 0.92], [0.1, 1], [0.13, 1.04], [0.32, 1.07], [0.52, over - 0.05], [bowl, over + 0.03], [bowl + 0.02, over + 0.07], [bowl - 0.03, over + 0.08], [0.4, over + 0.01], [0.12, over - 0.02], [0.1, spout - 0.12], [0.14, spout - 0.06], [0.05, spout], [0, spout]], n, WHITE).lathe([[bowl - 0.07, over + 0.045], [0, over + 0.045]], n, POOL)
}

/** Long low stones that keep the soil in its bed: along the sides of an oblong. */
function edge(s: Shape, u0: number, w0: number, u1: number, w1: number, r: ReturnType<typeof dice>, sides = 'nesw') {
  const t = 0.13, high = 0.09
  const line = (long: number, put: (a: number, b: number) => [number, number, number, number]) => { const many = Math.max(1, Math.round(long / (small ? 4 : 1.9))); for (let k = 0; k < many; k++) { const [a, b, c, d] = put((k / many) * long + 0.004, ((k + 1) / many) * long - 0.004); s.box(a, -0.05, b, c, high + r.range(-0.012, 0.012), d, grey(r, WORN), 'b') } }
  if (sides.includes('n')) line(u1 - u0, (a, b) => [u0 + a, w0, u0 + b, w0 + t]); if (sides.includes('s')) line(u1 - u0, (a, b) => [u0 + a, w1 - t, u0 + b, w1])
  if (sides.includes('w')) line(w1 - w0 - t * 2, (a, b) => [u0, w0 + t + a, u0 + t, w0 + t + b]); if (sides.includes('e')) line(w1 - w0 - t * 2, (a, b) => [u1 - t, w0 + t + a, u1, w0 + t + b])
}

/** Benches: where, and which way one looks: in the notches of the keys, about the small fountains, along the outer hedge. */
export const BENCHES: [u: number, w: number, turn: number][] = [
  ...KEYS.flatMap(([u, w]): [number, number, number][] => [[u + 0.22, w + KEY.long / 2, Math.PI / 2], [u + KEY.wide - 0.22, w + KEY.long / 2, -Math.PI / 2]]),
  ...PARTERRES.flatMap(([u, w]) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([e, f]): [number, number, number] => [u + e * 3.02, w + f * 3.02, Math.atan2(e, -f)])),
  ...[-17.8, -2.2, 14.6].flatMap((w): [number, number, number][] => [[OUTER.half + 0.62, w, -Math.PI / 2], [-OUTER.half - 0.62, w, Math.PI / 2]]),
]
const across = ([u, w, turn]: readonly [number, number, number]) => fence([-1, 1].map((d) => at(u + Math.cos(turn) * SLAB.long * d, w + Math.sin(turn) * SLAB.long * d)), 0.34)

export const pool: Thing = {
  name: 'basin of the gardens', holes: [], lamps: [],
  posts: [...fence(outline(RIM.half - 0.35, RIM.north + 0.35, RIM.south - 0.35, CUT).map((p) => at(...p)), 0.4, true), ...PARTERRES.flatMap(([u, w]) => fence(Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return at(u + Math.cos(a) * 2.25, w + Math.sin(a) * 2.25) }), 0.4, true)), ...BENCHES.flatMap(across)],
  room: [...BENCHES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.5 } }), ...PARTERRES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 3 } })],
  seats: (ground) => BENCHES.flatMap(([u, w, turn]) => row(ground, u, w, turn, SLAB.long * 2, SLAB.high, { back: 0.12, from: ORIGIN })),
  build(s) {
    const r = dice(1933); here(s, 0, 0, LEVEL)
    rim(s, outline(RIM.half, RIM.north, RIM.south, CUT), outline(BASIN.half, BASIN.north, BASIN.south, BASIN.corner), HIGH.rim, -0.05, 0.1, r, { closed: true, of: WHITE, long: 1.5 })
    // Edges of the beds: about the strip of lilies, the keys and every bed of the mazes.
    for (const e of [1, -1]) {
      const [a, b] = [e * GAP, e * OUTER.half].sort((p, q) => p - q); edge(s, a, OUTER.north, b, OUTER.south, r, e > 0 ? 'nes' : 'nws')
      for (const [n, m] of [[OUTER.north, INNER.north], [INNER.south, OUTER.south]]) edge(s, e > 0 ? GAP : -GAP - 0.13, n, e > 0 ? GAP + 0.13 : -GAP, m, r, 'w')
    }
    for (const [u, w] of KEYS) edge(s, u, w, u + KEY.wide, w + KEY.long, r)
    for (const [u, w] of PARTERRES) for (const e of [1, -1]) for (const f of [1, -1]) {
      const far = e > 0 ? REACH.east : REACH.west, deep = f > 0 ? REACH.south : REACH.north, near = 4.92, [a, b] = [e * near, e * far].sort((p, q) => p - q), [c, d] = [f * PATH, f * deep].sort((p, q) => p - q), [m, n] = [e * PATH, e * near].sort((p, q) => p - q), [k, l] = [f * near, f * deep].sort((p, q) => p - q)
      edge(s, u + a, w + c, u + b, w + d, r, `${e > 0 ? 'e' : 'w'}ns`); edge(s, u + m, w + k, u + n, w + l, r, `${e > 0 ? 'w' : 'e'}${f > 0 ? 's' : 'n'}`)
    }
    for (const [u, w] of PILLARS) { here(s, u, w, LEVEL); pillar(s) }
    for (const [u, w] of PARTERRES) { here(s, u, w, LEVEL); fountain(s) }
    for (const [u, w, turn] of BENCHES) { here(s, u, w, LEVEL, turn); slab(s) }
    s.stand(0, 0, 0)
  },
  jets: () => [
    ...PILLARS.map(([u, w]): Fountain => {
      const [x, z] = at(u, w), top = LEVEL + PILLAR.ball + 0.05, ring = Array.from({ length: small ? 4 : 7 }, (_, i, n = small ? 4 : 7): Jet => { const a = (i / n) * Math.PI * 2 + 0.3; return fall([x + Math.cos(a) * 0.36, LEVEL + PILLAR.high + 0.5, z + Math.sin(a) * 0.36], [x + Math.cos(a) * 0.72, LEVEL + HIGH.water, z + Math.sin(a) * 0.72], 0.16, true) })
      return { x, z, jets: [{ a: [x, top, z], b: [x + 0.12, LEVEL + PILLAR.high + 0.6, z], top: 0.55, share: 0.6 }, { a: [x, top, z], b: [x - 0.1, LEVEL + PILLAR.high + 0.6, z + 0.1], top: 0.42, share: 0.4 }, ...ring] }
    }),
    ...PARTERRES.map(([u, w]): Fountain => {
      const [x, z] = at(u, w), top = LEVEL + STAR.spout, run = small ? 6 : 12
      return { x, z, jets: [{ a: [x, top, z], b: [x + 0.14, LEVEL + STAR.over, z], top: 0.55, share: 0.7 }, ...Array.from({ length: run }, (_, i): Jet => { const a = (i / run) * Math.PI * 2 + Math.sin(i * 5.1) * 0.12, c = Math.cos(a), d = Math.sin(a), o = STAR.bowl + 0.03; return fall([x + c * o, LEVEL + STAR.over + 0.06, z + d * o], [x + c * (o + 0.12), LEVEL + STAR.water, z + d * (o + 0.12)], 0.2, true) })] }
    }),
  ],
}
