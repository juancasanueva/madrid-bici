/** What the west side of the Retiro is made of, and a few shapes its gates, terraces and statues share. */
import { small } from '../../core/small'
import { grown, lid, oblong, run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { turned, type Spot } from '../thing'

export type Ground = (x: number, z: number) => number
/** Grey granite of the gates and walls, the pale stone of the Puerta de España, the warm one of the monument across the water. Lamps shine up at what is lit. */
const grey = paint([0.375, 0.365, 0.345], 'blocks', { rough: 0.84 }), smooth = paint([0.405, 0.394, 0.372], 'stone', { rough: 0.8 }), pale = paint([0.6, 0.582, 0.54], 'stone', { rough: 0.76 })
export const GRANITE = grey, SMOOTH = smooth, WORN = paint([0.31, 0.3, 0.28], 'stone', { rough: 0.9, shade: 0.12 })
export const LIT = { rough: lit(grey), smooth: lit(smooth) } as const, WHITE = { rough: lit(pale), smooth: lit(pale) } as const, DIM = lit(paint([0.28, 0.27, 0.252], 'stone', { rough: 0.9, shade: 0.3 }))
export const POOL = paint([0.02, 0.036, 0.032], 'water', { rough: 0.07 })

/** From here on things are built at a place of the map, their heights from the ground there. */
export function at(s: Shape, ground: Ground, x: number, z: number, turn = 0) { const y = ground(x, z); s.stand(x, y, z, turn); return y }
export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A step or block with its own moulding on a square or an oblong foot; gives back how high its top is. */
export function step(s: Shape, [l, r, b, f]: readonly [number, number, number, number], form: readonly Spot[], what: Paint, top = what) {
  const line = oblong(l, r, b, f), [o, v] = form[form.length - 1]
  run(s, line, form, what); lid(s, grown(line, o), v, top)
  return v
}
/** The corners of something oblong on the map. */
export const corners = (m: { x: number; z: number; turn: number }, [l, r, b, f]: readonly [number, number, number, number]): Spot[] => oblong(l, r, b, f).map(([u, w]) => turned(m, u, w))
/** A round fruit, or a stone ball. */
export const ball = (s: Shape, u: number, v: number, w: number, r: number, what: Paint, n = 7) => s.lathe(([[0, -1], [0.72, -0.7], [1, 0], [0.72, 0.7], [0, 1]] as const).map(([a, b]) => [a * r, v + b * r] as const), n, what, u, w)
/** A leaf of stone or bronze that rises from a place and bends over, its face to the front. */
export function frond(s: Shape, u: number, v: number, w: number, long: number, angle: number, bend: number, wide: number, what: Paint) {
  const n = small ? 3 : 5, mid: P3[] = []
  let [x, y, a] = [u, v, angle]
  for (let i = 0; i <= n; i++) { mid.push([x, y, w + Math.sin((i / n) * Math.PI) * wide * 0.5]); x += (Math.cos(a) * long) / n; y += (Math.sin(a) * long) / n; a += bend / n }
  s.tube(mid, mid.map((_, i) => wide * 0.5 * (1 - (i / n) ** 2 * 0.85)), what, 5)
}
