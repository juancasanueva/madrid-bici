import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { bulbs } from '../src/city/props'
import { Glows } from '../src/look/glow'

const shape = (points: [number, number, number, number][]) => {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(points.flatMap(([x, y, z]) => [x, y, z]), 3))
  g.setAttribute('feel', new THREE.Float32BufferAttribute(points.flatMap(([, , , part]) => [0.5, 0, 0, part]), 4))
  return g
}

describe('street lamps', () => {
  it('finds one lamp in the middle of the points that belong together', () => {
    const found = bulbs(shape([[-1, 6, 0, 5], [-0.8, 6.2, 0, 5], [1, 6, 0, 5], [0.8, 6.2, 0, 5], [0, 3, 0, 0]]))
    expect(found).toHaveLength(2)
    expect(found[0].x).toBeCloseTo(-0.9)
    expect(found[1].x).toBeCloseTo(0.9)
    expect(found[0].y).toBeCloseTo(6.1)
  })
  it('takes only the part asked for', () => {
    expect(bulbs(shape([[0, 3, 0, 2], [0, 2.7, 0, 4]]), 2)).toEqual([{ x: 0, y: 3, z: 0, n: 1 }])
  })
})

describe('halos of moving lamps', () => {
  const light: any = { bake: { sunlit: () => 1 } }
  const lit = (eye: [number, number, number], way: [number, number], power = 1) => {
    const g = new Glows(light, 4)
    g.begin(new THREE.Vector3(...eye))
    g.add(0, 1, 0, 0.5, ...way, [1, 1, 1], power)
    g.end()
    return g.count
  }
  it('shows a lamp to those in front of it only', () => {
    expect(lit([0, 1.6, -20], [0, -1])).toBe(1)
    expect(lit([0, 1.6, 20], [0, -1])).toBe(0)
  })
  it('leaves out lamps that are off or far away', () => {
    expect(lit([0, 1.6, -20], [0, -1], 0)).toBe(0)
    expect(lit([0, 1.6, -200], [0, -1])).toBe(0)
  })
  it('never takes more than it has room for', () => {
    const g = new Glows(light, 4)
    g.begin(new THREE.Vector3(0, 1.6, -10))
    for (let i = 0; i < 9; i++) g.add(i, 1, 0, 0.5, 0, -1, [1, 1, 1], 1)
    g.end()
    expect(g.count).toBe(4)
  })
})
