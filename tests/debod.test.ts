import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { at, axes, BASIN, CAUSEWAY, EDGE, HIGH, LEVEL, ORIGIN, POOL, TERRACE } from '../src/city/debod/places'
import { Floor } from '../src/city/floor'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), WATER = 6, SAND = 5, SLABS = 2, GRASS = 4
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }
const high = (u: number, w: number) => floor.at(...at(u, w))

describe('the axes of the temple', () => {
  it('run from its door to the gates, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[5, 30], [-14, -25]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // The gates of the street map stand on the line before the door.
    for (const [x, z] of [[-1251.05, -679.3], [-1231.1, -683.6]] as const) expect(Math.abs(axes(x, z)[0])).toBeLessThan(0.6)
  })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/debod.py', 'utf8')
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, LEVEL, ...Object.values(HIGH), ...[CAUSEWAY, TERRACE, POOL.outer, EDGE].flat(2)]) expect(py, `${n}`).toContain(String(n))
  })
})

describe('the ground of the temple hill', () => {
  it('lies level all about the pools', () => {
    for (const [u, w] of [[-20, -20], [22, -20], [-24, 40], [26, 40], [-26, 70], [0, 84], [12, 95], [-15, 92], [0, -34], [15, -60], [-17, -60], [0, -84]] as const) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(LEVEL, 1)
  })
  it('has the causeway over the water, the terrace of the temple over the causeway, and between them the way in', () => {
    for (const [u, w] of [[0, 12], [0, 40], [-5, 50], [6, 61]] as const) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(LEVEL + HIGH.causeway, 2)
    for (const [u, w] of [[0, 2.5], [12, 3], [-13, 3], [10, -20], [-10, -20], [0, -23]] as const) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(LEVEL + HIGH.terrace, 2)
    for (const u of [-12, 12]) expect(high(u, 6.8), `${u}`).toBeCloseTo(LEVEL, 1)
  })
  it('is wet where the pools are: about the causeway and in the basin behind the temple', () => {
    for (const [u, w] of [[0, 70], [14, 40], [-14, 40], [0, -60], [6, -45]] as const) { expect(tag(u, w), `${u}, ${w}`).toBe(WATER); expect(high(u, w)).toBeCloseTo(LEVEL + HIGH.water, 1) }
    expect(tag(0, 20)).not.toBe(WATER); expect(BASIN.spout).toHaveLength(2)
  })
  it('is laid with slabs before and behind, with sand beside the pool, and green beyond', () => {
    for (const [u, w] of [[0, 90], [10, 95], [0, -84], [0, 20], [12, 2]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SLABS)
    for (const [u, w] of [[24, 40], [-22, 40], [25, 20]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SAND)
    for (const [u, w] of [[48, 40], [-42, 50]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(GRASS)
  })
  it('stands in a wood that leaves the ground before the temple open, and nothing of the lists stands there', () => {
    const near = town.trees.map(([x, z]) => [...axes(x, z)]).filter(([u, w]) => Math.abs(u) < 75 && w > -95 && w < 110)
    expect(near.length).toBeGreaterThan(110)
    for (const [u, w] of near) expect(Math.abs(u) < 19 && w > -78 && w < 98, `${u}, ${w}`).toBe(false)
    for (const [x, z] of [...town.lamps, ...town.benches] as unknown as number[][]) { const [u, w] = axes(x, z); expect(Math.abs(u) < 20 && w > -85 && w < 98, `${u}, ${w}`).toBe(false) }
    expect(town.ponds.some((p) => p.some(([x, z]) => { const [u, w] = axes(x, z); return Math.abs(u) < 25 && w > -90 && w < 90 }))).toBe(false)
  })
  it('has walls where the temple stands, and nowhere before it', () => { expect(field.wall(...at(0, -10))).toBeLessThan(-3); expect(field.wall(...at(0, 6.8))).toBeGreaterThan(5); expect(field.wall(...at(0, 40))).toBeGreaterThan(15) })
})
