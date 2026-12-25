import { describe, expect, it } from 'vitest'
import { Bike, type World } from '../src/ride/bike'

const open: World = { floor: () => 0, wall: () => 16, road: () => 5, posts: () => [] }
const ride = (bike: Bike, seconds: number, input: Partial<{ go: number; brake: number; steer: number; sprint: boolean }>) => {
  for (let t = 0; t < seconds; t += 1 / 60) bike.step(1 / 60, { go: 0, brake: 0, steer: 0, sprint: false, ...input })
  return bike
}
const kmh = (bike: Bike) => bike.speed * 3.6

describe('Bike', () => {
  it('gets up to a rider\'s pace on the flat and faster in a sprint', () => {
    const calm = ride(new Bike(open), 25, { go: 1 }), hard = ride(new Bike(open), 25, { go: 1, sprint: true })
    expect(kmh(calm)).toBeGreaterThan(22)
    expect(kmh(calm)).toBeLessThan(32)
    expect(kmh(hard)).toBeGreaterThan(kmh(calm) + 6)
  })
  it('stops within a few metres and does not roll back under the brake', () => {
    const bike = ride(new Bike(open), 15, { go: 1 })
    const from = bike.z
    ride(bike, 4, { brake: 0.99 })
    expect(Math.abs(bike.speed)).toBeLessThan(1.6)
    expect(Math.abs(bike.z - from)).toBeLessThan(14)
  })
  it('starts north and turns right to the right, leaning into it', () => {
    const bike = new Bike(open)
    bike.place(0, 0, 0)
    ride(bike, 3, { go: 1 })
    expect(bike.z).toBeLessThan(-3)
    expect(bike.x).toBeCloseTo(0)
    ride(bike, 0.8, { go: 1, steer: 1 })
    expect(bike.x).toBeGreaterThan(0)
    expect(bike.lean).toBeGreaterThan(0.05)
  })
  it('never passes a wall, but slides along it', () => {
    // A wall along x = 4, houses beyond.
    const world: World = { ...open, wall: (x) => Math.max(0, Math.min(16, 4 - x)) }
    const bike = new Bike(world)
    bike.place(0, 0, Math.PI / 4)
    ride(bike, 8, { go: 1 })
    expect(bike.x).toBeLessThan(4)
    expect(bike.z).toBeLessThan(-8)
  })
  it('is held up by posts', () => {
    const bike = new Bike({ ...open, posts: () => [{ x: 0, z: -10, r: 0.3 }] })
    bike.place(0, 0, 0)
    let nearest = 9
    for (let i = 0; i < 600; i++) { bike.step(1 / 60, { go: 1, brake: 0, steer: 0, sprint: false }); nearest = Math.min(nearest, Math.hypot(bike.x, bike.z + 10)) }
    expect(nearest).toBeGreaterThan(0.55)
  })
  it('is slower uphill than down', () => {
    const up = ride(new Bike({ ...open, floor: (_, z) => -z * 0.06 }), 20, { go: 1 }), down = ride(new Bike({ ...open, floor: (_, z) => z * 0.06 }), 20, { go: 1 })
    expect(kmh(up)).toBeLessThan(kmh(down) - 8)
  })
  it('backs away slowly when held on the brake at a standstill', () => {
    const bike = ride(new Bike(open), 2, { brake: 1 })
    expect(bike.speed).toBeLessThan(0)
    expect(bike.speed).toBeGreaterThan(-1.6)
  })
})
