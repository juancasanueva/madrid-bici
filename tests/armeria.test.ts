import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { almudena } from '../src/city/almudena'
import { FLOOR, FRONT, STEPS } from '../src/city/almudena/plan'
import { STAIR } from '../src/city/almudena/porch'
import { armeria } from '../src/city/armeria'
import { BAYS, OPEN, STEP } from '../src/city/armeria/arcades'
import { CLOCK } from '../src/city/armeria/clock'
import { BUSHES, CHAINS, CONES } from '../src/city/armeria/garden'
import { gate, PIER, WAY } from '../src/city/armeria/gate'
import { EAST, LINE, PILLARS, railing, WEST } from '../src/city/armeria/railing'
import { ARCADES, at, axes, BEDS, COURT, LAMPS, LAWN, ORIGIN, POSTS, SQUARE } from '../src/city/armeria/places'
import { standing } from '../src/city/crowd'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import { shut } from '../src/city/shut'
import type { Thing } from '../src/city/thing'
import { open } from './rays'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), FLAGS = 17, GRASS = 4, SOIL = 14
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }
const high = (u: number, w: number) => floor.at(...at(u, w))

describe('the axes of the Plaza de la Armería', () => {
  it('run from the middle of the gate along the railing and towards the cathedral, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[12, -40], [-60, 33]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
  })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/armeria.py', 'utf8')
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, COURT.west, COURT.east, COURT.north, ARCADES.west, ARCADES.east, ARCADES.from, ARCADES.to, SQUARE.west, SQUARE.east, SQUARE.south, ...BEDS.flat(), ...LAWN]) expect(py, `${n}`).toContain(String(n))
  })
})

