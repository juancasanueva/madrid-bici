import { strips } from '../src/city/facade'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL } from '../src/city/data'
import { slits } from '../src/city/walls'

/** Walls as [block, x0, z0, x1, z1, from, to, kind]; every block stands at height 600 plus its number. */
const city = (walls: number[][], count = 3) => {
  const blocks = new Float32Array(count * BLOCK.width)
  for (let i = 0; i < count; i++) blocks[i * BLOCK.width + BLOCK.foot] = 600 + i
  return [new Float32Array(walls.flat()), blocks] as const
}
const found = (walls: number[][]) => { const out = slits(...city(walls)); return Array.from({ length: out.length / WALL.width }, (_, i) => [...out.subarray(i * WALL.width, (i + 1) * WALL.width)]) }

describe('slits between the parts of a house', () => {
  it('are closed with a plain wall from the end of one to the start of the next, as high as the lower one', () => {
    const [one, ...more] = found([[0, 0, 0, 10, 0, 0, 20, 0], [1, 10.8, 0, 20, 0, 0, 30, 0]])
    expect(more).toEqual([])
    expect(one[WALL.kind]).toBe(1)
    expect([one[WALL.x0], one[WALL.z0], one[WALL.x1], one[WALL.z1]].map((v) => +v.toFixed(2))).toEqual([10, 0, 10.8, 0])
    // The first ends 620 metres up, the second 631.
    expect(600 + one[0] + one[6]).toBeCloseTo(620, 3); expect(one[5]).toBe(0)
  })
  it('are also closed against a wall that is not on the street', () => {
    expect(found([[0, 0, 0, 10, 0, 0, 20, 0], [0, 10, 0, 10.1, 0.2, 0, 20, 1], [1, 10.8, 0, 20, 0, 0, 20, 0]]).length).toBe(1)
  })
  it('are none where walls meet, where a street goes through, or high above the ground', () => {
    expect(found([[0, 0, 0, 10, 0, 0, 20, 0], [1, 10.05, 0, 20, 0, 0, 20, 0]])).toEqual([])
    expect(found([[0, 0, 0, 10, 0, 0, 20, 0], [1, 12.5, 0, 20, 0, 0, 20, 0]])).toEqual([])
    expect(found([[0, 0, 0, 10, 0, 0, 20, 0], [1, 10.8, 0, 20, 0, 15, 20, 2]])).toEqual([])
  })
  it('are left where hardly any wall of one house stands above the pavement of the other', () => {
    expect(found([[2, 0, 0, 10, 0, 0, 20, 0], [0, 10.8, 0, 20, 0, 0, 0.6, 0]])).toEqual([])
  })
})

it('puts the stone base of a great house under the wall above it, not over it', () => {
  // A jog from the ground to 24 metres on a base of 9: one ends where the other begins.
  expect(strips(0, 24, 9)).toEqual([[-3, 9, true], [9, 24.35, false]])
  // All of it base, and no base at all.
  expect(strips(0, 9, 9)).toEqual([[-3, 9.35, true]])
  expect(strips(0, 24, 0)).toEqual([[-3, 24.35, false]])
  expect(strips(12, 24, 0)).toEqual([[11.6, 24.35, false]])
})
