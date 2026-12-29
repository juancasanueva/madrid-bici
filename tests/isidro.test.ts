import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { at, BODY, CHAPEL, CHAPELS, CHOIR, CROSSING, DOME, DRUM, EIGHT, FRONT, ISIDRO, LOW_END, NAVE, SIDE, TOWER, TOWERS } from '../src/city/isidro/places'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land } from './town'

const floor = new Floor(ground(), land)
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of San Isidro', () => {
  it('run along the front and out to the Calle de Toledo, and back again', () => { const [u, w] = axes(ISIDRO, ...at(7, -12)); expect(u).toBeCloseTo(7, 6); expect(w).toBeCloseTo(-12, 6); expect(field.road(...at(0, 11))).toBeGreaterThan(0) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/isidro.py', 'utf8'); for (const n of [ISIDRO.x, ISIDRO.z, ISIDRO.turn, TOWER, CROSSING, DRUM, EIGHT, LOW_END]) expect(py).toContain(String(n))
    for (const [u, w] of [...BODY, ...FRONT, ...TOWERS, ...SIDE, DOME, CHAPEL]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const room of [NAVE, CHOIR, ...CHAPELS]) expect(py).toContain(`(${room.join(', ')})`)
  })
})

describe('the ground about San Isidro', () => {
  it('lets nobody through the church, and everybody past it', () => {
    for (const [u, w] of [[0, -4], [0, -20], DOME, [0, -62], [-17, -30], [-6, -75], ...TOWERS] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const u of [-14, -7, 0, 7, 14]) { expect(field.wall(...at(u, 2.2)), `${u}`).toBeGreaterThan(1.5); expect(tag(...at(u, 2.2))).toBe(8) }
  })
  it('keeps of the church only what throws shade: no flats and no shops stand there any more', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(ISIDRO, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (within(BODY, u, w) < 0.35) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(20); expect(high).toBeGreaterThan(45)
  })
  it('counts the old school beside it to the church: a house without shops', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let long = 0
    for (let o = 0; o < walls.length; o += WALL.width) { const x = (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, z = (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2; if (x > -418.5 || x < -422 || z < 582 || z > 619) continue; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3).toBe(38); long += Math.hypot(walls[o + WALL.x1] - walls[o + WALL.x0], walls[o + WALL.z1] - walls[o + WALL.z0]) }
    expect(long).toBeGreaterThan(30)
  })
})
