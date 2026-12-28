import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { at, axes, BED, BODY, GARDEN, OPEN, ORIGIN } from '../src/city/bolsa/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), GRASS = 4
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Bolsa', () => {
  it('run from the middle of its porch out to the square, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[45, 30], [-20, -40]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // The obelisk of the square lies before it.
    const [u, w] = axes(816, 195.8); expect(w).toBeGreaterThan(60); expect(Math.abs(u)).toBeLessThan(15)
  })
  it('are written down alike for the build of the city', () => { const py = readFileSync('tools/city/bolsa.py', 'utf8'); for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, OPEN, ...[BODY, GARDEN, BED].flat(2)]) expect(py, `${n}`).toContain(String(n)) })
})

describe('the ground of the Bolsa', () => {
  it('has a garden before its left wing and a bed beside the steps, the pavement between them', () => {
    for (const [u, w] of [[-52, 10], [-58, 20], [-44, 8], [19, 0], [23, 3]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(GRASS)
    for (const [u, w] of [[-10, 9], [0, 12], [10, 9], [-30, 6], [30, 6]] as const) expect(tag(u, w), `${u}, ${w}`).not.toBe(GRASS)
  })
  it('has its old trees, planes along the kerb and young ones before the columns, none of them in the way of the wheels', () => {
    const near = town.trees.map(([x, z, kind, tall]) => [...axes(x, z), kind, tall]).filter(([u, w]) => within(GARDEN, u, w) > 0 || within(BED, u, w) > 0 || (u > -47 && u < 46 && w > -4 && w < 24))
    expect(near).toHaveLength(17); expect(near.filter((t) => t[2] === 0).length).toBeGreaterThanOrEqual(6)
    for (const [u, w, , tall] of near) { expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(-0.8); if (Math.abs(u) < 13) expect(tall).toBeLessThan(7) }
  })
  it('leaves the porch open, and lets nobody through the house', () => {
    for (const u of [-8, 0, 8]) for (const w of [-2, 2, 8]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(0)
    for (const [u, w] of [[-30, -10], [0, -12], [38, -20], [0, -50], [-20, -35], [20, -38]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
  })
  it('keeps of the office block that stood there only what throws shade', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes((walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (within(BODY, u, w) < -0.5) continue
      many++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(12)
  })
})
