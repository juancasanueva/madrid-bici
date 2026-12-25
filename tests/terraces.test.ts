import { describe, expect, it } from 'vitest'
import { terraces, type Front, type Room } from '../src/city/terraces'

/** Houses north of z = 0 with their fronts to the south, the kerb so far from them, and houses across the street or the square. */
const street = (kerb: number, across: number): Room => ({ wall: (_, z) => Math.min(z, across - z, 16), road: (_, z) => Math.min(z - kerb, 8), firm: () => true })
const bars: Front[] = Array.from({ length: 60 }, (_, i) => ({ x: i * 14, z: 0, nx: 0, nz: 1 }))

describe('terraces', () => {
  it('leave room to pass along the houses and at the kerb', () => {
    const room = street(8, 30), list = terraces(bars, [], room)
    expect(list.length).toBeGreaterThan(40)
    for (const t of list) { expect(room.wall(t.x, t.z)).toBeGreaterThanOrEqual(3.9); expect(room.road(t.x, t.z)).toBeLessThanOrEqual(-1.7) }
  })
  it('put out nothing on a narrow pavement, on a lawn or in an alley', () => {
    expect(terraces(bars, [], street(4, 14))).toEqual([])
    expect(terraces(bars, [], street(99, 7))).toEqual([])
    expect(terraces(bars, [], { ...street(99, 90), firm: () => false })).toEqual([])
  })
  it('have one row along a street and several on a square', () => {
    const rows = (list: { z: number }[]) => new Set(list.map((t) => Math.round(t.z))).size
    expect(rows(terraces(bars, [], street(8, 30)))).toBe(1)
    expect(rows(terraces(bars, [], street(99, 90)))).toBe(3)
  })
  it('keep a chair\'s length between the tables of a bar', () => {
    const list = terraces([bars[0], bars[1], bars[2], bars[3], bars[4], bars[5]].map((b) => ({ ...b, x: b.x * 3 })), [], street(99, 90))
    for (const a of list) for (const b of list) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(2.6)
  })
  it('stand before the arcades of a square in blocks, with ways through between them', () => {
    const arcades = Array.from({ length: 48 }, (_, i) => ({ x: i * 3.3, z: 0, nx: 0, nz: 1 })), list = terraces([], arcades, street(99, 90)), at = [...new Set(list.map((t) => Math.round(t.x / 3.3)))].sort((a, b) => a - b)
    expect(at.length).toBeGreaterThan(15)
    expect(at.length).toBeLessThan(42)
    // The bays with tables lie in blocks of six at most.
    let run = 1
    for (let i = 1; i < at.length; i++) { run = at[i] === at[i - 1] + 1 ? run + 1 : 1; expect(run).toBeLessThan(7) }
    for (const t of list) expect(t.shade).toBeGreaterThan(0.9)
  })
})
