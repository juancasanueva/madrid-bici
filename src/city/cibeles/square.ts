/** What stands about the fountain of Cybele: clipped box and flags among the flowers, tall lamps with six arms, a flame of steel, a great lantern, and two children of stone who hang a garland about a vase. */
import type { Lamp } from '../../light/lamps'
import { small } from '../../core/small'
import type { Flag } from '../flag'
import { clipped, leaf } from '../leafy'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { about, CHILDREN, CONES, FLAME, LANTERN, MASTS, ON, POLES, SHAFTS } from './places'

type Ground = (x: number, z: number) => number
const WHITE = paint([0.62, 0.62, 0.6], 'plain', { rough: 0.35, metal: 0.1 }), GREEN = paint([0.028, 0.05, 0.036], 'plain', { rough: 0.45, metal: 0.35 }), SILVER = paint([0.42, 0.43, 0.44], 'plain', { rough: 0.35, metal: 0.6 }), IRON = paint([0.03, 0.032, 0.033], 'plain', { rough: 0.5, metal: 0.4 })
const STEEL = paint([0.045, 0.046, 0.05], 'plain', { rough: 0.22, metal: 0.75 }), GRANITE = paint([0.42, 0.415, 0.395], 'stone', { rough: 0.75 }), OLD = paint([0.43, 0.38, 0.31], 'stone', { rough: 0.9, shade: 0.25 }), BLOCK = paint([0.44, 0.415, 0.365], 'blocks', { rough: 0.85, shade: 0.2 })
const GLASS = paint([1, 0.9, 0.74], 'lamp', { glow: 3.2 }), PANE = paint([1, 0.82, 0.58], 'lamp', { glow: 2 }), FIRE = paint([1, 0.42, 0.08], 'lamp', { glow: 4 }), HEART = paint([1, 0.75, 0.3], 'lamp', { glow: 5 })
const BOX = leaf([0.045, 0.085, 0.026], 0.6)
export const HIGH = { pole: 9.6, mast: 13.4, lantern: 6.4 } as const
/** The pedestal under the children: a plinth, a block, a slab that juts out. */
const PEDESTAL = { wide: 1.42, deep: 0.98, high: 1.5 }
const ring = CONES.map((a) => about(ON, a)), poles = POLES.map((a) => about(ON, a))

/** Six arms spring from one point, bow outwards, and carry a lamp like the head of a snake at their ends. */
export function mast(s: Shape) {
  const top = HIGH.mast, neck = top - 1.9
  s.lathe([[0.3, -0.1], [0.3, 0.05], [0.17, 0.1], [0.15, 1.1], [0.17, 1.12], [0.17, 1.2], [0.125, 1.26], [0.075, neck], [0.1, neck + 0.02], [0.1, neck + 0.16], [0, neck + 0.2]], small ? 8 : 14, GREEN)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3, high = i % 2 ? 0 : 0.42, c = Math.cos(a), d = Math.sin(a), on = (r: number, v: number): P3 => [c * r, v, d * r], reach = i % 2 ? 2.3 : 1.75
    s.tube([on(0.05, neck), on(0.2, neck + 0.62), on(0.55, neck + 1.2 + high * 0.5), on(reach * 0.62, top - 0.32 + high), on(reach, top - 0.12 + high)], [0.05, 0.045, 0.04, 0.036, 0.032], GREEN, small ? 5 : 8)
    const [x, y, z] = on(reach, top - 0.12 + high), rings = [[-0.05, 0.04, 0.03], [0.12, 0.1, 0.06], [0.42, 0.155, 0.085], [0.66, 0.1, 0.06], [0.76, 0.02, 0.015]].map(([r, wide, thick]) => Array.from({ length: 8 }, (_, k): P3 => { const t = (k / 8) * Math.PI * 2, w = Math.cos(t) * wide, v = Math.sin(t) * thick; return [x + c * r - d * w, y + v + r * 0.05, z + d * r + c * w] }))
    s.skin(rings, SILVER)
    s.flat([[-0.09, 0.14], [0.09, 0.14], [0.1, 0.56], [-0.1, 0.56]].map(([w, r]): P3 => [x + c * r - d * w, y - 0.078 + r * 0.05, z + d * r + c * w]).reverse(), GLASS, true)
  }
}

