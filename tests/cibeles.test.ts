import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Town } from '../src/city/data'
import { about, BEDS, CHILDREN, CONES, FLAME, FOUNTAIN, LANTERN, MASTS, ON, PALE, POLES, REACH, SHAFTS, STEPS, STRIP } from '../src/city/cibeles/places'
import { HIGH, square } from '../src/city/cibeles/square'
import { edged } from '../src/city/espana/beds'
import { sown, within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Land } from '../src/city/map'
import { Shape } from '../src/city/shape'
import { pack } from './files'

const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town, meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8'))
const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land)
const ROAD = 0, LAWN = 4, SLAB = 2, WATER = 6, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const beds = town.beds.filter(([, [[x]]]) => x > 700 && x < 1000)
const holding = (x: number, z: number) => beds.find(([, edge]) => within(edge, x, z) > 0)

describe('the floor of the Plaza de Cibeles', () => {
  it('is closed under the fountain: its water is built, not laid', () => {
    for (let a = 0; a < 360; a += 15) for (const r of [0, 5, 10, 14.5]) expect([WATER, ROAD], `${a}, ${r}`).not.toContain(tag(...about(r, a)))
    expect(town.ponds.filter((p) => p.some(([x, z]) => Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < 20))).toEqual([])
  })
  it('has a ring of flowers about the pool, open at two steps', () => {
    for (const a of [...STEPS, ...Array.from({ length: 72 }, (_, i) => i * 5)]) { const off = Math.min(...STEPS.map((s) => Math.abs(((a - s + 540) % 360) - 180))), step = off < 1.5, at = about(ON, a); if (off > 1.5 && off < 3) continue; expect(tag(...at) === SOIL, `${a}`).toBe(!step); expect(holding(...at)?.[0], `${a}`).toBe(step ? undefined : 'flower') }
  })
  it('has cones and flagpoles among the flowers, none on another', () => {
    const all = [...CONES, ...POLES]
    for (const a of all) expect(holding(...about(ON, a))?.[0], `${a}`).toBe('flower')
    all.forEach((a, i) => all.forEach((b, j) => { if (i < j) expect(Math.abs(((a - b + 540) % 360) - 180), `${a}, ${b}`).toBeGreaterThan(2.5) }))
  })
  it('has beds between the lanes', () => { for (const [kind, list] of Object.entries(BEDS)) for (const [x, z] of list) { expect(holding(x, z)?.[0], `${x}, ${z}`).toBe(kind); expect(tag(x, z), `${x}, ${z}`).toBe(SOIL) } })
  it('has lawn about the flowers of the larger ones', () => { for (const [x, z] of [[748.8, -119.9], [859, -143.8]]) expect(tag(x, z), `${x}, ${z}`).toBe(LAWN) })
  it('has pale slabs before the garden and on the islands', () => { for (const [x, z] of PALE) expect(tag(x, z), `${x}, ${z}`).toBe(SLAB) })
  it('has a strip of pavement between the roads of the Calle de Alcalá', () => { for (const [x, z] of STRIP) expect(tag(x, z), `${x}, ${z}`).not.toBe(ROAD) })
  it('leaves the asphalt round the fountain free', () => { for (const [x, z] of [[775, -110], [800, -108], [823, -115], [829, -140], [815, -154], [785, -146], [770, -133], [745, -121], [850, -140], [851, -147]]) expect(tag(x, z), `${x}, ${z}`).toBe(ROAD) })
})

