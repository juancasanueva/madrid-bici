import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { at, BLOCK as SQUARE, CALATRAVAS, DOME, DRUM, FOOT, HOUSES, type Part } from '../src/city/calatravas/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the church of the Calatravas', () => {
  it('run along the Calle de Alcalá to the east and out to it', () => { const [u, w] = axes(CALATRAVAS, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeGreaterThan(CALATRAVAS.x); expect(at(0, 10)[1]).toBeGreaterThan(CALATRAVAS.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/calatravas.py', 'utf8'); for (const n of [CALATRAVAS.x, CALATRAVAS.z, CALATRAVAS.turn, FOOT, SQUARE.half, SQUARE.eaves, DRUM.far, DRUM.eaves, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), DOME]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the church', () => {
  it('lets nobody through its walls, and everybody along the street before it', () => {
    for (const [u, w] of [[-10, -2], [0, -2], [15, -2], [0, -10], [10, -12], [20, -12], [5, -25]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const u of [-10, 0, 10, 20]) { expect(field.wall(...at(u, 2.6)), String(u)).toBeGreaterThan(1.5); expect(field.road(...at(u, 2.6)), String(u)).toBeLessThan(0) }
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CALATRAVAS, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(54)
    }
    expect(seen).toBeGreaterThan(20); expect(high).toBeGreaterThan(33)
  })
  it('falls with the street to the east', () => { expect(land.at(...at(0, 2))).toBeCloseTo(FOOT, 0); expect(land.at(...at(-13, 2)) - land.at(...at(22, 2))).toBeGreaterThan(0.7) })
})
