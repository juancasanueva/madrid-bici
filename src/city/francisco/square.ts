/** The Plaza de San Francisco: the railing of iron between pillars of granite before the steps, open in its middle; the round bed the cars drive about, with its three clipped shrubs; the hedge of the garden across the street, benches, lanterns, and those who are shown the church. */
import { small } from '../../core/small'
import type { Place } from '../crowd'
import { BOX, clipped, cone, drum, hedge, LAUREL, leaf } from '../leafy'
import { HIGH as SEAT, LONG, wooden } from '../oriente/benches'
import { lanterns } from '../oriente/lamps'
import { row } from '../oriente/seating'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { at, BED, ORIGIN, RAILING, RIM } from './places'
import { IRON } from './plan'

type Ground = (x: number, z: number) => number
const GRANITE = paint([0.34, 0.335, 0.318], 'stone', { rough: 0.85 }), PHOTINIA = leaf([0.105, 0.112, 0.035], 0.9)
/** The pillars of the railing, and between which two of them it stands open; how high its bars reach. */
export const PILLARS: Spot[] = RAILING, GAP: [Spot, Spot] = [RAILING[5], RAILING[6]]
const TOP = 2.62, LEAF = 1.6, HINGE = 0.68
/** The shrubs in the round bed, on the map: where, how wide, how high. */
export const SHRUBS: [number, number, number, number][] = [[-2.35, 0, 1.08, 2.25], [0, 0.5, 1.12, 2.35], [2.35, 0, 1.08, 2.25]].map(([u, w, r, high]) => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn); return [BED.x + u * c - w * s, BED.z + u * s + w * c, r, high] })
/** The hedge round the garden, inside its kerb. */
const HEDGE: Spot[] = [[48.6, 37.9], [44.8, 41.6], [41.4, 45], [39.8, 48.3], [50, 48.4]]
/** Benches, in the axes of the church, and which way they look. */
const PLACES: [number, number, number][] = [[35.4, 46.6, Math.PI / 2], [37, 43, Math.PI / 2], [30.4, 51.6, Math.PI / 2], [24.6, 30.4, -0.226], [19.4, 31.6, -0.226], [-22.6, 30.4, 0.226]]
export const SEATS: [number, number, number][] = PLACES.map(([u, w, turn]) => [...at(u, w), turn])
export const LAMPS: Spot[] = ([[-4.6, 43], [10.6, 44.4], [20.4, 38.4], [-15, 39.4], [-25.4, 33.4], [27.8, 34.4], [36.8, 39.8], [26.4, 48.6], [33.6, 53.6]] as Spot[]).map(([u, w]) => at(u, w))

