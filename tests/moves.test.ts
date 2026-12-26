import { DataUtils } from 'three/src/extras/DataUtils.js'
import { expect, it } from 'vitest'
import { moved } from '../src/core/moves'
import type { Pack } from '../src/core/pack'

/** One person of two bones in two pictures; numbers lie bone by bone, each through all its pictures. */
const FINE = 2048, half = Math.SQRT1_2 * FINE
const pack = (): Pack => ({
  of: {
    position: new Float32Array(3),
    turns: Int16Array.from([FINE, 0, 0, 0, half, 0, half, 0, /* the other bone */ FINE, 0, 0, 0, -FINE, 0, 0, 0]),
    places: Int16Array.from([0, FINE, 0, FINE, FINE, 0, /* the other bone */ 0, 0, 0, 0, 0, FINE / 2]),
    middles: Float32Array.from([0, 1, 0, 0.5, 0, 0]),
  },
  about: { people: [{}], bones: ['a', 'b'], pictures: 2, fine: FINE },
})
const at = (frames: ArrayLike<number>, picture: number, bone: number, p: number[]) => [0, 1, 2].map((r) => [0, 1, 2, 3].reduce((s, c) => s + frames[(picture * 2 + bone) * 12 + r * 4 + c] * (c < 3 ? p[c] : 1), 0))
const near = (a: number[], b: number[]) => a.forEach((v, k) => expect(v).toBeCloseTo(b[k], 3))

it('puts the middle of a bone where the picture wants it, turned about itself', () => {
  const { of } = moved(pack())
  near(at(of.frames, 0, 0, [0, 1, 0]), [0, 1, 0])
  near(at(of.frames, 0, 0, [0.2, 1, 0.1]), [0.2, 1, 0.1])
  // A quarter about the upright: x goes to -z.
  near(at(of.frames, 1, 0, [0, 1, 0]), [1, 1, 0])
  near(at(of.frames, 1, 0, [0.2, 1, 0]), [1, 1, -0.2])
})
it('keeps bones apart, and takes a turn and its opposite for the same', () => {
  const { of } = moved(pack())
  near(at(of.frames, 0, 1, [0.5, 0, 0]), [0, 0, 0])
  near(at(of.frames, 1, 1, [0.5, 0.3, 0]), [0, 0.3, 0.5])
})
it('leaves the rest of the pack alone and hands on only what is needed', () => {
  const { of, about } = moved(pack())
  expect(Object.keys(of).sort()).toEqual(['frames', 'position'])
  expect(of.frames.length).toBe(2 * 2 * 12)
  expect(about.pictures).toBe(2)
})

it('says the same in half precision, two numbers in one', () => {
  const { of: { frames } } = moved(pack(), true), whole = moved(pack()).of.frames
  expect(frames).toBeInstanceOf(Uint32Array); expect(frames.length).toBe(whole.length / 2)
  const back = Array.from(new Uint16Array(frames.buffer), DataUtils.fromHalfFloat)
  back.forEach((v, i) => expect(v).toBeCloseTo(whole[i], 3))
})
