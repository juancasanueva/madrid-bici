import * as THREE from 'three/webgpu'
import { expect, it } from 'vitest'
import { bounded } from '../src/core/bounds'
import { dice } from '../src/core/dice'

it('puts the same sphere round a shape as three.js does', () => {
  const r = dice(3), made = () => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 900 }, (_, i) => r.range(-4, 9) * (1 + (i % 3))), 3))
  for (let n = 0; n < 5; n++) {
    const g = made(), other = g.clone()
    other.computeBoundingSphere()
    bounded(g)
    expect(g.boundingSphere!.center.distanceTo(other.boundingSphere!.center)).toBeLessThan(1e-9)
    expect(g.boundingSphere!.radius).toBeCloseTo(other.boundingSphere!.radius, 9)
  }
})
it('leaves alone what has one, and shapes whose corners it cannot read', () => {
  const g = new THREE.BoxGeometry(), own = (g.boundingSphere = new THREE.Sphere(new THREE.Vector3(1, 2, 3), 4))
  bounded(g)
  expect(g.boundingSphere).toBe(own)
  const none = new THREE.BufferGeometry()
  bounded(none)
  expect(none.boundingSphere).toBeNull()
  const packed = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Int16Array([0, 0, 0, 32767, 0, 0]), 3, true))
  bounded(packed)
  expect(packed.boundingSphere!.radius).toBeCloseTo(0.5, 3)
})
it('knows the sphere of corners that have been let go', () => {
  const g = new THREE.BoxGeometry(), other = new THREE.BufferGeometry()
  g.boundingSphere = null
  other.setAttribute('position', g.attributes.position)
  bounded(g)
  g.attributes.position.array = new Float32Array(0)
  bounded(other)
  expect(other.boundingSphere!.radius).toBeCloseTo(Math.sqrt(0.75))
})
