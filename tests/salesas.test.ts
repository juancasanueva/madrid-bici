import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, ARMS, BEDS, BODY, CHOIR, CHURCH, COURT, DEEP, DOME, FLIGHTS, GATE, NAVE, PLATFORM, RAILING, ROUND, SIDE, STEPS, TOWERS, WALK, WALLS, YARDS } from '../src/city/salesas/places'
import { Floor } from '../src/city/floor'
import { turned, type Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, GRASS = 4
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const court = (u: number, w: number): Spot => turned(COURT, u, w)

describe('the axes of the Salesas', () => {
  it('run along the church front and out to its gate, and back again', () => {
    const [u, w] = axes(CHURCH, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6)
    // The corner of the court stands where the railing ends.
    const [a, b] = axes(CHURCH, ...court(...WALLS[0])); expect(a).toBeCloseTo(15.6, 1); expect(b).toBeCloseTo(40.9, 1)
  })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/salesas.py', 'utf8'); for (const n of [CHURCH.x, CHURCH.z, CHURCH.turn, COURT.x, COURT.z, COURT.turn, DEEP, ROUND]) expect(py).toContain(String(n))
    for (const [u, w] of [...BODY, ...TOWERS, DOME, ...WALLS, ...YARDS.flat(), ...RAILING, ...BEDS, GATE, SIDE, WALK, FLIGHTS, PLATFORM]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const s of [...STEPS, NAVE, ARMS, CHOIR]) expect(py).toContain(`(${s.join(', ')})`)
  })
})

describe('the ground of the Salesas', () => {
  it('rises from the street over three flights of steps to the platform before the church', () => {
    for (const w of [36, 25, 14]) { expect(floor.at(...at(0, w)), `w ${w}`).toBeCloseTo(STEPS[0][2], 2); expect(floor.tag).toBe(SLABS) }
    // The landing is short beside the cells of the field.
    expect(Math.abs(floor.at(...at(0, 10.5)) - STEPS[1][2])).toBeLessThan(0.05)
    for (const [u, w] of [[0, 5], [-8, 3], [8, 1]]) expect(floor.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(STEPS[2][2], 2)
    // Up from the street without a jump, and up from the side street as well.
    const street = floor.at(...at(0, 40)); expect(street).toBeLessThan(STEPS[0][2] - 0.3); expect(street).toBeGreaterThan(STEPS[0][2] - 1)
    expect(Math.abs(floor.at(...at(-14, 20)) - floor.at(...at(-15.6, 20)))).toBeLessThan(0.35)
  })
  it('has beds beside the walk that rise with the steps', () => {
    for (const [u, w, high] of [[-10, 34, 18.2], [10, 30, 18.2], [-10, 14, 18.3], [12, 3, 19.5]]) { expect(floor.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(high, 0); expect(floor.tag).toBe(GRASS) }
  })
  it('lets nobody through the church and the court, and everybody into the forecourt', () => {
    for (const [u, w] of [[0, -8], DOME, [-13, -3], [13, -3], [-14, -40], [0, -43]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-30, -10], [30, -5], [-30, -60], [0, -50], [37, -95], [-16, -108], [-60, -95]] as Spot[]) expect(field.wall(...court(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 3], [0, 20], [3, 30], [-10, 20]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5)
  })
  it('keeps of both houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let church = 0, high = 0, justice = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const x = (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, z = (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2, b = walls[o + WALL.block] * BLOCK.width
      const a = within(BODY, ...axes(CHURCH, x, z)) > 0.35, c = within(WALLS, ...axes(COURT, x, z)) > 0.35; if (!a && !c) continue
      if (a) { church++; high = Math.max(high, blocks[b + BLOCK.high]) } else justice++
      expect(blocks[b + BLOCK.flags] >> 3, `${x}, ${z}`).toBeGreaterThanOrEqual(64)
    }
    expect(church).toBeGreaterThan(20); expect(high).toBeGreaterThan(30); expect(justice).toBeGreaterThan(20)
  })
  it('has magnolias, a cypress and round shrubs in its beds, none on the walk', () => {
    const own = town.trees.filter(([x, z]) => { const [u, w] = axes(CHURCH, x, z); return within([...RAILING, [15.6, 0]], u, w) > 0 }); expect(own.length).toBeGreaterThan(10)
    for (const [x, z] of own) { const [u, w] = axes(CHURCH, x, z); expect(w > STEPS[1][0] ? Math.abs(u) - WALK[1] : u < 0 ? PLATFORM[0] - u : u - FLIGHTS[1], `${u.toFixed(1)}, ${w.toFixed(1)}`).toBeGreaterThan(0.8) }
  })
})
