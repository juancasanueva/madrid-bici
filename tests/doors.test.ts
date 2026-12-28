import { describe, expect, it } from 'vitest'
import { C, P } from '../src/city/modules'
import { ONLY } from '../src/city/piece'
import { CELL_, put, reach, street, type Triangles } from './houses'

const DOOR = { ...CELL_, open: 1.5, tall: 3.3, sill: 0.05, high: 4.4, depth: 0.35, reach: 0 }
const seen = (list: Triangles, solid: boolean) => list.filter((t) => t.only !== (solid ? ONLY.open : ONLY.solid))
const row = street(120), doors = row.cells(C.door, C.forged)

describe('doors of ordinary houses', () => {
  const both = [true, false].map((solid) => seen(put(C.door, 0, DOOR), solid)), forged = put(C.forged, 0, DOOR)
  it('have leaves of wood with raised panels', () => {
    for (const door of both) {
      const wood = door.filter((t) => t.part === P.door), depths = new Set(wood.flatMap((t) => t.at.map((p) => p[2].toFixed(3))))
      expect(wood.length).toBeGreaterThan(40); expect(depths.size).toBeGreaterThan(4)
      const [l, r] = reach(wood, 0); expect(l).toBeCloseTo(-DOOR.open / 2, 1); expect(r).toBeCloseTo(DOOR.open / 2, 1)
    }
  })
  it('have a light over them behind a fan of iron', () => {
    for (const door of [...both, forged]) {
      const fan = door.filter((t) => t.part === P.iron && t.at.every((p) => p[1] > DOOR.tall * 0.777)), glass = door.filter((t) => t.part === P.glass && t.at.every((p) => p[1] > DOOR.tall * 0.7))
      expect(glass.length).toBeGreaterThan(1); expect(fan.length).toBeGreaterThan(24); expect(reach(fan, 2)[0]).toBeGreaterThan(reach(glass, 2)[1])
      const [low, high] = reach(fan, 1); expect(high - low).toBeGreaterThan(0.5)
    }
  })
  it('of one kind have glass behind iron in their leaves, of another none', () => {
    const low = (list: Triangles) => list.filter((t) => t.part === P.iron && t.at.every((p) => p[1] < DOOR.tall * 0.7)).length
    expect(low(both[0])).toBeGreaterThan(20); expect(low(both[1])).toBe(0); expect(low(forged)).toBeGreaterThan(40)
    expect(forged.some((t) => t.part === P.door)).toBe(false)
  })
  it('stay light', () => {
    expect(put(C.door, 0).length).toBeLessThan(760); expect(put(C.forged, 0).length).toBeLessThan(480)
    for (const kind of [C.door, C.forged]) expect(put(kind, 1).length).toBeLessThan(100)
  })
  it('differ from house to house, all three in one street', () => {
    const count = (on: (d: (typeof doors)[number]) => boolean) => doors.filter(on).length / doors.length
    expect(doors.length).toBeGreaterThan(60)
    for (const share of [count((d) => d.kind === C.forged), count((d) => d.kind === C.door && (d.c[14] & 8) > 0), count((d) => d.kind === C.door && !(d.c[14] & 8))]) { expect(share).toBeGreaterThan(0.1); expect(share).toBeLessThan(0.7) }
  })
})

describe('frames of windows', () => {
  const floor = (c: Float32Array) => Math.round((c[1] - 604.4) / 3.4), eared = row.cells(C.eared)
  it('have ears above the main floor of some houses, whose main floor keeps its cornice', () => {
    const houses = new Set(eared.map(({ c }) => c[12])), all = new Set(row.cells(C.french, C.eared).map(({ c }) => c[12]))
    for (const { c } of eared) expect(floor(c)).toBeGreaterThan(0)
    expect(houses.size / all.size).toBeGreaterThan(0.25); expect(houses.size / all.size).toBeLessThan(0.75)
  })
  it('stand out wider at the top than below', () => {
    for (const level of [0, 1]) {
      const frame = put(C.eared, level).filter((t) => t.part === P.trim && t.only === 0), wide = (from: number, to: number) => reach(frame.filter((t) => t.at.every((p) => p[1] >= from && p[1] <= to && p[2] > 0.01)), 0)[1]
      expect(wide(CELL_.tall - 0.4, CELL_.tall + 0.4)).toBeGreaterThan(CELL_.open / 2 + 0.18); expect(wide(-0.01, CELL_.tall + 0.01)).toBeLessThan(CELL_.open / 2 + 0.17)
    }
    expect(put(C.eared, 0).length).toBeLessThanOrEqual(put(C.french, 0).length)
  })
})
