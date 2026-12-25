import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { fountains, flight, without } from '../src/city/jets'

const round = (x: number, z: number, r: number, squeeze = 1): [number, number][] => Array.from({ length: 25 }, (_, i) => [x + Math.cos((i / 24) * Math.PI * 2) * r, z + Math.sin((i / 24) * Math.PI * 2) * r * squeeze])
const great = [{ name: 'cibeles', x: 100, z: 0, turn: 0.7 }, { name: 'neptuno', x: 0, z: 200, turn: 0 }]

describe('water in the fountains', () => {
  const made = fountains([round(300, 0, 5), round(400, 0, 5, 0.4), round(500, 0, 25), round(600, 0, 1), round(100, 0, 6)], great, () => 7)
  const near = (x: number, z: number) => made.filter((f) => Math.hypot(f.x - x, f.z - z) < 12)
  it('plays in rings round the figures of the two great ones', () => {
    expect(near(100, 0)).toHaveLength(1)
    expect(near(100, 0)[0].jets).toHaveLength(10)
    expect(near(0, 200)[0].jets).toHaveLength(12)
  })
  it('leaps inwards from the rim', () => {
    for (const f of [near(100, 0)[0], near(0, 200)[0]]) for (const { a, b } of f.jets) expect(Math.hypot(b[0] - f.x, b[2] - f.z)).toBeLessThan(Math.hypot(a[0] - f.x, a[2] - f.z))
  })
  it('stands upright in round basins, not in long, wide or tiny ones', () => {
    expect(near(300, 0)[0].jets.length).toBeGreaterThan(0)
    for (const x of [400, 500, 600]) expect(near(x, 0)).toHaveLength(0)
  })
  it('stands on the ground there', () => { for (const f of made) for (const { a } of f.jets) { expect(a[1]).toBeGreaterThan(7); expect(a[1]).toBeLessThan(8.5) } })
  it('flies as long as a stone thrown so high', () => {
    const t = flight(1.75)
    expect((9.81 * (t / 2) ** 2) / 2).toBeCloseTo(1.75, 5)
  })
})

describe('without', () => {
  it('takes out the faces of one mark and leaves the others as they are', () => {
    const g = new THREE.BufferGeometry(), feel = [1, 1, 1, 7, 7, 7].flatMap((k) => [0, 0, 0, k])
    g.setAttribute('feel', new THREE.Float32BufferAttribute(feel, 4)).setIndex([0, 1, 2, 3, 4, 5, 2, 1, 0])
    expect([...without(g, 7).index!.array]).toEqual([0, 1, 2, 2, 1, 0])
  })
})
