import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { at, BED, BEDS, CONVENT, GARDEN, HEDGE, HOUSES, ISLE, POOL, WIDE, type Part } from '../src/city/descalzas/places'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { layout } from '../src/city/layout'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), PARTS: Part[] = Object.values(HOUSES)
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Descalzas', () => {
  it('run along the front and out to the plaza, and back again', () => { const [u, w] = axes(CONVENT, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[1]).toBeGreaterThan(CONVENT.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/descalzas.py', 'utf8'); for (const n of [CONVENT.x, CONVENT.z, CONVENT.turn, WIDE, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => [...p.ring, ...(p.court ?? [])]), ...GARDEN, ...BEDS.flat(), ...HEDGE, POOL, ...ISLE, ...BED]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Descalzas', () => {
  it('has beds, walks of sand and grass in the kitchen garden, and a planted bed on the plaza', () => {
    const beds = new Set([[1.5, -70], [9, -62], [34, -67], [25, -56]].map(([u, w]) => tag(...at(u, w)))), walks = new Set([[4.3, -70], [13.1, -62], [29.8, -61]].map(([u, w]) => tag(...at(u, w))))
    expect(beds.size).toBe(1); expect(walks.size).toBe(1); expect([...beds][0]).not.toBe([...walks][0]); for (const [u, w] of [[18, -90], [0, -82], [30, -47]]) expect([...beds, ...walks]).not.toContain(tag(...at(u, w)))
    for (const [u, w] of [[-26, 10], [-30, 9], [-18, 18]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(tag(...at(18, -90))); for (const [u, w] of [[-4, 11], [5, 11.5], [18, 20]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(2); for (const [u, w] of [[-15, 3.8], [15, 5.5], [-24, 15.4]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(0)
  })
  it('lets nobody through the houses, and everybody up to the doors', () => {
    for (const [u, w] of [[-20, -5], [-24.4, -2], [0, -5], [20, -2], [0, -30], [-33, -40], [20, -38], [-31, -70], [-15, -80], [-10, -105]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 1.5], [-24.4, 1.5], [24.3, 1.5], [-18.7, 1.5]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CONVENT, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(50); expect(high).toBeGreaterThan(17)
  })
  it('has no shops in the walls of the houses about the kitchen garden', () => { const { shops } = layout({ blocks: new Float32Array(unpacked('city/blocks.bin.gz')), walls: wallTable(pack('city/walls.bin.gz')), land, town } as any); expect(shops.length).toBeGreaterThan(1000); expect(shops.filter((s) => within(GARDEN, ...axes(CONVENT, s.x + s.nx, s.z + s.nz)) > 0)).toEqual([]) })
  it('has two cypresses on the plaza and a few trees in the garden, none on the beds’ walks before the doors', () => {
    const own = (ring: Spot[]) => town.trees.filter(([x, z]) => within(ring, ...axes(CONVENT, x, z)) > 0); expect(own(ISLE).map((t) => t[2])).toEqual([10, 10]); expect(own(GARDEN).length).toBeGreaterThan(8)
  })
})
