import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { church } from '../src/city/gines'
import { ARCHES, COURT as YARD_FLOOR, GABLE, GATE, PORCH } from '../src/city/gines/blocks'
import { at, CHURCH, COURT, DOME, HOUSES, STALL, type Part } from '../src/city/gines/places'
import { BASE, DEEP, RUBBLE } from '../src/city/gines/plan'
import { DOOR as SIDE_DOOR, SPIKE } from '../src/city/gines/range'
import { EAVES, TABLE } from '../src/city/gines/stall'
import { BELLS, CUPOLA, TOWER } from '../src/city/gines/tower'
import { DOOR, FROM, LONG, MIDDLE, PEAK, PORTAL, TO } from '../src/city/gines/west'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of San Ginés', () => {
  it('run along the Calle del Arenal and out to it, and back again', () => { const [u, w] = axes(CHURCH, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeLessThan(CHURCH.x); expect(at(0, 10)[1]).toBeLessThan(CHURCH.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/gines.py', 'utf8'); for (const n of [CHURCH.x, CHURCH.z, CHURCH.turn, DOME.r, DOME.foot, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...COURT, ...STALL, [DOME.u, DOME.w]]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of San Ginés', () => {
  it('lets nobody through the church, and everybody up to its doors and round its corners', () => {
    for (const [u, w] of [[-10, -5], [15, -5], [0, -13.5], [21, -19], [10, -33], [20, -48], [0, -47], [-4, -33], [-14, -20], [-15, -33]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-10, 1.5], [0, 1.5], [15, 1.5], [26, -10], [25.6, -34], [20, -53.4], [9, -52.9]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CHURCH, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(60); expect(high).toBeGreaterThan(33)
  })
})

describe('San Ginés', () => {
  const s = new Shape(); church.build(s, () => 0); const all = measured(s, CHURCH, BASE), figures = church.figures!(() => 0), list = figures.map((f) => ({ ...f, spot: axes(CHURCH, f.x, f.z) })), pavement = (u: number, w: number) => land.at(...at(u, w)) + 0.13 - BASE
  /** The corners of the front on the Calle de Bordadores in its own axes: along it, how high, how far before it. */
  const dir: Spot = [(TO[0] - FROM[0]) / LONG, (TO[1] - FROM[1]) / LONG], front = all.map(([u, v, w]): Point => [(u - FROM[0]) * dir[0] + (w - FROM[1]) * dir[1], v, -(u - FROM[0]) * dir[1] + (w - FROM[1]) * dir[0]]).filter(([a, , c]) => a > -1 && a < LONG + 1 && c > -0.6 && c < 2)
  it('stands on its plot with its stall, as high as the cross on the tower', () => {
    for (const [u, v, w] of all) { const far = Math.max(...PARTS.map((p) => within(p.ring, u, w)), within(STALL, u, w), within(COURT, u, w)); expect(far, `${u}, ${v}, ${w}`).toBeGreaterThan(-1.35) }
    expect(highest(all)).toBeCloseTo(TOWER.cross, 0); expect(highest(near(all, TOWER.u, TOWER.w, 0.6))).toBe(highest(all)); expect(highest(near(all, DOME.u, DOME.w, 0.4))).toBeCloseTo(CUPOLA.cross, 0); expect(highest(near(all, -4.5, -33, 1))).toBeCloseTo(SPIKE.cross, 0)
  })
  it('goes down into the ground on all sides', () => {
    for (const [a, b] of [[HOUSES.east.ring[0], HOUSES.east.ring[1]], [HOUSES.chapel.ring[0], HOUSES.chapel.ring[1]], [HOUSES.chapel.ring[1], HOUSES.chapel.ring[2]], [HOUSES.tower.ring[1], HOUSES.tower.ring[2]], [FROM, TO], [HOUSES.corner.ring[1], HOUSES.corner.ring[2]], [HOUSES.corner.ring[2], HOUSES.corner.ring[3]], [HOUSES.range.ring[2], HOUSES.range.ring[3]], [HOUSES.end.ring[3], HOUSES.end.ring[4]], [HOUSES.end.ring[4], HOUSES.end.ring[0]], [HOUSES.apse.ring[3], HOUSES.apse.ring[0]], [HOUSES.lane.ring[5], HOUSES.lane.ring[0]], [STALL[3], STALL[4]], [STALL[5], STALL[0]]] as Spot[][])
      for (const p of [a, b]) { const low = near(all, ...(p as [number, number]), 0.7).reduce((m, q) => Math.min(m, q[1]), Infinity); expect(low, String(p)).toBeCloseTo(DEEP, 1); expect(low).toBeLessThan(pavement(...(p as [number, number])) - 0.2) }
  })
  it('is closed under its roofs, and open over its courtyard', () => {
    for (let u = -18; u < 24.5; u += 1.7) for (let w = -50.8; w < 0; w += 1.7) { const [part] = PARTS.filter((p) => within(p.ring, u, w) > 0.5); if (part) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(part.eaves - 0.75) }
    for (const [u, w] of [[-4, -5], [0, -9], [5, -7]] as Spot[]) expect(over(s, all, u, w)).toBeLessThan(PORCH + 0.1)
  })
  it('has steps from the pavement up to its courtyard and its porch', () => { expect(pavement(0, 0.5)).toBeLessThan(0.2); expect(over(s, all, -4, -5)).toBeCloseTo(YARD_FLOOR, 1); expect(over(s, all, 0, -12)).toBeGreaterThan(PORCH); expect(GATE.half).toBeLessThan(GATE.u); expect(ARCHES.length).toBe(3); expect(highest(all.filter(([u, , w]) => Math.abs(u) < 7 && w > -11.8 && w < -10))).toBeCloseTo(GABLE.cross, 0) })
  it('has bells in its tower behind dark arches', () => { const bells = all.filter(([u, v, w]) => v > BELLS.sill && v < BELLS.spring && Math.max(Math.abs(u - TOWER.u), Math.abs(w - TOWER.w)) < 3.1); expect(bells.length).toBeGreaterThan(100) })
  it('has its great door alike on both sides, under the arms of a pope', () => {
    const half = front.filter(([a, v, c]) => Math.abs(a - DOOR) < 3.5 && v < PORTAL.ledge && c < 1); let many = 0; for (const [a, v, c] of half.filter(([a, v]) => a < DOOR - 0.2 && v < 3.5)) { many++; expect(half.some(([b, x, d]) => Math.abs(b - (2 * DOOR - a)) < 0.03 && Math.abs(x - v) < 0.03 && Math.abs(d - c) < 0.03), `${a}, ${v}, ${c}`).toBe(true) }
    expect(many).toBeGreaterThan(100); const [arms] = list.filter((f) => f.name === 'papal'); expect((arms.spot[0] - FROM[0]) * dir[0] + (arms.spot[1] - FROM[1]) * dir[1]).toBeCloseTo(DOOR, 1); expect(arms.y - BASE).toBeGreaterThan(PORTAL.ledge); expect(highest(front.filter(([a]) => Math.abs(a - (MIDDLE[0] + MIDDLE[1]) / 2) < 1))).toBeCloseTo(PEAK.tip, 0)
  })
  it('leaves its doors free of stone and field stones', () => {
    const inside = (a: number, v: number) => Math.hypot(a - DOOR, Math.max(0, v - PORTAL.spring)) < PORTAL.arch - 0.1; let stones = 0
    for (let i = 0; i < s.idx.length; i += 3) { const t = [0, 1, 2].map((k) => s.idx[i + k]), rubble = t.every((k) => RUBBLE.tone.every((x, j) => Math.abs(s.tone[k * 3 + j] - x) < 1e-4)); if (!rubble) continue; const m = [0, 1, 2].map((j) => t.reduce((sum, k) => sum + all[k][j], 0) / 3), a = (m[0] - FROM[0]) * dir[0] + (m[2] - FROM[1]) * dir[1]; stones++; expect(inside(a, m[1])).toBe(false) }
    expect(stones).toBeGreaterThan(4); expect(PORTAL.sill).toBeGreaterThan(pavement(24.9, -34)); expect(PORTAL.sill).toBeLessThan(pavement(24.9, -34) + 0.5); expect(SIDE_DOOR.sill).toBeGreaterThan(pavement(16.1 - SIDE_DOOR.s, -51.4)); expect(SIDE_DOOR.sill).toBeLessThan(pavement(16.1 - SIDE_DOOR.s, -51.4) + 0.4)
  })
  it('has a stall of books under a roof of its own, with room to pass beside it', () => {
    for (const [u, w] of [[-14.75, -2], [-15.2, -6], [-16.6, -9.2]] as Spot[]) { expect(over(s, all, u, w)).toBeGreaterThan(EAVES); expect(over(s, all, u, w)).toBeLessThan(EAVES + 1) }
    expect(TABLE - pavement(-15, -3)).toBeGreaterThan(0.75); expect(TABLE - pavement(-18, -9)).toBeLessThan(1.1); for (const w of [-9, -6, -3]) { const free = [...Array(60)].map((_, i) => -22 + i * 0.1).some((u) => { const [x, z] = at(u, w); return field.wall(x, z) > 0.4 && church.posts.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + 0.45) }); expect(free, String(w)).toBe(true) }
  })
  it('hangs its lanterns before its walls', () => { expect(church.lamps.length).toBe(8); for (const l of church.lamps) { const [u, w] = axes(CHURCH, l.x, l.z); expect(Math.max(...PARTS.map((p) => within(p.ring, u, w)))).toBeLessThan(0.05) } })
  it('costs no more than the other great houses', () => { expect(s.corners).toBeLessThan(190000) })
  it('is a sight to be found before its gate and at its stall', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Iglesia de San Ginés')!; for (const [u, w] of [[0, 4], [-18, -4], [26, 1]] as Spot[]) { const [x, z] = at(u, w); expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near) } })
})
