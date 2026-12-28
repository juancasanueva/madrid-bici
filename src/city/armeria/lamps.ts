/** The four great lamps of the court: black iron with leaves of gold on a round of steps between four rolls of stone, five lanterns with golden crowns. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { slab } from '../espana/mould'
import { candelabra, lantern, star } from '../oriente/lamps'
import type { P3, Shape } from '../shape'
import { turned, type Spot, type Thing } from '../thing'
import { along, GOLD, IRON, PALE } from './iron'
import { at, LAMPS, ORIGIN, POSTS } from './places'

/** The foot of the lanterns on the arms and of the one in the middle, how far the arms reach, how large the lanterns are. */
const ARMS = 6.75, OVER = 7.75, REACH = 1.12, LARGE = 1.36
const around = (n: number, by = 0) => Array.from({ length: n }, (_, i) => ((i + by) / n) * Math.PI * 2)

/** A roll of stone that leans on the drum, its foot outside; built looking to the front. */
function roll(s: Shape) {
  const big = Array.from({ length: 11 }, (_, i): Spot => { const a = -Math.PI * 0.42 + (i / 10) * Math.PI * 1.15; return [0.98 + Math.cos(a) * 0.3, 0.88 + Math.sin(a) * 0.3] }), less = Array.from({ length: 7 }, (_, i): Spot => { const a = -0.2 + (i / 6) * Math.PI * 1.05; return [0.66 + Math.cos(a) * 0.15, 1.42 + Math.sin(a) * 0.15] })
  slab(s, [[0.3, 0], [1.16, 0], [1.18, 0.16], [1.04, 0.26], [1, 0.5], ...big, [0.78, 1.2], ...less, [0.4, 1.5], [0.3, 1.3]], -0.19, 0.19, PALE, true, '')
  // The rolls wind in on both sides, and their bands are cut into the front.
  for (const [w, v, r, turns] of [[0.98, 0.88, 0.25, 1.7], [0.66, 1.42, 0.12, -1.3]]) for (const u of [-0.195, 0.195]) s.tube(along(small ? 8 : 16, (t): P3 => { const a = -Math.PI * 0.4 + turns * Math.PI * 2 * t, d = r * (1 - 0.82 * t); return [u, v + Math.sin(a) * d, w + Math.cos(a) * d] }), 0.03, PALE, 5)
  if (!small) for (const u of [-0.1, 0, 0.1]) s.tube(along(8, (t): P3 => { const a = -Math.PI * 0.42 + t * Math.PI * 1.1; return [u, 0.88 + Math.sin(a) * 0.3, 0.98 + Math.cos(a) * 0.3] }), 0.028, PALE, 4)
}
function great(s: Shape) {
  s.lathe([[1.0, -0.2], [1.0, 0.16], [0.86, 0.18], [0.86, 0.42], [0.78, 0.46], [0.78, 0.74], [0.7, 0.78], [0.7, 1.05], [0.6, 1.1], [0.54, 1.86], [0.56, 1.92], [0.72, 2.02], [0.76, 2.08], [0.74, 2.18], [0.48, 2.22], [0.44, 2.24], [0.44, 2.4], [0, 2.4]], 20, PALE)
  s.lathe([[0.43, 2.4], [0.45, 2.44], [0.43, 2.48]], 16, GOLD).lathe([[0.42, 2.48], [0.38, 2.56], [0.27, 2.78], [0.22, 3.02], [0.2, 3.16]], 16, IRON).lathe([[0.2, 3.14], [0.26, 3.18], [0.26, 3.22], [0.2, 3.26]], 14, GOLD).lathe([[0.19, 3.26], [0.21, 3.36], [0.15, 3.5]], 14, IRON)
  // A basket of gold, a cup of leaves, rings, and leaves that climb round the shaft.
  s.lathe([[0.14, 3.5], [0.27, 3.56], [0.29, 3.62], [0.27, 3.67], [0.14, 3.7]], 16, GOLD)
  for (const a of around(8)) { const c = Math.cos(a), z = Math.sin(a), p = (r: number, v: number): P3 => [c * r, v, z * r]; s.tube([p(0.16, 3.7), p(0.17, 3.95), p(0.15, 4.12), p(0.2, 4.22)], [0.06, 0.055, 0.04, 0.008], GOLD, 5) }
  s.lathe([[0.13, 3.7], [0.12, 4.3], [0.135, 4.32], [0.135, 4.38], [0.115, 4.4]], 12, IRON).lathe([[0.115, 4.4], [0.13, 4.44], [0.13, 4.56], [0.115, 4.6]], 12, GOLD).lathe([[0.112, 4.6], [0.105, 5.32]], 12, IRON)
  for (const e of [0, Math.PI]) s.tube(along(small ? 8 : 14, (t): P3 => { const a = e + t * Math.PI * 2.6; return [Math.cos(a) * 0.118, 4.64 + t * 0.62, Math.sin(a) * 0.118] }), 0.02, GOLD, 4)
  s.lathe([[0.1, 5.3], [0.125, 5.34], [0.125, 5.4], [0.1, 5.44]], 12, GOLD).skin([star(0.108, 5.44), star(0.094, 6.36)], IRON).lathe([[0.094, 6.34], [0.115, 6.38], [0.115, 6.52], [0.094, 6.56]], 12, GOLD)
  s.lathe([[0.09, 6.56], [0.16, 6.64], [0.17, 6.78], [0.1, 6.92], [0.07, 7.1], [0.06, OVER - 0.2]], 12, IRON)
  for (const a of around(4)) {
    const c = Math.cos(a), z = Math.sin(a), p = (r: number, v: number): P3 => [c * r, v, z * r], top = ARMS + 0.97 * LARGE
    s.tube([p(0.1, 6.66), p(0.4, 6.72), p(0.6, 6.95), p(0.68, 7.4), p(0.72, 7.95), p(0.88, 8.22), p(REACH, top + 0.02)], [0.05, 0.045, 0.04, 0.036, 0.034, 0.034, 0.03], IRON, 6)
    s.tube([p(0.12, 6.62), p(0.34, 6.62), p(0.5, 6.78), p(0.44, 6.9)], [0.055, 0.05, 0.035, 0.01], GOLD, 5).tube(along(small ? 6 : 10, (t): P3 => { const b = -Math.PI * 0.4 + t * Math.PI * 2.4, r = 0.17 * (1 - t * 0.7); return p(0.44 + Math.cos(b) * r, 7.28 + Math.sin(b) * r) }), 0.018, GOLD, 4)
    lantern(s, c * REACH, ARMS, z * REACH, LARGE, GOLD)
  }
  lantern(s, 0, OVER, 0, LARGE, GOLD)
}