describe('the ground of the court and the square', () => {
  it('lies level from arcade to arcade and up to the parapet over the park', () => {
    const y = high(0, -60)
    for (let u = COURT.west + 1; u < COURT.east; u += 4) for (const w of [-124, -100, -74, -40, -12, -3]) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(y, 1)
    for (let u = SQUARE.west + 0.5; u < SQUARE.east; u += 4) for (const w of [3, 14, 28, 45]) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(y, 1)
    // What is put on the country itself, people and lamps, stands on the same level.
    for (const [u, w] of [[-52, -110], [-53, -50], [-66, 10], [-66, 40], [0, 20], [0, 49], [-40, 53]]) expect(land.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(0, 1)
  })
  it('falls away towards the park beyond the parapet', () => { for (const w of [10, 25, 40]) { expect(land.at(...at(-82, w)), `${w}`).toBeLessThan(-8); expect(land.at(...at(-100, w)), `${w}`).toBeLessThan(-15) } })
  it('has slabs of its own all over, soil in the beds along the street and a lawn beside them', () => {
    for (const [u, w] of [[0, -74], [-26, -100], [40, -20], [-52, -60], [0, -4], [-66, 12], [0, 30], [50, 30], [-30, 52], [70, 25]]) expect(tag(u, w), `${u}, ${w}`).toBe(FLAGS)
    for (const [u0, w0, u1, w1] of BEDS) expect(tag((u0 + u1) / 2, (w0 + w1) / 2)).toBe(SOIL)
    expect(tag((LAWN[0] + LAWN[2]) / 2, (LAWN[1] + LAWN[3]) / 2)).toBe(GRASS)
  })
  it('has no lamp, bench or tree of the lists: all of it is furnished piece by piece', () => {
    for (const [x, z] of [...town.lamps, ...town.benches, ...town.trees, ...town.bins] as unknown as number[][]) { const [u, w] = axes(x, z); expect(u > ARCADES.west && u < SQUARE.east && w > COURT.north && w < SQUARE.south, `${u}, ${w}`).toBe(false) }
  })
  it('lets wheels pass where its lamps stand, but for the lamps', () => { for (const [u, w] of [...LAMPS, ...POSTS]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(3) })
})

const pavement = (x: number, z: number) => land.at(x, z) + 0.13, by = (name: string) => armeria.find((t) => t.name === name)!
const built = (t: Thing) => { const s = new Shape(); t.build(s, pavement); return s }
const corners = (s: Shape) => Array.from({ length: s.corners }, (_, i) => [...axes(s.pos[i * 3], s.pos[i * 3 + 2]), s.pos[i * 3 + 1]] as const)
const free = (u: number, w: number, r: number) => armeria.every((t) => t.posts.every((p) => { const [a, b] = axes(p.x, p.z); return Math.hypot(a - u, b - w) > p.r + r }))

describe('the gate, the railing and the lamps', () => {
  it('stand on the line between the court and the square, from house to house', () => {
    const all = corners(built(railing)); expect(Math.min(...all.map((c) => c[0]))).toBeCloseTo(WEST, 0); expect(Math.max(...all.map((c) => c[0]))).toBeCloseTo(EAST, 0)
    expect(all.every(([, w]) => Math.abs(w - LINE) < 1.1)).toBe(true)
    for (const u of PILLARS) for (const e of [1, -1]) expect(Math.max(...all.filter((c) => Math.abs(c[0] - u * e) < 0.6).map((c) => c[2])), `${u * e}`).toBeCloseTo(5.94, 1)
  })
  it('have a gate as high as three men with an urn on each pier, and leaves that let a rider through', () => {
    const all = corners(built(gate)); expect(Math.max(...all.map((c) => c[2]))).toBeGreaterThan(PIER.crown)
    expect(gate.figures!(pavement).map((f) => f.name).sort()).toEqual(['festoon', 'festoon', 'royal', 'royal', 'urn', 'urn'])
    expect(WAY * 2).toBeGreaterThan(2)
    for (let w = -6; w <= 6; w += 0.1) expect(free(0, w, 0.7), `${w}`).toBe(true)
  })
  it('let nobody through anywhere else', () => { for (let u = WEST; u < EAST; u += 0.1) if (Math.abs(u) > 1.3) expect(Array.from({ length: 31 }, (_, i) => LINE - 1.5 + i * 0.1).every((w) => free(u, w, 0.3)), `${u}`).toBe(false) })
  it('shine: four great lamps in their rings, six green ones at the gates, eight on the square', () => {
    const own = armeria.filter((t) => /gate|lamps/.test(t.name)), many = own.flatMap((t) => t.lamps.map(({ x, z }) => axes(x, z))); expect(many).toHaveLength(LAMPS.length + 6 + POSTS.length)
    for (const [u, w] of LAMPS) { expect(free(u, w, 0)).toBe(false); expect(many.some(([a, b]) => Math.hypot(a - u, b - w) < 0.1)).toBe(true) }
    expect(own.flatMap((t) => t.halos ?? [])).toHaveLength(LAMPS.length * 5 + 6 + POSTS.length * 5)
    const great = corners(built(by('great lamps of the court'))); expect(Math.max(...great.map((c) => c[2]))).toBeCloseTo(9.3, 0)
  })
  it('are built of whole numbers of corners and no more than they need', () => {
    for (const [name, most] of [['railing of the court', 75_000], ['gate of the court', 40_000], ['great lamps of the court', 46_000]] as const) { const s = built(by(name)); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite), name).toBe(true); expect(s.idx.length / 3, name).toBeLessThan(most); expect(s.idx.length / 3).toBeGreaterThan(5000) }
  })
})

