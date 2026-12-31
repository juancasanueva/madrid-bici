import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, DOME, DRUM, FOOT, HOUSES, JOSE, type Part, SMALL } from '../src/city/jose/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of San José', () => {
  it('run along the Calle de Alcalá to the east and out to it', () => { const [u, w] = axes(JOSE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeGreaterThan(JOSE.x); expect(at(0, 10)[1]).toBeGreaterThan(JOSE.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/jose.py', 'utf8'); for (const n of [JOSE.x, JOSE.z, JOSE.turn, FOOT, DRUM.half, DRUM.cut, DRUM.eaves, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), DOME, SMALL]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of San José', () => {
  it('lets nobody through its walls, and everybody along the two streets', () => {
    for (const [u, w] of [[-10, -2], [0, -2], [14, 0], [0, -20], [0, -36], [-20, -38], [5, -55], [-24, -60]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-10, 2.6], [0, 2.8], [8, 3], [14, 4.8]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
    expect(field.wall(...at(-30.6, -38))).toBeGreaterThan(1); expect(field.wall(...at(-29.4, -50))).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, the dome too, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(JOSE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(30); expect(high).toBeGreaterThan(36)
  })
  it('lies where the street falls to the east', () => { expect(land.at(...at(0, 2))).toBeCloseTo(FOOT, 0); expect(land.at(...at(-10, 3)) - land.at(...at(16, 5))).toBeGreaterThan(0.7) })
})
