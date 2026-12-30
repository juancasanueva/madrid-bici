import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { at, BED, CORNER, GARDEN, HALL, HOUSES, LEVEL, PAVED, ring, SENATE, TERRACE, WINGS, type Part } from '../src/city/senado/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES), MODERN: Part[] = Object.values(WINGS)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Senate', () => {
  it('run along its front and out to the square, and back again', () => { const [u, w] = axes(SENATE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeLessThan(SENATE.z); expect(at(0, 10)[0]).toBeGreaterThan(SENATE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/senado.py', 'utf8'); for (const n of [SENATE.x, SENATE.z, SENATE.turn, HALL.r, HALL.from, HALL.to, HALL.drum, HALL.heads, LEVEL, ...[...PARTS, ...MODERN].map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...[...PARTS, ...MODERN].flatMap((p) => p.ring), ...GARDEN, ...PAVED, ...TERRACE, [HALL.u, HALL.w], CORNER]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`); expect(py).toContain(`(${BED.u}, ${BED.w}, ${BED.r})`)
  })
})

describe('the ground of the Senate', () => {
  it('lets nobody through its houses, and everybody up to the porch and along the back', () => {
    for (const [u, w] of [[8, -5], [30, -5], [70, -5], [50, -20], [30, -20], [87, -30], [50, -40], [30, -80], [44, -60], [80, -80]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[8, 1.8], [30, 1.8], [49.4, 1.8], [80, 1.8], [50, 10], [20, -50], [93.5, -20]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), at_ = (p: Part, s: Spot) => within(p.ring, ...s) > 0.5; let old = 0, late = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(SENATE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2), round = Math.hypot(spot[0] - HALL.u, spot[1] - HALL.w) < HALL.r - 1 && spot[0] < 45
      if (![...PARTS, ...MODERN].some((p) => at_(p, spot)) && !round) continue
      const b = walls[o + WALL.block] * BLOCK.width; round ? late++ : old++; expect(blocks[b + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(old).toBeGreaterThan(15); expect(late).toBeGreaterThan(20)
  })
  it('has a garden of grass about a paved forecourt, planes in the grass, and no tree before the porch', () => {
    const paved = new Set(([[10, 4], [30, 6], [49.4, 6], [75, 5], [41, 18], [60, 20], [33.8, 31.6]] as Spot[]).map(([u, w]) => tag(u, w))), grass = new Set(([[10, 15], [26, 24], [70, 25], [55, 40], [50.5, 19.2]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(paved.size).toBe(1); expect(grass.size).toBe(1); expect([...grass][0]).not.toBe([...paved][0])
    const trees = town.trees.map((t) => axes(SENATE, t[0], t[1])).filter((p) => within(GARDEN, ...p) > 0); expect(trees.length).toBeGreaterThan(20); for (const p of trees) expect(within(PAVED, ...p), String(p)).toBeLessThan(0)
  })
  it('has a level terrace under the columns of the hall, over the Calle de Bailén', () => {
    for (const deg of [145, 160, 180, 195, 250]) expect(floor.at(...at(...ring(deg, HALL.r + 1.2))), String(deg)).toBeCloseTo(LEVEL, 1)
    expect(land.at(...at(0, -72))).toBeLessThan(LEVEL - 1)
  })
})
