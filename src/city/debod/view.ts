/** The western edge of the hill, where Madrid comes to see the sun go down: a railing over a bed of rosemary, benches, lanterns, plates of light in the pavement, and those who have come. */
import { small } from '../../core/small'
import type { Place } from '../crowd'
import { BOX, clipped, LAUREL, leaf } from '../leafy'
import { band, scrolls } from '../armeria/iron'
import { slab, SLAB } from '../oriente/benches'
import { HIGH as LANTERN, lantern, post } from '../oriente/lamps'
import { row } from '../oriente/seating'
import { dice } from '../../core/dice'
import { paint } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { capital } from './temple'
import { at, EDGE, GATES, HIGH, LEVEL, ORIGIN } from './places'
import { rim, whole } from './square'
import { here } from './stone'

/** The railing runs from the north to the south. */
export const RAILING: [Spot, Spot] = [[15, -93.9], [-13.6, -94.2]]
/** Benches of granite: where, and which way one looks from them. */
export const BENCHES: [number, number, number][] = [...[-9, -4.5, 0, 4.5, 9].map((u): [number, number, number] => [u, -86.4, Math.PI]), [-21.8, -20, Math.PI / 2], [-21.6, -7, Math.PI / 2], [22.6, -26, -Math.PI / 2], [23.2, -12, -Math.PI / 2], [-26.6, 28, -Math.PI / 2], [-31.4, 52, -Math.PI / 2], [29.6, 26, Math.PI / 2], [32.2, 50, Math.PI / 2], [-14, 93.6, Math.PI], [14, 93.8, Math.PI]]
/** One lantern each, along both sides of the square. */
export const LANTERNS: Spot[] = [[-18.6, -76], [18, -76], [-20.8, -45], [22.6, -44], [-23.4, -14], [24.4, -12.5], [-27.6, 17], [28.6, 17], [-33.2, 44], [33.2, 44], [-38.2, 72], [37.4, 72], [-32.6, 96], [35.4, 96], [-10.4, 98.4], [10.8, 98.6]]
/** A capital that no column asks for any more stands by itself beside the way. */
export const LOST: Spot = [21.4, 3.2]
const IRON = paint([0.03, 0.032, 0.03], 'plain', { rough: 0.45, metal: 0.45 }), PLATE = paint([0.05, 0.075, 0.085], 'plain', { rough: 0.12, metal: 0.2 }), FRAME = paint([0.3, 0.3, 0.29], 'plain', { rough: 0.4, metal: 0.7 })
const TONE: [number, number, number] = [0.62, 0.42, 0.19], WARM: [number, number, number] = [1, 0.74, 0.44]

/** Plates of glass in the pavement with a lamp below, about both gates and before the temple: where, and on which height. */
const PLATES: [number, number, number][] = [...[GATES.outer, GATES.inner].flatMap((w) => [[-3.4, w + 3.3], [3.4, w + 3.3], [-3.4, w - 2.9], [3.4, w - 2.9], [0, w + 5.2]].map(([u, v]): [number, number, number] => [u, v, HIGH.causeway])), ...[-5, -2.4, 2.4, 5].map((u): [number, number, number] => [u, 1.9, HIGH.terrace])]

const looking = (u: number, w: number, turn: number, room: number, tour = false): Place => { const [x, z] = at(u, w), way = turn + ORIGIN.turn; return { x, z, look: Math.atan2(-Math.sin(way), -Math.cos(way)), room, tour } }
/** Who has come: along the railing with the sun before them, behind the pool with the gates before them, and three groups who hear about the temple. */
export const PLACES: Place[] = [
  ...[-11.5, -8.6, -5.4, -2.2, 1.2, 4.4, 7.6, 10.8, 13.4].map((u, i) => looking(u, -92.1, Math.PI, 3 + (i % 3))), ...[-13, -6.5, 6.8, 12.8].map((u) => looking(u, -89, Math.PI, 3)),
  ...[-14, -7.5, 0.6, 7.8, 14.5].map((u, i) => looking(u, 81, Math.PI, 3 + (i % 2))), ...[-4.6, 4.8].map((u) => looking(u, 60.4, Math.PI, 3)), looking(-4.4, 41.5, Math.PI, 3), looking(4.6, 20, Math.PI, 4),
  looking(0.4, 56.6, 0, 12, true), looking(-1.2, 9.6, 0, 13, true), looking(4.4, 109.4, 0.9, 8, true),
]

const across = ([u, w, turn]: readonly [number, number, number], long: number) => fence([at(u - Math.cos(turn) * long, w - Math.sin(turn) * long), at(u + Math.cos(turn) * long, w + Math.sin(turn) * long)], 0.34)
const lanterns = LANTERNS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z } })
/** Between the planes grows laurel nobody clips, and rosemary under the railing. */
const ROSEMARY = leaf([0.085, 0.115, 0.075], 0.5, 1)

