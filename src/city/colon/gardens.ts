/** The gardens over the theatre: lamps in pairs with a bench between them, a long bow of benches before the pool that mirrors the great stones, the mast with the flag, and the small house over the stairs. */
import type { Lamp } from '../../light/lamps'
import { small } from '../../core/small'
import type { Place } from '../crowd'
import { grown, lid, run } from '../espana/mould'
import { glassy, railing } from '../espana/houses/plan'
import { hedge, LAUREL } from '../leafy'
import { row } from '../oriente/seating'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { HOUSE, MAST, MIRROR, POOL } from './places'

type Ground = (x: number, z: number) => number
const CUBE = paint([0.45, 0.44, 0.41], 'stone', { rough: 0.75 }), WOOD = paint([0.24, 0.105, 0.045], 'plain', { rough: 0.55 }), IRON = paint([0.026, 0.028, 0.028], 'plain', { rough: 0.45, metal: 0.4 }), GLASS = paint([1, 0.86, 0.64], 'lamp', { glow: 2.4 })
const RIMMED = paint([0.52, 0.505, 0.465], 'stone', { rough: 0.72 }), ROCK = paint([0.46, 0.335, 0.245], 'stone', { rough: 0.92 }), WHITE = paint([0.72, 0.72, 0.71], 'plain', { rough: 0.35 }), ROOF = paint([0.34, 0.33, 0.31], 'stone', { rough: 0.8 })
/** The lamps, as the street map has them. */
export const LAMPS: Spot[] = [[1091.5, -749.6], [1093, -754.3], [1129.1, -712], [1125.1, -713.4], [1111.3, -718.1], [1106.7, -719.7], [1107.1, -728.5], [1111.7, -730.2], [1129.6, -736.7], [1124.7, -735.7], [1103, -740.2], [1107.6, -741.9], [1142.4, -741.4], [1147.4, -743.2],
  [1120.7, -746.6], [1125.3, -748.3], [1160.5, -748], [1164.7, -749.5], [1138.5, -753], [1143.1, -754.7], [1138.5, -773.8], [1133.8, -774.2], [1164.2, -700.7], [1158.9, -701.8], [1147, -706.5], [1142.2, -708.1]]
/** A bench stands between each two of them. */
export const PAIRS: [Spot, Spot][] = LAMPS.reduce<[Spot, Spot][]>((l, p, i) => (i % 2 ? [...l.slice(0, -1), [l[l.length - 1][0], p]] : [...l, [p, p]]), [])
/** Where the long bow of benches runs, from north to south; it looks at the pool. */
const LINE: Spot[] = [[1180.2, -757], [1184, -745], [1186.3, -730], [1186.3, -714], [1183.4, -698.4], [1180.4, -691]]
export const HIGH = 4.1, SEAT = 0.45
/** The blocks between the benches of the bow, a lamp on each. */
export const BLOCKS: Spot[] = divided(LINE, 7.4)
/** How high the mast is, how long the flag. */
export const FLAG = { high: 50, long: 21 }
/** A lantern of four panes that open upwards, on a slender post. */
function lamp(s: Shape, foot = 0) {
  s.lathe([[0.075, foot], [0.075, foot + 0.6], [0.05, foot + 0.7], [0.04, foot + HIGH - 0.5]], small ? 6 : 10, IRON); s.lathe([[0.04, foot + HIGH - 0.5], [0.13, foot + HIGH - 0.44], [0.13, foot + HIGH - 0.4]], 4, IRON)
  s.lathe([[0.12, foot + HIGH - 0.4], [0.27, foot + HIGH + 0.02]], 4, GLASS); s.lathe([[0.3, foot + HIGH + 0.02], [0.3, foot + HIGH + 0.06], [0.05, foot + HIGH + 0.2], [0, foot + HIGH + 0.2]], 4, IRON)
}
/** A bench of planks with a back, so long, seen from the front. */
function bench(s: Shape, long: number) {
  const h = long / 2, n = Math.max(2, Math.round(long / 1.5) + 1)
  for (let i = 0; i < 4; i++) s.box(-h, SEAT - 0.045, 0.24 - i * 0.12 - 0.05, h, SEAT, 0.24 - i * 0.12 + 0.05, WOOD)
  for (let i = 0; i < 3; i++) { const v = 0.6 + i * 0.13, w = -0.24 - i * 0.035; s.bar([-h, v, w], [h, v, w], 0.035, 0.1, WOOD, [0, 1, -0.28], true) }
  for (let i = 0; i < n; i++) { const u = -h + 0.1 + ((long - 0.2) * i) / (n - 1), p = (line: Spot[]): P3[] => line.map(([w, v]): P3 => [u, v, w]); s.tube(p([[0.22, 0], [0.22, 0.4], [-0.18, 0.4], [-0.32, 0.92]]), 0.022, IRON, 4).tube(p([[-0.18, 0.4], [-0.22, 0]]), 0.022, IRON, 4) }
}
const between = ([a, b]: [Spot, Spot]) => ({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, long: Math.hypot(b[0] - a[0], b[1] - a[1]), turn: Math.atan2(b[1] - a[1], b[0] - a[0]) })
/** The benches between the lamps look at the walk beside them; those of the bow to the east. */
const looks = (b: ReturnType<typeof between>) => ({ ...b, turn: b.z < -740 === b.x < 1130 ? b.turn : b.turn + Math.PI })
export const BENCHES = [...PAIRS.map((p) => { const b = between(p); return looks({ ...b, long: Math.max(b.long - 1.7, 1.6) }) }), ...BLOCKS.slice(0, -1).map((p, i) => { const b = between([p, BLOCKS[i + 1]]); return { ...b, long: b.long - 1.3, turn: b.turn + Math.PI } })]
const POSTED = [...LAMPS.map((p) => ({ p, half: [0.3, 0.3] })), ...BLOCKS.map((p) => ({ p, half: [0.5, 0.42] }))]

