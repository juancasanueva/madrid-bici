/** The lamps of the Plaza de Oriente, black iron with a crown on every lantern: one on a tall fluted post along the garden, five on a candelabrum before the palace and the opera. */
import type { Lamp } from '../../light/lamps'
import { small } from '../../core/small'
import { paint, type P3, type Shape } from '../shape'
import { turned, type Thing } from '../thing'
import { ORIGIN } from './places'

const IRON = paint([0.018, 0.022, 0.021], 'plain', { rough: 0.44, metal: 0.5 }), GLASS = paint([1, 0.74, 0.46], 'lamp', { glow: 2.1 })
const around = (n: number, by = 0) => Array.from({ length: n }, (_, i) => ((i + by) / n) * Math.PI * 2)

/** Along the paths of the garden, on both sides of the middle way. */
/** Along the avenue of the northern garden, and two in the southern one. */
const ASIDE: [number, number][] = [[-44, -92.5], [-30.2, -95.2], [-16.4, -95.2], [-6.2, -98.8], [6, -98.8], [-41.5, 97], [-14.5, 97.5]]
export const POSTS: [number, number][] = [1, -1].flatMap((side) => ([[-53, 57], [-33, 57], [-13, 57], [12, 57], [38.4, 57], [-32.6, 37.9], [-13, 37.9], [12.4, 37.9], [-53, 13.8], [-13, 14.4], [22, 10.4], [50.6, 15.6], [46.8, 27.1]] as const).map(([u, w]): [number, number] => [u, w * side])).concat(ASIDE)
/** Before the palace as the map has them, the same in the north, and two before the opera. */
export const GREAT: [number, number][] = [[-87.8, 47.8], [-87.8, 64.3], [-88.1, 78.5], [-69.9, 48], [-70, 63.9], [-70.1, 78.7], [-88, 20.4], [-87.8, -47.8], [-87.8, -64.3], [-88.1, -78.5], [-69.9, -48], [-70, -63.9], [-70.1, -78.7], [-88, -20.4], [65.8, -11.6], [65.8, 12]]
/** How high the lanterns stand, from the ground to the foot of the glass. */
export const HIGH = 4.05
const ARMS = 4.3, REACH = 0.92, OVER = 5.05

/** Glass that opens upwards between bars, under a gallery of leaves, a dome and a crown; k: how large; gilt: what its leaves and its crown are made of. */
export function lantern(s: Shape, u: number, v: number, w: number, k = 1, gilt = IRON) {
  const at = (line: [number, number][]) => line.map(([r, y]): [number, number] => [r * k, v + y * k])
  s.lathe(at([[0.02, -0.16], [0.05, -0.12], [0.03, -0.08], [0.06, -0.04], [0.15, 0]]), 10, IRON, u, w).lathe(at([[0.145, 0], [0.215, 0.5]]), 12, GLASS, u, w)
  s.lathe(at([[0.225, 0.49], [0.245, 0.5], [0.25, 0.54], [0.225, 0.56], [0.225, 0.61], [0.262, 0.63], [0.262, 0.655], [0.23, 0.67], [0.215, 0.74], [0.17, 0.82], [0.095, 0.88], [0.085, 0.92], [0.1, 0.935], [0.1, 0.96], [0.05, 0.965], [0, 0.97]]), 14, IRON, u, w)
  for (const a of around(4)) { const c = Math.cos(a), z = Math.sin(a), p = (r: number, y: number): P3 => [u + c * r * k, v + y * k, w + z * r * k]; s.bar(p(0.148, 0), p(0.22, 0.5), 0.014 * k, 0.014 * k, IRON, [c, 0, z]).tube([p(0.05, -0.12), p(0.13, -0.1), p(0.165, -0.02)], 0.011 * k, IRON, 4) }
  // The gallery, and the crown on top.
  for (const a of around(12)) { const c = Math.cos(a), z = Math.sin(a), p = (r: number, y: number): P3 => [u + c * r * k, v + y * k, w + z * r * k]; s.tube([p(0.258, 0.64), p(0.272, 0.7), p(0.262, 0.745)], [0.024 * k, 0.018 * k, 0.003], gilt, 4) }
  for (const a of around(8, 0.5)) { const c = Math.cos(a), z = Math.sin(a), p = (r: number, y: number): P3 => [u + c * r * k, v + y * k, w + z * r * k]; s.tube([p(0.095, 0.95), p(0.118, 1), p(0.108, 1.045)], [0.017 * k, 0.012 * k, 0.003], gilt, 4) }
}
/** A star of flutes, one ring of the shaft. */
export const star = (r: number, y: number): P3[] => around(small ? 14 : 24).map((a, i) => { const d = i % 2 ? r * 0.86 : r; return [Math.cos(a) * d, y, -Math.sin(a) * d] })
/** The foot and the shaft, up to `top`; k: how stout. */
export function post(s: Shape, top: number, k: number) {
  s.lathe(([[0.27, -0.2], [0.27, 0.1], [0.24, 0.14], [0.2, 0.17], [0.18, 0.22], [0.165, 0.7], [0.19, 0.74], [0.19, 0.79], [0.15, 0.83], [0.12, 0.9], [0.135, 1.0], [0.125, 1.12], [0.1, 1.2], [0.115, 1.23], [0.115, 1.27], [0.085, 1.3]] as [number, number][]).map(([r, y]) => [r * k, y]), 16, IRON)
  for (const a of around(8)) { const c = Math.cos(a), z = Math.sin(a); s.bar([c * 0.172 * k, 0.26, z * 0.172 * k], [c * 0.16 * k, 0.66, z * 0.16 * k], 0.05 * k, 0.014, IRON, [c, 0, z]).tube([[c * 0.1 * k, 1.25, z * 0.1 * k], [c * 0.105 * k, 1.42, z * 0.105 * k], [c * 0.118 * k, 1.5, z * 0.118 * k]], [0.026 * k, 0.02 * k, 0.004], IRON, 4) }
  s.skin([star(0.078 * k, 1.28), star(0.074 * k, 2.2), star(0.058 * k, top - 0.42)], IRON)
  s.lathe(([[0.06, top - 0.44], [0.085, top - 0.42], [0.085, top - 0.38], [0.055, top - 0.35], [0.06, top - 0.28], [0.095, top - 0.2], [0.1, top - 0.17], [0.05, top - 0.12]] as [number, number][]).map(([r, y]) => [r * k, y]), 12, IRON)
}
/** An arm in scrolls, out to the side and up again under its lantern. */
function arm(s: Shape, a: number) {
  const c = Math.cos(a), z = Math.sin(a), way = (line: [number, number][]) => line.map(([r, y]): P3 => [c * r, ARMS + y, z * r])
  s.tube(way([[0.05, -0.62], [0.2, -0.6], [0.38, -0.46], [0.56, -0.4], [0.74, -0.44], [0.87, -0.36], [REACH, -0.22], [REACH, -0.12]]), [0.034, 0.03, 0.028, 0.026, 0.026, 0.026, 0.024, 0.022], IRON, 6)
  const roll = (r: number, y: number, size: number, from: number, turns: number, n = small ? 9 : 14) => way(Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = i / n, b = from + turns * Math.PI * 2 * t, d = size * (1 - t * 0.8); return [r + Math.cos(b) * d, y + Math.sin(b) * d] }))
  s.tube(roll(0.24, -0.28, 0.18, -Math.PI * 0.5, 1.3), 0.018, IRON, 5).tube(roll(0.52, -0.56, 0.13, Math.PI * 0.5, -1.2), 0.015, IRON, 5).tube(roll(0.73, -0.28, 0.12, -Math.PI * 0.5, 1.2), 0.014, IRON, 5)
  // A round shield where the scrolls meet, with a leaf on each side.
  s.lathe([[0, ARMS - 0.52], [0.05, ARMS - 0.5], [0.062, ARMS - 0.44], [0.05, ARMS - 0.38], [0, ARMS - 0.36]], 8, IRON, c * 0.42, z * 0.42)
  lantern(s, c * REACH, ARMS, z * REACH, 0.9)
}

