import * as THREE from 'three/webgpu'

/** By their corners: shapes that share them share it, also when the corners themselves have been let go. */
const known = new WeakMap<object, THREE.Sphere>()

/** Puts a sphere round a shape that has none. three.js does the same as soon as it is drawn, but asks a method for every single number, which takes half a second for this city. */
export function bounded(g: THREE.BufferGeometry) {
  const at = g.attributes.position as THREE.BufferAttribute | undefined
  if (g.boundingSphere || !at) return
  if (known.has(at)) { g.boundingSphere = known.get(at)!; return }
  const p = at.array
  if (!(p instanceof Float32Array) || at.itemSize !== 3 || !p.length || (at as any).isInterleavedBufferAttribute) return g.computeBoundingSphere()
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, far = 0
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2]
    if (x < x0) x0 = x; if (x > x1) x1 = x
    if (y < y0) y0 = y; if (y > y1) y1 = y
    if (z < z0) z0 = z; if (z > z1) z1 = z
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2
  for (let i = 0; i < p.length; i += 3) { const x = p[i] - cx, y = p[i + 1] - cy, z = p[i + 2] - cz, d = x * x + y * y + z * z; if (d > far) far = d }
  known.set(at, (g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), Math.sqrt(far))))
}
