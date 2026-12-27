import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { cut, parted, thinned } from '../src/core/pieces'
import { Shape } from '../src/city/shape'

const PAINT = { tone: [1, 1, 1], feel: [0.5, 0, 0, 0] } as const
/** A front 200 metres long: a wall, and before it a baluster and a ball every metre. */
const front = () => {
  const s = new Shape()
  for (let u = -100; u < 100; u += 2) s.flat([[u, 0, 0], [u + 2, 0, 0], [u + 2, 12, 0], [u, 12, 0]], PAINT)
  for (let u = -100; u < 100; u++) {
    s.lathe([[0.05, 0], [0.08, 0.12], [0.05, 0.25], [0.08, 0.37], [0.05, 0.5]], 10, PAINT, u, 1)
    s.lathe(Array.from({ length: 13 }, (_, i) => [Math.sin((i / 12) * Math.PI) * 0.4 + 0.001, 3 - Math.cos((i / 12) * Math.PI) * 0.4] as const), 28, PAINT, u, 2)
  }
  return s.build()
}
const triangles = (g: THREE.BufferGeometry, many = g.index!.count) => {
  const p = g.attributes.position, i = g.index!, out: string[] = []
  for (let k = 0; k < many; k += 3) out.push([0, 1, 2].map((c) => [0, 1, 2].map((n) => p.getComponent(i.getX(k + c), n).toFixed(3)).join()).join(' '))
  return out
}

describe('a large shape in pieces', () => {
  const whole = front(), pieces = cut(whole)
  it('has every triangle once, wound the same way round', () => {
    expect(pieces.length).toBeGreaterThan(3)
    expect(pieces.flatMap((g) => triangles(g)).sort()).toEqual(triangles(whole).sort())
  })
  it('shares its corners, so that it takes no more room', () => { for (const g of pieces) for (const name of Object.keys(whole.attributes)) expect(g.attributes[name]).toBe(whole.attributes[name]) })
  it('knows for each piece how far it reaches, not for the whole', () => {
    for (const g of pieces) {
      expect(g.boundingBox!.max.x - g.boundingBox!.min.x).toBeLessThan(60)
      const p = new THREE.Vector3()
      for (let k = 0; k < g.index!.count; k++) { p.fromBufferAttribute(g.attributes.position, g.index!.getX(k)); expect(g.boundingBox!.containsPoint(p)).toBe(true); expect(g.boundingSphere!.distanceToPoint(p)).toBeLessThan(1e-3) }
    }
  })
  it('stays whole if it is small', () => expect(cut(new Shape().box(0, 0, 0, 90, 5, 90, PAINT).build())).toHaveLength(1))
})

describe('a piece seen from afar', () => {
  const g = cut(front())[1], drawn = (away: number) => { thinned(g, away); return triangles(g, Math.min(g.drawRange.count, g.index!.count)) }
  const all = triangles(g).length, wall = (t: string) => t.split(' ').every((p) => p.endsWith(',0.000'))
  it('is complete close by', () => expect(drawn(60)).toHaveLength(all))
  it('loses what is thinner there than half a point of the picture, and nothing else', () => {
    const left = drawn(500), was = drawn(0)
    expect(left.length).toBeLessThan(all)
    expect(left.filter(wall)).toHaveLength(was.filter(wall).length)
    // The balls are built of triangles as small, but are large themselves: they lose no more than their poles.
    const ball = (t: string) => { const y = Number(t.split(' ')[0].split(',')[1]); return y > 2.7 && y < 3.3 && !wall(t) }
    expect(left.filter(ball)).toHaveLength(was.filter(ball).length)
    expect(left.filter((t) => !wall(t) && Number(t.split(' ')[0].split(',')[1]) < 2)).toHaveLength(0)
  })
  it('has everything again when one comes back', () => { drawn(900); expect(drawn(20)).toHaveLength(all) })
})

describe('a mesh in pieces', () => {
  it('is a group of meshes that look and stand the same', () => {
    const whole = new THREE.Mesh(front(), new THREE.MeshBasicMaterial())
    whole.name = 'wear'; whole.receiveShadow = true; whole.matrixAutoUpdate = false
    const group = parted(whole)
    expect(group.name).toBe('wear')
    expect(group.children.length).toBeGreaterThan(3)
    for (const m of group.children as THREE.Mesh[]) expect([m.material, m.receiveShadow, m.castShadow, m.matrixAutoUpdate]).toEqual([whole.material, true, false, false])
  })
})
