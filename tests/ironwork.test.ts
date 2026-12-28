import { describe, expect, it } from 'vitest'
import { C, P } from '../src/city/modules'
import { ONLY } from '../src/city/piece'
import { CELL_, put, reach, street } from './houses'

const FRENCH = [C.french, C.eared, C.simple, C.shutter]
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

describe('balconies of the great houses and of the Plaza Mayor', () => {
  it('keep their rings between two rails and have no lace', () => {
    for (const kind of [C.ringed, C.ringrow]) {
      const all = put(kind, 0), rings = all.filter((t) => t.part === P.iron && t.at.every((p) => Math.abs(p[1] - 0.94) < 0.06 && p[2] > CELL_.reach - 0.02) && reach([t], 1)[1] - reach([t], 1)[0] < 0.06)
      expect(all.filter((t) => t.part === P.lace)).toHaveLength(0); expect(all.filter((t) => t.part === P.slab).length).toBeGreaterThan(5)
      expect(rings.length).toBeGreaterThan(150)
    }
  })
})

describe('what bears them', () => {
  const cells = street().cells(C.french, C.eared, C.simple, C.shutter, C.wide).map(({ c }) => c)
  const plain = (c: Float32Array) => (c[14] & 8) > 0, floor = (c: Float32Array) => Math.round((c[1] - 604.4) / 3.4)
  it('scrolls carry the main floor of some houses, and nothing above it', () => {
    expect(cells.length).toBeGreaterThan(300)
    for (const c of cells) if (floor(c) > 0) expect(plain(c)).toBe(true)
    const main = cells.filter((c) => floor(c) === 0), borne = new Set(main.filter((c) => !plain(c)).map((c) => c[12])), not = new Set(main.filter(plain).map((c) => c[12]))
    expect(borne.size).toBeGreaterThan(10); expect(not.size).toBeGreaterThan(10); for (const b of borne) expect(not.has(b)).toBe(false)
  })
})
