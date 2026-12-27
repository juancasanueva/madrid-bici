import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Field, type Town } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Land } from '../src/city/map'
import { about, BALLS, by, FOUNTAIN, KERBED, MASTS, MURILLO, POLES, RIM, RING } from '../src/city/prado/places'
import { pack } from './files'

const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town, meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8'))
const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land)
const field = new Field(pack('city/field.bin.gz').of.near as Uint8Array)
const ROAD = 0, LAWN = 4, WATER = 6, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const off = (x: number, z: number) => Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z)
const beds = town.beds.filter(([, edge]) => edge.some(([x, z]) => off(x, z) < 60)), holding = (x: number, z: number) => beds.find(([, edge]) => within(edge, x, z) > 0)?.[0]

describe('the island of Neptuno', () => {
  it('is round, with a ring of flowers between the pool and the kerb', () => {
    for (let a = 0; a < 360; a += 6) {
      expect(tag(...about(KERBED - 0.2, a)), `${a}`).not.toBe(ROAD)
      if (!BALLS.some((b) => Math.abs(((a - b + 540) % 360) - 180) < 6)) { expect(holding(...about((RING[0] + RING[1]) / 2, a)), `${a}`).toBe('flower'); expect(tag(...about((RING[0] + RING[1]) / 2, a)), `${a}`).toBe(SOIL) }
      // The pool has its own water, over the ground.
      for (const r of [4, 10, RIM - 0.5]) expect(tag(...about(r, a)), `${r}, ${a}`).not.toBe(WATER)
    }
  })
  it('has asphalt all round it, and islands with roses and lawn beyond', () => {
    for (let a = 0; a < 360; a += 5) expect(tag(...about(KERBED + 0.9, a)), `${a}`).toBe(ROAD)
    for (const [x, z] of [[737, 308], [741, 318], [742, 287]] as const) expect(holding(x, z), `${x}, ${z}`).toBe('flower')
    for (const [x, z] of [[705, 283], [754, 332]] as const) expect(tag(x, z), `${x}, ${z}`).toBe(LAWN)
    for (const [x, z] of [[669, 322], [690, 296], [727, 290], [720, 344], [661, 312], [672, 330]] as const) expect(tag(x, z), `${x}, ${z}`).toBe(ROAD)
  })
  it('keeps poles, masts and shrubs off the road and apart from each other', () => {
    for (const [x, z] of [...MASTS, ...POLES.map((a) => about(18.5, a))]) expect(tag(x, z), `${x}, ${z}`).not.toBe(ROAD)
    for (const p of POLES) for (const b of BALLS) expect(Math.abs(((p - b + 540) % 360) - 180), `${p}, ${b}`).toBeGreaterThan(5)
  })
})

describe('the traffic round Neptuno', () => {
  it('keeps to the asphalt in all its lanes', () => {
    for (const s of town.streets) if (s.c.some(([x, z]) => off(x, z) < 60) && !s.f) {
      const wide = (s.w - 0.7 - s.p * 2.05) / s.l
      for (let i = 0; i + 1 < s.c.length; i++) for (let lane = 0; lane < s.l; lane++) {
        const [a, b] = [s.c[i], s.c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, aside = (lane - (s.l - 1) / 2) * wide
        for (let d = 0; d <= l; d += 1) { const x = a[0] + ((b[0] - a[0]) * d) / l - ((b[1] - a[1]) / l) * aside, z = a[1] + ((b[1] - a[1]) * d) / l + ((b[0] - a[0]) / l) * aside; if (off(x, z) < 52) expect(field.road(x, z), `${s.n} ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(0.6) }
      }
    }
  })
})

describe('the grounds of the Prado', () => {
  it('lie under the planes of the promenade and the cedars before the museum', () => {
    const wood = town.trees.filter(([x, z]) => x > 670 && x < 830 && z > -70 && z < 700)
    expect(wood.filter((t) => t[2] === 0).length).toBeGreaterThan(300)
    expect(wood.filter((t) => t[2] === 8 && t[3] > 14).length).toBeGreaterThan(4)
    for (const [x, z] of wood) expect(field.road(x, z), `${x}, ${z}`).toBeLessThan(0.3)
    // None in the forecourt of Velázquez, which is seen from the road.
    for (let u = -8; u <= 9; u += 2) for (let w = 0; w < 44; w += 2) { const [x, z] = by(u, w); expect(Math.min(...town.trees.map((t) => Math.hypot(t[0] - x, t[1] - z))), `${u}, ${w}`).toBeGreaterThan(2) }
  })
  it('leave the museum its own walls, and let one walk under the portico', () => {
    for (const [u, w] of [[80, -4], [-90, -5], [30, -12], [-30, -12], [0, -9], [0, -50], [-40, -50], [40, -50], [5, -70]]) expect(field.wall(...by(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, -3.5], [0, 10], [30, 4], [-30, 4], [-80, 6], [80, 6], [-120, -20]]) expect(field.wall(...by(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
    expect(field.wall(MURILLO[0], MURILLO[1])).toBeGreaterThan(4)
  })
})
