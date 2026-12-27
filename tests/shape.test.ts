import { expect, it } from 'vitest'
import { paint, Shape } from '../src/city/shape'

const RED = paint([1, 0, 0]), BLUE = paint([0, 0, 1], 'brick')

it('is filled again from the start, and what was built out of it stays as it was', () => {
  const s = new Shape()
  for (let i = 0; i < 500; i++) s.stand(i, 0, 0).box(0, 0, 0, 1, 1, 1, RED)
  const first = s.build(), place = Array.from(first.attributes.position.array), faces = Array.from(first.index!.array)
  expect([s.corners, s.pos.length, s.nor.length, s.tone.length, s.feel.length, s.idx.length]).toEqual([12000, 36000, 36000, 36000, 48000, 18000])
  s.clear()
  expect([s.corners, s.pos.length, s.idx.length]).toEqual([0, 0, 0])
  // It stands at the origin again, and counts its corners from nought.
  s.flat([[0, 0, 5], [2, 0, 5], [2, 3, 5]], BLUE)
  const second = s.build()
  expect(Array.from(second.attributes.position.array)).toEqual([0, 0, 5, 2, 0, 5, 2, 3, 5])
  expect(Array.from(second.attributes.tone.array)).toEqual([0, 0, 1, 0, 0, 1, 0, 0, 1])
  expect(Array.from(second.index!.array)).toEqual([0, 1, 2])
  expect(Array.from(first.attributes.position.array)).toEqual(place)
  expect(Array.from(first.index!.array)).toEqual(faces)
})
it('keeps its numbers in the size the graphics card reads, however many come', () => {
  const s = new Shape()
  for (let i = 0; i < 3000; i++) s.corner([i, i / 2, 0], [0, 1, 0], RED)
  expect(s.pos).toBeInstanceOf(Float32Array)
  expect([s.pos[0], s.pos[8997], s.pos[8998], s.nor[8998], s.feel[11999]]).toEqual([0, 2999, 1499.5, 1, 32])
  s.feel[3] = 7
  expect(s.build().attributes.feel.array[3]).toBe(7)
})