const pillars = PILLARS.map(([u, w]) => at(u, w)), gap = 5
/** The two leaves of the gate, turned in as far as they go. */
const leaves = GAP.map(([u, w], i): [Spot, Spot] => { const [p, q] = GAP[1 - i], l = Math.hypot(p - u, q - w), e = [(p - u) / l, (q - w) / l], a: Spot = [u + e[0] * HINGE, w + e[1] * HINGE]; return [a, [a[0] + e[0] * 0.1, a[1] - LEAF]] })
const enclosure: Thing = {
  name: 'railing of San Francisco', holes: [], lamps: [],
  posts: [...pillars.map(([x, z]) => ({ x, z, r: 0.62 })), ...pillars.slice(0, -1).flatMap((a, i) => (i === gap ? [] : fence([a, pillars[i + 1]], 0.3))), ...leaves.flatMap(([a, b]) => fence([at(...a), at(...b)], 0.2))],
  room: divided(pillars, 1.6).map(([x, z]) => ({ x, z, r: 1.2 })),
  build(s: Shape, ground: Ground) {
    const bars = (a: Spot, b: Spot, from: number, to: number) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]), low = Math.max(ground(...a), ground(...b)), n = Math.max(1, Math.round((to - from) / (small ? 0.3 : 0.145))); s.stand(a[0], low, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); if (to > long) to = long
      for (const v of [0.24, 1.3, 2.36]) s.box(from, v - 0.026, -0.022, to, v + 0.026, 0.022, IRON, 'lr')
      for (let i = 0; i <= n; i++) { const u = from + ((to - from) * i) / n; s.box(u - 0.012, 0.1, -0.012, u + 0.012, TOP - 0.1, 0.012, IRON, 'tb'); if (!small) { const p: P3[] = [[u - 0.024, TOP - 0.12, 0], [u + 0.024, TOP - 0.12, 0], [u, TOP + 0.05, 0]]; s.flat(p, IRON, true) } }
    }
    pillars.forEach((a, i) => {
      const next = pillars[Math.min(i + 1, pillars.length - 1)], last = pillars[Math.max(i - 1, 0)]
      if (i + 1 < pillars.length && i !== gap) bars(a, next, 0.44, Math.hypot(next[0] - a[0], next[1] - a[1]) - 0.44)
      s.stand(a[0], ground(...a), a[1], Math.atan2(next[1] - last[1], next[0] - last[0]))
      s.box(-0.52, -0.5, -0.52, 0.52, 0.92, 0.52, GRANITE, 'b').box(-0.47, 0.92, -0.47, 0.47, 1, 0.47, GRANITE, 'b').box(-0.42, 1, -0.42, 0.42, 2.5, 0.42, GRANITE, 'bt').box(-0.47, 2.5, -0.47, 0.47, 2.58, 0.47, GRANITE).box(-0.53, 2.58, -0.53, 0.53, 2.78, 0.53, GRANITE).box(-0.4, 2.78, -0.4, 0.4, 2.9, 0.4, GRANITE, 'b')
      s.lathe([[0.28, 2.9], [0.15, 3], [0.13, 3.05], ...(small ? [0.5, 1, 1.6, 2.3, 3.14] : [0.44, 0.8, 1.15, 1.5, 1.85, 2.2, 2.6, 3.14]).map((a): [number, number] => [Math.max(Math.sin(a), 0.002) * 0.3, 3.34 - Math.cos(a) * 0.3])], small ? 10 : 18, GRANITE)
    })
    leaves.forEach(([a, b], i) => {
      bars(at(...a), at(...b), 0, LEAF); const [x, z] = pillars[gap + i], [X, Z] = at(...a), low = ground(x, z); s.stand(x, low, z, Math.atan2(Z - z, X - x))
      for (const v of [1.3, 2.36]) s.box(0.3, v - 0.03, -0.03, HINGE + 0.03, v + 0.03, 0.03, IRON)
      s.box(HINGE - 0.03, 0.1, -0.03, HINGE + 0.03, TOP - 0.1, 0.03, IRON)
    })
    s.stand(0, 0, 0)
  },
}
const green: Thing = {
  name: 'green of the Plaza de San Francisco', holes: [], lamps: [], room: [], posts: [...SHRUBS.map(([x, z, r]) => ({ x, z, r })), ...fence(HEDGE.map(([u, w]) => at(u, w)), 0.45)], shut: [HEDGE.map(([u, w]) => at(u, w))],
  build() {},
  leafy(s: Shape, ground: Ground) {
    for (const [x, z, r, high] of SHRUBS) clipped(s, x, z, ground(x, z) - 0.05, drum(r, high), PHOTINIA)
    const n = small ? 12 : 26, far = BED.r - RIM - 0.42; hedge(s, Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return [BED.x + Math.cos(a) * far, BED.z + Math.sin(a) * far] }), (x, z) => ground(x, z) - 0.05, 0.5, 0.46, BOX, { closed: true, step: small ? 1.4 : 0.5 })
    hedge(s, divided(HEDGE.map(([u, w]) => at(u, w)), 1.4), (x, z) => ground(x, z) - 0.05, 0.8, 1.05, LAUREL, { step: small ? 1.6 : 0.6 })
    for (const [u, w, r, high] of [[44.2, 46.6, 0.6, 1.7], [47.6, 46.8, 0.55, 1.4], [48.4, 42.6, 0.6, 1.6]]) { const [x, z] = at(u, w); clipped(s, x, z, ground(x, z) - 0.05, cone(r, high), BOX) }
  },
}
const benches: Thing = {
  name: 'benches of the Plaza de San Francisco', holes: [], lamps: [], room: SEATS.map(([x, z]) => ({ x, z, r: 1.5 })),
  posts: PLACES.flatMap(([u, w, turn]) => { const c = Math.cos(turn) * LONG, k = Math.sin(turn) * LONG; return fence([at(u - c, w - k), at(u + c, w + k)], 0.34) }),
  seats: (ground) => PLACES.flatMap(([u, w, turn]) => row(ground, u, w, turn, LONG * 2, SEAT, { back: -0.06, step: 0.6, of: 'bench', from: ORIGIN })),
  build(s, ground) { for (const [x, z, turn] of SEATS) { s.stand(x, ground(x, z), z, ORIGIN.turn + turn); wooden(s) } s.stand(0, 0, 0) },
  tours: [[6.6, 42.7, Math.PI, 6], [28.6, 44.6, Math.PI / 2, 8]].map(([u, w, turn, room]): Place => { const [x, z] = at(u, w); return { x, z, look: ORIGIN.turn + turn, room, tour: true } }),
}
export const square: Thing[] = [enclosure, green, benches, lanterns('lanterns of the Plaza de San Francisco', LAMPS.map(([x, z]) => ({ x, z })), -4.95, ORIGIN.turn)]
