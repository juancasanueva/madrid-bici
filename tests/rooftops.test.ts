import { describe, expect, it } from 'vitest'
import { BLOCK, WALL } from '../src/city/data'
import { layOf, rooftops, roofShapes } from '../src/city/rooftops'

/** One house of 20 by 12 metres, 15 high, its long side along x. */
function city(flags: number, high = 15): any {
  const blocks = new Float32Array(BLOCK.width)
  blocks[BLOCK.flags] = flags; blocks[BLOCK.high] = high
  const corners = [[0, 0], [20, 0], [20, 12], [0, 12]], walls = new Float32Array(4 * WALL.width)
  corners.forEach(([x, z], i) => { const [u, v] = corners[(i + 1) % 4]; walls.set([0, x, z, u, v, 0, high, 0], i * WALL.width) })
  return { blocks, walls, roof: { pos: new Float32Array(corners.flatMap(([x, z]) => [x, 50 + x / 10, z])), tag: new Float32Array(4), idx: new Uint32Array([0, 1, 2, 0, 2, 3]) } }
}

describe('rooftops', () => {
  it('lays a house along its longest wall', () => { expect(Math.abs(Math.sin(layOf(city(0))[0]))).toBeCloseTo(0) })
  it('puts things on the roof, well inside its edge and at its height', () => {
    const things = rooftops(city(0))
    expect(things.length).toBeGreaterThan(2)
    for (const t of things) {
      expect(t.x).toBeGreaterThan(0.49); expect(t.x).toBeLessThan(19.51); expect(t.z).toBeGreaterThan(0.49); expect(t.z).toBeLessThan(11.51)
      expect(t.y).toBeCloseTo(50 + t.x / 10, 3)
    }
  })
  it('never puts two things into each other', () => {
    const things = rooftops(city(4))
    things.forEach((a, i) => things.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.9)))
  })
  it('leaves the great houses and sheds alone', () => {
    expect(rooftops(city(8))).toEqual([])
    expect(rooftops(city(0, 4))).toEqual([])
  })
  it('knows a shape for everything', () => {
    const shapes = roofShapes()
    for (const flags of [0, 4]) for (const t of rooftops(city(flags))) expect(shapes.has(t.name)).toBe(true)
  })
})
