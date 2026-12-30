import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { parish } from '../src/city/santacruz'
import { DOOR, GABLE } from '../src/city/santacruz/door'
import { FRONT, LOW, TALL } from '../src/city/santacruz/front'
import { at, CHURCH, HOUSES, type Part } from '../src/city/santacruz/places'
import { BASE } from '../src/city/santacruz/plan'
import { BELLS, CLOCK, ROSE, TOWER } from '../src/city/santacruz/tower'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of Santa Cruz', () => {
  it('run along the Calle de Atocha and out to it, and back again', () => { const [u, w] = axes(CHURCH, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeLessThan(CHURCH.x); expect(at(0, 10)[1]).toBeLessThan(CHURCH.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/santacruz.py', 'utf8'); for (const n of [CHURCH.x, CHURCH.z, CHURCH.turn, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring)) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of Santa Cruz', () => {
  it('lets nobody through the church, and everybody up to its door', () => {
    for (const [u, w] of [[-10, -5], [10, -5], [0, -5], [0, -20], [-10, -20], [10, -20], [0, -38], [0, -48], [13, -40]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-10, 1.8], [0, 1.8], [10, 1.8], [18.5, -41]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CHURCH, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(25); expect(high).toBeGreaterThan(46)
  })
})

describe('Santa Cruz', () => {
  const s = new Shape(); parish.build(s, () => 0); const all = measured(s, CHURCH, BASE), M = TOWER.w, H = TOWER.half
  /** The corners of one side of the tower in its own axes: along it, how high, how far before its wall. */
  const side = (k: number) => { const a = (k * Math.PI) / 2, [x, y] = [Math.sin(a), Math.cos(a)]; return all.map(([u, v, w]): Point => [u * y - (w - M) * x, v, u * x + (w - M) * y - H]).filter(([p, , q]) => Math.abs(p) < 5.2 && q > -1 && q < 2) }
  const seen = (list: Point[], u0: number, u1: number, v0: number, v1: number) => list.filter(([u, v]) => u >= u0 && u <= u1 && v >= v0 && v <= v1)
  it('stands on its plot, no further out than its steps and lanterns', () => {
    for (const [u, v, w] of all) expect(Math.max(...PARTS.map((p) => within(p.ring, u, w))), `${u}, ${v}, ${w}`).toBeGreaterThan(-2.1)
    for (const p of [HOUSES.front.ring[0], HOUSES.front.ring[1], HOUSES.house.ring[1], HOUSES.house.ring[2]] as Spot[]) { const low = near(all, ...p, 0.7).reduce((m, q) => Math.min(m, q[1]), Infinity); expect(low, String(p)).toBeLessThan(land.at(...at(...p)) + 0.13 - BASE - 0.2) }
  })
  it('is closed under its roofs', () => {
    for (let u = -13; u < 19; u += 1.3) for (let w = -53; w < 0; w += 1.3) { const list = PARTS.filter((p) => within(p.ring, u, w) > 0.5); if (list.length) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(Math.max(...list.map((p) => p.eaves)) - 1.1) }
  })
  it('has a tower of 52 metres with a white crown that leans out over the bricks', () => {
    expect(highest(all)).toBeCloseTo(52.08, 1); expect(highest(near(all, 0, M, 6.4))).toBe(highest(all)); expect(highest(all.filter(([u, , w]) => Math.hypot(u, w - M) > 8))).toBeLessThan(27)
    for (let k = 0; k < 4; k++) { const list = side(k), out = (v0: number, v1: number) => seen(list, -4, 4, v0, v1).reduce((m, p) => Math.max(m, p[2]), -9); expect(out(TOWER.ledge - 0.3, TOWER.ledge)).toBeGreaterThan(0.55); expect(out(36, 47)).toBeLessThan(0.45); expect(out(51.9, 52.2)).toBeLessThan(0.45) }
  })
  it('has a clock, a field of lozenges and three tall openings for the bells on all four sides', () => {
    for (let k = 0; k < 4; k++) {
      const list = side(k); expect(seen(list, -0.8, 0.8, CLOCK.v - 0.8, CLOCK.v + 0.8).filter((p) => p[2] > 0.09).length).toBeGreaterThan(60); expect(seen(list, -2.7, -1.2, 26.4, 32.3).length).toBeGreaterThan(120)
      for (const c of BELLS.at) { expect(seen(list, c - 0.4, c + 0.4, BELLS.sill + 1, BELLS.spring - 0.5).filter((p) => p[2] > -0.05 && p[2] < 0.05).length).toBe(0); expect(seen(list, c - 0.02, c + 0.02, BELLS.apex - 0.05, BELLS.apex + 0.05).length).toBeGreaterThan(0) }
    }
  })
  it('has a white doorway with a steep gable, a rose over it, and a door as wide as two people', () => {
    expect(highest(near(all, 0, DOOR.face - 0.2, 0.3))).toBeCloseTo(GABLE.bud, 0); const front = all.filter((p) => p[2] > DOOR.face - 0.6)
    for (const e of [-1, 1]) { const at_ = (v: number) => seen(front, e > 0 ? 0 : -3.6, e > 0 ? 3.6 : 0, v - 0.6, v + 0.6).reduce((m, p) => Math.max(m, Math.abs(p[0])), 0); expect(at_(10)).toBeGreaterThan(2.4); expect(at_(15.6)).toBeLessThan(1.4) }
    expect(seen(side(0), -2.3, 2.3, ROSE.v - 2.3, ROSE.v + 2.3).filter((p) => p[2] < -0.1).length).toBeGreaterThan(800)
    expect(over(s, all, 0.9, DOOR.wall + 0.3)).toBeGreaterThan(8); expect(seen(all, 0.3, 1.7, 0.3, 5).filter((p) => p[2] > DOOR.wall + 0.05 && p[2] < 1).length).toBe(0)
  })
  it('has a low window and three tall ones on either side, and a pierced railing over them', () => {
    const wall = all.filter((p) => p[2] > -0.6 && p[2] < 0.4), holes = (e: number, u: number, v: number) => seen(wall, e * u - 0.25, e * u + 0.25, v - 0.6, v + 0.6).filter((p) => p[2] > -0.05).length
    for (const e of [-1, 1]) { expect(holes(e, LOW.c + 0.4, 5)).toBe(0); for (const u of TALL.at) expect(holes(e, u, 15.6)).toBe(0) }
    for (const e of [-1, 1]) expect(highest(seen(wall, e > 0 ? 6.3 : -11.1, e > 0 ? 11.1 : -6.3, 20, 21.9) as Point[])).toBeCloseTo(FRONT.rail, 1)
  })
  it('has an angel on its knees at either side of the cross over the door', () => { const list = parish.figures!(() => 0).map((f) => [...axes(CHURCH, f.x, f.z), f.y - BASE]); expect(list.length).toBe(2); expect(list[0][0] * list[1][0]).toBeLessThan(0); for (const [u, , v] of list) { expect(Math.abs(u)).toBeLessThan(1.4); expect(v).toBeGreaterThan(DOOR.lintel); expect(v).toBeLessThan(7) } })
})
