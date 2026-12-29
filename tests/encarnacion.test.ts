import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, CEDARS, CHURCH, CYPRESS, DEEP, DRUM, EIGHT, FORECOURT, LEFT, LEVEL, LINK, LOPE, NAVE, PLINTH, RIGHT, STEPS, WALK } from '../src/city/encarnacion/places'
import { Floor } from '../src/city/floor'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land } from './town'

const floor = new Floor(ground(), land), SETT = 1, SLABS = 2, GRASS = 4
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Encarnación', () => {
  it('run along the church front and out to its square, and back again', () => { const [u, w] = axes(CHURCH, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); const [a, b] = axes(CHURCH, LOPE.x, LOPE.z); expect(a).toBeLessThan(-20); expect(b).toBeGreaterThan(20) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/encarnacion.py', 'utf8'); for (const n of [CHURCH.x, CHURCH.z, CHURCH.turn, DEEP, EIGHT, LEVEL, PLINTH]) expect(py).toContain(String(n))
    for (const [u, w] of [...NAVE, ...LEFT, ...LINK, ...RIGHT, ...FORECOURT, DRUM, ...CEDARS, CYPRESS, [LOPE.x, LOPE.z]]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    expect(py).toContain(`(${STEPS.join(', ')})`); expect(py).toContain(`(${WALK.join(', ')})`)
  })
})

describe('the ground of the Encarnación', () => {
  it('has a level forecourt of pebbles, steps down to the square, and a walk between lawns', () => {
    for (const [u, w] of [[-7, 2], [0, 8], [6, 13], [0, -2]]) { expect(floor.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(LEVEL, 2); expect(floor.tag).toBe(SETT) }
    expect(floor.at(...at(-0.4, STEPS[2] - 0.1))).toBeLessThan(LEVEL - 0.15); expect(tag(...at(0, 18))).toBe(SLABS); expect(tag(...at(0, 28))).toBe(SETT)
    for (const [u, w] of [[-8, 27], [6, 26]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(GRASS)
  })
  it('lets nobody through church and wings, and everybody into the forecourt', () => {
    for (const [u, w] of [[0, -12], DRUM, [-12, 5], [-25, 11], [-40, 11], [10.5, 5], [10, -30], [10, -65]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 3], [-5, 8], [4, 12], [0, 20]]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5)
  })
  it('keeps of the monastery on the square only what throws shade', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    const rooms = [NAVE, RIGHT, LINK]
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(CHURCH, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!rooms.some((r) => within(r, u, w) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(10); expect(high).toBeGreaterThan(22)
    // The cloisters behind are its own, without shops.
    let own = 0; for (let o = 0; o < walls.length; o += WALL.width) { const b = walls[o + WALL.block] * BLOCK.width; if (blocks[b + BLOCK.flags] >> 3 === 39) own++ } expect(own).toBeGreaterThan(4)
  })
})
