import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, FOOT, HOUSES, NAVY, type Part } from '../src/city/navy/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the Navy headquarters', () => {
  it('run along the Calle de Montalbán to the Paseo del Prado and out to that street', () => { const [u, w] = axes(NAVY, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeLessThan(NAVY.x); expect(at(0, 10)[1]).toBeLessThan(NAVY.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/navy.py', 'utf8'); for (const n of [NAVY.x, NAVY.z, NAVY.turn, FOOT, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring)) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Navy headquarters', () => {
  it('lets nobody through its walls, and everybody along its three streets', () => {
    for (const [u, w] of [[-43, -2], [0, -2], [43, -2], [44, -20], [-44, -20], [0, -20], [44, -38]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-40, 2.4], [0, 3.2], [40, 2.4], [48, -10], [49.2, -34], [-48, -10], [-49.4, -30]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.2); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
  })
  it('keeps of the house only what throws shade, the tower too, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(NAVY, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(15); expect(high).toBeGreaterThan(45)
  })
  it('climbs from the Paseo along the Calle de Montalbán', () => { expect(land.at(...at(48.5, -21))).toBeCloseTo(FOOT, 0); expect(land.at(...at(-44, 2)) - land.at(...at(44, 2))).toBeGreaterThan(3) })
})
