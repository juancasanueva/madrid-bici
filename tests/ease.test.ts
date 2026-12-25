import { describe, expect, it } from 'vitest'
import { Ease, STEPS } from '../src/look/ease'

/** Runs so many seconds at a frame rate and tells the steps taken. */
const run = (ease: Ease, seconds: number, rate: number) => { const taken: number[] = []; for (let t = 0; t < seconds; t += 1 / rate) { const s = ease.feel(1 / rate); if (s !== null) taken.push(s) } return taken }

describe('easing the picture', () => {
  it('leaves a fast machine alone', () => {
    expect(run(new Ease(), 60, 60)).toEqual([])
  })
  it('goes down step by step on a slow one and stops at the last', () => {
    expect(run(new Ease(), 60, 22)).toEqual(STEPS.slice(1).map((_, i) => i + 1))
  })
  it('gives every step time to show its effect', () => {
    const ease = new Ease()
    expect(run(ease, 6, 22)).toEqual([1])
    expect(run(ease, 30, 60)).toEqual([])
  })
  it('does not mind a single long halt, as when the window was hidden', () => {
    const ease = new Ease()
    run(ease, 10, 60)
    expect(ease.feel(4)).toBe(null)
    expect(run(ease, 10, 60)).toEqual([])
  })
})
