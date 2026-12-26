import { describe, expect, it } from 'vitest'
import { Cells } from '../src/core/cells'
import { dice } from '../src/core/dice'

describe('things on a map by squares', () => {
  const r = dice(4), all = Array.from({ length: 400 }, (_, i) => ({ i, x: r.range(-60, 60), z: r.range(-60, 60) })), cells = new Cells<(typeof all)[number]>(6)
  for (const p of all) cells.add(p.x, p.z, p)
  it('finds whatever lies closer than a square is wide', () => {
    for (let n = 0; n < 200; n++) {
      const x = r.range(-70, 70), z = r.range(-70, 70), near = (p: { x: number; z: number }) => Math.hypot(p.x - x, p.z - z) < 6, seen: number[] = []
      cells.each(x, z, (p) => { if (near(p)) seen.push(p.i) })
      expect(seen.sort((a, b) => a - b)).toEqual(all.filter(near).map((p) => p.i))
      expect(cells.some(x, z, near)).toBe(all.some(near))
    }
  })
  it('stops at the first that will do, in the order they came within a square', () => {
    const c = new Cells<string>(1, 0.5), seen: string[] = []
    c.add(3.2, 1, 'first'); c.add(2.9, 0.6, 'second'); c.add(4.4, 1, 'beside')
    expect(c.some(3, 1, (s) => { seen.push(s); return s === 'second' })).toBe(true)
    expect(seen).toEqual(['first', 'second'])
    expect(c.some(6, 1, () => true)).toBe(false)
  })
})
