import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { layout } from '../src/city/layout'
import { at, GARDEN, HOUSES, PALACE, PAVED, WALK, type Part } from '../src/city/thyssen/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Thyssen', () => {
  it('run along the Paseo del Prado and out to it, and back again', () => { const [u, w] = axes(PALACE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeLessThan(PALACE.z); expect(at(0, 10)[0]).toBeGreaterThan(PALACE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/thyssen.py', 'utf8'); for (const n of [PALACE.x, PALACE.z, PALACE.turn, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...GARDEN, ...PAVED, ...WALK]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Thyssen', () => {
  it('lets nobody through the palace and its white wing, and everybody up to the doors and into the garden', () => {
    for (const [u, w] of [[40, -5], [10, -30], [60, -30], [75, -50], [100, -61.5], [84, -61]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[40, 1.5], [70, 1.5], [0.2, -20.8], [82, -5], [84, -30], [85, -50]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(PALACE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(10); expect(high).toBeGreaterThan(16)
  })
  it('has a garden of grass with a paved strip along the palace, and magnolias in the grass', () => {
    const paved = new Set([[84, -8], [86, -30], [90, -50], [100, -5.4]].map(([u, w]) => tag(u, w))), grass = new Set([[96, -10], [104, -30], [116, -45], [98, -50]].map(([u, w]) => tag(u, w)))
    expect([...grass]).toEqual([4]); expect(paved.size).toBe(1); expect([...paved][0]).not.toBe(4)
    const own = town.trees.map(([x, z, kind]) => [...axes(PALACE, x, z), kind]).filter(([u, w]) => within(GARDEN, u, w) > 0); expect(own.length).toBeGreaterThan(9); for (const [u, w, kind] of own) { expect(kind).toBe(5); expect(tag(u, w)).toBe(4) }
  })
  it('has no shops in the walls about the garden', () => { const { shops } = layout({ blocks: new Float32Array(unpacked('city/blocks.bin.gz')), walls: wallTable(pack('city/walls.bin.gz')), land, town } as any); expect(shops.length).toBeGreaterThan(1000); expect(shops.filter((s) => within(GARDEN, ...axes(PALACE, s.x + s.nx, s.z + s.nz)) > 0)).toEqual([]) })
})
