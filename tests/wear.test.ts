import { describe, expect, it } from 'vitest'
import type { Street } from '../src/city/data'
import { wearOf, WEAR } from '../src/city/litter'

const street = (c: [number, number][], w = 8, k = 'residential'): Street => ({ n: 0, k, l: 1, o: 0, w, f: 0, p: 0, v: 30, b: 0, i: [], c })
/** A straight street along x, eight metres wide, pavements of three metres, then houses. */
const straight = { road: (_: number, z: number) => 4 - Math.abs(z), wall: (_: number, z: number) => 7 - Math.abs(z), tag: (_: number, z: number) => (Math.abs(z) < 4 ? 0 : Math.abs(z) < 7 ? 8 : -1) }
const made = wearOf([street([[0, 0], [150, 0], [300, 0]])], straight)
const of = (...kinds: number[]) => made.filter((m) => kinds.includes(m.kind))

describe('what the years leave in a street', () => {
  it('is the same for everybody', () => expect(wearOf([street([[0, 0], [150, 0], [300, 0]])], straight)).toEqual(made))
  it('has lids, drains, mended places and tar', () => {
    for (const kind of [WEAR.round, WEAR.drain, WEAR.patch, WEAR.tar]) expect(of(kind).length).toBeGreaterThan(2)
  })
  it('keeps lids in the street whole on the carriageway', () => {
    for (const m of of(WEAR.round, WEAR.patch)) expect(straight.road(m.x, m.z)).toBeGreaterThan(m.wide / 2)
  })
  it('lays drains along the kerb, on the carriageway side', () => {
    for (const m of of(WEAR.drain)) {
      const away = straight.road(m.x, m.z)
      expect(away).toBeGreaterThan(0.15)
      expect(away).toBeLessThan(0.5)
      expect(Math.abs(Math.sin(m.turn))).toBeLessThan(0.05)
    }
  })
  it('puts square lids into the pavement, clear of kerb and wall', () => {
    const lids = of(WEAR.square).filter((m) => straight.tag(m.x, m.z) === 8)
    expect(lids.length).toBeGreaterThan(2)
    for (const m of lids) { expect(straight.road(m.x, m.z)).toBeLessThan(-0.5); expect(straight.wall(m.x, m.z)).toBeGreaterThan(0.4) }
  })
  it('never lays one thing over another', () => {
    const solid = made.filter((m) => m.kind !== WEAR.tar)
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      const a = solid[i], b = solid[j]
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan((Math.min(a.long, a.wide) + Math.min(b.long, b.wide)) / 2)
    }
  })
  it('leaves footpaths alone', () => expect(wearOf([street([[0, 0], [300, 0]], 3, 'walk')], straight)).toEqual([]))
})
