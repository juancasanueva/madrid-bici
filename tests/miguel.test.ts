import { readFileSync } from 'node:fs'
import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { counters, inside, market, miguel, STEPS } from '../src/city/miguel'
import { RING } from '../src/city/miguel/frame'
import { at, axes, BLOCKS, CEILING, CORNERS, EAVES, FLOOR, GLASS, HALL, LANTERNS, RIDGE, SET, SIDES } from '../src/city/miguel/places'
import { FOOT, guests } from '../src/city/miguel/guests'
import { GOODS, sold, STALLS } from '../src/city/miguel/stalls'
import { panes } from '../src/city/panes'
import { Shape } from '../src/city/shape'
import { turned, type Spot, type Thing } from '../src/city/thing'
import { pack, unpacked } from './files'
import { field, land } from './town'

const pavement = (x: number, z: number) => land.at(x, z) + 0.13

describe('the ground of the market', () => {
  it('is written down alike for the build of the city', () => { const py = readFileSync('tools/city/marks.py', 'utf8'); for (const n of CORNERS.flat()) expect(py, `${n}`).toContain(String(n)) })
  it('has its floor over all the streets about it, by a step in the north-east and by a good metre in the south-west', () => {
    CORNERS.forEach(([ax, az], i) => { const [bx, bz] = CORNERS[(i + 1) % CORNERS.length]; for (let t = 0; t <= 1; t += 0.1) { const up = FLOOR - pavement(ax + (bx - ax) * t, az + (bz - az) * t); expect(up, `${i}, ${t}`).toBeGreaterThan(0.15); expect(up).toBeLessThan(2) } })
  })
  it('keeps a house that throws shade and stops wheels, but has no roof and no front of its own', () => {
    const { at } = pack('city/roof.bin.gz').of as Record<string, Float32Array>, walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz'))
    for (let i = 0; i < at.length; i += 3) expect(within(CORNERS, at[i], at[i + 2]), `${at[i]}, ${at[i + 2]}`).toBeLessThan(0.3)
    const own: number[] = []
    for (let o = 0; o < walls.length; o += WALL.width) if (within(CORNERS, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2) > 0.3) { own.push(walls[o + WALL.block]); expect(walls[o + WALL.to]).toBeLessThan(RIDGE) }
    expect(own.length).toBeGreaterThanOrEqual(SIDES.length)
    // The parts drawn in code have numbers of their own over those of the great houses.
    expect(own.every((b) => blocks[b * BLOCK.width + BLOCK.flags] >> 3 >= 40)).toBe(true)
    expect(field.wall(-552, 298)).toBeLessThan(0)
    expect(EAVES).toBeGreaterThan(4.5)
  })
})

const built = (thing: Thing) => { const s = new Shape(), panes = thing.build(s, pavement) ?? [], mesh = new THREE.Mesh(s.build(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); mesh.updateMatrixWorld(); return { s, panes, mesh } }
const iron = built(market), hall = built(inside), stalls = built(counters), all = [iron, hall, stalls].map((b) => b.mesh)
type Point = [number, number, number]
const hit = (from: Point, to: Point, of: THREE.Mesh[] = all) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), l = b.distanceTo(a); return new THREE.Raycaster(a, b.sub(a).normalize(), 0, l).intersectObjects(of)[0] }
/** How far a place in the axes of the hall lies from the nearest front of a stall. */
const off = (u: number, w: number) => Math.min(...BLOCKS.map((b) => { const c = Math.cos(b.turn - HALL.turn), n = Math.sin(b.turn - HALL.turn), x = u - b.u, y = w - b.w, p = Math.abs(x * c + y * n) - b.h, q = Math.abs(y * c - x * n) - b.d; return Math.max(p, q) < 0 ? Math.max(p, q) : Math.hypot(Math.max(p, 0), Math.max(q, 0)) }))

