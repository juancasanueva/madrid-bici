import { describe, expect, it } from 'vitest'
import { Focus } from '../src/ride/focus'

describe('Focus', () => {
  it('follows a ride and a flight without calling them a jump', () => {
    const focus = new Focus({ x: 0, z: 0 })
    for (let x = 0; x < 600; x += 15) expect(focus.follow({ x, z: 0 })).toBe(false)
    expect(focus.x).toBe(585)
  })
  it('notices when one is somewhere else all at once, and only then', () => {
    const focus = new Focus({ x: 276, z: 57 })
    expect(focus.follow({ x: -545, z: -95 })).toBe(true)
    expect([focus.x, focus.z]).toEqual([-545, -95])
    expect(focus.follow({ x: -545, z: -95 })).toBe(false)
  })
})
