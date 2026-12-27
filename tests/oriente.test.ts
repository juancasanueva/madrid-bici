import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Town } from '../src/city/data'
import { Floor } from '../src/city/floor'
import { Land } from '../src/city/map'
import { at, own } from '../src/city/oriente/places'
import { pack } from './files'

const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town, meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8'))
const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land)
const SLAB = 10, EARTH = 11, SAND = 5, LAWN = 4, WATER = 6
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the floor of the Plaza de Oriente', () => {
  it('knows a place in the garden and on the map', () => {
    const [u, w] = own(...at(31.5, -22.25))
    expect(u).toBeCloseTo(31.5); expect(w).toBeCloseTo(-22.25)
  })
  it('has sand between the beds, and slabs from the palace to the monument', () => {
    for (const [u, w] of [[-12.5, 25], [12, -25], [20, 0], [-30, 38], [-30, -11], [48, 13]]) expect(tag(u, w), `${u}, ${w}`).toBe(SAND)
    for (let u = -100; u < -14; u += 4) expect(tag(u, 0), `${u}`).toBe(SLAB)
  })
  it('has slabs before the palace and before the opera, not a street of asphalt', () => {
    for (const [u, w] of [[-80, -30], [-80, 30], [-90, 60], [70, 0], [66, -30], [66, 30], [58, -18]]) expect(tag(u, w), `${u}, ${w}`).toBe(SLAB)
  })
  it('has lawn in the six outer beds and under the trees of the side gardens', () => {
    for (const w of [-51, 51]) for (const u of [-40, 0, 28]) expect(tag(u, w), `${u}, ${w}`).toBe(LAWN)
    for (const [u, w] of [[-20, -70], [30, -70], [-20, 70], [-60, 100]]) expect(tag(u, w), `${u}, ${w}`).toBe(LAWN)
    expect(tag(-60, 50)).toBe(EARTH)
  })
  it('has water in both basins and in the two small fountains', () => { for (const [u, w] of [[-9, 0], [9, 0], [-32.9, -25.2], [-32.9, 24.6]]) expect(tag(u, w), `${u}, ${w}`).toBe(WATER) })
  it('lies level', () => { for (let u = -55; u <= 55; u += 10) for (let w = -40; w <= 40; w += 10) expect(land.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(-1, 0) })
})

describe('the trees of the Plaza de Oriente', () => {
  const trees = town.trees.map(([x, z, kind, high]) => ({ kind, high, u: own(x, z)[0], w: own(x, z)[1] }))
  it('has nine magnolias in the beds and trees cut round before the outer beds', () => {
    expect(trees.filter((t) => t.kind === 5)).toHaveLength(9)
    const round = trees.filter((t) => t.kind === 6)
    expect(round).toHaveLength(15)
    for (const t of round) expect(Math.abs(Math.abs(t.w) - 42.5), `${t.u}`).toBeLessThan(1)
  })
  it('has a wood on both sides and nothing else in the garden', () => {
    expect(trees.filter((t) => t.w < -64 && t.w > -125 && t.u > -70 && t.u < 42).length).toBeGreaterThan(60)
    expect(trees.filter((t) => t.w > 63 && t.w < 116 && t.u > -69 && t.u < 34).length).toBeGreaterThan(25)
    expect(trees.filter((t) => t.kind < 5 && Math.abs(t.w) < 56 && t.u > -100 && t.u < 50)).toEqual([])
  })
})
