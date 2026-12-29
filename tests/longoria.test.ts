import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, BACK, CORNER, DEEP, LEFT, RAILING, RIGHT, ROUND, WING } from '../src/city/longoria/places'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field } from './town'
import type { Spot } from '../src/city/thing'

/** Its whole plot, the round tower without its bow. */
const PLOT: Spot[] = [...RIGHT, ...BACK, ...[...LEFT].reverse()]

describe('the axes of the Palacio Longoria', () => {
  it('run from its round tower out to the crossing, and back again', () => { const [u, w] = axes(CORNER, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); const [a, b] = axes(CORNER, 526.7, -806.6); expect(Math.abs(a)).toBeLessThan(4); expect(b).toBeGreaterThan(15) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/longoria.py', 'utf8'); for (const n of [CORNER.x, CORNER.z, CORNER.turn, ROUND, ...DEEP]) expect(py).toContain(String(n))
    for (const [u, w] of [...RIGHT, ...LEFT, ...BACK, ...WING, ...RAILING]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Palacio Longoria', () => {
  it('lets nobody through the house, and leaves the strip behind its railing free of walls', () => {
    for (const [u, w] of [[0, 0], [0, 3], [10, -8], [-10, -8], [23, -18], [-22, -18], [8, -18], [0, -19]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 9.5], [15, -3], [-15, -2]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, the round tower among it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0, bow = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(CORNER, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2), r = Math.hypot(u, w); if (within(PLOT, u, w) < 0.35 && r > ROUND) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(64); if (r < ROUND && w > 0) { bow++; expect(r).toBeLessThan(ROUND - 0.4) }
    }
    expect(many).toBeGreaterThan(12); expect(bow).toBeGreaterThan(6); expect(high).toBeGreaterThan(13)
  })
})
