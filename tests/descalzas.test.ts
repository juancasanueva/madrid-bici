import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { at, BED, BEDS, CONVENT, GARDEN, HEDGE, HOUSES, ISLE, POOL, WIDE, type Part } from '../src/city/descalzas/places'
import { within } from '../src/city/espana/planting'
import { convent } from '../src/city/descalzas'
import { BALLS, BELLS, BODY, CHAPEL, HALF as HALF_FRONT, NAVE, NICHE, TIP } from '../src/city/descalzas/church'
import { CAGED, GATE, GREAT, LOWER, SECOND, TALL, UPPER } from '../src/city/descalzas/front'
import { BASE, OCHRE } from '../src/city/descalzas/plan'
import { FLINTS } from '../src/city/encarnacion/plan'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { layout } from '../src/city/layout'
import { pack, unpacked } from './files'
import { highest, measured, near, over } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), PARTS: Part[] = Object.values(HOUSES)
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Descalzas', () => {
  it('run along the front and out to the plaza, and back again', () => { const [u, w] = axes(CONVENT, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[1]).toBeGreaterThan(CONVENT.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/descalzas.py', 'utf8'); for (const n of [CONVENT.x, CONVENT.z, CONVENT.turn, WIDE, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => [...p.ring, ...(p.court ?? [])]), ...GARDEN, ...BEDS.flat(), ...HEDGE, POOL, ...ISLE, ...BED]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Descalzas', () => {
  it('has beds, walks of sand and grass in the kitchen garden, and a planted bed on the plaza', () => {
    const beds = new Set([[1.5, -70], [9, -62], [34, -67], [25, -56]].map(([u, w]) => tag(...at(u, w)))), walks = new Set([[4.3, -70], [13.1, -62], [29.8, -61]].map(([u, w]) => tag(...at(u, w))))
    expect(beds.size).toBe(1); expect(walks.size).toBe(1); expect([...beds][0]).not.toBe([...walks][0]); for (const [u, w] of [[18, -90], [0, -82], [30, -47]]) expect([...beds, ...walks]).not.toContain(tag(...at(u, w)))
    for (const [u, w] of [[-26, 10], [-30, 9], [-18, 18]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(tag(...at(18, -90))); for (const [u, w] of [[-4, 11], [5, 11.5], [18, 20]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(2); for (const [u, w] of [[-15, 3.8], [15, 5.5], [-24, 15.4]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(0)
  })
  it('lets nobody through the houses, and everybody up to the doors', () => {
    for (const [u, w] of [[-20, -5], [-24.4, -2], [0, -5], [20, -2], [0, -30], [-33, -40], [20, -38], [-31, -70], [-15, -80], [-10, -105]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 1.5], [-24.4, 1.5], [24.3, 1.5], [-18.7, 1.5]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CONVENT, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(50); expect(high).toBeGreaterThan(17)
  })
  it('has no shops in the walls of the houses about the kitchen garden', () => { const { shops } = layout({ blocks: new Float32Array(unpacked('city/blocks.bin.gz')), walls: wallTable(pack('city/walls.bin.gz')), land, town } as any); expect(shops.length).toBeGreaterThan(1000); expect(shops.filter((s) => within(GARDEN, ...axes(CONVENT, s.x + s.nx, s.z + s.nz)) > 0)).toEqual([]) })
  it('has two cypresses on the plaza and a few trees in the garden, none on the beds’ walks before the doors', () => {
    const own = (ring: Spot[]) => town.trees.filter(([x, z]) => within(ring, ...axes(CONVENT, x, z)) > 0); expect(own(ISLE).map((t) => t[2])).toEqual([10, 10]); expect(own(GARDEN).length).toBeGreaterThan(8)
  })
})

describe('the Descalzas', () => {
  const s = new Shape(); convent.build(s, (x, z) => land.at(x, z)); const all = measured(s, CONVENT, BASE), statues = convent.figures!((x, z) => land.at(x, z)).map((f) => { const [u, w] = axes(CONVENT, f.x, f.z); return { ...f, u, w, v: f.y - BASE } })
  it('stands on its plot, as high as the cross on the church', () => {
    for (const [u, , w] of all) expect(within(ISLE, u, w) > -0.6 || within(BED, u, w) > -0.6 || PARTS.some((p) => within(p.ring, u, w) > -1.4) || (Math.abs(u) < 9.2 && w > -1.2 && w < 1.2) || Math.hypot(u - POOL[0], w - POOL[1]) < WIDE + 0.5, `${u.toFixed(1)}, ${w.toFixed(1)}`).toBe(true)
    for (const [top, own] of [[highest(all), BODY.cross], [highest(near(all, BELLS.u, BELLS.w, 1)), BELLS.cross]]) expect(Math.abs(top - own)).toBeLessThan(0.1); expect(highest(near(all, 0, 0, 4))).toBeCloseTo(BALLS[1][2], 1)
  })
  it('goes down into the ground on all sides', () => {
    for (const { ring } of [HOUSES.left, HOUSES.right, HOUSES.cloister, HOUSES.west, HOUSES.gate, HOUSES.lane, HOUSES.long, HOUSES.gallery, HOUSES.last]) (ring as Spot[]).forEach(([u, w], i) => { const [p, q] = ring[(i + 1) % ring.length]; for (const t of [0.02, 0.98]) { const a = u + (p - u) * t, b = w + (q - w) * t; expect(near(all, a, b, 1.8).reduce((m, x) => Math.min(m, x[1]), Infinity), `${a.toFixed(1)}, ${b.toFixed(1)}`).toBeLessThan(land.at(...at(a, b)) - BASE) } })
  })
  it('is closed under its roofs, but for its courts', () => {
    for (const [u, w] of [[-30, -3], [-15, -7], [9, -1.5], [20, -3], [-31, -20], [-10, -20], [-33, -40], [-31.5, -72], [30, -20], [20, -30], [10, -20], [15, -38], [-11, -57], [-27, -34], [-19, -50], [-12, -72], [-25, -64], [-10, -90], [-10, -105]] as Spot[]) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(8.9)
    for (const [u, w] of [[0, -16], [5, -19], [-6, -14]] as Spot[]) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(BODY.eaves); expect(over(s, all, 0.4, -30)).toBeGreaterThan(NAVE.eaves); expect(over(s, all, 2, -5)).toBeGreaterThan(CHAPEL.eaves)
    for (const [u, w] of [[-23, -26], [-14, -16], [20, -14], [-22, -72]] as Spot[]) expect(over(s, all, u, w), `${u}, ${w}`).toBe(-Infinity)
  })
  it('has its church the same on both sides: a gable with three balls, the arms on its axis', () => {
    const front = all.filter(([u, v, w]) => Math.abs(u) < 8.6 && w > -0.05 && w < 1 && v > 1.2 && v < TIP + 0.2), left = front.filter((p) => p[0] < -0.01), right = front.filter((p) => p[0] > 0.01); expect(front.length).toBeGreaterThan(1500)
    for (const [u, v] of [[7.9, 4.9], [5.12, 4.15], [5.06, 9.16], [2.05, 9.75], [8.02, 6.8]]) for (const side of [left, right]) expect(side.some((p) => Math.abs(Math.abs(p[0]) - u) < 0.12 && Math.abs(p[1] - v) < 0.12), `${u}, ${v}`).toBe(true)
    expect(statues.map((f) => f.name).sort()).toEqual(['blazon']); const [arms] = statues.filter((f) => f.name === 'blazon'); expect(arms.u).toBeCloseTo(0, 5); expect(arms.v).toBeGreaterThan(NICHE[1]); expect(arms.v + 1.98 * arms.size).toBeLessThan(NICHE[2])
    for (const [u, , top] of BALLS) expect(highest(near(all, u, -0.2, 0.2))).toBeCloseTo(top, 1)
  })
  it('has flint in the fields of its wings and plaster only high up', () => {
    const of = (tone: readonly number[]) => all.filter((_, i) => Math.abs(s.tone[i * 3] - tone[0]) < 1e-5 && Math.abs(s.tone[i * 3 + 2] - tone[2]) < 1e-5), flint = of(FLINTS.tone).filter(([, , w]) => Math.abs(w) < 0.1), sand = of(OCHRE.tone).filter(([, , w]) => Math.abs(w) < 0.1)
    for (const [a, b] of [[-35, -8], [8.5, 31.6]]) expect(flint.filter(([u]) => u > a && u < b).length).toBeGreaterThan(90)
    expect(sand.length).toBeGreaterThan(40); for (const [u, v] of sand) { expect(u).toBeGreaterThan(8); expect(v).toBeGreaterThan(6) }
    for (const [u] of flint) expect(Math.abs(u)).toBeGreaterThan(HALF_FRONT)
  })
  it('leaves its doors and windows free of stone', () => {
    const holes = [...CAGED, [GATE.u - GATE.half, GATE.u + GATE.half, 0, GATE.high], [SECOND[0], SECOND[1], 0.05, SECOND[2]], [GREAT[0], GREAT[1], 0, GREAT[2]], ...TALL.flatMap((c) => [[c - 0.58, c + 0.58, ...LOWER], [c - 0.58, c + 0.58, ...UPPER]])]
    for (const [a, b, c, d] of holes) for (let i = 0; i < s.idx.length; i += 3) { const t = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (t.some((p) => p[2] < -0.02 || p[2] > 0.035)) continue; const [u, v] = [0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3); expect(u > a + 0.02 && u < b - 0.02 && v > c + 0.02 && v < d - 0.02, `${a}, ${c}`).toBe(false) }
  })
  it('hangs its lanterns over the pavement and keeps the bed for nobody', () => { expect(convent.lamps.length).toBe(4); for (const l of convent.lamps) { expect(field.wall(l.x, l.z)).toBeGreaterThan(0.4); expect(l.high).toBeGreaterThan(4) } expect(convent.posts.length).toBeGreaterThan(20) })
  it('costs no more than the other great houses', () => { expect(s.corners).toBeLessThan(150000) })
})
