import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { layout } from '../src/city/layout'
import { palace } from '../src/city/thyssen'
import { DOOR, FLAGS, HUNG, PLAZA, PRADO } from '../src/city/thyssen/fronts'
import { AXIS, BAYS, FENCE, GABLE, GATE, POTS, rising, WING } from '../src/city/thyssen/garden'
import { BASE, CORNICE, DEEP } from '../src/city/thyssen/plan'
import { Shape } from '../src/city/shape'
import { at, GARDEN, HOUSES, PALACE, PAVED, WALK, type Part } from '../src/city/thyssen/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over } from './solid'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Thyssen', () => {
  it('run along the Paseo del Prado and out to it, and back again', () => { const [u, w] = axes(PALACE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeLessThan(PALACE.z); expect(at(0, 10)[0]).toBeGreaterThan(PALACE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/thyssen.py', 'utf8'); for (const n of [PALACE.x, PALACE.z, PALACE.turn, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...GARDEN, ...PAVED, ...WALK]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Thyssen', () => {
  it('lets nobody through the palace and its white wing, and everybody up to the doors and into the garden', () => {
    for (const [u, w] of [[40, -5], [10, -30], [60, -30], [75, -50], [100, -61.5], [84, -61]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[40, 1.5], [70, 1.5], [0.2, -20.8], [82, -5], [84, -30], [85, -50]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(PALACE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(10); expect(high).toBeGreaterThan(16)
  })
  it('has a garden of grass with a paved strip along the palace, and magnolias in the grass', () => {
    const paved = new Set([[84, -8], [86, -30], [90, -50], [100, -5.4]].map(([u, w]) => tag(u, w))), grass = new Set([[96, -10], [104, -30], [116, -45], [98, -50]].map(([u, w]) => tag(u, w)))
    expect([...grass]).toEqual([4]); expect(paved.size).toBe(1); expect([...paved][0]).not.toBe(4)
    const own = town.trees.map(([x, z, kind]) => [...axes(PALACE, x, z), kind]).filter(([u, w]) => within(GARDEN, u, w) > 0); expect(own.length).toBeGreaterThan(9); for (const [u, w, kind] of own) { expect(kind).toBe(5); expect(tag(u, w)).toBe(4) }
  })
  it('has no shops in the walls about the garden', () => { const { shops } = layout({ blocks: new Float32Array(unpacked('city/blocks.bin.gz')), walls: wallTable(pack('city/walls.bin.gz')), land, town } as any); expect(shops.length).toBeGreaterThan(1000); expect(shops.filter((s) => within(GARDEN, ...axes(PALACE, s.x + s.nx, s.z + s.nz)) > 0)).toEqual([]) })
})

describe('the palace of the Museo Thyssen', () => {
  const s = new Shape(); palace.build(s, (x, z) => land.at(x, z) + 0.13); const all = measured(s, PALACE, BASE), list = palace.figures!(() => 0).map((f) => ({ ...f, spot: axes(PALACE, f.x, f.z) })), pavement = (u: number, w: number) => land.at(...at(u, w)) + 0.13 - BASE
  it('stands on its plot, no part of it far over the street but its banners', () => {
    for (const [u, v, w] of all) { const far = Math.max(...PARTS.map((p) => within(p.ring, u, w)), within(GARDEN, u, w)); expect(far, `${u}, ${v}, ${w}`).toBeGreaterThan(v > HUNG[0] - 0.2 && v < HUNG[1] + 0.2 ? -2.6 : -1.95) }
    expect(highest(all)).toBeGreaterThan(WING.roof - 0.3); expect(highest(all)).toBeLessThan(WING.roof + 0.5)
  })
  it('goes down into the ground on all its fronts', () => {
    for (const [u, w] of [[0, 0], [78.9, 0], [78.5, -57.2], [88.6, -57.4], [114.4, -58.4], [5.6, -41.2]] as Spot[]) { const low = near(all, u, w, 0.8).reduce((m, p) => Math.min(m, p[1]), Infinity); expect(low, `${u}, ${w}`).toBeCloseTo(DEEP, 1); expect(low).toBeLessThan(pavement(u + (u < 6 ? -0.8 : 0.8), w + 0.8) - 0.2) }
  })
  it('is closed under its roofs, and open over its garden', () => {
    for (let u = 1; u < 114; u += 3.1) for (let w = -64; w < 0; w += 2.9) { const [part] = PARTS.filter((p) => within(p.ring, u, w) > 0.5); if (part) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(part.eaves - 0.1) }
    for (const [u, w] of [[95, -20], [110, -40], [90, -30]] as Spot[]) expect(over(s, all, u, w)).toBe(-Infinity)
  })
  it('has three floors of windows alike from both ends of each front, a door in the middle on the plaza, a gable in the middle on the garden', () => {
    expect(PRADO.length).toBe(17); for (const [list_, long] of [[PRADO, 78.9], [PLAZA, 41.6], [BAYS, 57.2]] as const) list_.forEach((u, i) => expect(u, `${i}`).toBeCloseTo(long - list_[list_.length - 1 - i], 0)); expect(DOOR.u).toBeCloseTo(PLAZA[4], 1); expect(BAYS[6]).toBe(AXIS)
    const [arms] = list.filter((f) => f.name === 'blazon'); expect(arms.spot[1]).toBeCloseTo(-AXIS, 0); expect(arms.y - BASE).toBeGreaterThan(GABLE.tip); expect(GABLE.foot).toBe(CORNICE)
  })
  it('hangs its banners between the windows, high over the heads', () => { for (const f of FLAGS) for (const u of PRADO) expect(Math.abs(u - f)).toBeGreaterThan(1.9); expect(HUNG[0]).toBeGreaterThan(5) })
  it('has no window and no door of the garden front under the paving', () => { for (const t of BAYS) expect(Math.abs(rising(t) - pavement(79.6, -t)), String(t)).toBeLessThan(0.3) })
  it('puts its pots on the paving, out of the way of its doors', () => {
    for (const [t, w] of POTS) { expect(within(PAVED, 78.9 + w, -t), `${t}, ${w}`).toBeGreaterThan(0.4); for (const i of [5, 6, 7]) expect(Math.hypot(t - BAYS[i], w)).toBeGreaterThan(3) }
  })
  it('lets one ride through its gate into the garden, and nowhere else through the fence', () => {
    const free = (u: number, w: number) => { const [x, z] = at(u, w); return palace.posts.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + 0.4) }; for (let w = 2; w > -3; w -= 0.25) expect(free(GATE.u, w), String(w)).toBe(true); for (let u = FENCE.from; u < FENCE.to; u += 0.2) expect(free(u, FENCE.w), String(u)).toBe(false)
  })
  it('lights its door, its garden and its gate', () => { expect(palace.lamps.length).toBe(4); for (const l of palace.lamps) expect(field.wall(l.x, l.z)).toBeGreaterThan(0.3) })
  it('costs no more than the other great houses', () => { expect(s.corners).toBeLessThan(230000) })
  it('is a sight to be found from its gate and from its door on the plaza', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Museo Thyssen-Bornemisza')!; for (const [u, w] of [[GATE.u, 4], [40, 4], [-3, -20.8]] as Spot[]) { const [x, z] = at(u, w); expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near) } })
})