/** Great blocks of rough stone on the ground behind the pool: each its middle, half as wide and deep, how high, how far it is turned. */
export const ROCKS: [number, number, number, number, number, number][] = [[1212.4, -757, 3.2, 1.5, 9.4, 0.5], [1217.6, -762.6, 2.4, 1.7, 7.2, -0.3], [1219.6, -753.4, 1.5, 1.4, 5.4, 0.2], [1212.8, -738.6, 1.6, 3.4, 10.6, 0.16], [1217.4, -734.2, 1.5, 2.4, 7.8, -0.2], [1212.6, -721.4, 2.8, 1.4, 8.2, 1.2], [1216.4, -717.2, 1.6, 1.4, 6, 0.4]]
function rock(s: Shape, [x, z, a, b, high, turn]: (typeof ROCKS)[number], y: number, seed: number) {
  s.stand(x, y, z, turn)
  // Hewn, no two of its corners alike, its head cut aslant.
  const off = (i: number) => { const k = Math.sin(seed * 7.13 + i * 3.71) * 1000; return (k - Math.floor(k) - 0.5) * 0.5 }, ring = (v: number, k: number, j: number, tilt = 0): P3[] => ([[-a, b], [a, b], [a, -b], [-a, -b]] as Spot[]).map(([u, w], i): P3 => [u * k + off(i + j * 5), v + (tilt * u) / a, w * k + off(i + j * 5 + 2)])
  const rings = [ring(-0.8, 1, 0), ring(high * 0.36, 0.97, 1), ring(high * 0.7, 0.93, 2), ring(high, 0.86, 3, seed % 2 ? 0.9 : -0.8)]
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; s.flat([rings[j][i], rings[j][k], rings[j + 1][k]], ROCK).flat([rings[j][i], rings[j + 1][k], rings[j + 1][i]], ROCK) }
  s.flat(rings[3].slice(0, 3), ROCK).flat([rings[3][0], rings[3][2], rings[3][3]], ROCK)
}
const POND = [...POOL].reverse(), SHED = [...HOUSE].reverse()
/** Hedges that part the walks from the lawns. */
const HEDGES: Spot[][] = [[[1160, -780.6], [1167.6, -778], [1181.6, -779], [1185, -770.8]], [[1097.6, -713.6], [1099.4, -700]], [[1157.4, -694.4], [1184.6, -685]]].map((l) => divided(l as Spot[], 1.6))
const tone: Lamp['tone'] = [1, 0.84, 0.6]

