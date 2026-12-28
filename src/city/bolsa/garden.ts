/** The garden of the Bolsa: a hedge on a kerb of stone with a railing of iron before it, from the left wing to the steps and round the bed on their other side; lanterns that look over it, clipped shrubs, benches under the young planes, and those who are shown the house. */
import { small } from '../../core/small'
import type { Place } from '../crowd'
import { clipped, drum, hedge, LAUREL, YEW } from '../leafy'
import { lantern } from '../mayor/arcades'
import { HIGH as SEAT, LONG, wooden } from '../oriente/benches'
import { grille } from '../oriente/opera/plan'
import { row } from '../oriente/seating'
import { paint, type Shape } from '../shape'
import { divided, fence, turned, type Spot, type Thing } from '../thing'
import { ASIDE, at, HEDGE, ORIGIN } from './places'
import { STEPS } from './porch'

type Ground = (x: number, z: number) => number
const KERB = paint([0.4, 0.392, 0.37], 'stone', { rough: 0.8 }), SOIL = paint([0.07, 0.052, 0.036], 'plain', { rough: 1 }), IRON = paint([0.017, 0.02, 0.019], 'plain', { rough: 0.45, metal: 0.4 })
/** The hedge: how wide, how high it stands over the ground; how far the kerb reaches to both sides, and how high. */
const GREEN = { wide: 0.98, high: 1.45 }, STONE = { off: 0.66, high: 0.24 }
/** Lanterns in the hedge: how high the foot of their glass. */
export const LANTERNS: Spot[] = [[-60.5, 9.7], [-64.6, 19.5], [-51.1, 20.7], [-41.1, 13.95], [-31.4, 9.95], [-23.6, 8.08], [-16.6, 6.4], [15.8, 4.4], [24, 4.4]]
const GLASS = 2.35, SIZE = 1.25
export const BENCHES: Spot[] = [[-17.4, 15.2], [-5.2, 15.2], [3.6, 15.7], [15.2, 15.3]]
/** Shrubs cut round: where, how wide, how high. */
const SHRUBS: [number, number, number, number][] = [[-62.4, 17.6, 0.9, 1], [-55.2, 20.6, 0.8, 0.9], [-49.4, 15.4, 1, 1.15], [-49.8, 3.2, 0.8, 1.2], [-44, 12.4, 0.9, 1], [-39.4, 8.8, 0.8, 0.95], [17.4, -1.6, 0.6, 0.8], [22.2, -1.2, 0.7, 0.9], [21.8, 2.6, 0.6, 0.7], [17.2, 2.4, 0.6, 0.7]]

const lines = [HEDGE, ASIDE].map((line) => divided(line.map(([u, w]) => at(u, w)), 1.45))
/** A place beside a point of such a line: to its right, towards the street. */
const beside = (line: Spot[], i: number, off: number): Spot => { const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [line[i][0] - ((b[1] - a[1]) / l) * off, line[i][1] + ((b[0] - a[0]) / l) * off] }

/** A gate of iron closes the way between the hedge and the corner of the house. */
export const GATE: [Spot, Spot] = [[-48.1, -5.6], [-45.5, -9.5]]
const gate = GATE.map(([u, w]) => at(u, w)) as [Spot, Spot]
const END = STEPS.start + STEPS.many * STEPS.deep
/** What lies behind the hedges, up to the walls. */
const SHUT = [[...HEDGE, [-15, END], [-15, -3.4], [-24.6, -2.3], [-32.5, 0.2], [-45.2, -9.9]], [[14.8, -3.4], ...ASIDE.slice(0, 2), [24, -3.4]]].map((ring) => ring.map(([u, w]) => at(u, w)))

