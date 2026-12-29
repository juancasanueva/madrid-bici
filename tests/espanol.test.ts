import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { at, HOUSES, THEATRE, type Part } from '../src/city/espanol/places'
import { within } from '../src/city/espana/planting'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the Teatro Español', () => {
  it('run along the front and out to the plaza, and back again', () => { const [u, w] = axes(THEATRE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[0]).toBeLessThan(THEATRE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/espanol.py', 'utf8'); for (const n of [THEATRE.x, THEATRE.z, THEATRE.turn, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring)) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Teatro Español', () => {
  it('lets nobody through the house, and everybody up to its doors', () => {
    for (const [u, w] of [[0, -5], [-25, -5], [-30, -20], [0, -30], [-5, -45], [15, -24]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 1.5], [-8, 1.5], [8, 1.5], [-25.3, 1.5], [-13.4, 1.5]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(THEATRE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(30); expect(high).toBeGreaterThan(15)
  })
})
