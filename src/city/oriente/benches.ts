/** Where one sits in the Plaza de Oriente: wooden benches with a back that look over the garden, and long ones of stone along the middle way. */
import type { Seat } from '../seats'
import { paint, type P3, type Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { ORIGIN } from './places'
import { row } from './seating'

const WOOD = paint([0.32, 0.125, 0.045], 'plain', { rough: 0.5 }), IRON = paint([0.022, 0.026, 0.024], 'plain', { rough: 0.45, metal: 0.5 }), STONE = paint([0.52, 0.505, 0.46], 'stone', { rough: 0.72 }), FOOT = paint([0.42, 0.405, 0.37], 'stone', { rough: 0.8, shade: 0.2 })

/** Their middles, and the way they look when it is not at the monument. */
export const WOODEN: [number, number, number?][] = [[53, 10.5], [53.4, 0.3], [52.6, -11], [49.1, 22], [45.1, 29.8], [49.5, -21.4], [44.4, -31.3], [41.8, -50.6, Math.PI / 2], [41.6, 50.7, Math.PI / 2], [13.6, 50.9, Math.PI / 2], [-11.3, 51.1, Math.PI / 2], [13.6, -51, Math.PI / 2], [-11.3, -51, Math.PI / 2],
  // Those of the gardens to both sides.
  ...[-41.6, -31, -22.7, -12, 17.6].map((u): [number, number, number] => [u, -80.2, Math.PI]), ...[-41.6, -28.1, -16.8, -6.1, 9.8].map((u): [number, number, number] => [u, -107.3, 0]), [21, -87.3, Math.PI / 2], [-56.2, -94.8, -Math.PI / 2],
  [-40.8, 90.5, -Math.PI / 2], [-24, 100.5, 0], [-12.5, 90, 0], [-7.6, 103.6, Math.PI / 2], [6, 91.2, 0], [29.8, 111.5, Math.PI / 2]]
export const STONES: Spot[] = [...[1, -1].flatMap((side) => [-49.2, -41, -33, -24.8, -16.8, 15.8, 23.6].map((u): Spot => [u, 12.1 * side])).filter(([u, w]) => !(u === 23.6 && w < 0)), [25.8, -5.1], [25.9, 4.7]]
/** Half as long and deep, and how high one sits. */
export const LONG = 0.95, HIGH = 0.45, SLAB = { long: 1.3, deep: 0.42, high: 0.46 }

const look = ([u, w, way]: [number, number, number?]) => way ?? Math.atan2(u, -w)
const across = (u: number, w: number, turn: number, long: number) => fence([-1, 1].map((d): Spot => turned(ORIGIN, u + Math.cos(turn) * long * d, w + Math.sin(turn) * long * d)), 0.34)

export function wooden(s: Shape) {
  for (let i = 0; i < 6; i++) s.box(-LONG, HIGH - 0.035, 0.22 - i * 0.078 - 0.03, LONG, HIGH, 0.22 - i * 0.078 + 0.03, WOOD)
  for (let i = 0; i < 5; i++) { const v = 0.55 + i * 0.075, w = -0.225 - i * 0.022; s.bar([-LONG, v, w], [LONG, v, w], 0.028, 0.06, WOOD, [0, 1, -0.28], true) }
  for (const u of [-LONG + 0.18, 0, LONG - 0.18]) {
    const p = (line: [number, number][]) => line.map(([w, v]): P3 => [u, v, w])
    s.tube(p([[0.27, 0.01], [0.23, 0.2], [0.24, 0.4]]), 0.02, IRON, 5).tube(p([[-0.3, 0.01], [-0.2, 0.2], [-0.2, 0.42], [-0.26, 0.66], [-0.335, 0.92]]), 0.02, IRON, 5).tube(p([[0.24, 0.4], [0, 0.4], [-0.2, 0.42]]), 0.018, IRON, 5).tube(p([[0.25, 0.14], [0.02, 0.24], [-0.21, 0.14]]), 0.012, IRON, 4)
    // At the ends an arm that rolls over in front.
    if (u) s.tube(p([[-0.25, 0.63], [-0.05, 0.655], [0.16, 0.65], [0.235, 0.6], [0.2, 0.555], [0.16, 0.59]]), [0.014, 0.018, 0.02, 0.018, 0.014, 0.01], IRON, 5).tube(p([[0.24, 0.42], [0.21, 0.52], [0.17, 0.64]]), 0.013, IRON, 4)
  }
}
export function slab(s: Shape) {
  const { long, deep, high } = SLAB, edge: [number, number][] = [[0.035, high - 0.14], [0, high - 0.115], [0, high - 0.025], [0.025, high]]
  s.box(-long + 0.035, high - 0.14, -deep + 0.035, long - 0.035, high - 0.139, deep - 0.035, FOOT, 'tflrk')
  for (let i = 0; i + 1 < edge.length; i++) for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) { const p = ([o, v]: [number, number], m: number, n: number): P3 => [m * (long - o), v, n * (deep - o)]; s.flat([p(edge[i], a, b), p(edge[i], c, d), p(edge[i + 1], c, d), p(edge[i + 1], a, b)], STONE) }
  s.flat([[-long + 0.025, high, deep - 0.025], [long - 0.025, high, deep - 0.025], [long - 0.025, high, -deep + 0.025], [-long + 0.025, high, -deep + 0.025]], STONE)
  for (const u of [-long + 0.42, long - 0.42]) s.box(u - 0.14, -0.2, -deep + 0.1, u + 0.14, high - 0.14, deep - 0.1, FOOT, 'tb').box(u - 0.19, -0.2, -deep + 0.05, u + 0.19, 0.08, deep - 0.05, FOOT, 'b')
}

export const benches: Thing = {
  name: 'garden benches', holes: [], lamps: [],
  posts: [...WOODEN.flatMap((b) => across(b[0], b[1], look(b), LONG)), ...STONES.flatMap(([u, w]) => across(u, w, 0, SLAB.long))],
  room: [...WOODEN, ...STONES].map(([u, w]) => { const [x, z] = turned(ORIGIN, u, w); return { x, z, r: 1.4 } }),
  seats: (ground) => [...WOODEN.flatMap((b): Seat[] => row(ground, b[0], b[1], look(b), LONG * 2, HIGH, { back: -0.06, step: 0.6, of: 'bench' })), ...STONES.flatMap(([u, w]) => row(ground, u, w, 0, SLAB.long * 2, SLAB.high, { back: 0.16, both: true }))],
  build(s, ground) {
    for (const b of WOODEN) { const [x, z] = turned(ORIGIN, b[0], b[1]); s.stand(x, ground(x, z), z, ORIGIN.turn + look(b)); wooden(s) }
    for (const [u, w] of STONES) { const [x, z] = turned(ORIGIN, u, w); s.stand(x, ground(x, z), z, ORIGIN.turn); slab(s) }
    s.stand(0, 0, 0)
  },
}
