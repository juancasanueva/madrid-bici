import { describe, expect, it } from 'vitest'
import { KINGS, kings, PAIRS, ROWS } from '../src/city/oriente/kings'
import { ORIGIN, own } from '../src/city/oriente/places'
import { Shape } from '../src/city/shape'

const flat = () => 2

describe('the kings of the Plaza de Oriente', () => {
  it('are twenty in the square and eight about the basin of the gardens to the north', () => {
    expect(PAIRS).toHaveLength(5)
    expect(KINGS).toHaveLength(28)
    expect(KINGS.filter(({ x, z }) => Math.hypot(x - ORIGIN.x, z - ORIGIN.z) < 100)).toHaveLength(20)
  })
  it('look at those who walk along the garden, no two alike side by side', () => {
    for (const { w, turn, who } of ROWS) {
      expect(Math.sign(Math.cos(turn))).toBe(-Math.sign(w))
      expect(who).toHaveLength(10)
      expect(new Set(who).size).toBe(6)
      for (let i = 1; i < who.length; i++) expect(who[i], `${i}`).not.toBe(who[i - 1])
    }
    // Nor the same one across the way.
    for (let i = 0; i < 10; i++) expect(ROWS[0].who[i]).not.toBe(ROWS[1].who[i])
  })
  it('stand each on a block, higher than anybody reaches', () => {
    const list = kings.figures!(flat)
    expect(list).toHaveLength(28)
    for (const f of list) { expect(f.y - 2).toBeGreaterThan(1.6); expect(kings.posts.some((p) => Math.hypot(p.x - f.x, p.z - f.z) < 0.9)).toBe(true) }
  })
  it('have benches between them where one looks at the garden', () => {
    const seats = kings.seats!(flat)
    expect(seats.length).toBeGreaterThan(40)
    for (const s of seats) { const [u, w] = own(s.x, s.z); expect(PAIRS.some(([a, b]) => u > a + 0.7 && u < b - 0.7), `${u}`).toBe(true); expect(s.high).toBeCloseTo(2.49); expect(Math.sign(-Math.cos(s.look))).toBe(-Math.sign(w)) }
  })
  it('are made of proper corners', () => { const s = new Shape(); kings.build(s, flat); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeLessThan(90000) })
})
