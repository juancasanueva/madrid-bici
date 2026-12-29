import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { ADMIRAL, at, axes, BED, BODY, CISNEROS, CORNER, COURT, HALL, HOUSE, LEFT, LUJAN, RIGHT, SETTS, SPIRE, SPIRES, TORRE, TOWER, WING, type Axes } from '../src/city/villa/places'
import type { Spot } from '../src/city/thing'
import { pack, unpacked } from './files'
import { field, ground, land } from './town'

const floor = new Floor(ground(), land), SETT = 1, SLABS = 2, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const HOUSES: [string, Axes, Spot[][], number][] = [['town hall', HALL, [BODY], 18], ['Lujanes', TORRE, [TOWER, HOUSE], 17.4], ['Luján', LUJAN, [LEFT, RIGHT], 8.8], ['Cisneros', CISNEROS, [CORNER, WING], 17]]

describe('the axes of the Plaza de la Villa', () => {
  it('run along the front of every house and out into the square, and back again', () => { for (const [name, a] of HOUSES) { const [u, w] = axes(a, ...at(a, 7, 12)); expect(u, name).toBeCloseTo(7, 6); expect(w).toBeCloseTo(12, 6); expect(Math.hypot(at(a, 0, 14)[0] - ADMIRAL.x, at(a, 0, 14)[1] - ADMIRAL.z), name).toBeLessThan(Math.hypot(a.x - ADMIRAL.x, a.z - ADMIRAL.z)) } })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/villa.py', 'utf8'); for (const [, a] of HOUSES) for (const n of [a.x, a.z, a.turn]) expect(py).toContain(String(n)); expect(py).toContain(String(SPIRE)); expect(py).toContain(`(${ADMIRAL.x}, ${ADMIRAL.z})`)
    for (const line of [BODY, SPIRES, COURT, TOWER, HOUSE, LEFT, RIGHT, CORNER, WING, BED, SETTS]) for (const [u, w] of line) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Plaza de la Villa', () => {
  it('has a bed of flowers about the admiral where there was a lawn, slabs about it and setts in the square', () => {
    for (const [x, z] of [[-671.2, 330], [-677, 322], [-666, 321]]) expect(tag(x, z), `${x}, ${z}`).toBe(SOIL)
    for (const [x, z] of [[-671, 334.4], [-662.4, 325], [-680, 325]]) expect(tag(x, z), `${x}, ${z}`).toBe(SLABS)
    for (const [x, z] of [[-676, 303], [-668, 298], [-672, 338.6]]) expect(tag(x, z), `${x}, ${z}`).toBe(SETT)
  })
  it('lets nobody through its houses, and through under the bridge', () => {
    for (const [name, a, rooms] of HOUSES) for (const room of rooms) { const u = room.reduce((s, p) => s + p[0], 0) / room.length, w = room.reduce((s, p) => s + p[1], 0) / room.length; expect(field.wall(...at(a, u, w)), name).toBeLessThan(0) }
    expect(field.wall(-691.6, 343.6)).toBeGreaterThan(0); expect(field.wall(ADMIRAL.x, ADMIRAL.z - 12)).toBeGreaterThan(4)
  })
  it('keeps of the four houses only what throws shade: what is seen of them is built', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz'))
    for (const [name, a, rooms, top] of HOUSES) {
      let many = 0, high = 0
      for (let o = 0; o < walls.length; o += WALL.width) {
        const [u, w] = axes(a, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!rooms.some((r) => within(r, u, w) > 0.35)) continue
        const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${name} ${u}, ${w}`).toBeGreaterThanOrEqual(40)
      }
      expect(many, name).toBeGreaterThan(3); expect(high, name).toBeGreaterThanOrEqual(top - 0.1)
    }
  })
})
