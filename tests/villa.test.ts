import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { ADMIRAL, at, axes, BED, BODY, CISNEROS, CORNER, COURT, HALL, HOUSE, LEFT, LUJAN, RIGHT, SETTS, SPIRE, SPIRES, TORRE, TOWER, WING, type Axes } from '../src/city/villa/places'
import type { Spot } from '../src/city/thing'
import { villa } from '../src/city/villa'
import { BASE, CROWN, EAVES, FLOOR, HEADS, SPIRED, STORM } from '../src/city/villa/plan'
import { COLUMNS, NOBLE, PORTALS, WINDOWS } from '../src/city/villa/hall'
import { Shape, STUFF } from '../src/city/shape'
import { pack, unpacked } from './files'
import { field, ground, land } from './town'

const floor = new Floor(ground(), land), SETT = 1, SLABS = 2, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const HOUSES: [string, Axes, Spot[][], number][] = [['town hall', HALL, [BODY], 18], ['Lujanes', TORRE, [TOWER, HOUSE], 17.4], ['Luján', LUJAN, [LEFT, RIGHT], 8.8], ['Cisneros', CISNEROS, [CORNER, WING], 17]]

describe('the axes of the Plaza de la Villa', () => {
  it('run along the front of every house and out into the square, and back again', () => { for (const [name, a] of HOUSES) { const [u, w] = axes(a, ...at(a, 7, 12)); expect(u, name).toBeCloseTo(7, 6); expect(w).toBeCloseTo(12, 6); expect(Math.hypot(at(a, 0, 14)[0] - ADMIRAL.x, at(a, 0, 14)[1] - ADMIRAL.z), name).toBeLessThan(Math.hypot(a.x - ADMIRAL.x, a.z - ADMIRAL.z)) } })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/villa.py', 'utf8'); for (const [, a] of HOUSES) for (const n of [a.x, a.z, a.turn]) expect(py).toContain(String(n)); expect(py).toContain(String(SPIRE)); expect(py).toContain(`(${ADMIRAL.x}, ${ADMIRAL.z})`)
    for (const line of [BODY, SPIRES, COURT, TOWER, HOUSE, LEFT, RIGHT, CORNER, WING, BED, SETTS]) for (const [u, w] of line) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Plaza de la Villa', () => {
  it('has a bed of flowers about the admiral where there was a lawn, slabs about it and setts in the square', () => {
    for (const [x, z] of [[-671.2, 330], [-677, 322], [-666, 321]]) expect(tag(x, z), `${x}, ${z}`).toBe(SOIL)
    for (const [x, z] of [[-671, 334.4], [-662.4, 325], [-680, 325]]) expect(tag(x, z), `${x}, ${z}`).toBe(SLABS)
    for (const [x, z] of [[-676, 303], [-668, 298], [-672, 338.6]]) expect(tag(x, z), `${x}, ${z}`).toBe(SETT)
  })
  it('lets nobody through its houses, and through under the bridge', () => {
    for (const [name, a, rooms] of HOUSES) for (const room of rooms) { const u = room.reduce((s, p) => s + p[0], 0) / room.length, w = room.reduce((s, p) => s + p[1], 0) / room.length; expect(field.wall(...at(a, u, w)), name).toBeLessThan(0) }
    expect(field.wall(-691.6, 343.6)).toBeGreaterThan(0); expect(field.wall(ADMIRAL.x, ADMIRAL.z - 12)).toBeGreaterThan(4)
  })
  it('keeps of the four houses only what throws shade: what is seen of them is built', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz'))
    for (const [name, a, rooms, top] of HOUSES) {
      let many = 0, high = 0
      for (let o = 0; o < walls.length; o += WALL.width) {
        const [u, w] = axes(a, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!rooms.some((r) => within(r, u, w) > 0.35)) continue
        const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${name} ${u}, ${w}`).toBeGreaterThanOrEqual(40)
      }
      expect(many, name).toBeGreaterThan(3); expect(high, name).toBeGreaterThanOrEqual(top - 0.1)
    }
  })
})

const pavement = (x: number, z: number) => land.at(x, z) + 0.13
type Point = readonly [number, number, number]
/** The corners of a thing in the axes of a house: across, over its base, out to the square. */
const measured = (s: Shape, a: Axes, base: number): Point[] => Array.from({ length: s.corners }, (_, i) => { const [u, w] = axes(a, s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1] - base, w] as const })
/** The highest roof or wall over a place, or nothing. */
function over(s: Shape, all: Point[], u: number, w: number) {
  let top = -Infinity
  for (let i = 0; i < s.idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => all[s.idx[i + k]]), d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-6) continue
    const p = ((b[2] - c[2]) * (u - c[0]) + (c[0] - b[0]) * (w - c[2])) / d, q = ((c[2] - a[2]) * (u - c[0]) + (a[0] - c[0]) * (w - c[2])) / d; if (p < 0 || q < 0 || p + q > 1) continue
    top = Math.max(top, p * a[1] + q * b[1] + (1 - p - q) * c[1])
  }
  return top
}

describe('the old town hall', () => {
  const hall = villa.find((t) => t.name === 'Casa de la Villa')!; let s: Shape, all: Point[]
  beforeAll(() => { s = new Shape(); hall.build(s, pavement); all = measured(s, HALL, BASE) })

  it('stands on its plot, as high as its spires, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(20_000); expect(s.corners).toBeLessThan(170_000)
    // The flags lean out over the balcony in the middle.
    for (const [u, v, w] of all) if (within(BODY, u, w) < (Math.abs(u + 2.55) < 1.7 && v > 3.4 ? -2.4 : -1.45)) throw new Error(`${u}, ${v}, ${w} stands in the street`)
    // Nothing a rider could strike stands out further than the piers of the doors.
    for (const [u, v, w] of all) if (v < 2.4 && within(BODY, u, w) < -0.75) throw new Error(`${u}, ${v}, ${w} is in the way`)
    expect(all.reduce((m, p) => Math.max(m, p[1]), 0)).toBeCloseTo(STORM, 1)
  })
  it('goes down into the ground on every side, as far as the street falls', () => {
    BODY.forEach((a, i) => { const b = BODY[(i + 1) % BODY.length]; for (const t of [0.1, 0.5, 0.9]) { const u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t, low = all.filter((p) => Math.abs(within(BODY, p[0], p[2])) < 0.3).reduce((m, p) => Math.min(m, p[1]), 0); expect(low, `${u}, ${w}`).toBeLessThan(pavement(...at(HALL, u, w)) - BASE - 0.1) } })
  })
  it('has seven bays between two towers: five windows and two great doors', () => {
    expect(NOBLE.map((c) => Math.round(c * 10) / 10)).toEqual([-21.4, -15.2, -5.1, 0, 5.1, 15.2, 21.4]); expect(PORTALS).toEqual([-10.15, 10.15]); expect(WINDOWS.length).toBeGreaterThanOrEqual(7)
    // Glass behind every window of the first floor, set back into the wall; an open way in under both doors.
    const glass = all.filter((_, i) => s.feel[i * 4 + 3] === STUFF.glass)
    for (const c of NOBLE) expect(glass.filter(([u, v, w]) => Math.abs(u - c) < 0.85 && v > FLOOR - 0.1 && v < 7 && w < -0.2 && w > -0.6).length, `${c}`).toBeGreaterThanOrEqual(4)
    for (const c of PORTALS) for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (p.every(([u, v, w]) => w > -0.3 && w < 1 && Math.abs(u - c) < 1.2 && v > 0.2 && v < 3.6)) throw new Error(`the door at ${c} is walled up`); if (p.every(([u, v, w]) => w > -0.1 && w < 0.1 && Math.abs(u - c) < 1.5 && v > 4 && v < 6.3) && s.tone[s.idx[i] * 3] > s.tone[s.idx[i] * 3 + 1] * 1.6) throw new Error(`brick before the round window at ${c}`) }
  })
  it('is closed to the rain: slate over all of it, higher towers at three of its corners with spires over them', () => {
    expect(SPIRED).toHaveLength(3)
    for (const [u, w] of [[-14, -3], [0, -2], [12, -5], [20, -15], [-22, -15], [0, -28], [0, -16], [-10, -20], [10, -20]]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(EAVES[0]); expect(v, `${u}, ${w}`).toBeLessThan(CROWN[0]) }
    SPIRES.forEach(([u, w], i) => { expect(over(s, all, u + 1.9, w + 1.9), `${u}`).toBeGreaterThan(CROWN[1]); expect(all.filter((p) => Math.hypot(p[0] - u, p[2] - w) < 0.6).reduce((m, p) => Math.max(m, p[1]), 0), `${u}`).toBeCloseTo(HEADS[i], 0) })
  })
  it('has a loggia of six columns over the Calle Mayor, open to the air', () => {
    expect(COLUMNS).toHaveLength(6); const [a, b] = [BODY[1], BODY[2]], l = Math.hypot(b[0] - a[0], b[1] - a[1])
    for (const c of COLUMNS) { const u = a[0] + ((b[0] - a[0]) * c) / l, w = a[1] + ((b[1] - a[1]) * c) / l; expect(all.filter((p) => p[1] > 5 && p[1] < 8 && Math.hypot(p[0] - u, p[2] - w) < 0.95).length, `${c}`).toBeGreaterThan(10) }
  })
  it('bears coats of arms over its doors and on its towers, all of them on its walls', () => {
    const arms = hall.figures!(pavement).map((f) => ({ ...f, at: axes(HALL, f.x, f.z) })); expect(arms.filter((f) => f.name === 'royal' && f.y - BASE < 9)).toHaveLength(2); expect(arms.length).toBeGreaterThanOrEqual(20)
    for (const f of arms) { const own = Math.min(Math.abs(within(BODY, ...f.at)), ...SPIRED.map((t) => Math.abs(within(t, ...f.at)))); expect(own, `${f.name} ${f.at}`).toBeLessThan(0.5) }
  })
  it('has lanterns that throw light on its front, and is kept clear of the things of the street', () => {
    expect(hall.lamps.length).toBeGreaterThanOrEqual(4); for (const l of hall.lamps) expect(Math.abs(within(BODY, ...axes(HALL, l.x, l.z)))).toBeLessThan(2.4)
    for (const [u, w] of BODY) expect(hall.room.some((p) => { const [a, b] = axes(HALL, p.x, p.z); return Math.hypot(a - u, b - w) < p.r + 0.3 })).toBe(true)
  })
})
