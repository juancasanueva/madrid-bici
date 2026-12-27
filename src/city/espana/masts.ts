/** What lights the Plaza de España: tall masts of rusty steel with bunches of spotlights about the circle, and slender posts along the paths. */
import type { Lamp } from '../../light/lamps'
import { small } from '../../core/small'
import { paint, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { RING } from './places'

const RUST = paint([0.135, 0.058, 0.024], 'plain', { rough: 0.88 }), DARK = paint([0.06, 0.03, 0.016], 'plain', { rough: 0.9 }), GREY = paint([0.27, 0.275, 0.28], 'plain', { rough: 0.45, metal: 0.5 }), PALE = paint([0.44, 0.44, 0.43], 'plain', { rough: 0.5, metal: 0.3 }), PAD = paint([0.3, 0.3, 0.3], 'stone', { rough: 0.8 })
const GLASS = paint([1, 0.86, 0.68], 'lamp', { glow: 3.2 }), SOFT = paint([1, 0.8, 0.56], 'lamp', { glow: 2.4 })
export const MASTS: [x: number, z: number, high: number][] = [[-841, -630.1, 19], [-854, -605.6, 18.4], [-815.1, -639, 18.6], [-790.2, -628.3, 19.4], [-789.1, -577, 18.2], [-813.7, -565, 18], [-778.9, -602.5, 19]]
/** Along the paths through the lower half and beside the path for bicycles. */
export const POSTS: Spot[] = [[-858.6, -589.2], [-875.3, -580.9], [-883.5, -566.2], [-889.6, -550.5], [-886.4, -531.8], [-896.2, -515.1], [-890.6, -496.5], [-899.7, -478.0], [-901.6, -457.5], [-880.4, -541.7], [-866.2, -546.4], [-851.9, -551.1], [-837.5, -555.9], [-896.2, -537.9], [-913.5, -540.3], [-929.6, -533.9], [-946.7, -537.9], [-963.4, -533.0], [-980.2, -533.0], [-953.3, -527.2], [-948.4, -514.3], [-937.9, -502.4], [-929.9, -487.6], [-915.5, -479.5], [-875.7, -445.2], [-877.2, -429.1], [-878.7, -412.9], [-898.7, -440.3], [-877.8, -497.2], [-918.4, -593.9], [-946.3, -577.0], [-974.4, -553.1], [-962.0, -543.3], [-939.6, -520.7], [-924.8, -513.9], [-914.8, -501.1], [-902.4, -491.3], [-916.7, -577.5], [-904.0, -563.4], [-882.5, -612.0], [-795.7, -690.4], [-806.7, -679.2], [-820.3, -668.1], [-834.1, -658.1], [-848.0, -648.1], [-861.9, -638.2], [-875.7, -628.2], [-903.6, -608.4], [-931.7, -588.8], [-960.3, -570.2]]
const HIGH = 4.9, TONE: [number, number, number] = [1, 0.8, 0.56]

/** A tin with a lamp in it, at the end of a short arm, that looks along `to`. */
function spot(s: Shape, at: P3, to: P3, r: number, long: number, glass = GLASS) {
  const l = Math.hypot(...to), d: P3 = [to[0] / l, to[1] / l, to[2] / l], on = (k: number): P3 => [at[0] + d[0] * k, at[1] + d[1] * k, at[2] + d[2] * k]
  s.tube([on(-long * 0.55), on(-long * 0.45), on(long * 0.45), on(long * 0.5)], [r * 0.7, r * 0.95, r, r * 0.98], GREY, 10)
  disc(s, on(long * 0.47), d, r * 0.93, glass)
  disc(s, on(-long * 0.55), [-d[0], -d[1], -d[2]], r * 0.72, GREY)
}
function disc(s: Shape, m: P3, n: P3, r: number, what: Parameters<Shape['flat']>[1]) {
  const side: P3 = Math.abs(n[1]) > 0.95 ? [1, 0, 0] : [n[2] / Math.hypot(n[0], n[2]), 0, -n[0] / Math.hypot(n[0], n[2])], up: P3 = [n[1] * side[2] - n[2] * side[1], n[2] * side[0] - n[0] * side[2], n[0] * side[1] - n[1] * side[0]]
  s.flat(Array.from({ length: 10 }, (_, i): P3 => { const a = (i / 10) * Math.PI * 2, c = Math.cos(a) * r, t = Math.sin(a) * r; return [m[0] + side[0] * c + up[0] * t, m[1] + side[1] * c + up[1] * t, m[2] + side[2] * c + up[2] * t] }), what)
}

/** Four lengths of box steel, each a little thinner, flanges of dark steel along its corners and a grey collar at every joint. */
function mast(s: Shape, high: number) {
  s.lathe([[0.62, -0.1], [0.62, 0.035], [0, 0.04]], 24, PAD)
  s.box(-0.2, 0, -0.2, 0.2, 0.62, 0.2, GREY, 'b')
  const cuts = [0.62, high * 0.34, high * 0.6, high * 0.81, high], half = [0.175, 0.15, 0.125, 0.1]
  half.forEach((h, i) => {
    const [a, b] = [cuts[i], cuts[i + 1]]
    s.box(-h, a, -h, h, b, h, RUST, 'b')
    for (const [u, w] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.box(u * h - (w ? h * 0.5 : 0.006) - (u < 0 ? 0.02 : 0), a + 0.08, w * h - (u ? h * 0.5 : 0.006) - (w < 0 ? 0.02 : 0), u * h + (w ? h * 0.5 : 0.006) + (u > 0 ? 0.02 : 0), b - 0.08, w * h + (u ? h * 0.5 : 0.006) + (w > 0 ? 0.02 : 0), DARK, 'tb')
    if (i) s.box(-h - 0.045, a - 0.07, -h - 0.045, h + 0.045, a + 0.07, h + 0.045, GREY)
  })
  // Spotlights at two heights, the lower ones more; all turned to the middle of the circle.
  for (const [up, list] of [[0.7, [[-0.75, 0.42], [0.75, 0.42], [-0.35, 0.6], [0.35, 0.6]]], [0.9, [[-0.5, 0.42], [0.5, 0.42]]]] as [number, Spot[]][]) {
    s.bar([-0.62, high * up, 0.2], [0.62, high * up, 0.2], 0.05, 0.05, GREY)
    list.forEach(([aim, w], i) => { const u = (i - (list.length - 1) / 2) * 0.36; s.bar([u, high * up, 0.2], [u, high * up, w], 0.03, 0.03, GREY); spot(s, [u, high * up - 0.02, w + 0.06], [aim * 0.5, -0.85, 0.75], 0.15, 0.36) })
  }
}

/** A round post with two tins at its head, one over the other. */
function post(s: Shape) {
  s.lathe([[0.1, 0], [0.1, 0.02], [0.055, 0.03], [0.052, HIGH], [0, HIGH + 0.01]], 10, PALE)
  s.box(-0.056, 0.55, -0.01, 0.056, 0.95, 0.062, PALE, 'k')
  for (const [y, aim] of [[HIGH - 0.18, 0.5], [HIGH - 0.62, -0.35]]) { s.bar([0, y, 0], [0, y, 0.16], 0.035, 0.035, PALE); spot(s, [0, y - 0.02, 0.2], [aim * 0.4, -1, 0.42], 0.075, 0.3, SOFT) }
}
/** Posts look along the path, away from their neighbour or towards it, as they were turned when they were set. */
const look = (i: number) => (i * 2.4) % 6.283

export const masts: Thing = {
  name: 'masts', holes: [], room: [...MASTS.map(([x, z]) => ({ x, z, r: 1.4 })), ...POSTS.map(([x, z]) => ({ x, z, r: 0.8 }))],
  posts: [...MASTS.map(([x, z]) => ({ x, z, r: 0.42 })), ...POSTS.map(([x, z]) => ({ x, z, r: 0.12 }))],
  lamps: [...MASTS.map(([x, z, high]): Lamp => { const l = Math.hypot(RING.x - x, RING.z - z); return { x: x + ((RING.x - x) / l) * 5, z: z + ((RING.z - z) / l) * 5, high: high * 0.7, power: 1.1, tone: [1, 0.86, 0.68], reach: 30 } }), ...POSTS.map(([x, z]): Lamp => ({ x, z, high: HIGH - 0.4, power: 0.5, tone: TONE, reach: 13 }))],
  build(s, ground) {
    for (const [x, z, high] of MASTS) { s.stand(x, ground(x, z), z, Math.atan2(-(RING.x - x), RING.z - z)); mast(s, high) }
    POSTS.forEach(([x, z], i) => { s.stand(x, ground(x, z), z, look(i)); post(s) })
  },
}
/** Their light in the haze; how high the ground lies is only known in the game. */
export const shining = (ground: (x: number, z: number) => number): Thing['halos'] => [
  ...MASTS.flatMap(([x, z, high]) => [0.7, 0.9].map((k) => ({ x, z, y: ground(x, z) + high * k, r: 1.5, tone: [1, 0.86, 0.68] as [number, number, number] }))),
  ...(small ? [] : POSTS.map(([x, z]) => ({ x, z, y: ground(x, z) + HIGH - 0.4, r: 0.5, tone: TONE }))),
]
