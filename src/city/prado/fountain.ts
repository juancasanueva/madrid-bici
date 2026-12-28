/** The fountain of Neptune: a wide low pool, two drums of stone in it, the lower with a fringe of ribs under its lip, and in the upper one the carved water with the god on his shell, two sea horses and dolphins, between two tall jets. */
import { small } from '../../core/small'
import { run } from '../espana/mould'
import { fall, type Jet } from '../jets'
import type { Figure } from '../oriente/figures'
import { paint, type P3 } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { about, FOUNTAIN, KERBED, RIM } from './places'

type Ground = (x: number, z: number) => number
const STONE = paint([0.5, 0.475, 0.425], 'stone', { rough: 0.7, shade: 0.14 }), WORN = paint([0.4, 0.35, 0.275], 'stone', { rough: 0.6, shade: 0.24 }), GAP = paint([0.05, 0.048, 0.043], 'plain', { rough: 0.9 }), IRON = paint([0.035, 0.04, 0.04], 'plain', { rough: 0.45, metal: 0.55 })
const SHALLOW = paint([0.175, 0.225, 0.195], 'water', { rough: 0.06 }), GREEN = paint([0.07, 0.14, 0.11], 'water', { rough: 0.06 })
/** How high the water stands in the pool, in the lower drum and in the upper one, over the foot of the fountain. */
export const LEVEL = { pool: 0.27, lower: 1.42, upper: 2.42 } as const
/** The two drums, to the outside of their lips. */
export const DRUMS = [11.86, 10.24] as const
/** Where the god stands, over the upper water. */
export const GOD = { w: -2.4, v: 2.07, size: 1 } as const
const TALL = 1.5, AT = { a: { u: -1.36, w: 0.95, turn: -0.13 }, b: { u: 1.26, w: 0.85, turn: 0.1 } } as const
const round = (r: number, n: number, from = 0, to = Math.PI * 2): Spot[] => Array.from({ length: n }, (_, i): Spot => { const a = from + ((to - from) * i) / (to - from > 6.28 ? n : n - 1); return [Math.sin(a) * r, Math.cos(a) * r] })
/** Water lies level and the ground does not: a little over the middle height of the ground round it. */
export const footing = (ground: Ground) => { let y = 0; for (let i = 0; i < 24; i++) y += ground(...about(RIM + 1, i * 15)) / 24; return y + 0.16 }

/** What stands on the upper water: how far to the right and to the front of its middle, how high over it. */
const GROUP: { name: Figure['name']; u?: number; w: number; v: number; turn?: number; size?: number; of: Figure['of'] }[] = [
  { name: 'seawater', w: -0.3, v: 0, of: 'weathered' }, { name: 'conch', w: GOD.w, v: 0, of: 'weathered' }, { name: 'neptune', w: GOD.w, v: GOD.v, of: 'marble' },
  { name: 'seahorse_a', ...AT.a, v: 0.27, of: 'marble' }, { name: 'seahorse_b', ...AT.b, v: 0.27, of: 'marble' },
  ...[1, -1].map((e) => ({ name: 'paddle' as const, u: e * 1.4, w: GOD.w - 0.12, v: 1.12, turn: (-e * Math.PI) / 2, of: 'weathered' as const })),
]
/** A place in the frame of the god as he was shaped, on the fountain. */
const his = (x: number, y: number, z: number): P3 => [x * TALL, LEVEL.upper + GOD.v + y * TALL, GOD.w + z * TALL]

