import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, BACK, BRIDGE, COURTS, HALF, HOUSE, ORFEO, PALACE, RIM, TOWER, YOUNG } from '../src/city/cruz/places'
import { Floor } from '../src/city/floor'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, WATER = 6
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Palacio de Santa Cruz', () => {
  it('run along its front and out to the square, and back again', () => { const [u, w] = axes(PALACE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); const [a, b] = axes(PALACE, ORFEO.x, ORFEO.z); expect(a).toBeCloseTo(16.5, 0); expect(b).toBeCloseTo(21.3, 0) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/cruz.py', 'utf8'); for (const n of [PALACE.x, PALACE.z, PALACE.turn, TOWER, RIM, HALF, BACK]) expect(py).toContain(String(n))
    for (const [u, w] of [...HOUSE, ...YOUNG, BRIDGE, [ORFEO.x, ORFEO.z]]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const c of COURTS) expect(py).toContain(`(${c.join(', ')})`)
  })
})

describe('the ground of the Palacio de Santa Cruz', () => {
  it('lets nobody through both houses, and everybody round the fountain and up to the front', () => {
    for (const [u, w] of [[0, -4], [-27, -4], [27, -4], [0, -20], [25, -30], [-25, -30], [0, -60], [-27, -75], [27, -73]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 4], [-20, 5], [20, 5], [16, 28], [8, 21]] as [number, number][]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(tag(...at(u, w))).toBeLessThan(9) }
  })
  it('is paved where the fountain stands, which brings a basin of its own', () => {
    for (const [x, z] of [[0, 0], [2, 0], [0, -2], [-1.5, 1.5]]) expect(tag(ORFEO.x + x, ORFEO.z + z)).not.toBe(WATER)
    for (let k = 0; k < 12; k++) expect(tag(ORFEO.x + Math.sin(k / 2) * 3.6, ORFEO.z + Math.cos(k / 2) * 3.6)).toBe(SLABS)
    expect(town.ponds.some((p) => p.some(([x, z]) => Math.hypot(x - ORFEO.x, z - ORFEO.z) < 6))).toBe(false)
  })
  it('keeps of the palace only what throws shade', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(PALACE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (![HOUSE, YOUNG].some((r) => within(r, u, w) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(8); expect(high).toBeGreaterThan(20)
  })
})
