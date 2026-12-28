/** Clear glass one looks through: what it mirrors is added to what stands behind it. */
import * as THREE from 'three/webgpu'
import type { Light } from '../look/lit'
import { abs, cameraPosition, dot, float, mix, normalize, normalWorldGeometry, positionWorld, pow, saturate, vec3 } from '../look/tsl'
import { noise } from '../look/noise'
import type { P3 } from './shape'

/** Panes of three or four corners, flat each by itself, so that every one shows another piece of the sky. outer: those of halls that nobody enters; seen from within, through the hall, they are left out. */
export function panes(list: P3[][], outer: P3[][] = []) {
  const pos: number[] = [], nor: number[] = [], idx: number[] = []
  for (const [which, both] of [[list, true], [outer, false]] as const) for (const p of which) {
    const [a, b, c] = [p[0], p[1], p[p.length - 1]], u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => c[k] - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n), k = pos.length / 3
    if (l < 1e-6) continue
    for (const q of p) { pos.push(...q); nor.push(n[0] / l, n[1] / l, n[2] / l) }
    for (let i = 1; i + 1 < p.length; i++) { idx.push(k, k + i, k + i + 1); if (both) idx.push(k, k + i + 1, k + i) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); g.setIndex(idx)
  return g
}

export function clear(light: Light) {
  const m = new THREE.MeshStandardNodeMaterial({ transparent: true, depthWrite: false })
  // Seen from either side it looks to the eye.
  const eye = normalize(cameraPosition.sub(positionWorld)), n = normalize(normalWorldGeometry), toward = n.mul(dot(n, eye).sign()), facing = saturate(abs(dot(n, eye)))
  // Dust of the street, thicker near the foot, and what the rain made of it.
  const dust = noise(positionWorld.xz.add(positionWorld.y).mul(1.3)).mul(0.6).add(noise(positionWorld.xy.mul(vec3(4, 0.7, 1).xy)).mul(0.4)).toVar()
  light.dress(m, { albedo: mix(vec3(0.012, 0.02, 0.022), vec3(0.16, 0.155, 0.145), dust.mul(0.3)), rough: float(0.05).add(dust.mul(0.03)), normal: toward, face: toward, shine: 0.13, glass: true })
  m.opacityNode = mix(0.62, 0.24, pow(facing, 0.6)).add(dust.mul(0.1))
  m.blending = THREE.CustomBlending
  m.blendSrc = THREE.OneFactor
  m.blendDst = THREE.OneMinusSrcAlphaFactor
  return m
}