describe('the arcades', () => {
  const middles = Array.from({ length: BAYS }, (_, i) => ARCADES.from + (i + 0.5) * STEP), sides = [[COURT.west, -1], [COURT.east, 1]] as const
  it('have eighteen arches on each side, all of them wide enough for a rider', () => {
    expect(BAYS * STEP).toBeCloseTo(ARCADES.to - ARCADES.from, 6)
    for (const [u, e] of sides) for (const w of middles) for (let d = -3; d <= 3.6; d += 0.3) expect(free(u + e * d, w, 0.7) && field.wall(...at(u + e * d, w)) > 0.7, `${u + e * d}, ${w}`).toBe(true)
  })
  it('have a walk that is level and free from end to end, and piers that stop wheels', () => {
    const y = high(0, -60)
    for (const [u, e] of sides) {
      for (let w = ARCADES.from + 1.6; w < ARCADES.to - 1.6; w += 0.5) { expect(free(u + e * 3.6, w, 0.7) && field.wall(...at(u + e * 3.6, w)) > 0.7, `${u}, ${w}`).toBe(true); expect(high(u + e * 3.6, w)).toBeCloseTo(y, 1) }
      for (let i = 1; i < BAYS; i++) for (let q = -0.9; q <= 0.9; q += 0.3) expect(free(u + e * 0.6, ARCADES.from + i * STEP + q, 0.3), `${u}, ${i}`).toBe(false)
    }
  })
  it('are open to the park in seven bays of the west, over a railing that nobody rides through', () => {
    expect(OPEN).toHaveLength(7)
    middles.forEach((w, i) => { const out = field.wall(...at(ARCADES.west - 1.6, w)); if (OPEN.includes(i)) expect(out, `${i}`).toBeGreaterThan(1); else expect(out, `${i}`).toBeLessThan(0.3); expect(field.wall(...at(ARCADES.east + 1.5, w)), `${i}`).toBeLessThan(0.3) })
    for (const i of OPEN) for (let q = -2; q <= 2; q += 0.2) expect(Array.from({ length: 20 }, (_, k) => ARCADES.west + 0.5 - k * 0.1).every((u) => free(u, middles[i] + q, 0.3)), `${i} ${q}`).toBe(false)
  })
  it('are built up to their balustrade, of no more than they need', () => {
    for (const name of ['west arcade', 'east arcade']) { const s = built(by(name)); expect(Math.max(...corners(s).map((c) => c[2])), name).toBeCloseTo(11.43, 1); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite), name).toBe(true); expect(s.idx.length / 3, name).toBeLessThan(60_000); expect(s.idx.length / 3).toBeGreaterThan(10_000) }
  })
  it('stand between closed ends with windows, of no more than they need', () => { for (const name of ['west wing of the court', 'east wing of the court']) { const s = built(by(name)); expect(s.idx.length / 3, name).toBeLessThan(60_000); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite), name).toBe(true) } })
  it('have lamps on every other pier, two lanterns each', () => { for (const name of ['west arcade', 'east arcade']) expect(by(name).halos, name).toHaveLength(18) })
})

describe('the parapet over the park', () => {
  it('keeps riders on the square', () => { for (let w = 2; w < 50; w += 0.2) expect(free(SQUARE.west - 0.2, w, 0.1), `${w}`).toBe(false) })
})

describe('the clock front of the palace', () => {
  const front = by('clock front'), all = corners(built(front)), before = CLOCK.w
  it('has four columns that stop wheels, and three doors a rider can roll up to between them', () => {
    for (const u of [-9.05, -3.2, 3.2, 9.05]) expect(free(CLOCK.u + u, before + 1.45, 0.3), `${u}`).toBe(false)
    for (const u of [-6.15, 0, 6.15]) for (let w = before + 1.2; w < before + 8; w += 0.3) expect(free(CLOCK.u + u, w, 0.7) && field.wall(...at(CLOCK.u + u, w)) > 0.7, `${u}, ${w}`).toBe(true)
  })
  it('carries the gilded dial under the arms, the bell and a flag over the roof', () => {
    expect(Math.max(...all.map((c) => c[2]))).toBeCloseTo(53.7 + 0.13, 0)
    const names = front.figures!(pavement).map((f) => f.name); for (const n of ['crest', 'royal', 'king_a', 'king_b', 'king_c', 'king_e']) expect(names, n).toContain(n)
    const [flag] = front.flags!(pavement), [u] = axes(flag.x, flag.z); expect(flag.y).toBeGreaterThan(50); expect(Math.abs(u - CLOCK.u)).toBeCloseTo(8.7, 1)
  })
  it('stands before the wall of the palace and does not reach far into the court', () => { for (const [u, w, y] of all) if (y < 30) expect(w, `${u}, ${y}`).toBeLessThan(before + 4); expect(field.wall(...at(CLOCK.u, before + 6))).toBeGreaterThan(3) })
  it('is closed: nobody sees the sky through it', () => { expect(open(built(front), at, [[0, -128, 1.8], [-14, -136, 1.8], [9, -135, 1.8]], { u: [-9, 9.3], y: [0.6, 27], w: before - 1.4 })).toEqual([]) })
  it('is built of whole numbers of corners and no more than it needs', () => { const s = built(front); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(45_000) })
})

