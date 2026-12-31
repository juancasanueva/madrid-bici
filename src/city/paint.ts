/** Road markings: lines, crossings, arrows and bicycle signs, laid on the street and worn by the traffic. */
import * as THREE from 'three/webgpu'
import { parted } from '../core/pieces'
import type { Light } from '../look/lit'
import { S } from '../look/surfaces'
import { attribute, Discard, finding, float, mix, normalWorldGeometry, positionWorld, smoothstep, step, vec3 } from '../look/tsl'
import type { City } from './data'
import type { Floor } from './floor'
import { noise } from '../look/noise'
import { stands } from './levels'
import { hollows, onTar, soak } from './rain'
import { paint as marked } from './viaduct/deck'

/** Corners in turn, x along the sign and y across it, both from -0.5 to 0.5. */
type Shape = [number, number][][]

const ring = (x: number, y: number, r: number, thick: number, squash: number): Shape => Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2, b = ((i + 1) / 14) * Math.PI * 2
  const at = (t: number, k: number): [number, number] => [x + Math.cos(t) * k * squash, y + Math.sin(t) * k]
  return [at(a, r), at(b, r), at(b, r - thick), at(a, r - thick)]
})
const bar = (x0: number, y0: number, x1: number, y1: number, thick: number): Shape => {
  const l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * thick * 0.5, ny = ((x1 - x0) / l) * thick * 0.5
  return [[[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]]]
}
const SHAPES: Shape[] = [
  [[[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]],
  [[[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]],
  [[[-0.5, -0.05], [0.08, -0.05], [0.08, 0.05], [-0.5, 0.05]], [[0.08, -0.2], [0.5, 0], [0.5, 0], [0.08, 0.2]]],
  // Seen by a rider coming from behind: wheels side by side, the frame between them.
  [...ring(-0.2, -0.27, 0.2, 0.045, 0.62), ...ring(-0.2, 0.27, 0.2, 0.045, 0.62), ...bar(-0.2, -0.27, 0.0, -0.12, 0.04), ...bar(-0.2, -0.27, -0.2, 0.02, 0.04), ...bar(-0.2, 0.02, 0.02, 0.17, 0.04),
    ...bar(0.0, -0.12, 0.02, 0.17, 0.04), ...bar(-0.2, 0.02, 0.05, -0.14, 0.04), ...bar(0.05, -0.2, 0.05, -0.07, 0.04), ...bar(-0.2, 0.27, 0.1, 0.15, 0.04), ...bar(0.1, 0.15, 0.1, 0.27, 0.04),
    ...bar(0.24, 0, 0.34, -0.2, 0.05), ...bar(0.24, 0, 0.34, 0.2, 0.05), ...bar(0.36, 0, 0.46, -0.2, 0.05), ...bar(0.36, 0, 0.46, 0.2, 0.05)],
  [[[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]],
]

export function buildPaint(city: City, floor: Floor, light: Light) {
  const pos: number[] = [], own: number[] = [], idx: number[] = []
  // The bridge over the Calle de Segovia is painted by itself.
  for (const [p, high] of [[city.paint, (x: number, z: number) => floor.at(x, z)], [marked(), stands((x, z) => floor.at(x, z))]] as const) for (let i = 0; i < p.length; i += 6) {
    const kind = p[i], x = p[i + 1], z = p[i + 2], long = p[i + 4], wide = p[i + 5]
    const c = Math.cos(p[i + 3]), s = Math.sin(p[i + 3])
    const wear = Math.sin(i * 12.9898) * 43758.5453 % 1
    // Long lines are cut up so that they follow the street.
    const parts = kind < 2 || kind === 4 ? Math.max(1, Math.ceil(long / 1.8)) : 1
    for (const quad of SHAPES[kind]) for (let k = 0; k < parts; k++) {
      const first = pos.length / 3
      for (const [u, v] of quad) {
        const along = (((u + 0.5 + k) / parts) - 0.5) * long, across = v * wide
        const px = x + c * along - s * across, pz = z + s * along + c * across
        pos.push(px, high(px, pz) + 0.012, pz)
        own.push(kind === 4 ? -Math.abs(wear) - 0.001 : Math.abs(wear))
      }
      // Faces look up.
      idx.push(first, first + 2, first + 1, first, first + 3, first + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('own', new THREE.BufferAttribute(new Float32Array(own), 1))
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1))
  g.computeVertexNormals()
  const look = light.look
  const f = finding(() => {
    const at = positionWorld.xz
    const mark = attribute('own', 'float'), own_ = mark.abs()
    const stones = look.grain(S.asphalt, at.div(1.25)).x, cracks = look.grain(S.cracked, at.div(3.1)).x
    // Paint goes first where wheels pass, on the tops of the stones and along cracks.
    const patches = noise(at.mul(0.9).add(17)).mul(0.5).add(noise(at.mul(4.7)).mul(0.34)).toVar()
    const left = patches.add(float(0.72).sub(own_.mul(0.3))).sub(stones.sub(1).mul(0.42)).sub(float(1).sub(cracks).max(0).mul(0.55)).toVar()
    // What is gone shows the street below; what is about to go has let the tar through.
    Discard(left.lessThan(0.7))
    const thin = smoothstep(0.7, 0.98, left).mul(0.6).add(0.4), dirt = noise(at.mul(0.45).add(60)).mul(0.6).add(noise(at.mul(2.3).add(7)).mul(0.4))
    const hue = mix(vec3(0.045, 0.21, 0.085), mix(vec3(0.4, 0.375, 0.335), vec3(0.55, 0.54, 0.51), dirt), step(0, mark))
    const colour = hue.mul(thin).mul(stones.mul(0.3).add(0.7)).toVar(), rough = float(0.72).toVar()
    const wet = soak({ colour, rough, stands: onTar(hollows(at), light.bake.kerb(positionWorld).x).sub(0.006).sub(stones.sub(1).mul(0.05)), lying: 1 })
    return { colour, rough, wet }
  })
  const material = light.dress(new THREE.MeshStandardNodeMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), { albedo: f.colour, rough: f.rough, face: normalWorldGeometry, wet: f.wet })
  const mesh = new THREE.Mesh(g, material)
  mesh.name = 'paint'
  mesh.matrixAutoUpdate = false
  mesh.receiveShadow = true
  return parted(mesh)
}