/** A lantern of glass in iron: six sides, wider at the top, a cap and a point on it. */
function light(s: Shape, u: number, v: number, w: number, k: number) {
  s.lathe([[0.05, 0], [0.11, 0.03], [0.12, 0.06]].map(([r, y]) => [r * k, v + y * k] as const), 6, IRON, u, w).lathe([[0.12, 0.06], [0.2, 0.52]].map(([r, y]) => [r * k, v + y * k] as const), 6, PANE, u, w)
  s.lathe([[0.2, 0.52], [0.24, 0.53], [0.24, 0.57], [0.17, 0.64], [0.1, 0.74], [0.045, 0.78], [0.05, 0.84], [0.02, 0.88], [0, 0.98]].map(([r, y]) => [r * k, v + y * k] as const), 8, IRON, u, w)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.sin(a), d = Math.cos(a); s.bar([u + c * 0.122 * k, v + 0.06 * k, w + d * 0.122 * k], [u + c * 0.203 * k, v + 0.52 * k, w + d * 0.203 * k], 0.016 * k, 0.016 * k, IRON) }
}
function lantern(s: Shape) {
  const top = HIGH.lantern, n = small ? 8 : 16
  s.box(-0.34, -0.2, -0.34, 0.34, 0.16, 0.34, GRANITE, 'b')
  s.lathe([[0.27, 0.16], [0.27, 0.26], [0.2, 0.32], [0.19, 0.95], [0.22, 1], [0.22, 1.07], [0.13, 1.16], [0.09, 1.3], [0.12, 1.36], [0.075, 1.44], [0.06, top - 1.25], [0.1, top - 1.2], [0.1, top - 1.12], [0.05, top - 1.05], [0.045, top - 0.1], [0.08, top - 0.04], [0.05, top]], n, IRON)
  light(s, 0, top, 0, 1.35)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4, c = Math.cos(a), d = Math.sin(a), on = (r: number, v: number): P3 => [c * r, v, d * r]
    s.tube([on(0.05, top - 1.15), on(0.35, top - 1.28), on(0.68, top - 1.15), on(0.78, top - 0.92)], 0.028, IRON, 6).tube([on(0.05, top - 0.62), on(0.24, top - 0.72), on(0.4, top - 0.95), on(0.3, top - 1.1), on(0.24, top - 1.02)], 0.016, IRON, 5)
    light(s, c * 0.78, top - 0.92, d * 0.78, 1)
  }
}

/** A bowl of black steel on a round step, and a flame in it that never goes out. */
function flame(s: Shape) {
  s.lathe([[1.7, -0.3], [1.7, 0.12], [1.66, 0.15], [0, 0.15]], small ? 24 : 48, GRANITE)
  s.lathe([[0.62, 0.15], [0.62, 0.2], [0.42, 0.24], [0.34, 0.6], [0.36, 0.95], [0.52, 1.22], [0.6, 1.3], [0.6, 1.36], [0.55, 1.36], [0.45, 1.26], [0, 1.24]], small ? 20 : 40, STEEL)
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.2 : 0, k = i ? 0.55 + 0.3 * Math.abs(Math.sin(i * 3.1)) : 1; s.lathe([[0.09, 1.24], [0.14, 1.24 + 0.16 * k], [0.1, 1.24 + 0.4 * k], [0.03, 1.24 + 0.66 * k], [0, 1.24 + 0.8 * k]], 7, i % 2 ? FIRE : HEART, Math.cos(a) * r, Math.sin(a) * r) }
}

/** What is left of a fluted column, with a band of new stone where it was broken. */
const shaft = (s: Shape, i: number) => {
  const n = 20, out = (r: number, v: number, deep: number) => Array.from({ length: n * 2 }, (_, k): P3 => { const a = -(k / (n * 2)) * Math.PI * 2, q = r - (k % 2 ? deep : 0); return [Math.cos(a) * q, v, Math.sin(a) * q] })
  s.lathe([[0.31, -0.2], [0.31, 0.46], [0.285, 0.47]], n, OLD).skin([out(0.285, 0.46, 0.028), out(0.27, 1.7, 0.028)], OLD).lathe([[0.285, 1.7], [0.285, 1.92]], n, GRANITE).skin([out(0.268, 1.92, 0.028), out(0.26, 2.6 - i * 0.3, 0.028), out(0.02, 2.63 - i * 0.3, 0)], OLD)
}