const map = (list: [number, number][]) => list.map(([u, w]) => { const [x, z] = turned(ORIGIN, u, w); return { x, z } })
const single = map(POSTS), many = map(GREAT), TONE: [number, number, number] = [0.62, 0.42, 0.19], WARM: Lamp['tone'] = [1, 0.74, 0.44]

/** Five lanterns each, one over four, wherever they stand, or one over as many as told; floor: how high the pavement lies there. */
export const candelabra = (name: string, places: { x: number; z: number }[], floor: number, arms = 4, turn = ORIGIN.turn): Thing => ({
  name, holes: [],
  posts: places.map((p) => ({ ...p, r: 0.42 })), room: places.map((p) => ({ ...p, r: 1.2 })),
  lamps: places.map((p) => ({ ...p, high: ARMS + 0.4, power: 1, tone: WARM, reach: 28 })),
  halos: places.flatMap(({ x, z }) => [{ x, y: floor + OVER + 0.26, z, r: 0.8, tone: TONE }, ...around(arms).map((a) => { const [p, q] = turned({ x, z, turn }, Math.cos(a) * REACH, Math.sin(a) * REACH); return { x: p, y: floor + ARMS + 0.24, z: q, r: 0.7, tone: TONE } })]),
  build(s, ground) {
    for (const { x, z } of places) {
      s.stand(x, ground(x, z), z, turn)
      s.lathe([[0.46, -0.2], [0.46, 0.12], [0.43, 0.16], [0.36, 0.17]], 8, paint([0.4, 0.39, 0.365], 'stone', { rough: 0.8 }))
      post(s, OVER, 1.35); for (const a of around(arms)) arm(s, a); lantern(s, 0, OVER, 0)
    }
    s.stand(0, 0, 0)
  },
})

/** One lantern each on a fluted post; floor: how high the pavement lies there. */
export const lanterns = (name: string, places: { x: number; z: number }[], floor: number, turn = ORIGIN.turn): Thing => ({
  name, holes: [],
  posts: places.map((p) => ({ ...p, r: 0.27 })), room: places.map((p) => ({ ...p, r: 0.8 })),
  lamps: places.map((p) => ({ ...p, high: HIGH + 0.2, power: 0.62, tone: WARM, reach: 20 })),
  halos: places.map(({ x, z }) => ({ x, y: floor + HIGH + 0.26, z, r: 0.75, tone: TONE })),
  build(s, ground) { for (const { x, z } of places) { s.stand(x, ground(x, z), z, turn); post(s, HIGH, 1); lantern(s, 0, HIGH, 0) } s.stand(0, 0, 0) },
})

export const lamps: Thing[] = [lanterns('lanterns', single, -0.87), candelabra('candelabra', many, -0.87)]