export const gardens: Thing = {
  name: 'gardens of Colón', holes: [], shut: [POND],
  posts: [...POSTED.map(({ p: [x, z], half }) => ({ x, z, r: half[0] + 0.05 })), ...BENCHES.flatMap(({ x, z, long, turn }) => fence([-1, 1].map((e): Spot => [x + (Math.cos(turn) * long * e) / 2, z + (Math.sin(turn) * long * e) / 2]), 0.34)), ...fence(grown(POND, 0.25), 0.35, true), { x: MAST.x, z: MAST.z, r: 1.7 },
    ...ROCKS.flatMap(([x, z, a, b, , t]) => fence((a > b ? [-a + b, a - b] : [-b + a, b - a]).map((d): Spot => (a > b ? [x + Math.cos(t) * d, z + Math.sin(t) * d] : [x - Math.sin(t) * d, z + Math.cos(t) * d])), Math.min(a, b) + 0.1)), ...HEDGES.flatMap((l) => fence(l, 0.4))],
  room: [...POSTED.map(({ p: [x, z] }) => ({ x, z, r: 1 })), { x: MAST.x, z: MAST.z, r: 2.6 }],
  lamps: [...LAMPS.map(([x, z]) => ({ x, z, high: HIGH, power: 0.62, reach: 13, tone })), ...BLOCKS.map(([x, z]) => ({ x, z, high: HIGH + 0.55, power: 0.62, reach: 13, tone })), { x: MAST.x + 3, z: MAST.z - 3, high: 6, power: 0.5, reach: 14, tone }],
  seats: (ground) => BENCHES.flatMap(({ x, z, long, turn }) => row(ground, 0, 0, 0, long, SEAT, { back: -0.06, step: 0.7, of: 'bench', from: { x, z, turn } })),
  build(s, ground: Ground) {
    LAMPS.forEach(([x, z]) => { s.stand(x, ground(x, z), z, 0.32); s.box(-0.3, -0.3, -0.3, 0.3, 0.5, 0.3, CUBE, 'b'); lamp(s, 0.5) })
    BLOCKS.forEach(([x, z], i) => { const [a, b] = [BLOCKS[Math.max(i - 1, 0)], BLOCKS[Math.min(i + 1, BLOCKS.length - 1)]]; s.stand(x, ground(x, z), z, Math.atan2(b[1] - a[1], b[0] - a[0])); s.box(-0.5, -0.4, -0.42, 0.5, 0.62, 0.42, CUBE, 'b'); lamp(s, 0.62) })
    BENCHES.forEach(({ x, z, long, turn }) => { s.stand(x, ground(x, z), z, turn); bench(s, long) })
    // The mirror of water in its rim.
    s.stand(0, 0, 0); run(s, POND, [[0.5, MIRROR - 2], [0.5, MIRROR + 0.4], [0.46, MIRROR + 0.44], [0.03, MIRROR + 0.44], [0, MIRROR + 0.4], [0, MIRROR - 0.3]], RIMMED)
    ROCKS.forEach((r, i) => rock(s, r, ground(r[0], r[1]), i + 1))
    // The mast on its round foot, a ring where the lines are made fast.
    s.stand(MAST.x, ground(MAST.x, MAST.z), MAST.z)
    s.lathe([[1.6, -0.5], [1.6, 0.42], [1.54, 0.48], [0.62, 0.48], [0.62, 0.7], [0.5, 0.82]], small ? 14 : 28, CUBE); s.lathe([[0.48, 0.5], [0.46, 8], [0.36, 26], [0.22, FLAG.high - 0.2], [0.3, FLAG.high - 0.1], [0.3, FLAG.high + 0.14], [0.12, FLAG.high + 0.3], [0, FLAG.high + 0.3]], small ? 10 : 18, WHITE)
    for (const v of [1.6, FLAG.high - 15.4]) s.lathe([[0.4, v], [0.56, v + 0.04], [0.56, v + 0.16], [0.4, v + 0.2]], small ? 10 : 18, IRON)
    // The small house: glass between posts under a flat roof, a railing round the edge of it.
    const at = SHED.map(([x, z]) => ground(x, z)), y = Math.min(...at); s.stand(0, y, 0)
    run(s, SHED, [[-0.24, -0.5], [-0.24, 0.45], [-0.3, 0.5]], ROOF); const inner = grown(SHED, -0.3); glassy(s, divided([...inner, inner[0]], 2.1), 0.45, 3.1, 0.62, IRON, [0.75])
    lid(s, SHED, 3.1, ROOF, true); run(s, SHED, [[-0.4, 3.1], [0.5, 3.1], [0.56, 3.16], [0.56, 3.56], [0.5, 3.62], [-0.5, 3.62]], RIMMED); lid(s, SHED, 3.6, ROOF); railing(s, [...grown(SHED, 0.1), grown(SHED, 0.1)[0]], 3.62, 0.95, 0.3)
    s.stand(0, 0, 0)
  },
  leafy(s, ground) { for (const l of HEDGES) hedge(s, l, ground, 0.62, 0.7, LAUREL) },
  flags: (ground) => [{ x: MAST.x, y: ground(MAST.x, MAST.z) + FLAG.high - 0.5, z: MAST.z, way: [-0.42, -0.9], long: FLAG.long }],
  // One tells the others about the flag, another, over the street, about Columbus.
  tours: ([[1168.4, -727.8, 1.7, 11], [1052, -757.6, 5.3, 7]] as const).map(([x, z, look, room]): Place => ({ x, z, look, room, tour: true })),
}
