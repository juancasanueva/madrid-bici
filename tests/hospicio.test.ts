import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, BEDS, BODY, DRUM, EIGHT, GATE, HOSPICE, LANE, LONG, MIDDLE, RAILING, TOWERS, YARD } from '../src/city/hospicio/places'
import { Floor } from '../src/city/floor'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Hospicio', () => {
  it('run along its front and out to the street, and back again', () => { const [u, w] = axes(HOSPICE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[0]).toBeLessThan(HOSPICE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/hospicio.py', 'utf8'); for (const n of [HOSPICE.x, HOSPICE.z, HOSPICE.turn, MIDDLE, EIGHT, LONG, LANE]) expect(py).toContain(String(n))
    for (const [u, w] of [...BODY, DRUM, ...RAILING, GATE, ...BEDS.flat()]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const s of [...TOWERS, YARD]) expect(py).toContain(`(${s.join(', ')})`)
  })
})

describe('the ground of the Hospicio', () => {
  it('has a strip of slabs before the front, with two beds behind the railing', () => {
    for (const [u, w] of [[-20, 1.5], [-10, 2], [4.7, 3], [4.7, 8], [20, 5], [33, 4]] as Spot[]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(SLABS)
    for (const [u, w] of [[-2, 7], [-24, 3.1], [20, 12.2], [34.8, 12]] as Spot[]) expect(tag(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(2)
  })
  it('lets nobody through the house, and everybody up to the portal', () => {
    for (const [u, w] of [[0, -5], [-30, -8], [35, -5], [30, -40], DRUM, [25, -11]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[4.7, 3], [4.7, 9], [-15, 1.6], [25, 6]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      if (within(BODY, ...axes(HOSPICE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)) < 0.35) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(15); expect(high).toBeGreaterThan(18)
  })
  it('has small round evergreens in the beds, and the way to the portal free', () => {
    const own = town.trees.filter(([x, z]) => within([...RAILING], ...axes(HOSPICE, x, z)) > 0); expect(own.length).toBeGreaterThan(8)
    for (const [x, z, , high] of own) { const [u] = axes(HOSPICE, x, z); expect(Math.abs(u - MIDDLE)).toBeGreaterThan(3); expect(high).toBeLessThan(6) }
  })
})