describe('the traffic of the Plaza de Cibeles', () => {
  it('keeps to the asphalt in all its lanes', () => {
    // The lanes lie side by side about the middle line of their street; a car is 1.9 metres wide.
    const closed = [...beds.map(([, e]) => e)]
    for (const s of town.streets) if (s.c.some(([x, z]) => Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < 75) && !s.f) {
      const wide = (s.w - 0.7 - s.p * 2.05) / s.l
      for (let i = 0; i + 1 < s.c.length; i++) for (let lane = 0; lane < s.l; lane++) {
        const [a, b] = [s.c[i], s.c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, off = (lane - (s.l - 1) / 2) * wide
        for (let d = 0; d <= l; d += 1) { const x = a[0] + ((b[0] - a[0]) * d) / l - ((b[1] - a[1]) / l) * off, z = a[1] + ((b[1] - a[1]) * d) / l + ((b[0] - a[0]) / l) * off; for (const e of closed) expect(within(e, x, z), `${town.names[s.n]} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeLessThan(-0.85); expect(Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z)).toBeGreaterThan(REACH.flowers[1] + 0.9) }
      }
    }
  })
})

describe('what grows in the Plaza de Cibeles', () => {
  it('are flowers close together, inside their kerbs', () => {
    const ring = beds.filter(([kind]) => kind === 'flower'), many = ring.map((b) => sown(b, floor))
    expect(many.reduce((n, [, , f]) => n + f.length, 0)).toBeGreaterThan(900)
    many.forEach(([tufts, shrubs, flowers], i) => { expect([tufts.length, shrubs.length]).toEqual([0, 0]); for (const p of flowers) expect(within(ring[i][1], p.x, p.z)).toBeGreaterThan(0.1) })
    for (const b of beds) expect(edged(b)).toBe(false)
  })
  it('are old evergreens behind the railing of Buenavista, none on the pavement', () => {
    const garden = town.trees.filter(([x, z]) => x > 641 && x < 786 && z > -243 && z < -(127.5 + (x - 638.5) * 0.2134) - 1)
    expect(garden.length).toBeGreaterThan(110)
    expect(garden.filter(([, , kind]) => kind === 8 || kind === 7 || kind === 2).length / garden.length).toBeGreaterThan(0.55)
    expect(town.trees.filter(([x, z]) => Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < 21)).toEqual([])
  })
})

describe('what stands about the fountain of Cybele', () => {
  const ground = (x: number, z: number) => floor.at(x, z), s = new Shape(), green = new Shape()
  square.build(s, ground); square.leafy!(green, ground)
  const high = ({ pos }: Shape, x: number, z: number, r: number) => { let top = -Infinity; for (let i = 0; i < pos.length; i += 3) if (Math.hypot(pos[i] - x, pos[i + 2] - z) < r) top = Math.max(top, pos[i + 1] - ground(x, z)); return top }
  it('stands on pavement, not on the asphalt', () => { for (const [x, z] of [...MASTS, ...SHAFTS, [FLAME.x, FLAME.z], [LANTERN.x, LANTERN.z], [CHILDREN.x, CHILDREN.z]]) for (let a = 0; a < 6.28; a += 0.8) expect([ROAD, 7, 9], `${x}, ${z}`).not.toContain(tag(x + Math.cos(a) * 0.5, z + Math.sin(a) * 0.5)) })
  it('are lamps as high as houses, their arms over the road', () => { for (const [x, z] of MASTS) { expect(high(s, x, z, 3.2)).toBeGreaterThan(13); expect(high(s, x, z, 3.2)).toBeLessThan(14.5) } })
  it('are ten poles with flags that fly over the heads', () => {
    const flags = square.flags!(ground)
    expect(flags).toHaveLength(10)
    for (const { x, y, z, long } of flags) { expect(high(s, x, z, 0.3)).toBeGreaterThan(HIGH.pole); expect(y - long * 0.75 - ground(x, z)).toBeGreaterThan(4) }
  })
  it('are eight cones of box, higher than a man', () => { for (const a of CONES) { const top = high(green, ...about(ON, a), 0.3); expect(top).toBeGreaterThan(1.9); expect(top).toBeLessThan(2.4) } })
  it('are children on a block of stone nobody rides through', () => {
    const [{ x, y, z }] = square.figures!(ground)
    expect(y - ground(x, z)).toBeGreaterThan(1.3)
    for (const [u, w] of [[0, 0], [1.3, 0.8], [-1.3, 0.8], [1.3, -0.8], [-1.3, -0.8]]) expect(square.posts.some((p) => Math.hypot(p.x - x - u, p.z - z - w) < p.r + 0.35), `${u}, ${w}`).toBe(true)
  })
})
