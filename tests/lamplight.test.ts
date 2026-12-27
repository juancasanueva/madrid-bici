import { describe, expect, it } from 'vitest'
import { KIND } from '../src/city/shops'
import { Lamplight, shares, shopLamps, STRIP, type Lamp } from '../src/light/lamps'

/** Points of the picture stand for the middles of square metres: places here are told by their corner. */
const WIDE = 120, DEEP = 80, HALF = 60, LOW = 40
const lamp = (x: number, z: number, more: Partial<Lamp> = {}): Lamp => ({ x: x + 0.5, z: z + 0.5, high: 5, power: 1, tone: [1, 0.5, 0.25], reach: 20, ...more })
/** What the picture holds for a place, as the shaders read it. */
function read(lamps: Lamp[], wall: (x: number, z: number) => number = () => 16) {
  const light = new Lamplight(lamps, WIDE, DEEP, wall)
  while (!light.done) light.step()
  const at = (x: number, z: number, half: number) => { const i = ((z + LOW + half * DEEP) * WIDE + x + HALF) * 4; return [...light.data.slice(i, i + 4)].map(number) }
  return { light, at: (x: number, z: number) => { const [r, g, b, high] = at(x, z, 0), [dx, dz, far] = at(x, z, 1); return { r, g, b, high, dx, dz, far } } }
}
/** Half precision, back to a number. */
function number(h: number) { const e = (h >> 10) & 31, f = h & 1023, s = h & 0x8000 ? -1 : 1; return e ? s * 2 ** (e - 15) * (1 + f / 1024) : s * 2 ** -14 * (f / 1024) }