describe('the hall of iron and glass', () => {
  it('has a column between every two bays, all round, and doors with steps on three sides', () => {
    expect(SIDES.map((s) => s.columns.length - 1)).toEqual([13, 7, 1, 15, 7])
    for (const { x, z, turn, half, columns } of SIDES) { expect(columns.at(-1)).toBeCloseTo(half, 6); for (const u of [-half, half]) { const p = turned({ x, z, turn }, u, 0); expect(Math.min(...CORNERS.map(([a, b]) => Math.hypot(a - p[0], b - p[1])))).toBeLessThan(1e-6) } }
    expect(STEPS.map((s) => s.side)).toEqual([0, 0, 1, 4])
    for (const { at: on } of STEPS) { const [x, z] = on(0, 0.45), low = on(0, 3), h = hit([x, FLOOR + 1, z], [x, FLOOR - 3, z], [iron.mesh])!; expect(h.point.y).toBeLessThan(FLOOR - 0.05); expect(h.point.y).toBeGreaterThan(pavement(...low) - 0.1) }
  })
  it('is of clear glass from the floor to the eaves on every side', () => {
    const back = SET + GLASS
    for (const { x, z, turn, half } of SIDES) for (let u = -half + 1.2; u < half - 1; u += 0.35) for (const v of [0.6, 1.7, 3, 4.6]) {
      const [px, pz] = turned({ x, z, turn }, u, -back)
      expect(iron.panes.some((p) => { const xs = p.map((q) => q[0]), zs = p.map((q) => q[2]), ys = p.map((q) => q[1] - FLOOR); return px > Math.min(...xs) - 0.02 && px < Math.max(...xs) + 0.02 && pz > Math.min(...zs) - 0.02 && pz < Math.max(...zs) + 0.02 && v > Math.min(...ys) && v < Math.max(...ys) }), `${u}, ${v}`).toBe(true)
    }
  })
  it('has panes that look to the street, and are drawn only from there', () => {
    expect(market.closed).toBe(true)
    const g = panes([], iron.panes), way = g.getAttribute('normal'), on = g.getAttribute('position')
    expect(g.index!.count).toBe(iron.panes.length * 6); expect(panes(iron.panes).index!.count).toBe(iron.panes.length * 12)
    for (let i = 0; i < way.count; i += 4) { const x = (on.getX(i) + on.getX(i + 2)) / 2, z = (on.getZ(i) + on.getZ(i + 2)) / 2; expect(within(CORNERS, x + way.getX(i) * 0.4, z + way.getZ(i) * 0.4)).toBeLessThan(within(CORNERS, x, z)) }
  })
  it('shows its stalls to the street: one looks in through the glass at counters, shelves and lamps', () => {
    let seen = 0, looks = 0
    for (const { x, z, turn, half } of SIDES) if (half > 3) for (let u = -half + 3; u < half - 3; u += 1.7) { const a = turned({ x, z, turn }, u, -SET - GLASS - 0.1), b = turned({ x, z, turn }, u, -13), h = hit([a[0], FLOOR + 1.4, a[1]], [b[0], FLOOR + 1.2, b[1]]); looks++; if (h?.object === stalls.mesh) seen++ }
    expect(seen / looks).toBeGreaterThan(0.6)
  })
  it('keeps the rain out: over every place inside lies a roof, and a ceiling under it', () => {
    const over = [iron.mesh, hall.mesh]
    for (let u = -24; u < 26; u += 2.3) for (let w = -12; w < 12.5; w += 1.9) {
      const [x, z] = at(u, w); if (within(CORNERS, x, z) < 0.3) continue
      const down = hit([x, FLOOR + 14, z], [x, FLOOR, z], over)!, up = hit([x, FLOOR + 4.6, z], [x, FLOOR + 14, z], over)!
      expect(down.point.y - FLOOR, `${u}, ${w}`).toBeGreaterThan(EAVES + 0.2); expect(down.point.y - FLOOR).toBeLessThan(RIDGE + 1); expect(up.point.y - FLOOR).toBeGreaterThan(EAVES - 0.8)
    }
    for (const [u0, u1, w0, w1] of LANTERNS) { const [x, z] = at((u0 + u1) / 2 + 0.37, (w0 + w1) / 2 + 0.6); expect(hit([x, FLOOR + 5, z], [x, FLOOR + 14, z], [hall.mesh])!.point.y - FLOOR).toBeGreaterThan(CEILING + 0.8) }
  })
  it('has a floor wherever one can look', () => { for (let u = -23; u < 25; u += 1.9) for (let w = -11; w < 11.5; w += 1.4) { const [x, z] = at(u, w); if (within(CORNERS, x, z) > SET + GLASS + 0.2) expect(hit([x, FLOOR + 0.05, z], [x, FLOOR - 0.5, z], [hall.mesh])!.point.y, `${u}, ${w}`).toBeCloseTo(FLOOR, 1) } })
  it('keeps wheels and feet out', () => {
    for (let i = 0; i < RING.length; i++) for (let t = 0; t < 1; t += 0.01) { const a = RING[i], b = RING[(i + 1) % RING.length], x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; expect(market.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.35), `${x}, ${z}`).toBe(true) }
    expect(market.shut).toEqual([RING])
  })
})

