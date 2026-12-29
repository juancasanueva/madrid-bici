import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, ARMS, BEDS, BODY, CHOIR, CHURCH, COURT, DEEP, DOME, FLIGHTS, GATE, NAVE, PLATFORM, RAILING, ROUND, SIDE, STEPS, TOWERS, WALK, WALLS, YARDS } from '../src/city/salesas/places'
import { church } from '../src/city/salesas/church'
import { ARCH, CEILING, GATE as ARCHWAY, LINE, MEDAL, NICHE } from '../src/city/salesas/front'
import { ATTIC, BASE, BEAM, CORNICE, DOMED, GABLE, HEADS, HIGH, RIDGE, TOWERED } from '../src/city/salesas/plan'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import { turned, type Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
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

/** Whether no face has its middle in a box. */
const clear = (s: Shape, all: Point[], u0: number, u1: number, v0: number, v1: number, w0: number, w1: number) => { for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]), [u, v, w] = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3); if (u > u0 && u < u1 && v > v0 && v < v1 && w > w0 && w < w1) return false } return true }

describe('the church of the Salesas', () => {
  const s = new Shape(); church.build(s, () => 0); const all = measured(s, CHURCH, BASE), figures = church.figures!()
  const placed = (name: string) => figures.filter((f) => f.name === name).map((f) => [...axes(CHURCH, f.x, f.z), f.y - BASE] as const)
  it('stands on its plot, as high as the cross on its dome, in no more than it needs', () => {
    expect(all.every(([u, , w]) => within(BODY, u, w) > -1.6)).toBe(true); expect(highest(all)).toBeCloseTo(DOMED.cross, 0); expect(s.corners).toBeLessThan(75000); expect(s.pos.slice(0, s.corners * 3).every(Number.isFinite)).toBe(true)
  })
  it('is open under its three arches as far as the great door', () => {
    for (const [c, r, v] of [[0, ARCHWAY.half, ARCHWAY.spring], [ARCH.at, ARCH.half, ARCH.spring], [-ARCH.at, ARCH.half, ARCH.spring]]) expect(clear(s, all, c - r + 0.15, c + r - 0.15, 0.3, v, -3.6, 0.6), `${c}`).toBe(true)
    expect(over(s, all.map(([u, v, w]): Point => [u, v > CEILING + 0.5 ? -9 : v, w]), 3, -2)).toBeCloseTo(CEILING, 1)
  })
  it('has a head of leaves on each of its eight great pillars, under a beam that stands out over them', () => {
    const heads = placed('capital'); expect(heads).toHaveLength(8); for (const [, w, v] of heads) { expect(v).toBeCloseTo(HEADS, 2); expect(w).toBeGreaterThan(0.2) }
    for (const [u] of heads) expect(LINE.some(([a, w], i) => i + 1 < LINE.length && w > 0.3 && a < u && LINE[i + 1][0] > u && LINE[i + 1][1] === w), `${u}`).toBe(true); expect(BEAM - HEADS).toBeCloseTo(1.22, 1)
  })
  it('shows the Visitation over its door, saints in the niches beside it, angels on its gable who look to the cross', () => {
    const [[u, w, v]] = placed('visitation'); expect(u).toBeCloseTo(0, 2); expect(v).toBeCloseTo(MEDAL.v, 2); expect(Math.abs(w)).toBeLessThan(0.4)
    for (const [name, side] of [['teresa', -1], ['john', 1]] as const) { const [[a, b, c]] = placed(name); expect(a).toBeCloseTo(side * NICHE.at, 2); expect(b).toBeLessThan(0); expect(c).toBeGreaterThan(NICHE.foot) }
    const angels = figures.filter((f) => f.name === 'adoring'); expect(angels).toHaveLength(2)
    for (const f of angels) { const [a] = axes(CHURCH, f.x, f.z), t = f.turn - CHURCH.turn; expect(-Math.sin(t) * -Math.sign(a), `${a}`).toBeGreaterThan(0.5); expect(f.y - BASE).toBeGreaterThan(ATTIC[1]); expect(over(s, all, a, axes(CHURCH, f.x, f.z)[1])).toBeGreaterThan(f.y - BASE - 0.1) }
    for (const name of ['posy', 'tables', 'garland'] as const) expect(placed(name), name).toHaveLength(2)
  })
  it('has a gable between two low towers with their caps', () => {
    const top = (u: number, w: number, r: number) => highest(near(all, u, w, r)); expect(top(0, -0.2, 1)).toBeGreaterThan(GABLE + 1.5)
    for (const [a, b] of TOWERS) { const c = (a + b) / 2; expect(top(c, -3.05, 0.6)).toBeCloseTo(TOWERED.tip, 0); expect(over(s, all, c + 1, -3.5)).toBeGreaterThan(TOWERED.cornice[1]) }
  })
  it('is closed to the rain: zinc over nave, arms, choir and the rooms on the street, tiles over the chapels, lead over the drum', () => {
    for (const [u, w, low, high] of [[0.5, -12, RIDGE - 0.5, RIDGE + 0.3], [-10, -27, RIDGE - 0.5, RIDGE + 0.3], [10, -27, RIDGE - 0.5, RIDGE + 0.3], [-5, -10, HIGH, RIDGE], [-12, -17, CORNICE[1], 16.6], [-14, -30, CORNICE[1], 16.6], [-10, -42, CORNICE[1], 17.3], [3, -42, 14, 17.3], [10, -15, 12, 14.5], [13.5, -8, 13.4, 13.8], [DOME[0] + 3, DOME[1], 27, DOMED.foot], [-9, -3, 13.4, 14.4]]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(low - 0.05); expect(v, `${u}, ${w}`).toBeLessThan(high) }
  })
  it('goes down into the ground along the street, which falls to its corner', () => {
    for (let t = 0.02; t < 1; t += 0.12) { const u = BODY[7][0] + (BODY[0][0] - BODY[7][0]) * t, w = BODY[7][1] * (1 - t), foot = near(all, u, w, 3).reduce((m, p) => Math.min(m, p[1]), 9); expect(foot + BASE, `${t}`).toBeLessThan(floor.at(...at(u - 1.5, w)) + 0.01) }
  })
  it('keeps out of the way of whoever walks past it', () => { expect(all.filter(([u, v, w]) => v > 0.3 && v < 2.1 && within(BODY, u, w) < -0.75)).toHaveLength(0) })
})
