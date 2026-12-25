import { describe, expect, it } from 'vitest'
import { SEEN_THROUGH, throughs } from '../src/core/herd'

describe('ways through houses', () => {
  const gates = Array.from({ length: 12 }, (_, i): [number, number, number, number, number] => [i * 50, 0, i * 50, 10, 4])
  it('keeps the nearest ones, with their middle and how far their opening reaches', () => {
    const near = throughs(gates, 210, 5)
    expect(near).toHaveLength(SEEN_THROUGH)
    expect(near[0]).toEqual([200, 5, 2, 5])
    expect(Math.max(...near.map(([x]) => Math.abs(x - 210)))).toBeLessThan(250)
  })
  it('fills up with places far outside the map where there are few', () => {
    const near = throughs(gates.slice(0, 1), 0, 0)
    expect(near).toHaveLength(SEEN_THROUGH)
    expect(near[1][0]).toBeGreaterThan(1e5)
  })
})
