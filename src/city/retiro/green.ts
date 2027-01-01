/** What is clipped in the Parterre: edges of box round its borders, tall cones of yew in them, laurels cut like umbrellas about the pools, and the old cypresses that were given the strangest shapes. */
import { small } from '../../core/small'
import type { Town } from '../data'
import { outwards } from '../espana/mould'
import { within } from '../espana/planting'
import { BOX, clipped, hedge, LAUREL, YEW } from '../leafy'
import { paint, type Shape } from '../shape'
import { divided, type Spot, type Thing } from '../thing'
import type { Ground } from './plan'

const BARK = paint([0.13, 0.1, 0.075], 'plain', { rough: 0.95 })
/** An edge of box: how broad and how high. */
const EDGE = 0.42, LOW = 0.44
/** How far the cones stand from the rim of their border, and one from the next; beds smaller than this have none. */
const IN = 0.98, EVERY = 6.3, NEAR = 3.1, LARGE = 110
const CONE = [[0.66, 0], [0.76, 0.22], [0.72, 1.1], [0.6, 2.3], [0.47, 3.16], [0.36, 3.4], [0.18, 3.51], [0.01, 3.53]] as const
/** A laurel: its crown over a bare stem. */
const CROWN = [[0.05, 1.12], [0.85, 1.02], [1.38, 1.14], [1.58, 1.46], [1.53, 1.9], [1.27, 2.34], [0.84, 2.64], [0.34, 2.79], [0.01, 2.81]] as const
const apart = (a: Spot, b: Spot) => Math.hypot(a[0] - b[0], a[1] - b[1])
const area = (line: Spot[]) => line.reduce((t, [x, z], i) => { const [p, q] = line[(i + 1) % line.length]; return t + (x * q - p * z) / 2 }, 0)
/** Inside an outline by so much, whichever way it was drawn. */
const inset = (line: Spot[], by: number): Spot[] => { const o = outwards(line), c = line.map(([x, z], i): Spot => [x + o[i][0] * by, z + o[i][1] * by]); return Math.abs(area(c)) < Math.abs(area(line)) ? c : line.map(([x, z], i) => [x - o[i][0] * by, z - o[i][1] * by]) }

/** Where the cones of a border stand: one at every sharp corner, the others evenly between two of them. */
function cones([rim, lawn]: Spot[][]): Spot[] {
  if (Math.abs(area(rim)) < LARGE) return []
  const line = inset(rim, IN), n = line.length, way = (i: number) => Math.atan2(line[(i + 1) % n][1] - line[i % n][1], line[(i + 1) % n][0] - line[i % n][0]), sharp = line.map((_, i) => Math.abs(Math.sin((way(i) - way(i + n - 1)) / 2)) > 0.3), at: Spot[] = []
  const put = (p: Spot) => { if (at.every((q) => apart(p, q) > NEAR) && within(rim, ...p) > 0.6 && (!lawn || within(lawn, ...p) < -0.4)) at.push(p) }
  line.forEach((p, i) => { if (sharp[i]) put(p) })
  const start = Math.max(sharp.indexOf(true), 0), ring = [...line.slice(start), ...line.slice(0, start), line[start]], edge = [...sharp.slice(start), ...sharp.slice(0, start), true]
  for (let i = 0, from = 0; i < ring.length; i++) if (i && edge[i]) {
    const part = divided(ring.slice(from, i + 1), 0.3), many = Math.round(((part.length - 1) * 0.3) / EVERY); from = i
    for (let k = 1; k < many; k++) put(part[Math.round(((part.length - 1) * k) / many)])
  }
  return at
}
/** The laurels about a pool: how far they stand from its middle, along it and across. */
const ROUND = { long: 13.5, deep: 7.9, many: 14 } as const
const middle = (line: Spot[]): Spot => [0, 1].map((k) => (Math.min(...line.map((p) => p[k])) + Math.max(...line.map((p) => p[k]))) / 2) as Spot
const umbrellas = (pool: Spot[]): Spot[] => { const [x, z] = middle(pool); return Array.from({ length: ROUND.many }, (_, i) => { const a = (i / ROUND.many) * Math.PI * 2; return [x + Math.cos(a) * ROUND.long, z + Math.sin(a) * ROUND.deep] }) }
/** The old cypresses by the cross walk, each a few masses that grew together, most with a smaller one that leans out at the top: where, how wide, from what height up to where. */
const OLD: readonly (readonly [x: number, z: number, r: number, from: number, to: number])[] = [
  [1328.4, 269.4, 1.5, 0.3, 3.1], [1326, 274.4, 1.5, 0.9, 3.4], [1328.6, 275.4, 1.25, 1.7, 4.1], [1328.2, 278.2, 1.9, 0.3, 4.9], [1329.9, 281.4, 1.8, 1.2, 4.2], [1330.1, 284.4, 1.4, 0.4, 3.3],
  [1327.9, 293.1, 1.6, 0.3, 3.9], [1330.2, 295.1, 1.5, 1.4, 4.8], [1329.1, 298, 1.9, 0.4, 4.5], [1329.6, 300.9, 1.6, 1, 3.6], [1325.2, 301.6, 1.6, 0.2, 3],
  [1325.6, 333.2, 1.5, 0.8, 3.2], [1327.6, 335.3, 1.8, 0.3, 4.6], [1329.9, 337.9, 1.8, 1.3, 4.3], [1328.4, 341.2, 1.6, 0.4, 3.8], [1329.9, 344.1, 2.1, 0.3, 5],
  [1330.2, 354.2, 1, 0.9, 3.3], [1330.4, 357.4, 1.2, 0.3, 4], [1329.3, 360.6, 1.4, 1, 3.5], [1327.2, 361.9, 1.1, 0.3, 2.6], [1328.5, 366, 1.9, 0.3, 4.1],
]
const mass = (r: number, from: number, to: number) => { const h = to - from; return [[0.05, from + h * 0.05], [r * 0.7, from], [r * 0.97, from + h * 0.14], [r, from + h * 0.34], [r * 0.82, from + h * 0.52], [r * 0.86, from + h * 0.66], [r * 0.72, from + h * 0.83], [r * 0.4, from + h * 0.96], [0.01, to]] as const }

