/** Chance spread over a plane, blended from place to place. */
import * as THREE from 'three/webgpu'
import { dice as chance } from '../core/dice'
import { floor, fract, texture, type Node } from './tsl'

const CHANCES = 256
/** Chance in a picture: far cheaper to look up than to work out at every point. */
const chances = (() => {
  const r = chance(7), data = Uint8Array.from({ length: CHANCES * CHANCES }, () => r.next() * 255.99)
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