export const view: Thing = {
  name: 'sunset over the Casa de Campo', holes: [],
  posts: [...fence(RAILING.map((p) => at(...p)), 0.3), ...BENCHES.flatMap((b) => across(b, SLAB.long)), ...lanterns.map((p) => ({ ...p, r: 0.27 })), { x: at(...LOST)[0], z: at(...LOST)[1], r: 0.75 }],
  room: [...BENCHES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.5 } }), ...lanterns.map((p) => ({ ...p, r: 0.8 }))],
  lamps: [...lanterns.map((p) => ({ ...p, high: LANTERN + 0.2, power: 0.55, tone: WARM, reach: 20 })), ...PLATES.slice(0, 10).filter((_, i) => i % 5 < 4).map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 0.3, power: 0.35, tone: [1, 0.72, 0.44] as [number, number, number], reach: 6 } })],
  halos: lanterns.map(({ x, z }) => ({ x, y: LEVEL + LANTERN + 0.26, z, r: 0.75, tone: TONE })),
  tours: PLACES,
  seats: (ground) => BENCHES.flatMap(([u, w, turn]) => row(ground, u, w, turn, SLAB.long * 2, SLAB.high, { back: 0.16, both: Math.abs(u) > 10, from: ORIGIN })),
  build(s, ground) {
    const r = dice(1972), [a, b] = RAILING, long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(long / 1.9)
    whole(s); rim(s, [[a[0], a[1] - 0.2], [b[0], b[1] - 0.2]].reverse() as Spot[], [[a[0], a[1] + 0.2], [b[0], b[1] + 0.2]].reverse() as Spot[], 0.16, -1.2, -0.05, r, { long: 1.9 })
    // Seen from the square: from the left, which is the south.
    here(s, b[0], b[1], LEVEL + 0.16, Math.atan2(a[1] - b[1], a[0] - b[0]))
    s.box(0, 0.98, -0.032, long, 1.03, 0.032, IRON).box(0, 0.12, -0.014, long, 0.15, 0.014, IRON).box(0, 0.8, -0.014, long, 0.83, 0.014, IRON)
    for (let i = 0; i <= n; i++) {
      const u = (long * i) / n; s.box(u - 0.028, 0, -0.028, u + 0.028, 1.0, 0.028, IRON, 'b').lathe([[0.034, 1.02], [0.046, 1.06], [0.03, 1.11], [0, 1.13]], 6, IRON, u, 0)
      if (i === n) continue
      const wide = long / n, bars = small ? 7 : 14; for (let k = 1; k < bars; k++) { const x = u + (wide * k) / bars; s.box(x - 0.007, 0.13, -0.007, x + 0.007, 0.81, 0.007, IRON, 'tb') }
      if (!small) { scrolls(s, u + wide / 2, 0.83, wide * 0.3, 0.14, 0, IRON); band(s, [[u + wide / 2, 0.83], [u + wide / 2, 0.98]], 0, 0.016, IRON) }
    }
    for (const [u, w, turn] of BENCHES) { here(s, u, w, ground(...at(u, w)), turn); slab(s) }
    for (const [u, w] of LANTERNS) { here(s, u, w, ground(...at(u, w))); post(s, LANTERN, 1); lantern(s, 0, LANTERN, 0) }
    for (const [u, w, high] of PLATES) { here(s, u, w, LEVEL + high); s.box(-0.42, -0.02, -0.3, 0.42, 0.006, 0.3, FRAME, 'b').box(-0.37, 0, -0.25, 0.37, 0.009, 0.25, PLATE, 'b') }
    // It ends where the shaft was broken off.
    here(s, ...LOST, LEVEL, 0.4); s.lathe([[0.5, -0.02], [0.5, 0.05], [0.37, 0.05]], small ? 10 : 20, FRAME).lathe([[0.36, 0], [0.35, 0.36]], small ? 12 : 22, capital(s, 0, 0, 0.34, false, r, false))
    s.stand(0, 0, 0)
  },
  leafy(s, ground) {
    const r = dice(1936), [a, b] = RAILING
    for (let k = 0; k < (small ? 12 : 26); k++) { const t = (k + 0.5) / (small ? 12 : 26), [x, z] = at(a[0] + (b[0] - a[0]) * t, a[1] - 0.95 + r.range(-0.2, 0.2)), q = r.range(0.5, 0.85); clipped(s, x, z, Math.min(ground(x, z), LEVEL), [[q * 0.9, -0.5], [q * 1.05, 0.25], [q * 0.85, 0.55], [q * 0.4, 0.74], [0.01, 0.78]], ROSEMARY, { deep: 1.8, turn: r.range(0, 3) }) }
    // On the grass behind the edge, between the trunks.
    for (const e of [1, -1]) {
      const edge = EDGE.filter(([u, w]) => u * e > 0 && w > -70 && w < 90).sort((p, q) => p[1] - q[1])
      for (let i = 0; i + 1 < edge.length; i++) {
        const [p, q] = [edge[i], edge[i + 1]], many = Math.round((q[1] - p[1]) / (small ? 9 : 4.6))
        for (let k = 0; k < many; k++) {
          const t = (k + r.range(0.2, 0.8)) / many, [x, z] = at(p[0] + (q[0] - p[0]) * t + e * r.range(5, 8), p[1] + (q[1] - p[1]) * t), k1 = r.range(0.7, 1.45), high = r.range(1, 2.1)
          clipped(s, x, z, ground(x, z), [[k1 * 0.8, 0], [k1 * 1.02, high * 0.3], [k1, high * 0.6], [k1 * 0.72, high * 0.86], [k1 * 0.3, high * 0.98], [0.01, high]], r.chance(0.7) ? LAUREL : BOX, { deep: 2.4, turn: r.range(0, 3) })
        }
      }
    }
  },
}
