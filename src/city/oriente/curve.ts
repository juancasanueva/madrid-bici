/** The curve before the opera: beds of flowers and of lawn between slabs, a kerb and a low hedge on the side of the garden, round posts of stone on the other, and beds of box with rings before the ramps of the car park. */
import { dice } from '../../core/dice'
import { BOX, clipped, cone, hedge, leaf } from '../leafy'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { divided, fence, turned, type Spot, type Thing } from '../thing'
import { inset, round } from './garden'
import { at, ORIGIN } from './places'

/** Middles of the beds from north to south, and how far their long side is turned. The same as BEDS and TURF in tools/city/oriente.py. */
export type Plot = [u: number, w: number, turn: number]
export const FLOWERS: Plot[] = [[56.4, -12.4, 1.354], [57.2, -7.45, 1.441], [57.6, -2.5, 1.527], [57.6, 2.5, 1.614], [57.2, 7.45, 1.7], [56.4, 12.4, 1.787]]
export const NORTH: Plot[] = [[44.4, -43.4, 1.571], [45, -39.5, 1.5], [46.9, -35.2, 1.07], [49.5, -30.6, 1.07], [51.9, -25.9, 1.13], [54.2, -20.9, 1.13]]
export const SOUTH: Plot[] = [[53.8, 20.7, 1.99], [51.8, 25.5, 2.0], [49.4, 30.2, 2.07], [46.5, 34.9, 2.12], [44.8, 39.4, 1.64], [44.3, 43.1, 1.571]]
/** The beds with rings of box. */
export const RINGS: Spot[][] = [
  [[56.7, -19.3], [64.6, -21], [64.9, -23], [62.9, -31.2], [58.4, -30.9], [60, -26.6], [56.5, -23]], [[56.4, 19.6], [64.6, 21.9], [61.1, 32.4], [58.6, 31.4], [60, 26.3], [56.4, 24.7]],
  [[43.6, -46], [47.6, -46], [47.6, -49.5], [46, -52.3], [44.3, -53.6], [43.2, -53]], [[42.9, 45.6], [47.2, 45.6], [47, 49], [46, 51.5], [43.6, 53.4], [42.9, 52.5]],
]
/** Half a bed long and deep; from the middle of the beds to the kerb, to the low hedge inside it, and to the stone posts. */
const HALF = { long: 2, deep: 1.32 }, KERB = 2.75, HEDGE = 3.35, POSTS = 2.35, END = 1.6

const STONE = paint([0.5, 0.485, 0.445], 'stone', { rough: 0.78 }), CARVED = paint([0.55, 0.52, 0.45], 'stone', { rough: 0.74 }), HOOPS = paint([0.022, 0.03, 0.026], 'plain', { rough: 0.5, metal: 0.45 }), LOW = leaf([0.07, 0.115, 0.034], 0.7)