describe('the garden along the street and before the wing', () => {
  const garden = by('garden of the square'), within = (u: number, w: number, [u0, w0, u1, w1]: readonly number[]) => u > u0 && u < u1 && w > w0 && w < w1, closed = shut(garden.shut!)
  it('has three clipped cones in each bed and five round bushes by the wing', () => {
    for (const bed of BEDS) expect(CONES.filter(([u, w]) => within(u, w, bed))).toHaveLength(3)
    expect(BUSHES).toHaveLength(5); for (const [u, w, r] of BUSHES) { expect(field.wall(...at(u, w)), `${u}`).toBeGreaterThan(r); expect(w + r).toBeLessThan(56.6) }
    const s = new Shape(); garden.leafy!(s, () => 0); const all = Array.from({ length: s.corners }, (_, i) => [...axes(s.pos[i * 3], s.pos[i * 3 + 2]), s.pos[i * 3 + 1]])
    for (const [u, w] of CONES) expect(Math.max(...all.filter((c) => Math.hypot(c[0] - u, c[1] - w) < 0.2).map((c) => c[2])), `${u}, ${w}`).toBeCloseTo(2.45, 0)
    expect(s.idx.length / 3).toBeLessThan(16_000)
  })
  it('lets nobody into the beds, and riders through between them', () => {
    for (const [u0, w0, u1, w1] of [...BEDS, LAWN]) { expect(closed(...at((u0 + u1) / 2, (w0 + w1) / 2))).toBe(true); for (let w = w0; w <= w1; w += 0.15) expect(Array.from({ length: 12 }, (_, i) => u0 - 1.2 + i * 0.12).every((u) => free(u, w, 0.1)), `${w}`).toBe(false) }
    for (let w = 22; w < 28; w += 0.5) for (let u = 60; u < 81; u += 0.5) expect(free(u, w, 0.4), `${u}, ${w}`).toBe(true)
  })
  it('is hemmed with stone posts, a chain from one to the next', () => {
    const s = built(garden); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(14_000)
    for (const line of CHAINS) line.slice(1).forEach((b, i) => { const l = Math.hypot(b[0] - line[i][0], b[1] - line[i][1]); expect(l).toBeGreaterThan(1.8); expect(l).toBeLessThan(3.6) })
  })
})

describe('the visitors of the square', () => {
  const visitors = by('benches of the square'), all = [...armeria, ...almudena], posts = all.flatMap((t) => t.posts), closed = shut(all.flatMap((t) => t.shut ?? []))
  it('stand in five groups about somebody who shows them the place, where there is room for all of them', () => {
    expect(visitors.tours).toHaveLength(5)
    for (const t of visitors.tours!) {
      const plots = new Set<string>()
      for (const [x, z] of standing(t)) {
        const spot = axes(x, z).map((v) => v.toFixed(1)).join(', '); expect(field.wall(x, z), spot).toBeGreaterThan(1.5); expect(field.road(x, z), spot).toBeLessThan(-2); expect(closed(x, z), spot).toBe(false)
        for (const p of posts) expect(Math.hypot(p.x - x, p.z - z), spot).toBeGreaterThan(p.r + 0.5); plots.add(`${Math.floor(x / 24)} ${Math.floor(z / 24)}`)
      }
      // The crowd counts by squares of the plan.
      expect(plots.size).toBe(1)
    }
  })
  it('sit on benches of stone and on the steps of the cathedral, which look at the palace', () => {
    const benches = visitors.seats!((x, z) => land.at(x, z)); expect(benches.length).toBeGreaterThan(30); for (const s of benches) expect(s.high).toBeCloseTo(0.46, 1)
    const steps = almudena.find((t) => t.name === 'front of the cathedral')!.seats!(() => 0); expect(steps.length).toBeGreaterThan(14)
    for (const s of steps) {
      const [u, w] = axes(s.x, s.z), step = STEPS / STAIR.many, k = Math.round((FRONT - w - STAIR.out) / STAIR.deep); expect(Math.abs(u)).toBeLessThan(STAIR.half + k * STAIR.aside)
      // On the edge of a step, not in the air over it.
      const top = STEPS - k * step; expect(s.high - FLOOR - top).toBeGreaterThan(0); expect(s.high - FLOOR - top).toBeLessThan(0.1); expect(Math.cos(s.look - ORIGIN.turn)).toBeGreaterThan(0.99)
      for (const o of steps) if (o !== s) expect(Math.hypot(o.x - s.x, o.z - s.z)).toBeGreaterThan(0.5)
    }
  })
})
