import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, CHURCH, COURT, DOME, HOUSES, STALL, type Part } from '../src/city/gines/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of San Ginés', () => {
  it('run along the Calle del Arenal and out to it, and back again', () => { const [u, w] = axes(CHURCH, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeLessThan(CHURCH.x); expect(at(0, 10)[1]).toBeLessThan(CHURCH.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/gines.py', 'utf8'); for (const n of [CHURCH.x, CHURCH.z, CHURCH.turn, DOME.r, DOME.foot, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...COURT, ...STALL, [DOME.u, DOME.w]]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of San Ginés', () => {
  it('lets nobody through the church, and everybody up to its doors and round its corners', () => {
    for (const [u, w] of [[-10, -5], [15, -5], [0, -13.5], [21, -19], [10, -33], [20, -48], [0, -47], [-4, -33], [-14, -20], [-15, -33]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-10, 1.5], [0, 1.5], [15, 1.5], [26, -10], [25.6, -34], [20, -53.4], [9, -52.9]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CHURCH, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(60); expect(high).toBeGreaterThan(33)
  })
})
