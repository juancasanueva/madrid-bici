import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { at, CAIXA, CORES, FOOT, GARDEN, HOUSES, OUTLINE, type Part } from '../src/city/caixa/places'
import { LAND, open, roofed } from '../src/city/caixa/under'
import { before, garden, LONG, out, top } from '../src/city/caixa/garden'
import { iron } from '../src/city/caixa/iron'
import { BASE } from '../src/city/caixa/plan'
import { BENCHES, square } from '../src/city/caixa/square'
import { LIGHTS, points, soffit } from '../src/city/caixa/soffit'
import { walls as brick } from '../src/city/caixa/walls'
import { Shape } from '../src/city/shape'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz'))

describe('the axes of CaixaForum', () => {
  it('run along its front towards the square to the north and out to the Paseo', () => { const [u, w] = axes(CAIXA, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeLessThan(CAIXA.z); expect(at(0, 10)[0]).toBeGreaterThan(CAIXA.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/caixa.py', 'utf8'); for (const n of [CAIXA.x, CAIXA.z, CAIXA.turn, FOOT, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...Object.values(CORES).flat(), ...OUTLINE, ...GARDEN]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of CaixaForum', () => {
  it('lies open under the house from the square to the streets on both sides', () => {
    for (const [u, w] of [[13, 4], [13, -3], [13, -10], [12, -18], [5, -15], [1.5, -16], [28, -4], [29, -18], [32, -22], [39, -19], [46, -19]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(0.8)
  })
  it('lets nobody through the rooms and the stair that reach down to it', () => {
    for (const [u, w] of [[6, -5], [38, -7], [25, -31], [40, -31], [12, -31], [21, -17.5]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const ring of Object.values(CORES)) for (const [u, w] of ring) expect(within(OUTLINE, u, w), `${u}, ${w}`).toBeGreaterThan(-0.4)
  })
  it('lies before that front where it is said to, and climbs to the street behind', () => { expect(land.at(...at(12, 1))).toBeCloseTo(FOOT, 0); expect(land.at(...at(20, -38)) - land.at(...at(20, 0))).toBeGreaterThan(1) })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    let seen = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CAIXA, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (within(OUTLINE, ...spot) < 0.4) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(54)
    }
    expect(seen).toBeGreaterThan(10)
  })
  it('has a blind wall for the garden to grow on, as high as the house beside the square', () => {
    const [[x0, z0], [x1, z1]] = GARDEN, long = Math.hypot(x1 - x0, z1 - z0); let covered = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const off = (x: number, z: number) => Math.abs((x - x0) * (z1 - z0) - (z - z0) * (x1 - x0)) / long, [a, b, c, d] = walls.subarray(o + WALL.x0, o + WALL.x0 + 4)
      if (off(a, b) > 0.6 || off(c, d) > 0.6 || Math.min(a, c) < x0 - 0.6 || Math.max(a, c) > x1 + 0.6) continue
      expect(walls[o + WALL.kind], `${a}, ${b}`).not.toBe(0); covered += Math.hypot(c - a, d - b); high = Math.max(high, walls[o + WALL.to])
    }
    expect(covered).toBeGreaterThan(long - 0.6); expect(high).toBeGreaterThan(22)
  })
  it('has no benches of the ordinary kind on its square', () => expect(town.benches.filter(([x, z]) => x > 773 && x < 801 && z > 786 && z < 808)).toHaveLength(0))
})

describe('the light under CaixaForum', () => {
  it('falls in wherever the ground is open, and nowhere else', () => {
    let seen = 0
    for (let u = -1; u < 46; u += 0.5) for (let w = 1; w > -38; w -= 0.5) {
      const near = [-0.7, 0, 0.7].flatMap((a) => [-0.7, 0, 0.7].map((b) => [a, b])).map(([a, b]) => open(u + a, w + b)); if (near.some((n) => n !== open(u, w)) || within(OUTLINE, u, w) < 0.8 || within(CORES.stair, u, w) > -0.8) continue
      seen++; expect(field.wall(...at(u, w)) > 0, `${u}, ${w}`).toBe(open(u, w))
    }
    expect(seen).toBeGreaterThan(4200)
  })
  it('knows how high the pavement lies there', () => { for (const [x, z] of roofed()) expect(Math.abs(land.at(x, z) - (LAND.y + (x - LAND.x) * LAND.east + (z - LAND.z) * LAND.south)), `${x}, ${z}`).toBeLessThan(0.45) })
})

const built = (put: (s: Shape) => void) => { const s = new Shape(); put(s); s.stand(0, 0, 0); return s }
const pavement = (x: number, z: number) => land.at(x, z) + 0.12
/** The corners of a shape as places in the axes of the house, their height over the lower edge of the brick. */
const corners = (s: Shape) => Array.from({ length: s.corners }, (_, i) => ({ y: s.pos[i * 3 + 1], x: s.pos[i * 3], z: s.pos[i * 3 + 2], spot: axes(CAIXA, s.pos[i * 3], s.pos[i * 3 + 2]) }))

describe('the brick of CaixaForum', () => {
  it('hangs in the air on all four sides', () => {
    const all = corners(built(brick))
    expect(Math.min(...all.map((c) => c.y))).toBeGreaterThan(BASE - 0.02)
    for (const c of all) expect(within(OUTLINE, ...c.spot), `${c.spot}`).toBeLessThan(0.85)
    // From the pavement of the square to its lower edge there is room for a grown person on a bicycle.
    for (let u = 1; u < 44; u += 2) expect(BASE - pavement(...at(u, 0.5))).toBeGreaterThan(2.9)
  })
  it('carries iron that steps up and down, two storeys high', () => {
    const all = corners(built(iron)), over = (u0: number, u1: number) => Math.max(...all.filter(({ spot: [u, w] }) => w > -0.4 && u > u0 && u < u1).map((c) => c.y)) - BASE
    expect(over(1, 8)).toBeCloseTo(22.3, 0); expect(over(9.3, 10.8)).toBeCloseTo(16.5, 0); expect(over(15, 20)).toBeCloseTo(22.25, 0); expect(over(22, 32)).toBeCloseTo(19.3, 0); expect(over(35, 43)).toBeCloseTo(22.7, 0)
  })
})
describe('the steel ceiling under it', () => {
  it('is folded, and nowhere so low that one has to duck', () => {
    const { rim, all } = points(pavement); expect(all.length - rim.length).toBeGreaterThan(9)
    const inner = all.slice(rim.length), low = inner.map(([u, v, w]) => BASE + v - pavement(...at(u, w))); expect(Math.min(...low)).toBeGreaterThan(2.5); expect(Math.max(...inner.map((p) => p[1])) - Math.min(...inner.map((p) => p[1]))).toBeGreaterThan(1.2)
    for (const c of corners(built((s) => soffit(s, pavement)))) if (open(...c.spot) && within(CORES.stair, ...c.spot) < -0.6 && c.y > pavement(c.x, c.z) + 0.4) expect(c.y - pavement(c.x, c.z), `${c.spot}`).toBeGreaterThan(2.2)
  })
  it('has its lamps where one can walk', () => { for (const [u, w] of LIGHTS) expect(open(u, w), `${u}, ${w}`).toBe(true) })
})
describe('the garden on the wall', () => {
  it('covers it from one end to the other and hides the edge of the roof', () => {
    expect(LONG).toBeCloseTo(19.3, 0); for (let u = 1.8; u < LONG; u += 0.5) expect(FOOT + top(u)).toBeGreaterThan(-10.4 + 25.3)
    for (let u = 0; u <= LONG; u += 0.7) for (let v = 0; v < 26; v += 0.9) { const w = out(u, v); expect(w).toBeGreaterThan(0.02); expect(w).toBeLessThan(1) }
  })
  it('is green in many tones', () => { const s = built(garden), tones = new Set(Array.from({ length: s.corners }, (_, i) => [0, 1, 2].map((k) => Math.round(s.tone[i * 3 + k] * 40)).join())); expect(tones.size).toBeGreaterThan(20) })
  it('stands behind a low wall, the square before it is free', () => {
    for (const { x, z } of square.posts) expect(field.road(x, z)).toBeLessThan(0)
    for (const { x, z } of BENCHES) expect(field.wall(x, z)).toBeGreaterThan(2)
    for (const [u, w] of [[3, 3], [12, 4], [18, 6]]) { const [x, z] = before(u, w); expect(square.posts.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + 0.6)).toBe(true) }
  })
})
describe('CaixaForum as a sight', () => {
  it('is found by riding up to it', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'CaixaForum')!; for (const [x, z] of [[779, 790], [790, 797]] as Spot[]) { expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near); expect(field.wall(x, z)).toBeGreaterThan(1) } })
})
