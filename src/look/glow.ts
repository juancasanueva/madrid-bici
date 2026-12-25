/** Light that lamps and shop windows give: warm pools on the ground, and the soft bloom of a lamp seen in the haze. */
import * as THREE from 'three/webgpu'
import { cameraPosition, cameraViewMatrix, exp, instancedBufferAttribute, mix, normalize, positionGeometry, uv, varying, vec3, vec4, type Node } from './tsl'
import type { Light } from './lit'

/** A place that is lit from close by: r is how far the light reaches, power 1 a bright shop window. */
export interface Pool { x: number; z: number; r: number; power?: number }

/** All pools seen from above, a point a metre. */
export function spread(pools: Pool[], wide: number, deep: number): Uint8Array {
  const sum = new Float32Array(wide * deep)
  for (const { x, z, r, power = 1 } of pools) {
    const u = x + wide / 2, v = z + deep / 2
    for (let j = Math.max(Math.floor(v - r), 0); j <= Math.min(Math.ceil(v + r), deep - 1); j++) for (let i = Math.max(Math.floor(u - r), 0); i <= Math.min(Math.ceil(u + r), wide - 1); i++) {
      const d = Math.hypot(i - u, j - v) / r
      if (d < 1) sum[j * wide + i] += power * (1 - d * d) ** 2
    }
  }
  const out = new Uint8Array(sum.length)
  // Many lights close together get brighter only slowly.
  for (let i = 0; i < out.length; i++) out[i] = Math.min(255, Math.round((1 - Math.exp(-sum[i] * 2.2)) * 260))
  return out
}

/** What falls out of shop windows onto the pavement. */
export const shopPools = (shops: { x: number; z: number; nx: number; nz: number; trade: number; wide: number }[]): Pool[] =>
  shops.map((s) => ({ x: s.x + s.nx * 1.3, z: s.z + s.nz * 1.3, r: 2.2 + s.wide * 0.35, power: s.trade === 6 ? 0.35 : 0.6 }))

/** The pools as a picture for `Bake.pools`. */
export function poolSheet(pools: Pool[], wide: number, deep: number) {
  const t = new THREE.DataTexture(spread(pools, wide, deep) as any, wide, deep, THREE.RedFormat, THREE.UnsignedByteType)
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

/** How bright a halo is at a point of its picture: a small hot middle and a wide faint skirt. */
export const halo = (at: Node = uv()): Node => {
  const d = at.sub(0.5).length().mul(2)
  return exp(d.mul(d).mul(-26)).mul(0.8).add(exp(d.mul(-5.2)).mul(0.34)).sub(0.002).max(0)
}

/**
 * Halos round lamps that stand still: x, y, z of the lamp, r the reach of the glow in metres, tone its colour.
 * They fade where the sun shines on the lamp, and hide behind what stands in front of them.
 */
export function buildHalos(lamps: { x: number; y: number; z: number; r: number; tone: [number, number, number] }[], light: Light) {
  const spot = new Float32Array(lamps.flatMap((l) => [l.x, l.y, l.z, l.r])), tone = new Float32Array(lamps.flatMap((l) => l.tone))
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const at = instancedBufferAttribute(new THREE.InstancedBufferAttribute(spot, 4)), own = instancedBufferAttribute(new THREE.InstancedBufferAttribute(tone, 3))
  const axis = (k: 'x' | 'y') => vec3(cameraViewMatrix.element(0)[k], cameraViewMatrix.element(1)[k], cameraViewMatrix.element(2)[k])
  // A little towards the eye, or the lamp itself would cut it.
  const eye = normalize(cameraPosition.sub(at.xyz))
  m.positionNode = at.xyz.add(eye.mul(at.w.mul(0.3).min(0.35))).add(axis('x').mul(positionGeometry.x).add(axis('y').mul(positionGeometry.y)).mul(at.w.mul(2)))
  m.colorNode = vec4(varying(own.mul(mix(1, 0.3, light.bake.sunlit(at.xyz, 1)))).mul(halo()), 1)
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)
  mesh.count = lamps.length
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = false
  mesh.name = 'halos'
  return mesh
}
