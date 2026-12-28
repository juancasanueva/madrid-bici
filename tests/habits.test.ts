import { describe, expect, it } from 'vitest'
import { edgeOf, groundOf } from '../src/city/habits'
import { FINISH, styleOf } from '../src/city/layout'

/** Ordinary houses of 1880, as many as a quarter has. */
const old = Array.from({ length: 4000 }, (_, i) => styleOf(5000 + i, 1880, 0, 5, 0)).filter((s) => s.manner === 'old')
const share = (list: unknown[], what: (s: any) => boolean) => list.filter(what).length / list.length

describe('the habits of ordinary old houses', () => {
  it('give them three kinds of ground floor, each often enough to be met in every street', () => {
    const plaster = old.filter((s) => s.layer === FINISH.plaster)
    for (const kind of ['granite', 'scored', 'plain'] as const) expect(share(plaster, (s) => groundOf(s.seed, false) === kind), kind).toBeGreaterThan(0.22)
  })
  it('put brick on granite more often, and never score lines into it', () => {
    const brick = old.filter((s) => s.layer === FINISH.brick)
    expect(brick.length).toBeGreaterThan(200)
    expect(share(brick, (s) => groundOf(s.seed, true) === 'granite')).toBeGreaterThan(share(old, (s) => groundOf(s.seed, false) === 'granite'))
    expect(share(brick, (s) => groundOf(s.seed, true) === 'scored')).toBe(0)
  })
  it('draw their ends with corner stones, with a smooth strip, or not at all', () => {
    for (const kind of ['stones', 'strip', 'none'] as const) expect(share(old, (s) => edgeOf(s.seed) === kind), kind).toBeGreaterThan(0.22)
  })
  it('do not go together: whoever has granite may have any end', () => {
    const granite = old.filter((s) => groundOf(s.seed, false) === 'granite')
    for (const kind of ['stones', 'strip', 'none'] as const) expect(share(granite, (s) => edgeOf(s.seed) === kind), kind).toBeGreaterThan(0.12)
  })
})
