import { describe, expect, it } from 'vitest'
import { BLOCK, WALL } from '../src/city/data'
import { CELL, layout, LAST, ROOMS, SIGNS_A_TRADE, WAYS } from '../src/city/layout'
import { C } from '../src/city/modules'

/** A row of houses along the x axis, 14 m wide each, looking north. */
function town(count: number, year: number, trade: Record<string, number[][]> = {}, use = 0) {
  const blocks = new Float32Array(count * BLOCK.width), walls = new Float32Array(count * WALL.width)
  for (let i = 0; i < count; i++) {
    const b = i * BLOCK.width, w = i * WALL.width
    blocks[b + BLOCK.plot] = 9000 + i * 3; blocks[b + BLOCK.floors] = 5; blocks[b + BLOCK.year] = year; blocks[b + BLOCK.use] = use; blocks[b + BLOCK.foot] = 600; blocks[b + BLOCK.low] = 4.4; blocks[b + BLOCK.up] = 3.4; blocks[b + BLOCK.high] = 18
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
    expect(more).toBeLessThan(cells(late, C.modern, C.loggia, C.closed).length * 0.3)
    // Never before a window: 38 centimetres of wall on either side of the line between two bays.
    for (const made of [old, late]) for (const c of cells(made, C.cool)) expect((c[WIDE] - c[OPEN]) / 2).toBeGreaterThan(0.38)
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

describe('houses of the last seventy years', () => {
  const recent = town(80, 2005), offices = town(60, 1985, {}, 1), all = [late, recent, offices]
  it('are built in several manners, each at home in its time', () => {
    const ways = (made: ReturnType<typeof layout>) => new Set(made.styles.map((s) => s.way))
    expect(ways(late).has('brick') && ways(late).has('terrace')).toBe(true)
    expect(ways(recent).has('panel') && ways(recent).has('light')).toBe(true)
    expect(ways(offices).has('office') && ways(offices).has('curtain')).toBe(true)
    expect(new Set(all.flatMap((m) => m.styles.map((s) => s.way))).size).toBe(WAYS.length - 1)
    expect(ways(old)).toEqual(new Set(['none']))
  })
  it('never look like the house next door', () => {
    for (const made of [...all, old]) for (let i = 1; i < made.styles.length; i++) {
      const [a, b] = [made.styles[i - 1], made.styles[i]]
      expect(a.way !== b.way || a.wall !== b.wall).toBe(true)
      expect(a.wall === b.wall && a.layer === b.layer).toBe(false)
    }
  })
  it('have terraces cut deep into the house, one over the other, some of them glazed in', () => {
    const cut = cells(late, C.loggia, C.closed)
    expect(cells(late, C.closed).length).toBeGreaterThan(cut.length * 0.1)
    expect(cells(late, C.closed).length).toBeLessThan(cut.length * 0.6)
    for (const c of cut) { expect(c[9]).toBeGreaterThan(1); expect(c[OPEN]).toBeLessThan(c[WIDE]) }
    const floors = new Map<string, number>()
    for (const c of cut) floors.set(c[X].toFixed(1), (floors.get(c[X].toFixed(1)) ?? 0) + 1)
    for (const n of floors.values()) expect(n).toBeGreaterThanOrEqual(3)
  })
  it('cover the whole wall: every storey is as wide as the house', () => {
    const solid = new Set([C.blank, C.loggia, C.closed, C.terrace, C.glassy, C.ribbon, C.curtain, C.modern, C.panel, C.attic, C.wide, C.stone])
    for (const made of all) {
      const wide = new Map<string, number>()
      for (const c of cells(made, ...solid)) if (c[Y] > 603) { const k = `${c[BLOCK_]},${c[Y].toFixed(1)}`; wide.set(k, (wide.get(k) ?? 0) + c[WIDE]) }
      expect(wide.size).toBeGreaterThan(100)
      for (const w of wide.values()) expect(w).toBeCloseTo(14, 2)
    }
  })
  it('have windows between the shops and the first floor where the street leaves room for them', () => {
    const blocks = new Float32Array(BLOCK.width), walls = new Float32Array(WALL.width)
    blocks[BLOCK.plot] = 9000; blocks[BLOCK.floors] = 5; blocks[BLOCK.year] = 1970; blocks[BLOCK.foot] = 600; blocks[BLOCK.low] = 4.4; blocks[BLOCK.up] = 3.4; blocks[BLOCK.high] = 18
    walls.set([0, 0, 0, 21, 0, 0, 18, 0])
    // The street falls three metres along the house.
    const made = layout({ blocks, walls, land: { at: (x: number) => 598 - x / 7 }, town: { trade: {}, gates: [], streets: [], names: [] } } as any), low = [...made.kinds].map((k, i) => [...made.cells.subarray(i * CELL, (i + 1) * CELL), k]).filter((c) => c[Y] < 604 && ![C.pipe, C.cool, C.plants, C.toldo, C.pane, C.fins, C.belt].includes(c[CELL]))
    const columns = new Map<string, number[][]>()
    for (const c of low) { const k = c[X].toFixed(1); if (!columns.has(k)) columns.set(k, []); columns.get(k)!.push(c) }
    let between = 0
    for (const list of columns.values()) {
      list.sort((a, b) => a[Y] - b[Y])
      expect(list[list.length - 1][Y] + list[list.length - 1][5]).toBeCloseTo(604.4, 1)
      for (let i = 1; i < list.length; i++) { between++; expect(list[i - 1][Y] + list[i - 1][5]).toBeCloseTo(list[i][Y], 2) }
      expect(list[0][5]).toBeGreaterThan(3.4)
    }
    expect(between).toBeGreaterThan(3)
  })
  it('tell their top storey, which lies in the shade of the eaves', () => {
    const tops = cells(old, C.french, C.stone, C.simple, C.shutter).filter((c) => Math.floor(c[EXTRA] / LAST) === 1)
    expect(tops.length).toBeGreaterThan(30)
    for (const c of tops) expect(c[Y]).toBeCloseTo(600 + 4.4 + 3 * 3.4, 1)
  })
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
