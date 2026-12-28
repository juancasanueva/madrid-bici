import { describe, expect, it } from 'vitest'
import { BLOCK, WALL } from '../src/city/data'
import { CELL, layout } from '../src/city/layout'
import { C, P, pieces } from '../src/city/modules'
import { ONLY } from '../src/city/piece'

/** A cell as most ordinary houses have them, metres. */
const CELL_ = { open: 1.2, wide: 2.8, tall: 2.4, high: 3.4, sill: 0.1, depth: 0.26, reach: 0.5 }
/** The triangles of a piece put into that cell: corners in metres, what they are of, and in which cells they are seen. */
function put(kind: number, level: number) {
  const g = pieces()[kind][1][level]!, [x, y, z] = ['position', 'high', 'out'].map((n) => g.attributes[n].array), idx = g.index!.array
  const corner = (i: number) => [(x[i * 3] * CELL_.open) / 2 + (x[i * 3 + 1] * CELL_.wide) / 2 + x[i * 3 + 2], y[i * 4] * CELL_.tall + y[i * 4 + 1] * CELL_.high + y[i * 4 + 2] * CELL_.sill + y[i * 4 + 3] - CELL_.sill, z[i * 4] + z[i * 4 + 1] * CELL_.depth + z[i * 4 + 2] * CELL_.reach]
  return Array.from({ length: idx.length / 3 }, (_, t) => { const c = [0, 1, 2].map((k) => idx[t * 3 + k]), code = z[c[0] * 4 + 3]; return { at: c.map(corner), part: code % 100, only: Math.floor(code / 100) } })
}
const FRENCH = [C.french, C.simple, C.shutter]
const reach = (list: ReturnType<typeof put>, axis: number) => { const all = list.flatMap((t) => t.at.map((p) => p[axis])); return [Math.min(...all), Math.max(...all)] }
/** Where upright bars stand along an axis: middles of what is of iron, high and narrow. */
const bars = (list: ReturnType<typeof put>, axis: number, on: (p: number[]) => boolean) => {
  const all = list.filter((t) => t.part === P.iron && t.at.every(on) && reach([t], 1)[1] - reach([t], 1)[0] > 0.5 && reach([t], axis)[1] - reach([t], axis)[0] < 0.04).map((t) => (reach([t], axis)[0] + reach([t], axis)[1]) / 2).sort((a, b) => a - b)
  return all.filter((v, i) => i === 0 || v - all[i - 1] > 0.03)
}

describe('balconies of ordinary houses', () => {
  it('have thin slabs, a hand thick with their moulding', () => {
    for (const kind of [...FRENCH, C.wide]) for (const level of [0, 1]) {
      const slab = put(kind, level).filter((t) => t.part === P.slab), [low, high] = reach(slab, 1)
      expect(high).toBeLessThanOrEqual(0.001); expect(high - low, `${kind} ${level}`).toBeLessThan(0.18)
      // The edge one sees from below is thinner still.
      const edge = reach(slab.filter((t) => t.at.every((p) => p[2] > CELL_.reach)), 1); expect(edge[1] - edge[0]).toBeLessThan(0.1)
    }
  })
  it('are barred so closely that no head goes through, before and at both sides', () => {
    for (const kind of FRENCH) {
      const all = put(kind, 0), front = bars(all, 0, (p) => p[2] > CELL_.reach - 0.06)
      expect(front.length).toBeGreaterThan(12); for (let i = 1; i < front.length; i++) expect(front[i] - front[i - 1]).toBeLessThan(0.135)
      for (const s of [-1, 1]) {
        const side = bars(all, 2, (p) => p[0] * s > CELL_.open / 2 + 0.2 && p[2] > 0.03), at = [0, ...side]
        for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1], `${kind} side ${s}`).toBeLessThan(0.15)
        expect(at[at.length - 1]).toBeGreaterThan(CELL_.reach - 0.08)
      }
    }
  })
  it('have a band of cast lace at their foot, all round', () => {
    for (const kind of [...FRENCH, C.wide]) for (const level of [0, 1]) {
      const lace = put(kind, level).filter((t) => t.part === P.lace), [low, high] = reach(lace, 1)
      expect(low).toBeGreaterThan(0.02); expect(high).toBeLessThan(0.3); expect(high - low).toBeGreaterThan(0.1)
    }
  })
  it('take less of the graphics card than the old ones did', () => {
    const count = (kind: number, level: number) => put(kind, level).length
    expect(count(C.french, 0)).toBeLessThan(480); expect(count(C.wide, 0)).toBeLessThan(480)
    expect(count(C.french, 1)).toBeLessThan(120); expect(count(C.wide, 1)).toBeLessThan(110)
  })
  it('that run along the front are shut at its ends', () => {
    const all = put(C.wide, 0).filter((t) => t.part === P.iron)
    for (const [only, s] of [[ONLY.right, 1], [ONLY.left, -1]]) {
      const end = all.filter((t) => t.only === only)
      expect(end.length).toBeGreaterThan(10); for (const t of end) for (const p of t.at) expect(p[0] * s).toBeGreaterThan(CELL_.wide / 2 - 0.08)
    }
  })
})

describe('what bears them', () => {
  const count = 60, blocks = new Float32Array(count * BLOCK.width), walls = new Float32Array(count * WALL.width)
  for (let i = 0; i < count; i++) {
    const b = i * BLOCK.width
    blocks[b + BLOCK.plot] = 9000 + i * 3; blocks[b + BLOCK.floors] = 5; blocks[b + BLOCK.year] = 1890; blocks[b + BLOCK.foot] = 600; blocks[b + BLOCK.low] = 4.4; blocks[b + BLOCK.up] = 3.4; blocks[b + BLOCK.high] = 18
    walls.set([i, i * 14, 0, i * 14 + 14, 0, 0, 18, 0], i * WALL.width)
  }
  const made = layout({ blocks, walls, land: { at: () => 600 }, town: { trade: {}, gates: [], streets: [], names: [] } } as any)
  const cells = [...made.kinds].flatMap((k, i) => ([C.french, C.simple, C.shutter, C.wide].includes(k) && made.styles[made.cells[i * CELL + 12]].manner === 'old' ? [made.cells.subarray(i * CELL, (i + 1) * CELL)] : []))
  const plain = (c: Float32Array) => (c[14] & 8) > 0, floor = (c: Float32Array) => Math.round((c[1] - 604.4) / 3.4)
  it('scrolls carry the main floor of some houses, and nothing above it', () => {
    expect(cells.length).toBeGreaterThan(300)
    for (const c of cells) if (floor(c) > 0) expect(plain(c)).toBe(true)
    const main = cells.filter((c) => floor(c) === 0), borne = new Set(main.filter((c) => !plain(c)).map((c) => c[12])), not = new Set(main.filter(plain).map((c) => c[12]))
    expect(borne.size).toBeGreaterThan(10); expect(not.size).toBeGreaterThan(10); for (const b of borne) expect(not.has(b)).toBe(false)
  })
})
