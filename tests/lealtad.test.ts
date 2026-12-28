import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FRONTS, TOWERS } from '../src/city/canovas/places'
import { Field, type Town } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { CUBE, level, STAIRS, YARD } from '../src/city/jeronimos/places'
import { BEDS, by, GATES, HOTEL, MONUMENT, ROUND, TERRACE } from '../src/city/lealtad/places'
import { Land } from '../src/city/map'
import { pack } from './files'

const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town, meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8'))
const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land)
const field = new Field(pack('city/field.bin.gz').of.near as Uint8Array)
const ROAD = 0, SLAB = 2, LAWN = 4, SAND = 5, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const middle = (ring: readonly (readonly number[])[]) => [ring.reduce((a, p) => a + p[0], 0) / ring.length, ring.reduce((a, p) => a + p[1], 0) / ring.length] as const

describe('the garden of the memorial', () => {
  it('has six lawns with hedges round them, a forecourt of slabs, and a way of sand along the railing', () => {
    expect(BEDS.length).toBe(6)
    for (const bed of BEDS) { const [x, z] = middle(bed); expect(tag(x, z), `${x}, ${z}`).toBe(LAWN); const [a, b] = [bed[0], bed[1]], l = 0.45 / Math.hypot(x - (a[0] + b[0]) / 2, z - (a[1] + b[1]) / 2); expect(tag((a[0] + b[0]) / 2 + (x - (a[0] + b[0]) / 2) * l, (a[1] + b[1]) / 2 + (z - (a[1] + b[1]) / 2) * l), `edge of ${x}`).toBe(SOIL) }
    for (const w of [8, 14, 20, 27]) expect(tag(...by(0, w)), `${w}`).toBe(SLAB)
    for (const a of [0.5, 1.2, 1.9, -0.6, -1.2, -1.9]) expect(tag(...by(Math.sin(a) * 29.6, -Math.cos(a) * 29.6)), `${a}`).toBe(SAND)
  })
  it('lies in a wood with ways through it to every gate', () => {
    for (const { at: [x, z] } of GATES) { const out = 4 / Math.hypot(x - MONUMENT.x, z - MONUMENT.z); expect(tag(x + (x - MONUMENT.x) * out, z + (z - MONUMENT.z) * out), `${x}, ${z}`).toBe(SLAB) }
    for (const [x, z] of [[780, 180], [778, 225], [832, 160], [852, 190], [835, 232], [800, 234]] as const) expect(tag(x, z), `${x}, ${z}`).toBe(LAWN)
    const wood = town.trees.filter(([x, z]) => x > 767 && x < 861 && z > 145 && z < 246); expect(wood.length).toBeGreaterThan(40); expect(wood.length).toBeLessThan(95)
    expect(wood.filter((t) => t[2] === 2).length).toBeGreaterThanOrEqual(4); expect(wood.filter((t) => t[2] === 8).length).toBeGreaterThanOrEqual(4)
  })
  it('has its great planes beside the promenade no closer together than those by the museum: each costs the ride a tenth of a millisecond', () => {
    const planes = town.trees.filter(([x, z, kind]) => kind === 0 && x > 765 && x < 806 && z > 130 && z < 262); expect(planes.length).toBeGreaterThan(9); expect(planes.length).toBeLessThan(16)
    for (const a of planes) for (const b of planes) if (a !== b) expect(Math.hypot(a[0] - b[0], a[1] - b[1]), `${a}`).toBeGreaterThan(8.5)
  })
  it('leaves the monument, the ways and the view of it from the promenade free of trees and lamps', () => {
    for (const t of [...town.trees, ...town.lamps, ...town.benches]) { const dx = t[0] - MONUMENT.x, dz = t[1] - MONUMENT.z, u = dx * Math.cos(MONUMENT.turn) + dz * Math.sin(MONUMENT.turn), w = -dx * Math.sin(MONUMENT.turn) + dz * Math.cos(MONUMENT.turn); expect(Math.hypot(u, w), `${t}`).toBeGreaterThan(9); if (Math.hypot(u, w) < 26 && w > 8) expect(Math.abs(u), `${t}`).toBeGreaterThan(1.8) }
    for (const { at } of GATES) for (const t of town.trees) expect(Math.hypot(t[0] - at[0], t[1] - at[1]), `${t}`).toBeGreaterThan(2)
    expect(ROUND.every(([x, z]) => field.road(x, z) < 0)).toBe(true)
  })
})

describe('the hotels and the church', () => {
  it('stand where the street map has them, and keep wheels out', () => {
    for (const [[ax, az], [bx, bz]] of [HOTEL.west, HOTEL.south, ...Object.values(FRONTS)]) for (const t of [0.2, 0.5, 0.8]) {
      // The street is at the left of the way from left to right.
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t, l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l
      expect(field.wall(x - nx * 4, z - nz * 4), `inside ${x}, ${z}`).toBeLessThan(-1); expect(field.wall(x + nx * 2, z + nz * 2), `outside ${x}, ${z}`).toBeGreaterThan(1)
    }
    for (const [x, z] of [...HOTEL.towers, ...TOWERS, [970, 407], [995, 407], [970, 440]]) expect(field.wall(x, z), `${x}, ${z}`).toBeLessThan(-1)
    for (const [x, z] of [[806, 294], [945, 407], [970, 390]]) expect(field.wall(x, z), `${x}, ${z}`).toBeGreaterThan(1)
  })
  it('has slabs on the terrace of the hotel', () => { for (const [x, z] of [[806, 294], [793, 280], [815, 308]] as const) expect(tag(x, z), `${x}, ${z}`).toBe(SLAB); expect(within(TERRACE, 806, 294)).toBeGreaterThan(0) })
  it('has level ground about the church behind its walls, and the street below them', () => {
    for (const [x, z] of [[956, 392], [975, 391], [1000, 392], [960, 420], [985, 420]] as const) expect(land.at(x, z), `${x}, ${z}`).toBeCloseTo(level(x), 0)
    for (let z = 390; z < 420; z += 5) { expect(land.at(936, z), `${z}`).toBeLessThan(2.5); expect(land.at(STAIRS.foot, z), `${z}`).toBeGreaterThan(1.4); expect(level(YARD.west) - land.at(YARD.west, z), `${z}`).toBeGreaterThan(2) }
    // Along the street on the northern side the wall gets lower and lower.
    for (const [x, least] of [[948, 1], [965, 0.3], [980, 0]] as const) expect(level(x) - land.at(x, 384.6), `${x}`).toBeGreaterThan(least)
    expect(land.at(CUBE.west - 1, 455)).toBeLessThan(1.5)
  })
  it('has no road under any of it', () => { for (const [x, z] of [[936, 407], [806, 294], [816, 196], [950, 390]] as const) expect(tag(x, z), `${x}, ${z}`).not.toBe(ROAD) })
})
