import { describe, expect, it } from 'vitest'
import { clatter } from '../src/ride/clatter'

const RATE = 48000, [left, right] = clatter(RATE), power = (s: Float32Array, from: number, to: number) => { let e = 0; for (let i = Math.round(from * RATE); i < Math.round(to * RATE); i++) e += s[i] ** 2; return Math.sqrt(e / ((to - from) * RATE)) }

describe('the clatter of the falling tiles', () => {
  it('stays within what a loudspeaker can do and has no hum', () => {
    for (const side of [left, right]) {
      expect(side.every((v) => Number.isFinite(v) && Math.abs(v) <= 1)).toBe(true)
      expect(Math.abs(side.reduce((a, v) => a + v, 0) / side.length)).toBeLessThan(3e-3)
    }
  })
  it('begins softly when the tiles come loose, is loudest when they land and ends in silence', () => {
    for (const side of [left, right]) {
      expect(power(side, 0, 0.5)).toBeGreaterThan(1e-3)
      expect(power(side, 0.9, 1.6)).toBeGreaterThan(4 * power(side, 0, 0.5))
      expect(power(side, 2.6, 3.1)).toBeLessThan(0.3 * power(side, 0.9, 1.6))
      expect(side[side.length - 1] === 0).toBe(true)
    }
  })
  it('sounds on both sides, but not the same', () => {
    const [a, b] = [power(left, 0, 3.2), power(right, 0, 3.2)]
    expect(a / b).toBeGreaterThan(0.7)
    expect(a / b).toBeLessThan(1.4)
    expect(left.some((v, i) => Math.abs(v - right[i]) > 0.05)).toBe(true)
  })
  it('is the same each time, at any rate of the sound card', () => {
    expect(clatter(RATE)[0]).toEqual(left)
    expect(clatter(44100)[0].length).toBe(Math.round(44100 * 3.2))
  })
})
