import { describe, expect, it } from 'vitest'
import { AROUND, PLOT, near, turf } from '../src/city/grass'

/** Grass to the right of x = 3, rising by a tenth to the east. */
const floor = { tag: -1, at(x: number) { this.tag = x > 3 ? 4 : 2; return x * 0.1 } }

describe('tufts of grass', () => {
  it('grow on lawns only, on the ground as it lies', () => {
    const tufts = turf(floor, 0, 0)
    expect(tufts.length).toBeGreaterThan(200)
    for (const t of tufts) {
      expect(t.x).toBeGreaterThan(3)
      expect(t.x).toBeLessThanOrEqual(PLOT + 0.5)
      expect(t.y).toBeCloseTo(t.x * 0.1)
    }
  })
  it('stand in the same places whenever one comes by', () => expect(turf(floor, 0, 0)).toEqual(turf(floor, 0, 0)))
  it('are none in a plot without a lawn', () => expect(turf(floor, -3, 0)).toEqual([]))
})

describe('plots about the rider', () => {
  it('cover every side, the one stood on among them', () => {
    const plots = near(PLOT * 2.5, -PLOT * 0.5)
    expect(plots.length).toBe(AROUND * AROUND)
    expect(plots).toContainEqual([2, -1])
    const half = (AROUND - 1) / 2
    expect(plots).toContainEqual([2 - half, -1 + half])
  })
})
