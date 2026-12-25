import { describe, expect, it } from 'vitest'
import { deepAt } from '../src/city/rain'
import { DROPS, Splashes } from '../src/city/spray'

describe('rain on the ground', () => {
  const places = Array.from({ length: 4000 }, (_, i) => [((i * 37.7) % 900) - 450, ((i * 91.3) % 700) - 350])
  const share = (kerb: number) => places.filter(([x, z]) => deepAt(x, z, kerb) > 0).length / places.length
  it('stands here and there, not everywhere', () => {
    expect(share(3)).toBeGreaterThan(0.04)
    expect(share(3)).toBeLessThan(0.35)
  })
  it('gathers along the kerb', () => expect(share(0.1)).toBeGreaterThan(share(3) * 1.5))
  it('stands less on the pavement', () => expect(share(-2)).toBeLessThan(share(3)))
})

describe('what wheels throw up', () => {
  const wheel = { x: 0, y: 0, z: 0, fx: 0, fz: -1, wide: 0.05 }
  const run = (speed: number, deep: number, seconds = 0.3) => {
    const s = new Splashes()
    for (let t = 0; t < seconds; t += 1 / 60) { s.throw(wheel, speed, deep, 1 / 60); s.step(1 / 60, () => 0) }
    return s
  }
  it('is water where it stands, and more at speed', () => {
    expect(run(6, 0.03).count).toBeGreaterThan(5)
    expect(run(12, 0.03).count).toBeGreaterThan(run(3, 0.03).count)
  })
  it('is nothing on dry ground or at a stand', () => {
    expect(run(6, -0.3).count).toBe(0)
    expect(run(0.1, 0.03).count).toBe(0)
  })
  it('comes down again and is gone soon', () => {
    const s = run(6, 0.03)
    for (let i = 0; i < 180; i++) s.step(1 / 60, () => 0)
    expect(s.count).toBe(0)
  })
  it('never grows beyond its room', () => {
    const s = new Splashes()
    for (let i = 0; i < 400; i++) s.throw(wheel, 14, 0.05, 1 / 20)
    expect(s.count).toBeLessThanOrEqual(DROPS)
  })
})
