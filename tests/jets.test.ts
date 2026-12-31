import { describe, expect, it } from 'vitest'
import { fall, fountains, flight, seen } from '../src/city/jets'

const round = (x: number, z: number, r: number, squeeze = 1): [number, number][] => Array.from({ length: 25 }, (_, i) => [x + Math.cos((i / 24) * Math.PI * 2) * r, z + Math.sin((i / 24) * Math.PI * 2) * r * squeeze])

describe('water in the fountains', () => {
  const made = fountains([round(300, 0, 5), round(400, 0, 5, 0.4), round(500, 0, 25), round(600, 0, 1)], () => 7)
  const near = (x: number, z: number) => made.filter((f) => Math.hypot(f.x - x, f.z - z) < 12)
  it('stands upright in round basins, not in long, wide or tiny ones', () => {
    expect(near(300, 0)[0].jets.length).toBeGreaterThan(0)
    for (const x of [400, 500, 600]) expect(near(x, 0)).toHaveLength(0)
  })
  it('stands on the ground there', () => { for (const f of made) for (const { a } of f.jets) { expect(a[1]).toBeGreaterThan(7); expect(a[1]).toBeLessThan(8.5) } })
  it('falls over a rim from rest', () => { const f = fall([0, 3, 0], [0, 1, 0.3]); expect(f.top).toBe(0.5); expect(f.wide).toBeUndefined() })
  it('is seen across a whole square, but a jet that hardly rises over its basin only from close by', () => {
    const jet = (top: number) => ({ x: 0, z: 0, jets: [{ a: [0, 0.8, 0], b: [0.2, 0.6, 0], top }] as never[] })
    expect(seen(jet(1.75))).toBe(170); expect(seen(made[0])).toBe(170)
    expect(seen(jet(0.34))).toBeLessThanOrEqual(80)
    // What falls in a sheet, or from high up, is seen as well.
    expect(seen({ ...jet(0.34), sheets: [{ r: 1, y: 2, to: 1.2, foot: 0 }] })).toBe(170)
    expect(seen({ x: 0, z: 0, jets: [fall([0, 3, 0], [0, 1, 0.3])] })).toBe(170)
  })
  it('flies as long as a stone thrown so high', () => {
    const t = flight(1.75)
    expect((9.81 * (t / 2) ** 2) / 2).toBeCloseTo(1.75, 5)
  })
})
