import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ACADEMY, at, GARDEN, HOUSES, inGarden, PAVED, type Part } from '../src/city/academia/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Academia', () => {
  it('run along the Calle de Felipe IV towards the Prado and out to the street', () => { const [u, w] = axes(ACADEMY, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeLessThan(ACADEMY.x); expect(at(0, 10)[1]).toBeLessThan(ACADEMY.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/academia.py', 'utf8'); for (const n of [ACADEMY.x, ACADEMY.z, ACADEMY.turn, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...GARDEN, ...PAVED]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Academia', () => {
  it('lets nobody through its walls, and everybody along the street and up to the porch', () => {
    for (const [u, w] of [[0, -4], [-15, -3], [18, -20], [0, -24], [-26, -15], [-10, -15]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 2.2], [-20, 2.2], [20, 2.2], [28.5, -14]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(ACADEMY, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(12)
  })
  it('has a garden of grass before the porch, a paved way to it from the gate, trees beside that way and none in it', () => {
    const paved = new Set(([[27, -7], [27, -14], [27, -24], [37, -6]] as Spot[]).map(([u, w]) => tag(u, w))), grass = new Set(([[38, -20], [40, -13], [27, -2], [33, -26]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(paved.size).toBe(1); expect(grass.size).toBe(1); expect([...grass][0]).not.toBe([...paved][0]); expect(inGarden(...at(30, -14))).toBe(true); expect(inGarden(...at(30, 3))).toBe(false)
    const trees = town.trees.map((t) => axes(ACADEMY, t[0], t[1])), mine = trees.filter((p) => within(GARDEN, ...p) > 0); expect(mine.length).toBeGreaterThan(6); for (const p of mine) expect(within(PAVED, ...p), String(p)).toBeLessThan(0)
  })
  it('has planes along the pavement, none before the door nor in the road', () => {
    const row = town.trees.filter((t) => { const [u, w] = axes(ACADEMY, t[0], t[1]); return Math.abs(u) < 22 && w > 1 && w < 10 }); expect(row.length).toBeGreaterThan(4)
    for (const t of row) { expect(Math.abs(axes(ACADEMY, t[0], t[1])[0])).toBeGreaterThan(3); expect(field.road(t[0], t[1]), String(t)).toBeLessThan(-0.4) }
  })
})
