import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { at, axes, BED, BODY, CERVANTES, HEDGE, ORIGIN, SQUARE } from '../src/city/cortes/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { SPOTS } from '../src/city/landmarks'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, SOIL = 14
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Congreso', () => {
  it('run from the middle of its columns into the square, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[45, 30], [-20, -60]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // Cervantes where the street map has him.
    const [x, z] = at(...CERVANTES); expect(x).toBeCloseTo(510.2, 0); expect(z).toBeCloseTo(264.7, 0)
  })
  it('are written down alike for the build of the city', () => { const py = readFileSync('tools/city/cortes.py', 'utf8'); for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, BED, ...[BODY, SQUARE, HEDGE].flat(2)]) expect(py, `${n}`).toContain(String(n)) })
})

describe('the ground of the Plaza de las Cortes', () => {
  it('is paved from street to street, with a bed under the hedge', () => {
    for (const [u, w] of [[0, 25], [32, 30], [32, 38], [40, 30], [10, 45], [5, 60], [-10, 30], [54, 25]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SLABS)
    for (let i = 1; i < HEDGE.length; i++) { const [a, b] = [HEDGE[i - 1], HEDGE[i]]; expect(tag((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), `${i}`).toBe(SOIL) }
  })
  it('has its cedars, holm oaks and planes, and nothing of the lists', () => {
    const near = town.trees.map(([x, z, kind, tall]) => [...axes(x, z), kind, tall]).filter(([u, w]) => within(SQUARE, u, w) > 0)
    expect(near).toHaveLength(16); expect(near.filter((t) => t[2] === 8).length).toBeGreaterThan(3); expect(near.filter((t) => t[2] === 7).length).toBeGreaterThan(3)
    for (const [u, w] of near) expect(Math.hypot(u - CERVANTES[0], w - CERVANTES[1])).toBeGreaterThan(6)
    for (const list of [town.lamps, town.benches] as unknown as number[][][]) for (const [x, z] of list) expect(within(SQUARE, ...axes(x, z)), `${axes(x, z)}`).toBeLessThan(0)
  })
  it('leaves the porch open, and lets nobody through the house', () => {
    for (const u of [-6, 0, 6]) for (const w of [0.5, 4, 8]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(0)
    for (const [u, w] of [[-20, -10], [0, -30], [20, -50], [0, -66]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
  })
  it('keeps of the house only what throws shade, with no front of its own, and no model beside its place', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes((walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      const b = walls[o + WALL.block] * BLOCK.width
      // The covered bridge to the house across the street in the west hangs high over it, and ends in its wall.
      if (within(BODY, u, w) < 0.2 || blocks[b + BLOCK.foot] > 12) continue
      many++; expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(8)
    expect(SPOTS.some((s) => s.name === 'congreso')).toBe(false)
  })
})
