import { describe, expect, it } from 'vitest'
import { shopPools, spread } from '../src/light/marks'

describe('pools of light', () => {
  const lit = spread([{ x: 0, z: 0, r: 4 }, { x: 30, z: -10, r: 3, power: 0.5 }], 100, 80)
  const at = (x: number, z: number) => lit[(z + 40) * 100 + (x + 50)]
  it('are brightest in the middle and gone at their rim', () => {
    expect(at(0, 0)).toBeGreaterThan(200)
    expect(at(2, 0)).toBeLessThan(at(0, 0))
    expect(at(2, 0)).toBeGreaterThan(20)
    expect(at(5, 0)).toBe(0)
  })
  it('are as strong as they are told', () => expect(at(30, -10)).toBeLessThan(at(0, 0) * 0.8))
  it('add up without running over', () => {
    const many = spread(Array.from({ length: 30 }, () => ({ x: 0, z: 0, r: 4 })), 100, 80)
    expect(many[40 * 100 + 50]).toBe(255)
  })
  it('do not mind lying over the edge of the map', () => expect(() => spread([{ x: 50, z: 40, r: 6 }, { x: -200, z: 0, r: 3 }], 100, 80)).not.toThrow())
})

it('a shop lights the pavement before its window, not its own wall', () => {
  const [p] = shopPools([{ x: 10, z: 5, nx: 0, nz: 1, trade: 1, wide: 3 }])
  expect(p.x).toBeCloseTo(10)
  expect(p.z).toBeGreaterThan(5.8)
  expect(p.r).toBeGreaterThan(2)
})