const stems = (s: Shape, at: readonly (readonly [Spot, number])[], ground: Ground) => { s.stand(0, 0, 0); for (const [[x, z], high] of at) { const y = ground(x, z), a = x * 3.1 + z; s.tube([[x, y - 0.2, z], [x + Math.cos(a) * 0.05, y + high * 0.5, z + Math.sin(a) * 0.05], [x + Math.cos(a) * 0.02, y + high, z]], [0.13, 0.09, 0.11], BARK, small ? 5 : 8) } }

export const green = ({ park }: Town): Thing[] => {
  const tall = park.borders.flatMap(cones), round = park.pools.flatMap(umbrellas), edges = park.borders.flatMap(([rim, ...lawns]) => [inset(rim, EDGE / 2 + 0.04), ...lawns.map((l) => inset(l, -EDGE / 2))])
  return [
    {
      name: 'box and yew of the Parterre', until: 300, holes: [], lamps: [], room: tall.map(([x, z]) => ({ x, z, r: 1.1 })), build() {},
      posts: [...park.borders.flatMap(([rim]) => divided([...inset(rim, 0.3), inset(rim, 0.3)[0]], 1).map(([x, z]) => ({ x, z, r: 0.36 }))), ...tall.map(([x, z]) => ({ x, z, r: 0.8 }))],
      leafy(s, ground) {
        const low = (x: number, z: number) => ground(x, z) - 0.03
        for (const l of edges) hedge(s, l, low, EDGE, LOW, BOX, { closed: true, step: small ? 3 : 1.5 })
        for (const [x, z] of tall) clipped(s, x, z, low(x, z), small ? CONE.filter((_, i) => i !== 2 && i !== 6) : [...CONE], YEW, { n: small ? 9 : 16 })
      },
    },
    {
      name: 'clipped trees of the Parterre', until: 360, holes: [], lamps: [], room: [...round, ...OLD].map(([x, z]) => ({ x, z, r: 1.9 })),
      posts: [...round.map(([x, z]) => ({ x, z, r: 0.95 })), ...OLD.map(([x, z, r]) => ({ x, z, r: r * 0.85 }))],
      build(s, ground) { stems(s, [...round.map((p) => [p, 1.3] as const), ...OLD.map(([x, z, , from]) => [[x, z] as Spot, from + 0.5] as const)], ground) },
      leafy(s, ground) {
        for (const [x, z] of round) clipped(s, x, z, ground(x, z), [...CROWN], LAUREL, { n: small ? 10 : 22, foot: 0.9 })
        OLD.forEach(([x, z, r, from, to], i) => {
          const y = ground(x, z), a = i * 2.4, n = small ? 9 : 20, k = r * 0.86; clipped(s, x, z, y, [...mass(k, from, to)], YEW, { n, deep: 0.78, turn: a, foot: from - 0.1 })
          // Others lean out of it to the sides, one rides on its top.
          if (i % 4 !== 3) clipped(s, x + Math.cos(a) * k * 0.55, z + Math.sin(a) * k * 0.55, y, [...mass(k * 0.56, to - 0.75, to + 0.75 + (i % 3) * 0.35)], YEW, { n, deep: 0.85, turn: a, foot: to - 1.2 })
          if (i % 3 !== 1) clipped(s, x + Math.cos(a + 2.2) * k * 0.72, z + Math.sin(a + 2.2) * k * 0.72, y, [...mass(k * 0.6, from + 0.2, from + 1.7)], YEW, { n, turn: a, foot: from - 0.1 })
        })
      },
    },
  ]
}
