import { describe, expect, it } from 'vitest'
import { BLOCK, WALL } from '../src/city/data'
import { CELL, layout, ROOMS, SIGNS_A_TRADE } from '../src/city/layout'
import { C } from '../src/city/modules'

/** A row of houses along the x axis, 14 m wide each, looking north. */
function town(count: number, year: number, trade: Record<string, number[][]> = {}) {
  const blocks = new Float32Array(count * BLOCK.width), walls = new Float32Array(count * WALL.width)
  for (let i = 0; i < count; i++) {
    const b = i * BLOCK.width, w = i * WALL.width
    blocks[b + BLOCK.plot] = 9000 + i * 3; blocks[b + BLOCK.floors] = 5; blocks[b + BLOCK.year] = year; blocks[b + BLOCK.foot] = 600; blocks[b + BLOCK.low] = 4.4; blocks[b + BLOCK.up] = 3.4; blocks[b + BLOCK.high] = 18
    walls.set([i, i * 14, 0, i * 14 + 14, 0, 0, 18, 0], w)
  }
  return layout({ blocks, walls, land: { at: () => 600 }, town: { trade, gates: [], streets: [], names: [] } } as any)
}
const cells = (made: ReturnType<typeof layout>, ...kinds: number[]) => [...made.kinds].flatMap((k, i) => (kinds.includes(k) ? [made.cells.subarray(i * CELL, (i + 1) * CELL)] : []))
const X = 0, Y = 1, WIDE = 4, OPEN = 6, REACH = 10, BLOCK_ = 12, EXTRA = 14
const old = town(60, 1890, { cafe: Array.from({ length: 60 }, (_, i) => [i * 14 + 4, 0]) }), late = town(60, 1970)

describe('what hangs on the fronts', () => {
  it('plants stand on balconies only, in some houses', () => {
    const balconies = new Set(cells(old, C.french, C.wide, C.simple, C.shutter).map((c) => `${c[X].toFixed(1)},${c[Y].toFixed(1)}`)), plants = cells(old, C.plants)
    expect(plants.length).toBeGreaterThan(40)
    expect(plants.length).toBeLessThan(balconies.size * 0.5)
    for (const p of plants) { expect(balconies.has(`${p[X].toFixed(1)},${p[Y].toFixed(1)}`)).toBe(true); expect(p[REACH]).toBeGreaterThan(0.3) }
  })
  it('a house has awnings of one kind or none, never on the ground floor', () => {
    const all = [...cells(old, C.toldo), ...cells(late, C.toldo)]
    expect(all.length).toBeGreaterThan(20)
    for (const t of all) expect(t[Y]).toBeGreaterThan(603)
    expect(new Set(cells(late, C.toldo).map((c) => c[BLOCK_])).size).toBeLessThan(40)
  })
  it('coolers hang under windows, more of them on later houses', () => {
    const few = cells(old, C.cool).length, more = cells(late, C.cool).length
    expect(more).toBeGreaterThan(few)
    expect(more).toBeLessThan(cells(late, C.modern, C.wide).length * 0.3)
  })
  it('a rain pipe runs down once a house, from the eaves to the ground', () => {
    const pipes = cells(old, C.pipe)
    expect(new Set(pipes.map((p) => p[BLOCK_])).size).toBe(pipes.length)
    expect(pipes.length).toBeGreaterThan(20)
    for (const p of pipes) expect(p[Y] + p[5]).toBeCloseTo(600 + 18, 0)
  })
})

describe('shops', () => {
  const shops = cells(old, C.shop)
  it('show a room that goes with what they sell', () => {
    expect(shops.length).toBeGreaterThan(60)
    for (const s of shops) { const sign = s[EXTRA] % 128, room = Math.floor(s[EXTRA] / 128); expect(ROOMS[Math.floor(sign / SIGNS_A_TRADE)]).toContain(room) }
  })
  it('that share a sign share one room behind both windows', () => {
    for (let i = 1; i < shops.length; i++) {
      const [a, b] = [shops[i - 1], shops[i]]
      if (a[BLOCK_] !== b[BLOCK_] || a[EXTRA] !== b[EXTRA] || !a[REACH] || !b[REACH] || a[REACH] === b[REACH] || Math.abs(a[X] - b[X]) > a[WIDE] * 1.1) continue
      // The model's x runs against the wall's.
      expect(-a[X] + a[REACH]).toBeCloseTo(-b[X] + b[REACH], 3)
    }
    expect(shops.some((s) => s[REACH] !== 0)).toBe(true)
  })
  it('keep to the width of their bay', () => { for (const s of shops) expect(s[OPEN]).toBeLessThan(s[WIDE]) })
})

describe('walls', () => {
  it('stay closed where the outline of a house has a very short side', () => {
    const blocks = new Float32Array(BLOCK.width), walls = new Float32Array(WALL.width * 2)
    blocks[BLOCK.plot] = 9000; blocks[BLOCK.floors] = 5; blocks[BLOCK.year] = 1890; blocks[BLOCK.foot] = 600; blocks[BLOCK.low] = 4.4; blocks[BLOCK.up] = 3.4; blocks[BLOCK.high] = 18
    walls.set([0, 0, 0, 14, 0, 0, 18, 0]); walls.set([0, 14, 0, 14, 0.2, 0, 18, 0], WALL.width)
    const made = layout({ blocks, walls, land: { at: () => 600 }, town: { trade: {}, gates: [], streets: [], names: [] } } as any)
    const strip = cells(made, C.blank).filter((c) => Math.abs(c[WIDE] - 0.2) < 1e-3)
    expect(strip.reduce((sum, c) => sum + c[5], 0)).toBeCloseTo(18, 0)
  })
})
