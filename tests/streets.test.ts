import { describe, expect, it } from 'vitest'
import type { Street } from '../src/city/data'
import { inside, Streets } from '../src/city/streets'

const street = (n: number, i: number[], c: [number, number][], w = 8): Street => ({ n, k: 'residential', l: 1, o: 0, w, f: 0, p: 0, v: 30, b: 0, i, c })
// Mayor runs east through node 2, where Bailén crosses; a nameless alley leaves at node 3.
const streets = new Streets(['', 'Calle Mayor', 'Calle de Bailén'], [
  street(1, [1, 2, 3, 4], [[0, 0], [100, 0], [200, 0], [300, 0]]), street(2, [5, 2, 6], [[100, -80], [100, 0], [100, 80]]), street(0, [3, 7], [[200, 0], [200, 60]]),
])

describe('Streets', () => {
  it('names the street underfoot', () => expect(streets.near(40, 3)?.name).toBe('Calle Mayor'))
  it('names the next crossing ahead, by the way one looks', () => {
    expect(streets.cross(40, 0, Math.PI / 2)).toBe('Calle de Bailén')
    expect(streets.cross(180, 0, -Math.PI / 2)).toBe('Calle de Bailén')
  })
  it('falls back to the crossing behind at the end of a street', () => expect(streets.cross(180, 0, Math.PI / 2)).toBe('Calle de Bailén'))
  it('knows nothing far from any street', () => expect(streets.near(900, 900)).toBeNull())
  it('gives the way of the street for landing on it', () => expect(Math.abs(Math.sin(streets.near(40, 3)!.heading))).toBeCloseTo(1))
})

describe('inside', () => {
  const ring: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]]
  it('tells inside from outside', () => { expect(inside(ring, 5, 5)).toBe(true); expect(inside(ring, 15, 5)).toBe(false) })
})
