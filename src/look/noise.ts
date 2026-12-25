/** Chance spread over a plane, blended from place to place. */
import * as THREE from 'three/webgpu'
import { dice as chance } from '../core/dice'
import { floor, fract, texture, time, vec2, type Node } from './tsl'

const CHANCES = 256
/** Chance in a picture: far cheaper to look up than to work out at every point. */
const data = (() => { const r = chance(7); return Uint8Array.from({ length: CHANCES * CHANCES }, () => r.next() * 255.99) })()
const chances = (() => {
  const t = new THREE.DataTexture(data, CHANCES, CHANCES, THREE.RedFormat, THREE.UnsignedByteType)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
})()

export const noise = (p: Node): Node => {
  // The corners of a square lie side by side in the picture: the sampler blends them, and the curve makes it smooth.
  const i = floor(p), f = fract(p)
  return texture(chances, i.add(f.mul(f).mul(f.mul(-2).add(3))).add(0.5).div(CHANCES)).level(0).r
}
/** The same worked out here instead of on the graphics card. */
export const noiseAt = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g)
  const at = (a: number, b: number) => data[(b & (CHANCES - 1)) * CHANCES + (a & (CHANCES - 1))] / 255
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
}
/** How still water leans: ripples of four sizes that cross, each turned against the last so that no grid shows. Flat far off, where they would only flicker. */
export const ripples = (at: Node, away: Node): Node => {
  const lean = vec2(0).toVar()
  for (const [turn, size, pace, high] of [[0.5, 0.55, 0.23, 0.05], [1.9, 1.3, 0.41, 0.045], [3.4, 2.9, 0.74, 0.035], [5.0, 6.7, 1.3, 0.02]]) {
    const c = Math.cos(turn), s = Math.sin(turn), p = vec2(at.x.mul(c).add(at.y.mul(s)), at.y.mul(c).sub(at.x.mul(s))).mul(size).add(vec2(time.mul(pace), time.mul(pace * 0.37)))
    const here = noise(p), step_ = 0.22, dx = noise(p.add(vec2(step_, 0))).sub(here), dy = noise(p.add(vec2(0, step_))).sub(here)
    lean.addAssign(vec2(dx.mul(c).sub(dy.mul(s)), dx.mul(s).add(dy.mul(c))).mul(high / step_))
  }
  return lean.div(away.mul(0.02).add(1))
}