describe('the light of the lamps', () => {
  it('is as strong right below a lamp as asked for, in its colour', () => {
    const s = read([lamp(0, 0)]).at(0, 0)
    expect(s.r).toBeCloseTo(1, 1); expect(s.g).toBeCloseTo(0.5, 1); expect(s.b).toBeCloseTo(0.25, 1)
    expect(s.high).toBeCloseTo(5, 1)
  })
  it('falls off with the square of the distance and ends at its reach', () => {
    const { at } = read([lamp(0, 0)])
    expect(at(5, 0).r).toBeLessThan(at(0, 0).r * 0.55)
    expect(at(5, 0).r).toBeGreaterThan(at(0, 0).r * 0.3)
    expect(at(21, 0).r).toBe(0)
  })
  it('tells where it comes from', () => {
    const { at } = read([lamp(10, -4)])
    const s = at(3, 0)
    expect(s.dx).toBeCloseTo(7, 1); expect(s.dz).toBeCloseTo(-4, 1); expect(s.far).toBeCloseTo(Math.hypot(7, 4), 1)
  })
  it('has no side between two lamps alike, but knows how far they are', () => {
    const s = read([lamp(-6, 0), lamp(6, 0)]).at(0, 0)
    expect(Math.abs(s.dx)).toBeLessThan(0.05)
    expect(s.far).toBeCloseTo(6, 1)
  })
  it('adds up over the edges of the strips it is worked out in', () => {
    const z = STRIP - LOW, { at } = read([lamp(0, z)])
    expect(at(0, z - 3).r).toBeCloseTo(at(0, z + 3).r, 2)
  })
  it('comes out the same in parts, as several workers do it', () => {
    const lamps = Array.from({ length: 40 }, (_, i) => lamp(((i * 37) % 110) - 55, ((i * 23) % 76) - 38, { power: 0.3 + (i % 5) / 5 })), { light: { data } } = read(lamps)
    const parts = [[0, STRIP], [STRIP, DEEP]].map(([from, to]) => { const l = new Lamplight(lamps, WIDE, DEEP, () => 16, from, to); while (!l.done) l.step(); return l.data })
    const both = [...parts.map((p) => p.subarray(0, p.length / 2)), ...parts.map((p) => p.subarray(p.length / 2))].flatMap((p) => [...p])
    expect(both).toEqual([...data])
  })
  it('is shared out evenly, in whole strips and without a gap', () => {
    const deep = STRIP * 10, crowded = Array.from({ length: 300 }, (_, i) => lamp(i % 50, -deep / 2 + STRIP * 1.5 + (i % 20))), few = Array.from({ length: 60 }, (_, i) => lamp(0, -deep / 2 + (i / 60) * deep))
    const parts = shares([...crowded, ...few], deep, 3)
    expect(parts[0][0]).toBe(0); expect(parts[2][1]).toBe(deep)
    for (let i = 0; i < 3; i++) { expect(parts[i][0] % STRIP).toBe(0); expect(parts[i][1]).toBeGreaterThan(parts[i][0]); if (i) expect(parts[i][0]).toBe(parts[i - 1][1]) }
    expect(parts[0][1]).toBeLessThan(STRIP * 4)
    expect(shares([], deep, 3).flat()).toHaveLength(6)
  })
  it('is the same on a map with a point only every two metres, for phones', () => {
    const lamps = [lamp(0, 0), lamp(-20, 12, { power: 0.6 }), lamp(31, -20)], { at } = read(lamps), light = new Lamplight(lamps, WIDE / 2, DEEP / 2, () => 16, 0, DEEP / 2, 2)
    while (!light.done) light.step()
    const coarse = (x: number, z: number, half: number) => { const i = (((z + LOW) / 2 + (half * DEEP) / 2) * (WIDE / 2) + (x + HALF) / 2) * 4; return [...light.data.slice(i, i + 4)].map(number) }
    // Its points stand for the corner between four of the fine ones.
    for (const [x, z] of [[4, 0], [-10, 6], [-24, 12], [30, -16]]) {
      const four = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => at(x + u, z + v)), mean = (k: 'r' | 'high' | 'dx' | 'dz') => four.reduce((s, p) => s + p[k], 0) / 4
      const [r, , , high] = coarse(x, z, 0), [dx, dz] = coarse(x, z, 1)
      expect(Math.abs(r - mean('r'))).toBeLessThan(0.02); expect(Math.abs(high - mean('high'))).toBeLessThan(0.1); expect(Math.abs(dx - mean('dx'))).toBeLessThan(0.25); expect(Math.abs(dz - mean('dz'))).toBeLessThan(0.25)
    }
    expect(shares(lamps, DEEP / 2, 2, 2).flat().at(-1)).toBe(DEEP / 2)
  })
  it('does not go through houses', () => {
    // A wall four metres thick from x = 8 on.
    const { at } = read([lamp(0, 0)], (x) => (x < 8 ? 8 - x : x > 12 ? x - 12 : 0))
    expect(at(6, 0).r).toBeGreaterThan(0.1)
    expect(at(14, 0).r).toBe(0)
  })
  it('lets a lamp on a wall light the street before it', () => {
    const { at } = read([lamp(0, 0.4)], (_, z) => Math.max(z, 0))
    expect(at(0, 4).r).toBeGreaterThan(0.3)
    expect(at(9, 3).r).toBeGreaterThan(0.05)
  })
  it('does not mind lamps beyond the edge of the map', () => expect(() => read([lamp(HALF, LOW), lamp(-400, 0)])).not.toThrow())
})

describe('the light of the shops', () => {
  const bay = (x: number, sign: number) => ({ x, z: 0, nx: 0, nz: 1, trade: 1, wide: 3, sign })
  const sign = { kind: KIND.neon, board: [0, 0, 0] as [number, number, number], ink: [0.5, 0.1, 0.05] as [number, number, number], glow: 1, down: 0, seed: 0.1 }
  it('comes from every window, and once from the sign in its colour', () => {
    const all = shopLamps([bay(0, 0), bay(3, 0)], [sign])
    expect(all).toHaveLength(3)
    expect(all.every((l) => l.z > 0.5)).toBe(true)
    const own = all.filter((l) => l.high > 3)
    expect(own).toHaveLength(1)
    expect(own[0].tone[0]).toBe(1); expect(own[0].tone[1]).toBeCloseTo(0.2)
  })
  it('stays inside when the shutter is down', () => expect(shopLamps([bay(0, 0)], [{ ...sign, glow: 0, down: 1 }])).toHaveLength(0))
})
