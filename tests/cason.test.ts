import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { at, by, CASON, HOUSES, ISLE, QUEEN, type Part } from '../src/city/cason/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the Casón', () => {
  it('run along its front towards the Academia and out to the west', () => { const [u, w] = axes(CASON, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeGreaterThan(CASON.z); expect(at(0, 10)[0]).toBeLessThan(CASON.x); expect(by(0, 3)[0]).toBeCloseTo(QUEEN.x - 3, 6) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/cason.py', 'utf8'); for (const n of [CASON.x, CASON.z, CASON.turn, QUEEN.x, QUEEN.z, ISLE, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring)) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Casón', () => {
  it('lets nobody through its walls, and everybody round it', () => {
    for (const [u, w] of [[-9, -4], [9, -4], [0, -8], [0, -20], [0, -40], [9, -40], [0, -60], [0, -66]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 4], [-9, 3], [9, 3], [0, -72]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CASON, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(20)
  })
  it('climbs from the front towards the Academia to that towards the Retiro', () => expect(land.at(...at(0, -72)) - land.at(...at(0, 3))).toBeGreaterThan(2.5))
})

describe('the island of the monument', () => {
  it('lies out of the road, which goes by on both sides', () => {
    for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; expect(field.road(...by(Math.cos(a) * (ISLE - 0.7), Math.sin(a) * (ISLE - 0.7))), String(k)).toBeLessThan(0) }
    for (const u of [-6.6, 6.6]) expect(field.road(...by(u, 0)), String(u)).toBeGreaterThan(0)
  })
})
