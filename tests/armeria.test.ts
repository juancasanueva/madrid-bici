import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { ARCADES, at, axes, BEDS, COURT, LAMPS, LAWN, ORIGIN, POSTS, SQUARE } from '../src/city/armeria/places'
import { Floor } from '../src/city/floor'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), FLAGS = 17, GRASS = 4, SOIL = 14
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }
const high = (u: number, w: number) => floor.at(...at(u, w))

describe('the axes of the Plaza de la Armería', () => {
  it('run from the middle of the gate along the railing and towards the cathedral, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[12, -40], [-60, 33]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
  })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/armeria.py', 'utf8')
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, COURT.west, COURT.east, COURT.north, ARCADES.west, ARCADES.east, ARCADES.from, ARCADES.to, SQUARE.west, SQUARE.east, SQUARE.south, ...BEDS.flat(), ...LAWN]) expect(py, `${n}`).toContain(String(n))
  })
})

describe('the ground of the court and the square', () => {
  it('lies level from arcade to arcade and up to the parapet over the park', () => {
    const y = high(0, -60)
    for (let u = COURT.west + 1; u < COURT.east; u += 4) for (const w of [-124, -100, -74, -40, -12, -3]) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(y, 1)
    for (let u = SQUARE.west + 0.5; u < SQUARE.east; u += 4) for (const w of [3, 14, 28, 45]) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(y, 1)
    // What is put on the country itself, people and lamps, stands on the same level.
    for (const [u, w] of [[-52, -110], [-53, -50], [-66, 10], [-66, 40], [0, 20], [0, 49], [-40, 53]]) expect(land.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(0, 1)
  })
  it('falls away towards the park beyond the parapet', () => { for (const w of [10, 25, 40]) { expect(land.at(...at(-82, w)), `${w}`).toBeLessThan(-8); expect(land.at(...at(-100, w)), `${w}`).toBeLessThan(-15) } })
  it('has slabs of its own all over, soil in the beds along the street and a lawn beside them', () => {
    for (const [u, w] of [[0, -74], [-26, -100], [40, -20], [-52, -60], [0, -4], [-66, 12], [0, 30], [50, 30], [-30, 52], [70, 25]]) expect(tag(u, w), `${u}, ${w}`).toBe(FLAGS)
    for (const [u0, w0, u1, w1] of BEDS) expect(tag((u0 + u1) / 2, (w0 + w1) / 2)).toBe(SOIL)
    expect(tag((LAWN[0] + LAWN[2]) / 2, (LAWN[1] + LAWN[3]) / 2)).toBe(GRASS)
  })
  it('has no lamp, bench or tree of the lists: all of it is furnished piece by piece', () => {
    for (const [x, z] of [...town.lamps, ...town.benches, ...town.trees, ...town.bins] as unknown as number[][]) { const [u, w] = axes(x, z); expect(u > ARCADES.west && u < SQUARE.east && w > COURT.north && w < SQUARE.south, `${u}, ${w}`).toBe(false) }
  })
  it('lets wheels pass where its lamps stand, but for the lamps', () => { for (const [u, w] of [...LAMPS, ...POSTS]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(3) })
})
