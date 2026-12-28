import { describe, expect, it } from 'vitest'
import { BLOCK } from '../src/city/data'
import { C, P } from '../src/city/modules'
import { rooftops } from '../src/city/rooftops'
import { alone, CELL_, put, reach, street } from './houses'

const EAVES = [C.corbels, C.mould, C.rafters], TILED = 4
const key = (c: Float32Array) => `${c[0].toFixed(2)},${c[2].toFixed(2)}`
const tiled = street(120, 1890, 5, 9000, TILED), flat = street(120), high = 4.4 + 3.4 * 4

describe('eaves of ordinary houses', () => {
  it('are of three kinds, one a house: of wood under tiles only', () => {
    for (const row of [tiled, flat]) {
      const of = new Map<number, Set<number>>(); for (const { kind, c } of row.cells(...EAVES)) { if (!of.has(c[12])) of.set(c[12], new Set()); of.get(c[12])!.add(kind) }
      expect(of.size).toBeGreaterThan(80); for (const kinds of of.values()) expect(kinds.size).toBe(1)
      const share = (kind: number) => [...of.values()].filter((k) => k.has(kind)).length / of.size
      expect(share(C.mould)).toBeGreaterThan(0.12); expect(share(C.corbels)).toBeGreaterThan(0.12)
      if (row === tiled) expect(share(C.rafters)).toBeGreaterThan(0.3); else expect(share(C.rafters)).toBe(0)
    }
  })
  it('meet round the corners of a house', () => {
    const cells = alone(20).cells(...EAVES, C.tiles)
    expect(cells.length).toBeGreaterThan(100); for (const kind of [C.tiles, C.rafters]) expect(cells.filter(({ kind: k, c }) => k === kind && c[8] === 1).length).toBeGreaterThan(8)
    for (const { c } of cells) expect([0, 1]).toContain(Math.round(c[8] * 100) / 100)
    // In a row they end at the neighbour.
    for (const { c } of tiled.cells(...EAVES)) { expect(c[8]).toBe(0); expect(c[9]).toBe(0) }
  })
  it('lie under an edge of tiles that takes up the roof and stands out farther than they do', () => {
    const edges = new Map(tiled.cells(C.tiles).map(({ c }) => [key(c), c])), all = tiled.cells(...EAVES)
    expect(flat.cells(C.tiles).length).toBe(0); expect(edges.size).toBe(all.length)
    for (const { kind, c } of all) {
      const e = edges.get(key(c))!; expect(e, key(c)).toBeDefined()
      const cell = { ...CELL_, wide: e[4], high: 1, open: 1, tall: e[7], sill: 0, depth: 0, reach: e[10] }
      for (const level of [0, 1]) {
        const tiles = put(C.tiles, level, cell), under = put(kind, level, { ...cell, tall: 1, reach: 0 }), [near, far] = reach(tiles, 2)
        // The roof's own edge lies 35 centimetres before the wall and as much above it.
        expect(near).toBeLessThan(0.35); expect(reach(tiles, 1)[1]).toBeGreaterThan(0.35); expect(far).toBeGreaterThan(reach(under, 2)[1] + 0.02)
        const top = (z0: number) => 0.35 - (z0 - 0.35) * 0.356
        for (const t of under) for (const p of t.at) expect(p[1], `${kind} ${p[2]}`).toBeLessThan(top(p[2]) + 0.015)
      }
    }
  })
  it('of the Plaza Mayor stay as they were', () => { expect(put(C.crown, 0).length).toBe(80); expect(tiled.cells(C.crown).length).toBe(0) })
  it('of wood rest on carved rafters, dark under a white wall', () => {
    const wood = put(C.rafters, 0, { ...CELL_, sill: 0, reach: 0 }).filter((t) => t.part === P.door)
    expect(wood.length).toBeGreaterThan(50); expect(reach(wood, 2)[1]).toBeGreaterThan(0.8)
  })
  it('stay light, as every house has them', () => {
    for (const [kind, near, far] of [[C.corbels, 190, 60], [C.mould, 110, 50], [C.rafters, 130, 60], [C.tiles, 190, 14]]) { expect(put(kind, 0).length, `${kind}`).toBeLessThan(near); expect(put(kind, 1).length, `${kind} far`).toBeLessThan(far) }
  })
})

describe('dormers', () => {
  const wide = street(200, 1890, 5, 9000, TILED), of = alone(60), all = of.cells(C.dormer)
  it('look out of the tiles of some houses, over a window, away from the corners', () => {
    const houses = new Set(all.map(({ c }) => c[12])); expect(houses.size / 60).toBeGreaterThan(0.2); expect(houses.size / 60).toBeLessThan(0.6)
    expect(alone(60, 0).cells(C.dormer).length).toBe(0)
    const windows = new Set(of.cells(C.french, C.eared, C.simple, C.shutter, C.shut, C.stone, C.bay, C.wide).map(({ c }) => key(c))), ends = new Map(of.cells(...EAVES).map(({ c }) => [key(c), c]))
    for (const { c } of all) { expect(windows.has(key(c))).toBe(true); expect(c[1]).toBeCloseTo(600 + high, 3); expect(ends.get(key(c))![8]).toBe(0); expect(ends.get(key(c))![9]).toBe(0) }
  })
  it('stand behind the wall, a window in them, with tiles of their own', () => {
    const c = all[0].c, cell = { open: c[6], wide: c[4], tall: c[7], high: c[5], sill: c[8], depth: c[9], reach: c[10] }
    for (const level of [0, 1]) {
      const list = put(C.dormer, level, cell); expect(reach(list, 2)[1]).toBeLessThan(-0.4); expect(reach(list, 2)[0]).toBeGreaterThan(-3.2)
      expect(list.some((t) => t.part === P.glass)).toBe(true); expect(list.some((t) => t.part === P.tile)).toBe(true); expect(list.length).toBeLessThan(level ? 50 : 160)
    }
  })
  it('stand only where the house is deep enough, or runs on into the next', () => {
    expect(alone(60, TILED, 5, 9000, 3.2).cells(C.dormer).length).toBe(0)
    // Of a row the records have the fronts alone: behind them roof lies against roof.
    expect(wide.cells(C.dormer).length).toBeGreaterThan(100)
  })
  it('have no chimney in them', () => {
    const { blocks, walls } = of, corners = Array.from({ length: 60 }, (_, i) => [[i * 40, 0], [i * 40 + 14, 0], [i * 40 + 14, 12], [i * 40, 12]]).flat()
    const roof = { pos: new Float32Array(corners.flatMap(([x, z]) => [x, 620, z])), tag: new Float32Array(corners.map((_, i) => Math.floor(i / 4))), idx: new Uint32Array(Array.from({ length: 60 }, (_, i) => [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)).flat()) }
    const on = rooftops({ blocks, walls, roof } as any); expect(on.length).toBeGreaterThan(40); expect(blocks[BLOCK.flags]).toBe(TILED)
    for (const { c } of all) { const x = c[0] + Math.sin(c[3]) * 1.9, z = c[2] - Math.cos(c[3]) * 1.9; for (const t of on) expect(Math.hypot(t.x - x, t.z - z), `${t.name}`).toBeGreaterThan(1.2) }
  })
})