const enclosure: Thing = {
  name: 'garden of the Bolsa', holes: [], shut: SHUT, posts: [...lines.flatMap((line) => fence(line, 0.7)), ...fence(gate, 0.5)], room: lines.flatMap((line) => line.map(([x, z]) => ({ x, z, r: 1.9 }))),
  lamps: LANTERNS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: GLASS + 0.3, power: 0.45, tone: [1, 0.76, 0.46], reach: 10 } }),
  build(s: Shape, ground: Ground) {
    const { off, high } = STONE, inner = off - 0.2
    for (const line of lines) {
      const low = line.map(([x, z]) => ground(x, z)); s.stand(0, 0, 0)
      s.drawn(line, low, [[off, -0.5], [off, high - 0.02], [off - 0.02, high], [inner, high], [inner, high - 0.08]], KERB).drawn(line, low, [[inner, high - 0.08], [-inner, high - 0.08]], SOIL).drawn(line, low, [[-inner, high - 0.08], [-inner, high], [0.02 - off, high], [-off, high - 0.02], [-off, -0.5]], KERB)
      // On the side of the street blocks of stone with posts of iron, rails between them, a ball on every post.
      const every = 3, foot = (i: number) => { const [x, z] = beside(line, i, off - 0.1); return [x, low[i], z] as const }
      for (let i = 0; i < line.length; i += every) {
        const [x, y, z] = foot(i), next = Math.min(i + every, line.length - 1), [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]]
        s.stand(x, y, z, Math.atan2(b[1] - a[1], b[0] - a[0])); s.box(-0.24, -0.3, -0.2, 0.24, 0.44, 0.24, KERB, 'b').box(-0.18, 0.44, -0.15, 0.18, 0.49, 0.18, KERB, 'b')
        s.lathe([[0.05, 0.48], [0.034, 0.6], [0.034, 1.16], [0.055, 1.18], [0.055, 1.22], [0.03, 1.25], [0.066, 1.32], [0.05, 1.38], [0, 1.4]], 8, IRON); s.stand(0, 0, 0)
        for (const v of [0.66, 1.08]) for (let k = i; k < next; k++) { const p = foot(k), q = foot(k + 1); s.bar([p[0], p[1] + v, p[2]], [q[0], q[1] + v, q[2]], 0.03, 0.045, IRON) }
      }
    }
    const [[x0, z0], [x1, z1]] = gate, long = Math.hypot(x1 - x0, z1 - z0), y = ground(x0, z0); s.stand(x0, y, z0, Math.atan2(z1 - z0, x1 - x0))
    for (const u of [0, long]) s.box(u - 0.24, -0.4, -0.24, u + 0.24, 2.1, 0.24, KERB, 'b').box(u - 0.31, 2.1, -0.31, u + 0.31, 2.24, 0.31, KERB).lathe([[0.12, 2.24], [0.2, 2.4], [0.14, 2.56], [0, 2.62]], 8, KERB, u)
    grille(s, 0.3, long - 0.3, 0.1, 1.9, 0, 0.14)
    for (const [u, w] of LANTERNS) {
      const [x, z] = at(u, w); s.stand(x, ground(x, z), z, ORIGIN.turn)
      s.lathe([[0.1, 0], [0.1, 0.9], [0.06, 1], [0.05, GLASS - 0.3], [0.085, GLASS - 0.26], [0.085, GLASS - 0.2], [0.04, GLASS - 0.14], [0.03, GLASS]], 8, IRON); lantern(s, 0, GLASS + 0.52 * SIZE, 0, 0, SIZE)
    }
    s.stand(0, 0, 0)
  },
  leafy(s: Shape, ground: Ground) {
    for (const line of lines) hedge(s, line, (x, z) => ground(x, z) + STONE.high - 0.1, GREEN.wide, GREEN.high - STONE.high, LAUREL, { step: small ? 1.6 : 0.62 })
    SHRUBS.forEach(([u, w, r, high], i) => { const [x, z] = at(u, w); clipped(s, x, z, ground(x, z) - 0.04, drum(r, high), i % 3 ? LAUREL : YEW) })
  },
}
const benches: Thing = {
  name: 'benches before the Bolsa', holes: [], lamps: [], room: BENCHES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.5 } }),
  posts: BENCHES.flatMap(([u, w]) => fence([at(u - LONG, w), at(u + LONG, w)], 0.34)),
  seats: (ground) => BENCHES.flatMap(([u, w]) => row(ground, u, w, Math.PI, LONG * 2, SEAT, { back: -0.06, step: 0.6, of: 'bench', from: ORIGIN })),
  build(s, ground) { for (const [u, w] of BENCHES) { const [x, z] = at(u, w); s.stand(x, ground(x, z), z, ORIGIN.turn + Math.PI); wooden(s) } s.stand(0, 0, 0) },
  tours: [[-4.4, 9.4, Math.PI / 2, 10]].map(([u, w, turn, room]): Place => { const [x, z] = turned(ORIGIN, u, w); return { x, z, look: turn + ORIGIN.turn, room, tour: true } }),
}
export const garden: Thing[] = [enclosure, benches]
