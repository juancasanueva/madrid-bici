import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { turning } from '../src/city/driving'
import { PART, unpack, words } from '../src/city/fleet'
import { alike, anyCar, paintOf } from '../src/city/parked'
import { dice } from '../src/core/dice'

const packed = gunzipSync(readFileSync('public/models/fleet.bin.gz'))
const fleet = unpack(packed.buffer.slice(packed.byteOffset, packed.byteOffset + packed.byteLength) as ArrayBuffer)
const slim = ['scooter', 'motorbike']
/** The solid parts only: the darkness under a car reaches further. */
const box = ({ pos, solid }: { pos: Float32Array; solid: Uint32Array }) => {
  const lo = [9, 9, 9], hi = [-9, -9, -9]
  for (const i of solid) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[i * 3 + k]); hi[k] = Math.max(hi[k], pos[i * 3 + k]) }
  return { lo, hi }
}

describe('the pack of vehicles', () => {
  it('holds every vehicle the city asks for', () => {
    expect(fleet.map((v) => v.name).sort()).toEqual(['bus', 'electric', 'estate', 'hatch', 'motorbike', 'saloon', 'scooter', 'suv', 'van'])
  })
  it.each(fleet)('$name gets coarser in three steps and keeps its size', (v) => {
    expect(v.levels).toHaveLength(3)
    const all = v.levels.map((l) => (l.solid.length + l.clear.length) / 3)
    expect(all[0]).toBeLessThan(56000)
    expect(all[1]).toBeLessThan(9000)
    expect(all[2]).toBeLessThan(slim.includes(v.name) ? 3000 : 1000)
    const fine = box(v.levels[0])
    for (const l of v.levels) {
      const b = box(l)
      expect([...l.solid, ...l.clear].reduce((a, b) => Math.max(a, b))).toBeLessThan(l.pos.length / 3)
      expect(b.lo[1]).toBeGreaterThan(-0.05)
      expect(Math.abs(b.hi[2] - b.lo[2] - (fine.hi[2] - fine.lo[2]))).toBeLessThan(0.3)
      expect(Math.abs(b.hi[1] - fine.hi[1])).toBeLessThan(0.3)
    }
  })
  it.each(fleet.filter((v) => !slim.includes(v.name)))('$name is made of paint and glass even far away', (v) => {
    const parts = new Set(Array.from(v.levels[2].feel).filter((_, i) => i % 4 === 0))
    expect(parts).toContain(PART.paint)
    expect(parts).toContain(PART.glass)
    // Clear panes are drawn close by only.
    expect(v.levels[0].clear.length).toBeGreaterThan(300)
    expect(v.levels[1].clear.length + v.levels[2].clear.length).toBe(0)
  })
  it.each(fleet)('$name has its lamps at its ends and its hubs under it', (v) => {
    const [long] = v.size
    expect(v.lamps.front[2]).toBeLessThan(-long * 0.28)
    expect(v.lamps.rear[2]).toBeGreaterThan(long * 0.28)
    for (const l of [v.lamps.front, v.lamps.rear]) { expect(l[1]).toBeGreaterThan(0.35); expect(l[1]).toBeLessThan(1.5) }
    expect(v.hubs[1]).toBeLessThan(0)
    expect(v.hubs[3]).toBeGreaterThan(0)
    expect(v.hubs[0]).toBeGreaterThan(0.2)
  })
})

describe('the paint of the cars in a row', () => {
  const r = dice(5), row: number[] = [], bikes: number[] = []
  for (let i = 0; i < 6000; i++) { row.push(paintOf(anyCar(r), r, row[i - 1])); bikes.push(paintOf(r.chance(0.68) ? 'scooter' : 'motorbike', r, bikes[i - 1])) }
  it('never puts two alike side by side', () => {
    expect(alike(0xeeeeec, 0xe8e8e4)).toBe(true)
    expect(alike(0xeeeeec, 0xbdc4cc)).toBe(true)
    expect(alike(0xeeeeec, 0x0e0f11)).toBe(false)
    for (const all of [row, bikes]) expect(all.filter((c, i) => i && alike(c, all[i - 1]))).toHaveLength(0)
  })
  it('is a third white, a third grey, and then black, blue and red', () => {
    const share = (test: (r: number, g: number, b: number) => boolean) => row.filter((c) => test(c >> 16, (c >> 8) & 255, c & 255)).length / row.length
    const spread = (r: number, g: number, b: number) => Math.max(r, g, b) - Math.min(r, g, b)
    const white = share((r) => r > 215), grey = share((r, g, b) => r >= 55 && r <= 215 && spread(r, g, b) < 26), black = share((r, g, b) => Math.max(r, g, b) < 60)
    const blue = share((r, g, b) => b > 70 && b - r > 40), red = share((r, g, b) => r - b > 60)
    expect(white).toBeGreaterThan(0.29); expect(white).toBeLessThan(0.38)
    expect(grey).toBeGreaterThan(0.29); expect(grey).toBeLessThan(0.38)
    expect(black).toBeGreaterThan(blue); expect(blue).toBeGreaterThan(red); expect(red).toBeGreaterThan(0.03)
  })
})

describe('what a vehicle tells its shader', () => {
  it('packs taxi, indicators and the turn of the front wheels into one number', () => {
    for (const taxi of [false, true]) for (const side of [-1, 0, 1]) for (const steer of [-0.5, 0, 0.31]) {
      const w = words(taxi, side, steer), flags = Math.floor(w)
      expect(flags & 1).toBe(taxi ? 1 : 0)
      expect(flags & 6).toBe(side < 0 ? 2 : side > 0 ? 4 : 0)
      expect(((w - flags) / 0.9 - 0.5) * 1.2).toBeCloseTo(steer, 5)
    }
  })
})

describe('indicators', () => {
  /** Curves over a crossing know where they lead, lanes do not. */
  const lane = (points: [number, number][], curve = false): any => ({ pts: points.flat(), next: curve ? {} : null, long: points.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0) })
  const north = lane([[0, 0], [0, -40]])
  const car = (s: number, ...route: any[]): any => ({ lane: north, s, route })
  const right = lane([[0, -40], [3, -46], [9, -49]], true), left = lane([[0, -40], [-3, -46], [-9, -49]], true), ahead = lane([[0, -40], [0.3, -52]], true)
  it('tell the side of the next turn, early enough', () => {
    expect(turning(car(25, right))).toBe(1)
    expect(turning(car(25, left))).toBe(-1)
  })
  it('stay dark on the way straight on and when the turn is far away', () => {
    expect(turning(car(25, ahead))).toBe(0)
    expect(turning(car(2, right))).toBe(0)
    expect(turning(car(25))).toBe(0)
  })
  it('go on until the turn is done', () => {
    expect(turning({ lane: right, s: 2, route: [lane([[9, -49], [60, -50]])] } as any)).toBe(1)
  })
})