/** The line through the middles of a row of beds, drawn out at both ends, moved away from the monument by so many metres. */
export function beside(row: Plot[], off: number, more = HALF.long + 0.2): Spot[] {
  const [a, z] = [row[0], row[row.length - 1]], line: Spot[] = [[a[0] - Math.cos(a[2]) * more, a[1] - Math.sin(a[2]) * more], ...row.map(([u, w]): Spot => [u, w]), [z[0] + Math.cos(z[2]) * more, z[1] + Math.sin(z[2]) * more]]
  return round(line, 4).map(([u, w], i, all) => { const p = all[Math.max(i - 1, 0)], q = all[Math.min(i + 1, all.length - 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: Spot = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; return [u + n[0] * off, w + n[1] * off] })
}
/** Where the stone posts stand: at the ends of a row and between two beds. */
export function posts(row: Plot[]): Spot[] {
  const line = beside(row, POSTS), nearest = (u: number, w: number) => line.reduce((a, b) => (Math.hypot(b[0] - u, b[1] - w) < Math.hypot(a[0] - u, a[1] - w) ? b : a))
  return [line[0], ...row.slice(1).map((b, i) => nearest((b[0] + row[i][0]) / 2 + 2, (b[1] + row[i][1]) / 2)), line[line.length - 1]]
}

/** Circles that fill a bed, the largest first. */
export function circles(edge: Spot[], most = 6): [number, number, number][] {
  const us = edge.map((p) => p[0]), ws = edge.map((p) => p[1]), out: [number, number, number][] = []
  const deep = (u: number, w: number) => {
    let inside = false, near = 1e9
    edge.forEach(([a, b], i) => { const [c, d] = edge[(i + 1) % edge.length], t = Math.min(Math.max(((u - a) * (c - a) + (w - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0), 1); near = Math.min(near, Math.hypot(a + (c - a) * t - u, b + (d - b) * t - w)); if (b > w !== d > w && u < ((c - a) * (w - b)) / (d - b) + a) inside = !inside })
    return inside ? near : -near
  }
  while (out.length < most) {
    let best: [number, number, number] = [0, 0, 0]
    for (let u = Math.min(...us); u < Math.max(...us); u += 0.2) for (let w = Math.min(...ws); w < Math.max(...ws); w += 0.2) { const r = Math.min(deep(u, w) - 0.85, 1.35, ...out.map(([a, b, c]) => Math.hypot(a - u, b - w) - c - 0.62)); if (r > best[2]) best = [u, w, r] }
    if (best[2] < 0.42) break
    out.push(best)
  }
  return out
}

/** Pansies, yellow and violet, in drifts over low leaves. */
const PANSIES: Paint[] = [[0.75, 0.5, 0.03], [0.78, 0.6, 0.12], [0.15, 0.05, 0.28], [0.27, 0.1, 0.4], [0.7, 0.68, 0.6]].map((tone) => paint(tone, 'plain', { rough: 0.75 })), EYE = paint([0.09, 0.03, 0.06], 'plain', { rough: 0.8 })
function flowers(s: Shape, plot: Plot, k: number, ground: (x: number, z: number) => number, many: number) {
  const r = dice(90 + k), c = Math.cos(plot[2]), d = Math.sin(plot[2]), low = ground(...at(plot[0], plot[1]))
  for (let i = 0; i < many; i++) {
    const a = r.range(-HALF.long + 0.1, HALF.long - 0.1), b = r.range(-HALF.deep + 0.1, HALF.deep - 0.1), [x, z] = at(plot[0] + a * c - b * d, plot[1] + a * d + b * c)
    // One colour rules in every drift.
    const drift = Math.sin(a * 1.3 + k * 2.1) + Math.sin(b * 2.3 + k) * 0.7, of = PANSIES[r.chance(0.1) ? 4 : drift + r.range(-0.7, 0.7) > 0 ? (r.chance(0.7) ? 0 : 1) : r.chance(0.6) ? 2 : 3]
    const size = r.range(0.024, 0.036), lean = r.range(0, Math.PI * 2), tip = r.range(0.15, 0.75), y = low + r.range(0.14, 0.2), nx = Math.cos(lean) * Math.sin(tip), nz = Math.sin(lean) * Math.sin(tip), ny = Math.cos(tip)
    const p = (t: number, q: number, up: number): P3 => { const e = Math.cos(t) * q, f = Math.sin(t) * q; return [x + e + nx * up, y - (nx * e + nz * f) / ny + up * ny, z + f + nz * up] }
    s.stand(0, 0, 0).flat([0, 1, 2, 3, 4].map((j) => p(-(j / 5) * Math.PI * 2 + lean, size, 0)), of).flat([0, 1, 2].map((j) => p(-(j / 3) * Math.PI * 2 + lean, size * 0.4, 0.004)), EYE)
  }
}

/** A post of stone as high as a table and more: a square foot, a shaft, a ring of leaves and a round cap with ribs. */
function post(s: Shape) {
  s.box(-0.27, -0.2, -0.27, 0.27, 0.14, 0.27, CARVED, 'b')
  s.lathe([[0.25, 0.14], [0.25, 0.19], [0.21, 0.22], [0.185, 0.26], [0.175, 0.62], [0.17, 0.7], [0.2, 0.72], [0.2, 0.75], [0.175, 0.77]], 20, CARVED)
  const ribs = (r: number, v: number, out: number): P3[] => Array.from({ length: 56 }, (_, i) => { const a = (i / 56) * Math.PI * 2, d = r + out * Math.abs(Math.sin((i / 4) * Math.PI)); return [Math.cos(a) * d, v, -Math.sin(a) * d] })
  s.skin([ribs(0.165, 0.77, 0), ribs(0.18, 0.8, 0.012), ribs(0.205, 0.87, 0.018), ribs(0.225, 0.93, 0.012), ribs(0.225, 0.945, 0)], CARVED)
  s.lathe([[0.24, 0.945], [0.25, 0.965], [0.24, 0.99], [0.21, 1.0]], 20, CARVED)
  s.skin([ribs(0.2, 1.0, 0.006), ribs(0.185, 1.045, 0.014), ribs(0.13, 1.085, 0.012), ribs(0.05, 1.105, 0.004)], CARVED).lathe([[0.055, 1.1], [0.045, 1.125], [0, 1.135]], 8, CARVED)
}
/** Low hoops of iron, one through the other. */
function hoops(s: Shape, edge: Spot[], ground: (x: number, z: number) => number) {
  edge.forEach((a, k) => {
    const b = edge[(k + 1) % edge.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 0.26)), [x, z] = at(...a)
    s.stand(x, ground(x, z), z, ORIGIN.turn + Math.atan2(b[1] - a[1], b[0] - a[0]))
    for (let i = 0; i < n; i++) { const m = ((i + 0.5) * long) / n; s.tube([0, 1, 2, 3, 4, 5, 6].map((j): P3 => { const t = Math.PI * (1 - j / 6); return j === 0 || j === 6 ? [m + Math.cos(t) * 0.19, 0, 0] : [m + Math.cos(t) * 0.19, 0.2 + Math.sin(t) * 0.19, 0] }), 0.0075, HOOPS, 4) }
  })
}

const ROWS = [NORTH, FLOWERS, SOUTH], map = (line: Spot[]) => line.map(([u, w]) => at(u, w)), STANDS = ROWS.flatMap((r) => posts(r))

export const curve: Thing = {
  name: 'curve', holes: [], lamps: [],
  posts: [...ROWS.flatMap((r) => fence(map(divided(beside(r, -(KERB + HEDGE) / 2, END), 1.5)), 0.5)), ...STANDS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 0.27 } }), ...RINGS.flatMap((edge) => fence(map([...edge, edge[0]]), 0.35))],
  shut: RINGS.map(map),
  room: ROWS.flatMap((r) => r.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 2.6 } })),
  build(s, ground) {
    s.stand(0, 0, 0)
    for (const r of ROWS) {
      const line = map(beside(r, -KERB, END)), low = line.map(([x, z]) => ground(x, z))
      s.drawn(line, low, [[-0.26, -0.2], [-0.26, 0.14], [-0.23, 0.17], [0.23, 0.17], [0.26, 0.14], [0.26, -0.2]], STONE)
      for (const i of [0, line.length - 1]) { const j = i ? i - 1 : 1, turn = Math.atan2(line[i][1] - line[j][1], line[i][0] - line[j][0]); s.stand(line[i][0], low[i], line[i][1], turn).box(-0.02, -0.2, -0.26, 0.012, 0.165, 0.26, STONE, 'b') }
      s.stand(0, 0, 0)
    }
    for (const [u, w] of STANDS) { const [x, z] = turned(ORIGIN, u, w); s.stand(x, ground(x, z), z, ORIGIN.turn + Math.atan2(w, u)); post(s) }
    for (const edge of RINGS) hoops(s, edge, ground)
    s.stand(0, 0, 0)
  },
  leafy(s, ground) {
    for (const r of ROWS) { const line = map(beside(r, -HEDGE, END)); hedge(s, line, ground(...line[0]), 0.55, 0.5, BOX) }
    for (const edge of RINGS) {
      const low = ground(...at(...edge[0]))
      hedge(s, map(inset(edge, 0.42)), low, 0.5, 0.44, BOX, { closed: true })
      for (const [u, w, r] of circles(edge)) {
        hedge(s, map(Array.from({ length: 16 }, (_, i): Spot => { const a = (i / 16) * Math.PI * 2; return [u + Math.cos(a) * r, w + Math.sin(a) * r] })), low, 0.42, 0.42, BOX, { closed: true, step: 0.3 })
        const [x, z] = at(u, w)
        if (r > 0.75) clipped(s, x, z, low, cone(0.34, 0.8), BOX)
      }
    }
    // Low leaves under the flowers.
    for (const [u, w, t] of FLOWERS) hedge(s, map([-1, 1].map((d): Spot => [u + Math.cos(t) * (HALF.long - 0.1) * d, w + Math.sin(t) * (HALF.long - 0.1) * d])), ground(...at(u, w)), HALF.deep * 2 - 0.1, 0.13, LOW, { step: 0.4 })
  },
}
export const pansies = (many: number): Thing => ({ name: 'pansies', holes: [], posts: [], room: [], lamps: [], build(s, ground) { FLOWERS.forEach((p, k) => flowers(s, p, k, ground, many)) } })