describe('the stalls', () => {
  it('stand in twelve blocks with room to walk along the glass and through both naves', () => {
    expect(BLOCKS).toHaveLength(12)
    const line = CORNERS.map(([x, z]) => axes(x, z))
    for (const b of BLOCKS) for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const c = Math.cos(b.turn - HALL.turn), n = Math.sin(b.turn - HALL.turn), p: Spot = [b.u + e * b.h * c - f * b.d * n, b.w + e * b.h * n + f * b.d * c]; expect(within(line, ...p) - SET - GLASS, `${b.u}, ${b.w}`).toBeGreaterThan(1.8) }
    for (let u = -20; u < 19; u += 0.5) for (const w of [-3.7, 3.8]) expect(off(u, w), `${u}, ${w}`).toBeGreaterThan(1.5)
  })
  it('sell more than twenty things, each under its name, no two alike side by side', () => {
    expect(new Set(STALLS.map((s) => s[0])).size).toBe(STALLS.length); expect(STALLS.length).toBeGreaterThan(20)
    expect(new Set(STALLS.map((s) => s[1])).size).toBe(Object.keys(GOODS).length)
    for (let b = 0; b < BLOCKS.length; b++) { for (const side of [0, 2]) expect(sold(b, side)[1]).not.toBe(sold(b, side + 1)[1]); if (b % 4 < 3) for (const [k, next] of [[1, 0], [2, 3]]) expect(sold(b, k)[1], `${b}, ${k}`).not.toBe(sold(b + 1, next)[1]) }
    expect(new Set(BLOCKS.flatMap((_, b) => [0, 1, 2, 3, 4, 5].map((k) => sold(b, k)[0]))).size).toBeGreaterThan(18)
  })
  it('are made of so many corners and no more', () => {
    expect(iron.s.corners).toBeLessThan(110000); expect(hall.s.corners).toBeLessThan(32000); expect(stalls.s.corners).toBeLessThan(190000)
    for (const { s } of [iron, hall, stalls]) expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true)
    expect(miguel).toHaveLength(3)
  })
})

describe('the people in the market', () => {
  const all = guests(pavement), inside = all.filter((s) => s.of === 'counter'), rim = all.filter((s) => s.of === 'ledge'), line = CORNERS.map(([x, z]) => axes(x, z))
  const facing = (s: { x: number; z: number; look: number }, far: number): Spot => axes(s.x + Math.sin(s.look) * far, s.z - Math.cos(s.look) * far)
  it('have places all over the hall, on their feet and on high stools, before the counters and behind them', () => {
    expect(inside.length).toBeGreaterThan(110); expect(inside.length).toBeLessThan(190)
    expect(inside.filter((s) => !s.stands).length).toBeGreaterThan(20)
    expect(inside.filter((s) => off(...axes(s.x, s.z)) < 0).length).toBeGreaterThan(24)
    for (const s of inside) { expect(s.lit).toBe(true); expect(s.high - FLOOR).toBeCloseTo(s.stands ? 0 : FOOT.stool, 6); expect(within(line, ...axes(s.x, s.z)) - SET - GLASS).toBeGreaterThan(1) }
  })
  it('keep apart from each other and from the counters, and look over them', () => {
    all.forEach((a, i) => { for (const b of all.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.55) })
    for (const s of inside) {
      const here = off(...axes(s.x, s.z)), there = off(...facing(s, 0.5))
      if (here > 0) { expect(here).toBeGreaterThan(0.3); expect(here).toBeLessThan(0.75); expect(there).toBeLessThan(here - 0.3) } else { expect(here).toBeLessThan(-0.85); expect(there).toBeGreaterThan(here + 0.3) }
    }
  })
  it('sit on the granite where it is as high as a chair, before the glass and not before the doors', () => {
    expect(rim.length).toBeGreaterThan(12)
    for (const s of rim) {
      const out: Spot = [s.x + Math.sin(s.look) * 0.6, s.z - Math.cos(s.look) * 0.6]
      expect(s.high).toBeCloseTo(FLOOR, 2); expect(s.high - pavement(...out)).toBeGreaterThan(0.36); expect(s.high - pavement(...out)).toBeLessThan(0.62)
      expect(within(CORNERS, ...out)).toBeLessThan(-0.3); expect(Math.abs(within(CORNERS, s.x, s.z))).toBeLessThan(0.3)
      for (const { at: on } of STEPS) expect(Math.hypot(s.x - on(0, 0)[0], s.z - on(0, 0)[1])).toBeGreaterThan(2.4)
      for (const side of SIDES) for (const u of side.columns) { const p = turned(side, u, -SET); expect(Math.hypot(p[0] - s.x, p[1] - s.z)).toBeGreaterThan(0.45) }
    }
  })
  it('belong to the market', () => { expect(miguel.flatMap((t) => t.seats?.(pavement) ?? [])).toHaveLength(all.length) })
})
