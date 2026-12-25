import { describe, expect, it } from 'vitest'
import { shedding, stirring } from '../src/city/leaves'
import { STEPS } from '../src/look/ease'

const crown = (x: number, z: number, more = {}) => ({ x, z, y: 9, r: 4, seed: 1, evergreen: false, high: 13, clear: 4, chance: 0.5, ...more })

describe('crowns that shed leaves', () => {
  const at = { x: 10, z: 0 }
  it('are the nearest ones within reach', () => {
    const found = shedding([crown(80, 0), crown(30, 0), crown(12, 0), crown(-5, 0)], at, 45, 2)
    expect(found.map((c) => c.x)).toEqual([12, -5])
    expect(shedding([crown(80, 0)], at, 45, 2)).toEqual([])
  })
  it('are never evergreens', () => expect(shedding([crown(12, 0, { evergreen: true })], at, 45, 4)).toEqual([]))
})

describe('what stirs leaves up', () => {
  const rider = { x: 0, z: 0, heading: 0, speed: 6 }, car = (x: number, z: number, v: number) => ({ x, z, heading: Math.PI / 2, v, long: 4 })
  it('is the bicycle, and cars that move near it, nearest first', () => {
    const found = stirring(rider, rider, [car(30, 0, 9), car(12, 0, 9), car(5, 0, 0), car(300, 0, 9)], 4)
    expect(found.length).toBe(3)
    expect(found[1].x).toBeLessThan(found[2].x)
  })
  it('works from the back of a car, along its way', () => {
    const [found] = stirring(null, rider, [car(12, 3, 9)], 4)
    expect(found.x).toBeCloseTo(10)
    expect(found.z).toBeCloseTo(3)
    expect(found.vx).toBeCloseTo(9)
    expect(found.vz).toBeCloseTo(0)
  })
  it('is nobody who stands or walks a bicycle', () => expect(stirring({ ...rider, speed: 1 }, rider, [], 4)).toEqual([]))
  it('never takes more than there is room for', () => expect(stirring(rider, rider, Array.from({ length: 20 }, (_, i) => car(i + 5, 0, 9)), 4).length).toBe(4))
})

it('slow machines have fewer leaves in the air, but some to the end', () => {
  for (let i = 1; i < STEPS.length; i++) expect(STEPS[i].leaves).toBeLessThan(STEPS[i - 1].leaves)
  expect(STEPS[0].leaves).toBe(1)
  expect(STEPS.at(-1)!.leaves).toBeGreaterThan(0.1)
})
