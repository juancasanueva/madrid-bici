import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { armeria } from '../src/city/armeria'
import { gate, PIER, WAY } from '../src/city/armeria/gate'
import { EAST, LINE, PILLARS, railing, WEST } from '../src/city/armeria/railing'
import { ARCADES, at, axes, BEDS, COURT, LAMPS, LAWN, ORIGIN, POSTS, SQUARE } from '../src/city/armeria/places'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import type { Thing } from '../src/city/thing'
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

describe('the gate, the railing and the lamps', () => {
  const pavement = (x: number, z: number) => land.at(x, z) + 0.13, by = (name: string) => armeria.find((t) => t.name === name)!
  const built = (t: Thing) => { const s = new Shape(); t.build(s, pavement); return s }
  const corners = (s: Shape) => Array.from({ length: s.corners }, (_, i) => [...axes(s.pos[i * 3], s.pos[i * 3 + 2]), s.pos[i * 3 + 1]] as const)
  const free = (u: number, w: number, r: number) => armeria.every((t) => t.posts.every((p) => { const [a, b] = axes(p.x, p.z); return Math.hypot(a - u, b - w) > p.r + r }))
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
    const many = armeria.flatMap((t) => t.lamps.map(({ x, z }) => axes(x, z))); expect(many).toHaveLength(LAMPS.length + 6 + POSTS.length)
    for (const [u, w] of LAMPS) { expect(free(u, w, 0)).toBe(false); expect(many.some(([a, b]) => Math.hypot(a - u, b - w) < 0.1)).toBe(true) }
    expect(armeria.flatMap((t) => t.halos ?? [])).toHaveLength(LAMPS.length * 5 + 6 + POSTS.length * 5)
    const great = corners(built(by('great lamps of the court'))); expect(Math.max(...great.map((c) => c[2]))).toBeCloseTo(9.3, 0)
  })
  it('are built of whole numbers of corners and no more than they need', () => {
    for (const [name, most] of [['railing of the court', 75_000], ['gate of the court', 40_000], ['great lamps of the court', 46_000]] as const) { const s = built(by(name)); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite), name).toBe(true); expect(s.idx.length / 3, name).toBeLessThan(most); expect(s.idx.length / 3).toBeGreaterThan(5000) }
  })
})
