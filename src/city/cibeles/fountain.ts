/** The fountain of Cybele: a wide low pool, two drums of stone in it, the lower with a fringe of ribs under its lip, and in the upper one the rock with the chariot of the goddess, her lions and two children, between two tall jets. */
import { small } from '../../core/small'
import { fall, type Jet } from '../jets'
import type { Figure } from '../oriente/figures'
import { paint, type P3 } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { run } from '../espana/mould'
import { about, FOUNTAIN, STEPS } from './places'

type Ground = (x: number, z: number) => number
const STONE = paint([0.52, 0.505, 0.465], 'stone', { rough: 0.7, shade: 0.12 }), WORN = paint([0.46, 0.44, 0.395], 'stone', { rough: 0.6, shade: 0.2 }), GAP = paint([0.05, 0.05, 0.046], 'plain', { rough: 0.9 }), KERB = paint([0.42, 0.41, 0.385], 'stone', { rough: 0.8 })
const SHALLOW = paint([0.17, 0.215, 0.185], 'water', { rough: 0.06 }), GREEN = paint([0.055, 0.12, 0.085], 'water', { rough: 0.06 }), IRON = paint([0.03, 0.036, 0.032], 'plain', { rough: 0.5, metal: 0.4 })
/** How high the water stands in the pool, in the lower drum and in the upper one, over the foot of the fountain. */
export const LEVEL = { pool: 0.26, lower: 0.93, upper: 1.9 } as const
/** The rock over the upper water, the deck of the chariot over the rock. */
const ROCK = 1.06, DECK = 1.8
const round = (r: number, n: number, from = 0, to = Math.PI * 2): Spot[] => Array.from({ length: n }, (_, i): Spot => { const a = from + ((to - from) * i) / (to - from > 6.28 ? n : n - 1); return [Math.sin(a) * r, Math.cos(a) * r] })
/** Water lies level and the ground does not: a little over the middle height of the pavement round it. */
export const footing = (ground: Ground) => { let y = 0; for (let i = 0; i < 24; i++) y += ground(...about(16.9, i * 15)) / 24; return y + 0.1 }

/** What stands on the rock: how far to the right and to the front of its middle, how high over the upper water. */
const GROUP: { name: Figure['name']; u?: number; w: number; v: number; turn?: number; size?: number; of: Figure['of'] }[] = [
  { name: 'mound', w: 0, v: 0, of: 'rock' }, { name: 'car', w: 0, v: ROCK, of: 'weathered' }, { name: 'cybele', w: -1.4, v: ROCK + DECK, of: 'white' }, { name: 'putti', w: -3.68, v: ROCK - 0.1, turn: Math.PI, of: 'marble' },
  { name: 'strider_a', u: 0.72, w: 3.72, v: ROCK - 0.06, turn: -0.09, of: 'honey' }, { name: 'strider_b', u: -0.72, w: 3.5, v: ROCK - 0.06, turn: 0.09, of: 'honey' },
  ...([[-0.55, 0.95, 1, 0.86], [1.62, 0.62, 0.65, 0.84]] as const).flatMap(([w, v, size, out]) => [1, -1].map((e) => ({ name: 'wheel' as const, u: e * out, w, v: ROCK + v, turn: (-e * Math.PI) / 2, size, of: 'weathered' as const }))),
]