const spots = LAMPS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z } }), TONE: [number, number, number] = [0.62, 0.42, 0.19], WARM: Lamp['tone'] = [1, 0.74, 0.44]
/** The arms stand over the rolls, askew to the court. */
const ASKEW = Math.PI / 4
const court: Thing = {
  name: 'great lamps of the court', holes: [],
  posts: spots.map((p) => ({ ...p, r: 1.25 })), room: spots.map((p) => ({ ...p, r: 2 })),
  lamps: spots.map((p) => ({ ...p, high: ARMS + 0.4, power: 1.35, tone: WARM, reach: 36 })),
  halos: spots.flatMap((p) => [{ x: p.x, y: 0.13 + OVER + 0.35, z: p.z, r: 1, tone: TONE }, ...around(4).map((a) => { const [x, z] = turned({ ...p, turn: ORIGIN.turn }, Math.cos(a) * REACH, Math.sin(a) * REACH); return { x, y: 0.13 + ARMS + 0.35, z, r: 0.9, tone: TONE } })]),
  build(s, ground) {
    for (const { x, z } of spots) {
      const y = ground(x, z)
      for (let q = 0; q < 4; q++) { s.stand(x, y, z, ORIGIN.turn + ASKEW + (q * Math.PI) / 2); roll(s) }
      s.stand(x, y, z, ORIGIN.turn); great(s)
    }
    s.stand(0, 0, 0)
  },
}
export const lamps: Thing[] = [court, candelabra('lamps of the square', POSTS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z } }), 0.13)]
