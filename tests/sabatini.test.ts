import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { at, axes, BASIN, CORNER, COURT, FLIGHTS, FRONT, GARDEN, KEY, KEYS, LEVEL, ORIGIN, PARTERRES, RAMP, REACH, SCREEN, SQUARE, STAIRS, STEPS, TERRACE } from '../src/city/sabatini/places'
import { Floor } from '../src/city/floor'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), WATER = 6, SAND = 5, SLABS = 2, SOIL = 14
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }
const high = (u: number, w: number) => floor.at(...at(u, w))
const all = (places: readonly (readonly [number, number])[], what: (u: number, w: number) => number, is: number, digits = 2) => { for (const [u, w] of places) expect(what(u, w), `${u}, ${w}`).toBeCloseTo(is, digits) }

describe('the axes of the gardens', () => {
  it('run from the middle of the basin to the palace, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[45, 30], [-64, -25]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
  })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/sabatini.py', 'utf8')
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, LEVEL, SQUARE, TERRACE, ...[GARDEN, COURT, CORNER, FLIGHTS, PARTERRES].flat(2), ...[FRONT, RAMP, STEPS, REACH, KEY, SCREEN].flatMap((o) => Object.values(o)), ...KEYS.flat(), STAIRS.inner, STAIRS.north, STAIRS.south]) expect(py, `${n}`).toContain(String(n))
  })
})

describe('the ground of the gardens', () => {
  it('lies level between their walls, from the street to the wall in the west', () => {
    all([[-68, -38], [-64, 0], [-68, 36], [0, -33], [0, 34], [19, 0], [-19, 10], [28, -30], [64, 0], [69, -30], [76, -38], [76, 0], [72, 18], [-30, 34], [60, 34]], high, LEVEL)
  })
  it('has the court of the palace beside it, and the terrace with the balustrade over the court', () => {
    all([[0, 47], [0, 60], [60, 70], [-66, 80], [-88, 80], [74, 85], [0, 89]], high, LEVEL)
    all([[0, 93], [-60, 92], [60, 92], [-20, 100]], high, TERRACE)
  })
  it('ends sharp at the street, which is level up to the wall', () => {
    for (const w of [-15, 0, 15, 35]) { expect(high(77, w), `${w}`).toBeCloseTo(LEVEL, 1); expect(high(78.6, w)).toBeGreaterThan(-5.2); expect(Math.abs(high(79, w) - high(90, w))).toBeLessThan(0.7) }
    for (const w of [60, 80]) expect(high(78.8, w) - high(77, w)).toBeGreaterThan(8.5)
  })
  it('is reached from the square in the north by a way for wheels and by steps', () => {
    all([[0, -46], [-50, -50], [-66, -62], [20, -50], [-60, -70], [10, -60]], high, SQUARE, 0)
    const way = [-39, -42, -46, -50, -54, -57, -60].map((w) => high((RAMP.west + RAMP.east) / 2, w))
    way.slice(1).forEach((h, i) => { expect(h).toBeGreaterThanOrEqual(way[i] - 1e-3); expect(h - way[i]).toBeLessThan(0.45) })
    expect(way[0]).toBeCloseTo(LEVEL, 2); expect(way.at(-1)).toBeCloseTo(SQUARE, 2)
    for (const [a, b] of FLIGHTS) { expect(high((a + b) / 2, STEPS.foot + 0.3)).toBeCloseTo(LEVEL, 1); expect(high((a + b) / 2, STEPS.head + 0.05)).toBeCloseTo(SQUARE, 1) }
    expect(high(-45, -38)).toBeCloseTo(LEVEL, 2); expect(high(-45, -42)).toBeCloseTo(SQUARE, 0)
  })
  it('leaves the street in the west where it was, below the wall', () => { for (const w of [-50, -30, -10]) expect(high(-68, w) - high(-78, w), `${w}`).toBeGreaterThan(4) })
  it('is never covered by the bare land, which the light is worked out over', () => {
    for (let u = -69; u < 77; u += 3) for (let w = -39; w < 90; w += 3) expect(land.at(...at(u, w)) - high(u, w), `${u}, ${w}`).toBeLessThan(0.3)
  })
  it('is of sand, with soil under the hedges, slabs about the fountains, and water in the basin', () => {
    for (const [u, w] of [[0, -33], [19, 0], [-64, 0], [28.5, 5], [69, -30], [-50, -50]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SAND)
    for (const [u, w] of PARTERRES) { expect(tag(u + 9, w + 9)).toBe(SOIL); expect(tag(u + 3.9, w)).toBe(SLABS); expect(tag(u + 9, w)).toBe(SLABS) }
    for (const [u, w] of KEYS) expect(tag(u + 1.4, w + 6)).toBe(SOIL)
    for (const [u, w] of [[13, 0], [-13, 10], [5, 28], [0, 41], [72, 30]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SOIL)
    for (const [u, w] of [[0, 0], [0, BASIN.north + 1], [7, 15]] as const) { expect(tag(u, w), `${u}, ${w}`).toBe(WATER); expect(high(u, w)).toBeCloseTo(LEVEL + 0.25, 2) }
    expect(tag(-65.9, 54)).toBe(SAND); expect(tag(-62.8, 54)).toBe(SLABS); expect(tag(0, 93)).toBe(SLABS)
  })
  it('has its firs, its magnolias and old trees along the walls, and nothing of the lists', () => {
    const inside = ([u, w]: number[]) => u > -72 && u < 78 && w > -40 && w < 91
    const near = town.trees.map(([x, z, kind, tall]) => [...axes(x, z), kind, tall]).filter(inside)
    expect(near.filter((t) => t[2] === 9)).toHaveLength(8); expect(near.filter((t) => t[2] === 5)).toHaveLength(16)
    for (const [u, w, kind] of near) { if (kind === 9) expect(Math.abs(u)).toBeCloseTo(12.9, 1); expect(w).toBeLessThan(44) }
    for (const list of [town.lamps, town.benches] as unknown as number[][][]) for (const [x, z] of list) expect(inside(axes(x, z)), `${axes(x, z)}`).toBe(false)
    expect(town.ponds.some((p) => p.some(([x, z]) => inside(axes(x, z))))).toBe(false)
  })
  it('sends nobody round the palace over the edge of its terrace', () => {
    for (const walk of town.walks) for (let i = 0; i + 1 < walk.length; i++) {
      const [[ax, az], [bx, bz]] = [walk[i], walk[i + 1]], [u, w] = axes((ax + bx) / 2, (az + bz) / 2)
      expect(u > FRONT.west && u < 77 && w > 45 && w < 100, `${u}, ${w}`).toBe(false)
    }
  })
  it('has no houses in it', () => { for (const [u, w] of [[0, 0], [-45, 10], [45, -10], [0, 70], [70, 30]] as const) expect(field.wall(...at(u, w))).toBeGreaterThan(5) })
})