export const fountain: Thing = {
  name: 'fountain of Neptune', holes: [], posts: fence(round(RIM - 0.3, 100).map(([u, w]) => turned(FOUNTAIN, u, w)), 0.55, true), room: [{ x: FOUNTAIN.x, z: FOUNTAIN.z, r: KERBED }],
  shut: [round(KERBED - 0.1, 40).map(([u, w]) => turned(FOUNTAIN, u, w))],
  // White lamps with a breath of blue in the water, under both falls and about the god.
  lamps: [
    ...([[2.9, 1.4], [-2.9, 1.4], [2.7, -2.9], [-2.7, -2.9], [0, 5.2]] as const).map(([u, w]) => ({ u, w, high: 3, power: 1, reach: 11 })),
    ...round(13.4, 10).map(([u, w]) => ({ u, w, high: 0.8, power: 0.6, reach: 6.5 })),
  ].map(({ u, w, ...lamp }) => { const [x, z] = turned(FOUNTAIN, u, w); return { x, z, ...lamp, tone: [0.74, 0.86, 1] as [number, number, number] } }),
  build(s, ground) {
    const y = footing(ground), n = small ? 60 : 128, [low, high] = DRUMS
    s.stand(FOUNTAIN.x, y, FOUNTAIN.z, FOUNTAIN.turn)
    // The pool: a low rim of slabs, worn round.
    s.lathe([[RIM, -0.8], [RIM, 0.22], [17.46, 0.3], [17.38, 0.34], [16.9, 0.34], [16.82, 0.31], [16.78, 0.24], [16.78, 0.08]], n, STONE)
    s.lathe([[16.8, LEVEL.pool], [11.2, LEVEL.pool]], n, SHALLOW)
    // The lower drum: a wall of large stones on a plinth, its lip a bulge over a fringe of ribs.
    s.lathe([[11.46, 0], [11.46, 0.42], [11.42, 0.46], [11.28, 0.48], [11.28, 1.2]], n, STONE)
    const joints = small ? 0 : 44
    for (let i = 0; i < joints; i++) { const a = (i / joints) * Math.PI * 2, c = Math.sin(a), d = Math.cos(a), h = 0.006; s.flat(([[-h, 0.5], [h, 0.5], [h, 1.12], [-h, 1.12]] as const).map(([t, v]): P3 => [c * 11.285 + d * t, v, d * 11.285 - c * t]), GAP, true) }
    s.lathe([[11.28, 1.16], [low - 0.24, 1.16], [low - 0.24, 1.34], [low - 0.1, 1.355], [low - 0.02, 1.4], [low, 1.46], [low - 0.04, 1.52], [low - 0.15, 1.55], [low - 0.62, 1.55], [low - 0.68, 1.52], [low - 0.7, 1.3]], n, STONE)
    s.lathe([[low - 0.68, LEVEL.lower], [9.5, LEVEL.lower]], n, SHALLOW)
    const ribs = small ? 200 : 400, half = (Math.PI / ribs) * 0.62
    for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2, at = (d: number, r: number, v: number): P3 => [Math.sin(a + d) * r, v, Math.cos(a + d) * r], way = (d: number): P3 => [Math.sin(a + d), 0, Math.cos(a + d)], r = low - 0.22
      const k = [s.corner(at(-half, r, 1.08), way(-1), WORN), s.corner(at(0, r + 0.13, 1.1), way(0), WORN), s.corner(at(half, r, 1.08), way(1), WORN), s.corner(at(-half, r, 1.36), way(-1), WORN), s.corner(at(0, r + 0.16, 1.37), way(0), WORN), s.corner(at(half, r, 1.36), way(1), WORN)]
      s.idx.push(k[0], k[1], k[4], k[0], k[4], k[3], k[1], k[2], k[5], k[1], k[5], k[4])
    }
    // The upper one: great blocks, hollowed under a thick lip, a finger's breadth between two of them.
    s.lathe([[high - 0.3, 1.3], [high - 0.3, 2.36]], n, GAP)
    const blocks = 32
    for (let i = 0; i < blocks; i++) {
      const a = (i / blocks) * Math.PI * 2, line = round(high - 0.34, small ? 3 : 5, a + 0.0004, a + (Math.PI * 2) / blocks - 0.0004)
      run(s, line, [[0.2, 1.2], [0.2, 1.52], [0.13, 1.56], [0.08, 1.7], [0.07, 1.88], [0.11, 2.02], [0.2, 2.12], [0.29, 2.17], [0.335, 2.24], [0.34, 2.36], [0.31, 2.45], [0.22, 2.49], [-0.2, 2.49], [-0.28, 2.46], [-0.3, 2.3]], STONE, false)
    }
    s.lathe([[high - 0.6, LEVEL.upper], [0, LEVEL.upper]], n, GREEN)
    // The trident of iron: a long shaft slantwise through his left hand, three points with barbs.
    const foot = his(0.2, -0.03, 0.4), top = his(0.42, 2.3, -0.22), on = (t: number): P3 => [foot[0] + (top[0] - foot[0]) * t, foot[1] + (top[1] - foot[1]) * t, foot[2] + (top[2] - foot[2]) * t], half2 = 0.21
    s.tube([foot, on(0.5), on(0.985)], 0.028, IRON, small ? 5 : 8)
    const cross = on(0.87)
    s.tube([[cross[0] - half2, cross[1], cross[2]], cross, [cross[0] + half2, cross[1], cross[2]]], 0.026, IRON, 6)
    for (const e of [-1, 0, 1]) {
      const at = (t: number, side = 0): P3 => { const q = on(t); return [q[0] + e * half2 + side, q[1], q[2]] }
      if (e) s.tube([at(0.87), at(0.915), at(0.965)], 0.022, IRON, 6)
      const tip = e ? 0.985 : 1
      s.flat([at(tip - 0.026, -0.06), at(tip - 0.018), at(tip - 0.026, 0.06), at(tip + 0.016)], IRON, true).flat([at(tip - 0.026, -0.06), at(tip + 0.016), at(tip - 0.026, 0.06), at(tip - 0.018)], IRON, true)
    }
  },
  figures(ground) {
    const y = footing(ground) + LEVEL.upper
    return GROUP.map(({ name, u = 0, w, v, turn = 0, size, of }): Figure => { const [x, z] = turned(FOUNTAIN, u, w); return { name, x, y: y + v, z, turn: FOUNTAIN.turn + turn, size, of, lit: true } })
  },
  jets(ground) {
    const y = footing(ground), at = (u: number, w: number, v: number): [number, number, number] => { const [x, z] = turned(FOUNTAIN, u, w); return [x, y + v, z] }, jets: Jet[] = [], { pool, lower, upper } = LEVEL, [low, high] = DRUMS
    // Two tall ones on either side of the god, white at their foot.
    for (const e of [-1, 1]) {
      const n = small ? 5 : 16, u = e * 6.25, w = 0.15
      for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.1 + 0.55 * Math.sqrt(i / n); jets.push({ a: at(u + Math.sin(a) * 0.05, w + Math.cos(a) * 0.05, upper), b: at(u + Math.sin(a) * r, w + Math.cos(a) * r, upper), top: 7 - (i / n) * 3 }) }
      for (let i = 0; i < (small ? 5 : 12); i++) { const a = i * 2.4 + 1; jets.push({ a: at(u + Math.sin(a) * 0.2, w + Math.cos(a) * 0.2, upper), b: at(u + Math.sin(a) * 0.8, w + Math.cos(a) * 0.8, upper), top: 0.5 + (i % 3) * 0.18, share: 0.5 }) }
    }
    // The horses blow fans of water out of their nostrils: one to its side, one ahead.
    const fan = small ? 4 : 9
    for (const [from, way] of [[AT.a, -0.73], [AT.b, 0.24]] as const) for (let i = 0; i < fan; i++) {
      const t = (i + 0.5) / fan - 0.5, u = from.u + Math.sin(way) * 0.62, w = from.w + 1.08 + Math.cos(way) * 0.62, a = way + t * 0.62, far = 2.7 - 2.2 * t * t
      jets.push({ a: at(u, w, upper + 1.72), b: at(u + Math.sin(a) * far, w + Math.cos(a) * far, upper), top: 1.25 - Math.abs(t) * 0.6, share: 0.45, fine: i % 2 > 0 })
    }
    // The dolphin fills the basin behind, and that runs over into the drum.
    const [mu, mv, mw] = his(0.09, 0.09, -0.78)
    for (let i = 0; i < (small ? 2 : 4); i++) jets.push({ a: at(mu, mw, mv), b: at((i - 1.5) * 0.09, GOD.w - 1.62 - i * 0.04, upper + 1.4), top: 0.12, share: 0.5 })
    for (let i = 0; i < (small ? 5 : 11); i++) { const a = ((i + 0.5) / (small ? 5 : 11) - 0.5) * 2.5, on = (r: number, v: number) => at(Math.sin(a) * r * 1.06, GOD.w - 1.38 - Math.cos(a) * r, upper + v); jets.push(fall(on(0.67, 1.42), on(0.8, 0), 0.32, true)) }
    // Over the lips of both drums, in a sheet with drops about it.
    const over = small ? 16 : 40, lips = [[high + 0.03, high + 0.24, upper + 0.07, lower], [low + 0.02, low + 0.25, lower + 0.12, pool]]
    for (let i = 0; i < over; i++) for (const [r, to, v, down] of lips) { const a = ((i + (r > 11 ? 0.5 : 0)) / over) * Math.PI * 2, on = (q: number, h: number) => at(Math.sin(a) * q, Math.cos(a) * q, h); jets.push({ ...fall(on(r, v), on(to, down), small ? 0.25 : 0.4, true), wide: ((Math.PI * 2 * r) / over) * 1.04 }) }
    return [{ x: FOUNTAIN.x, z: FOUNTAIN.z, jets, sheets: lips.map(([r, to, v, foot]) => ({ r, to, y: y + v, foot: y + foot })) }]
  },
}