export const square: Thing = {
  name: 'about the fountain of Cybele', holes: [],
  posts: [...MASTS.map(([x, z]) => ({ x, z, r: 0.3 })), { x: FLAME.x, z: FLAME.z, r: 1.7 }, { x: LANTERN.x, z: LANTERN.z, r: 0.4 }, ...SHAFTS.map(([x, z]) => ({ x, z, r: 0.35 })), ...fence(([[-0.8, -0.35], [0.8, -0.35], [0.8, 0.35], [-0.8, 0.35]] as Spot[]).map(([u, w]): Spot => [CHILDREN.x + u, CHILDREN.z + w]), 0.65, true)],
  room: [...MASTS.map(([x, z]) => ({ x, z, r: 1.2 })), { x: FLAME.x, z: FLAME.z, r: 2.6 }, { x: LANTERN.x, z: LANTERN.z, r: 1.4 }, { x: CHILDREN.x, z: CHILDREN.z, r: 2.6 }, ...SHAFTS.map(([x, z]) => ({ x, z, r: 0.9 }))],
  shut: [Array.from({ length: 10 }, (_, i): Spot => [FLAME.x + Math.cos(i * 0.628) * 1.7, FLAME.z + Math.sin(i * 0.628) * 1.7])],
  lamps: [...MASTS.map(([x, z]): Lamp => ({ x, z, high: HIGH.mast - 1, power: 1.5, tone: [1, 0.86, 0.66], reach: 30 })), { x: FLAME.x, z: FLAME.z, high: 1.7, power: 0.5, tone: [1, 0.55, 0.2], reach: 8 }, { x: LANTERN.x, z: LANTERN.z, high: HIGH.lantern - 0.6, power: 0.9, tone: [1, 0.8, 0.55], reach: 18 }],
  build(s, ground) {
    MASTS.forEach(([x, z], i) => { s.stand(x, ground(x, z), z, i * 0.7); mast(s) })
    for (const [x, z] of poles) s.stand(x, ground(x, z), z).lathe([[0.16, -0.2], [0.16, 0.12], [0.075, 0.16], [0.07, 1.5], [0.04, HIGH.pole], [0.075, HIGH.pole + 0.03], [0.07, HIGH.pole + 0.12], [0, HIGH.pole + 0.15]], small ? 8 : 12, WHITE)
    s.stand(FLAME.x, ground(FLAME.x, FLAME.z), FLAME.z); flame(s)
    s.stand(LANTERN.x, ground(LANTERN.x, LANTERN.z), LANTERN.z); lantern(s)
    SHAFTS.forEach(([x, z], i) => { s.stand(x, ground(x, z), z, i); shaft(s, i) })
    const { wide, deep, high } = PEDESTAL, { x, z, turn } = CHILDREN
    s.stand(x, ground(x, z), z, turn).box(-wide - 0.02, -0.4, -deep - 0.02, wide + 0.02, 0.32, deep + 0.02, OLD, 'b').box(-wide + 0.07, 0.32, -deep + 0.07, wide - 0.07, 1.16, deep - 0.07, BLOCK, 'bt').box(-wide - 0.03, 1.16, -deep - 0.03, wide + 0.03, high, deep + 0.03, OLD)
  },
  figures: (ground) => [{ name: 'vasekids', x: CHILDREN.x, y: ground(CHILDREN.x, CHILDREN.z) + PEDESTAL.high - 0.02, z: CHILDREN.z, turn: CHILDREN.turn, of: 'white' }],
  flags: (ground): Flag[] => poles.map(([x, z], i) => ({ x, y: ground(x, z) + HIGH.pole - 0.12, z, way: [-0.8 + 0.05 * Math.sin(i * 2.1), 0.6 + 0.07 * Math.sin(i * 3.7)], long: 2.7 })),
  leafy(s, ground) { ring.forEach(([x, z], i) => { const k = 0.94 + 0.1 * Math.abs(Math.sin(i * 4.1)); clipped(s, x, z, ground(x, z), [[0.42, 0], [0.62, 0.35], [0.66, 0.75], [0.6, 1.15], [0.44, 1.6], [0.24, 1.95], [0.08, 2.13], [0.01, 2.17]].map(([r, y]): [number, number] => [r, y * k]), BOX) }) },
}
export const shining = (ground: Ground): Thing['halos'] => [...MASTS.map(([x, z]) => ({ x, z, y: ground(x, z) + HIGH.mast - 0.2, r: 1.9, tone: [1, 0.86, 0.66] as [number, number, number] })), { x: FLAME.x, z: FLAME.z, y: ground(FLAME.x, FLAME.z) + 1.7, r: 0.9, tone: [1, 0.5, 0.16] }, { x: LANTERN.x, z: LANTERN.z, y: ground(LANTERN.x, LANTERN.z) + HIGH.lantern + 0.2, r: 1.1, tone: [1, 0.8, 0.55] }]