export const fountain: Thing = {
  name: 'fountain of Cybele', holes: [], posts: fence(round(16.05, 90).map(([u, w]) => turned(FOUNTAIN, u, w)), 0.55, true), room: [{ x: FOUNTAIN.x, z: FOUNTAIN.z, r: 17.5 }],
  shut: [round(16.7, 32).map(([u, w]) => turned(FOUNTAIN, u, w))],
  lamps: ([[3.4, 2.8, 1.1], [-3.4, 2.8, 1.1], [3.4, -2.6, 1.1], [-3.4, -2.6, 1.1], [0, 13.2, 0.5], [0, -13.2, 0.5], [13.2, 0, 0.5], [-13.2, 0, 0.5]] as const).map(([u, w, power]) => { const [x, z] = turned(FOUNTAIN, u, w); return { x, z, high: power > 1 ? 2.4 : 0.7, power, tone: [1, 0.93, 0.8], reach: power > 1 ? 11 : 6 } }),
  build(s, ground) {
    const y = footing(ground), n = small ? 56 : 120
    s.stand(FOUNTAIN.x, y, FOUNTAIN.z, FOUNTAIN.turn)
    // The pool: a low rim of slabs, worn round.
    s.lathe([[15.24, -0.7], [15.24, 0.05], [15.2, 0.09], [15.12, 0.1], [15.12, 0.3], [15.07, 0.36], [14.98, 0.385], [14.6, 0.385], [14.52, 0.355], [14.48, 0.29], [14.48, 0.1]], n, STONE)
    s.lathe([[14.5, LEVEL.pool], [11.5, LEVEL.pool]], n, SHALLOW)
    // The lower drum: a smooth wall on a plinth, its lip a bulge of stone over a fringe of ribs.
    s.lathe([[11.78, 0], [11.78, 0.36], [11.74, 0.4], [11.56, 0.42], [11.56, 0.72]], n, STONE)
    s.lathe([[11.56, 0.7], [11.8, 0.7], [11.8, 0.86], [11.93, 0.875], [12, 0.92], [12.02, 0.97], [11.98, 1.025], [11.88, 1.05], [11.42, 1.05], [11.36, 1.02], [11.34, 0.86]], n, STONE)
    s.lathe([[11.36, LEVEL.lower], [10, LEVEL.lower]], n, SHALLOW)
    const ribs = small ? 190 : 380, half = (Math.PI / ribs) * 0.62
    for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2, at = (d: number, r: number, v: number): P3 => [Math.sin(a + d) * r, v, Math.cos(a + d) * r], way = (d: number): P3 => [Math.sin(a + d), 0, Math.cos(a + d)]
      const k = [s.corner(at(-half, 11.8, 0.64), way(-1), WORN), s.corner(at(0, 11.95, 0.66), way(0), WORN), s.corner(at(half, 11.8, 0.64), way(1), WORN), s.corner(at(-half, 11.8, 0.88), way(-1), WORN), s.corner(at(0, 11.97, 0.885), way(0), WORN), s.corner(at(half, 11.8, 0.88), way(1), WORN)]
      s.idx.push(k[0], k[1], k[4], k[0], k[4], k[3], k[1], k[2], k[5], k[1], k[5], k[4])
    }
    // The upper one: great blocks that bulge a little, a finger's breadth between two of them.
    s.lathe([[10.02, 0.8], [10.02, 1.86]], n, GAP)
    const blocks = 30
    for (let i = 0; i < blocks; i++) {
      const a = (i / blocks) * Math.PI * 2, line = round(10, small ? 3 : 5, a + 0.0009, a + (Math.PI * 2) / blocks - 0.0009)
      run(s, line, [[0.17, 0.7], [0.17, 1.08], [0.12, 1.12], [0.16, 1.2], [0.24, 1.34], [0.27, 1.5], [0.25, 1.64], [0.2, 1.72], [0.28, 1.75], [0.33, 1.8], [0.34, 1.88], [0.3, 1.95], [0.22, 1.98], [-0.22, 1.98], [-0.29, 1.95], [-0.31, 1.8]], STONE, false)
    }
    s.lathe([[9.72, LEVEL.upper], [0, LEVEL.upper]], n, GREEN)
    // A chain of lamps lies in the water about the rock.
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, u = Math.sin(a) * 4.7, w = Math.cos(a) * 6.7, l = Math.hypot(Math.cos(a) * 4.7, Math.sin(a) * 6.7) / 0.3, c = (Math.cos(a) * 4.7) / l, d = (-Math.sin(a) * 6.7) / l
      s.bar([u - c, LEVEL.upper + 0.05, w - d], [u + c, LEVEL.upper + 0.05, w + d], 0.22, 0.12, IRON)
    }
    // Two steps through the flowers.
    for (const a of STEPS) { const [x, z] = about(15.95, a), t = (a * Math.PI) / 180 - Math.PI / 2; s.stand(x, ground(x, z), z, t).box(-0.53, -0.3, -0.66, 0.53, 0.14, 0.7, KERB) }
  },
  figures(ground) {
    const y = footing(ground) + LEVEL.upper
    return GROUP.map(({ name, u = 0, w, v, turn = 0, size, of }): Figure => { const [x, z] = turned(FOUNTAIN, u, w); return { name, x, y: y + v, z, turn: FOUNTAIN.turn + turn, size, of, lit: true } })
  },
  jets(ground) {
    const y = footing(ground), at = (u: number, w: number, v: number): [number, number, number] => { const [x, z] = turned(FOUNTAIN, u, w); return [x, y + v, z] }, jets: Jet[] = [], { pool, lower, upper } = LEVEL
    // Two tall ones on either side, white at their foot.
    for (const e of [-1, 1]) {
      const n = small ? 5 : 16, u = e * 5.62, w = 0.3
      for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.1 + 0.5 * Math.sqrt(i / n); jets.push({ a: at(u + Math.sin(a) * 0.05, w + Math.cos(a) * 0.05, upper), b: at(u + Math.sin(a) * r, w + Math.cos(a) * r, upper), top: 6.3 - (i / n) * 2.6 }) }
      for (let i = 0; i < (small ? 5 : 12); i++) { const a = i * 2.4 + 1; jets.push({ a: at(u + Math.sin(a) * 0.2, w + Math.cos(a) * 0.2, upper), b: at(u + Math.sin(a) * 0.75, w + Math.cos(a) * 0.75, upper), top: 0.45 + (i % 3) * 0.16, share: 0.5 }) }
    }
    // From the front of the chariot over the lions, in a fan.
    const fan = small ? 6 : 13
    for (let i = 0; i < fan; i++) { const t = (i + 0.5) / fan - 0.5; jets.push({ a: at(t * 0.12, 2.1, upper + ROCK + 1.55), b: at(t * 4.2, 6.5 - 5 * t * t, upper), top: 2 - Math.abs(t) * 0.5, share: 0.55, fine: i % 2 > 0 }) }
    // Out of the jar.
    for (let i = 0; i < 3; i++) jets.push({ a: at(-0.2 + i * 0.02, -4.5, upper + ROCK + 0.5), b: at(-0.35 + i * 0.1, -6 - i * 0.12, upper), top: 0.34 })
    // Over the lips of both drums.
    const over = small ? 12 : 34
    for (let i = 0; i < over; i++) for (const [r, to, v, down] of [[10.36, 10.62, upper + 0.04, lower], [12.04, 12.28, lower + 0.05, pool]]) { const a = ((i + (r > 11 ? 0.5 : 0)) / over) * Math.PI * 2 + 0.04 * Math.sin(i * 7), on = (q: number, h: number) => at(Math.sin(a) * q, Math.cos(a) * q, h); jets.push(fall(on(r, v), on(to, down), 0.3, true)) }
    return [{ x: FOUNTAIN.x, z: FOUNTAIN.z, jets }]
  },
}
