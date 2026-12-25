import { describe, expect, it } from 'vitest'
import { Ease, STEPS, fine } from '../src/look/ease'

/** Runs so many seconds at a frame rate and tells the steps taken. */
const run = (ease: Ease, seconds: number, rate: number) => { const taken: number[] = []; for (let t = 0; t < seconds; t += 1 / rate) { const s = ease.feel(1 / rate); if (s !== null) taken.push(s) } return taken }

describe('the steps', () => {
  it('drop the light effects before the picture gets coarse', () => {
    const first = STEPS.findIndex((s) => !s.shafts)
    expect(STEPS[0].shafts && STEPS[0].hollows).toBe(true)
    expect(first).toBe(1)
    expect(STEPS[first].scale).toBeGreaterThan(0.65)
  })
  it('never bring anything back', () => {
    for (let i = 1; i < STEPS.length; i++) {
      const a = STEPS[i - 1], b = STEPS[i]
      expect(b.scale).toBeLessThan(a.scale)
      expect(b.points).toBeLessThan(a.points)
      expect(b.ratio).toBeLessThanOrEqual(a.ratio)
      expect(Number(b.shafts) + Number(b.hollows)).toBeLessThanOrEqual(Number(a.shafts) + Number(a.hollows))
    }
  })
})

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
  it('helps the slowest machines too, where every picture is a long halt', () => {
    expect(run(new Ease(), 120, 2)).toEqual(STEPS.slice(1).map((_, i) => i + 1))
  })
  it('sees a slow machine through hitches that keep coming', () => {
    const ease = new Ease(), taken: number[] = []
    for (let i = 0; i < 20; i++) { taken.push(...run(ease, 1.2, 22)); const s = ease.feel(0.4); if (s !== null) taken.push(s) }
    expect(taken.length).toBeGreaterThan(1)
  })
  it('leaves a fast machine alone that only hitches now and then', () => {
    const ease = new Ease()
    for (let i = 0; i < 20; i++) { expect(run(ease, 1.2, 60)).toEqual([]); expect(ease.feel(0.4)).toBe(null) }
  })

  it('draws small windows as they are and large ones within what a card can do', () => {
    expect(fine(STEPS[0], 1280, 720)).toBe(1)
    expect(fine(STEPS[0], 1920, 1080)).toBeGreaterThan(0.85)
    const scale = fine(STEPS[0], 3440, 1440)
    expect(scale).toBeLessThan(0.7)
    expect(3440 * 1440 * scale * scale).toBeCloseTo(STEPS[0].points * 1e6, 0)
    expect(fine(STEPS[2], 1280, 720)).toBe(STEPS[2].scale)
  })
})
