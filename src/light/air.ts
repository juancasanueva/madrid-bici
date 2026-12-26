/**
 * The light in the air of the city as it lies ready made, so that not every visitor has to work it out:
 *  - one grey picture, four parts side by side: how much open sky a spot sees, and to which side (x, y, z) most of it lies
 *  - one colour picture an hour: the light that walls and streets throw back there
 * All have the layers of the air one below the other. tools/light.mjs makes them, `Bake.unfold` reads them.
 */
import { H, W } from '../city/data'
import type { Hour } from './hour'
import type { Lamp } from './lamps'

/** Spots across, along and up; the highest is so many metres over the street. */
export const NX = W / 4, NZ = H / 4, NY = 10, REACH = 64
/** Darkest and brightest light the pictures can tell. In between each step is as much brighter as the one before. */
export const RANGE: Record<Hour, readonly [number, number]> = { afternoon: [0.03, 1.7], evening: [0.002, 1.7] }
/** An evenly open part of the sky draws no farther to its side than this. */
export const DRAW = 0.25

export const file = (what: 'sight' | Hour) => `look/air-${what}.webp`

const byte = (share: number) => Math.round(Math.min(Math.max(share, 0), 1) * 255)
/** Light as a step of the picture, and back. */
export const step = (light: number, hour: Hour) => { const [low, high] = RANGE[hour]; return byte(Math.log(Math.max(light, low) / low) / Math.log(high / low)) }
export const lightOf = (step: number, hour: Hour) => { const [low, high] = RANGE[hour]; return low * (high / low) ** (step / 255) }
/** How open, as a step; and how far to one side. */
export const openStep = (share: number) => byte(share)
export const sideStep = (side: number) => byte(side / DRAW / 2 + 0.5)
export const sideOf = (step: number) => (step / 255 - 0.5) * 2 * DRAW

/**
 * Inside houses there is no light to tell of. What stands round about is drawn on into them, evenly: edges would cost
 * room in the picture and leave a rim along the walls. free: 1 where the air is, 0 in houses; one layer.
 */
export function drawnOn(values: Float32Array, free: Uint8Array, wide: number, deep: number): Float32Array {
  const out = Float32Array.from(values, (v, i) => (free[i] ? v : 0))
  if (wide < 2 && deep < 2) return out
  // The same at half the size tells what lies farther off.
  const w = Math.ceil(wide / 2), d = Math.ceil(deep / 2), sum = new Float32Array(w * d), many = new Uint8Array(w * d)
  for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) if (free[j * wide + i]) { const k = (j >> 1) * w + (i >> 1); sum[k] += values[j * wide + i]; many[k]++ }
  for (let k = 0; k < sum.length; k++) if (many[k]) sum[k] /= many[k]
  const coarse = drawnOn(sum, many.map((n) => (n ? 1 : 0)), w, d)
  for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) {
    if (free[j * wide + i]) continue
    const u = Math.min(Math.max(i / 2 - 0.25, 0), w - 1), v = Math.min(Math.max(j / 2 - 0.25, 0), d - 1), a = Math.floor(u), b = Math.floor(v), a1 = Math.min(a + 1, w - 1), b1 = Math.min(b + 1, d - 1)
    out[j * wide + i] = (coarse[b * w + a] * (1 - u + a) + coarse[b * w + a1] * (u - a)) * (1 - v + b) + (coarse[b1 * w + a] * (1 - u + a) + coarse[b1 * w + a1] * (u - a)) * (v - b)
  }
  return out
}

/** A number for all the light depends on. Pictures with another one are out of date. */
export function stampOf(lamps: Lamp[], ...more: ArrayLike<number>[]) {
  let h = 0x811c9dc5
  const add = (v: number) => { h = Math.imul(h ^ (Math.round(v * 50) | 0), 0x01000193) }
  for (const l of lamps) for (const v of [l.x, l.z, l.high, l.power * 10, ...l.tone, l.reach]) add(v)
  for (const list of more) for (let i = 0; i < list.length; i++) add(list[i])
  return (h >>> 0).toString(16)
}
