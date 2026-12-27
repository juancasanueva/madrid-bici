import { expect, it } from 'vitest'
import { Rows } from '../src/core/rows'

it('keeps rows of numbers in the order they came, over the edges of its pieces', () => {
  const rows = new Rows(3, 4), all = Array.from({ length: 11 }, (_, i) => [i, i + 0.5, -i])
  for (const r of all) rows.push(...r)
  expect(rows.length).toBe(11); expect(rows.last).toEqual([10, 10.5, -10])
  expect([...rows.all()]).toEqual(all.flat())
})
it('is empty before the first one, and fits when its pieces are full', () => {
  expect(new Rows(4).all().length).toBe(0)
  const rows = new Rows(2, 2)
  for (const n of [1, 2, 3, 4]) rows.push(n, n * 10)
  expect([...rows.all()]).toEqual([1, 10, 2, 20, 3, 30, 4, 40])
})
