import { describe, expect, it } from 'vitest'
import { DRAW, drawnOn, lightOf, openStep, RANGE, sideOf, sideStep, stampOf, step } from '../src/light/air'
import type { Lamp } from '../src/light/lamps'

describe('light that lies ready made', () => {
  it('tells every brightness within four hundredths of itself', () => {
    for (const hour of ['afternoon', 'evening'] as const) {
      const [low, high] = RANGE[hour]
      for (let v = low; v <= high; v *= 1.07) expect(Math.abs(lightOf(step(v, hour), hour) / v - 1)).toBeLessThan(0.04)
    }
  })
  it('keeps to its range outside of it', () => {
    expect(step(-1, 'evening')).toBe(0)
    expect(step(99, 'evening')).toBe(255)
  })
  it('tells which way the open sky lies', () => {
    for (let v = -DRAW; v <= DRAW; v += 0.01) expect(sideOf(sideStep(v))).toBeCloseTo(v, 2)
    expect(openStep(0)).toBe(0)
    expect(openStep(1)).toBe(255)
  })
})

describe('light drawn on into houses', () => {
  const wide = 12, deep = 8
  it('leaves the air as it is', () => {
    const values = Float32Array.from({ length: wide * deep }, (_, i) => i / 10), free = Uint8Array.from(values, (_, i) => (i % 3 ? 1 : 0)), out = drawnOn(values, free, wide, deep)
    for (let i = 0; i < out.length; i++) if (free[i]) expect(out[i]).toBeCloseTo(values[i], 6)
  })
  it('never leaves the brightness that stands around', () => {
    const values = Float32Array.from({ length: wide * deep }, (_, i) => (i % wide < 6 ? 1 : 3)), free = Uint8Array.from(values, (_, i) => (i % wide > 3 && i % wide < 8 ? 0 : 1)), out = drawnOn(values.map((v, i) => (free[i] ? v : -50)), free, wide, deep)
    for (const v of out) { expect(v).toBeGreaterThan(0.999); expect(v).toBeLessThan(3.001) }
    // Nearer to the bright side it is brighter.
    expect(out[4 * wide + 7]).toBeGreaterThan(out[4 * wide + 4])
  })
  it('has nothing to tell where there is no air at all', () => {
    expect(Math.max(...drawnOn(new Float32Array(16).fill(5), new Uint8Array(16), 4, 4))).toBe(0)
  })
})

describe('the stamp', () => {
  const lamp: Lamp = { x: 10, z: -4, high: 5, power: 0.5, tone: [1, 0.8, 0.5], reach: 18 }
  it('is the same for the same city', () => expect(stampOf([{ ...lamp }], [1, 2, 3])).toBe(stampOf([lamp], [1, 2, 3])))
  it('changes when a lamp moves, is lit otherwise, or a roof grows', () => {
    const was = stampOf([lamp], [1, 2, 3])
    for (const other of [{ ...lamp, x: 10.5 }, { ...lamp, power: 0.6 }, { ...lamp, tone: [1, 0.7, 0.5] as const }]) expect(stampOf([other], [1, 2, 3])).not.toBe(was)
    expect(stampOf([lamp], [1, 2, 4])).not.toBe(was)
    expect(stampOf([lamp, lamp], [1, 2, 3])).not.toBe(was)
  })
})
