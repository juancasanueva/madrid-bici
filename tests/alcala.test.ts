import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { gate } from '../src/city/alcala/gate'
import { by, COURT, GATE, LAWNS, POOL, STEPS, walked } from '../src/city/alcala/places'
import { Field, type Town } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Land } from '../src/city/map'
import { Shape } from '../src/city/shape'
import { pack } from './files'

const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town, meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8'))
const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land)
const field = new Field(pack('city/field.bin.gz').of.near as Uint8Array)
const ROAD = 0, SLAB = 2, LAWN = 4, SOIL = 14, ISLE = 15, YARD = 16
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const near = ([, edge]: Town['beds'][number]) => edge.some(([x, z]) => Math.hypot(x - 1172, z + 200) < 110)
const beds = town.beds.filter(near), holding = (x: number, z: number) => beds.find(([, edge]) => within(edge, x, z) > 0)?.[0]

describe('the island of the Puerta de Alcalá', () => {
  it('has beds of rosemary towards the kerb and grey ones towards the gate, alike on all four sides', () => {
    for (const u of [-1, 1]) for (const w of [-1, 1]) { expect(holding(...by(u * 8, w * 20.5)), `${u}, ${w}`).toBe('rosemary'); expect(holding(...by(u * 9, w * 12.3)), `${u}, ${w}`).toBe('silver') }
    for (const [kind, edge] of beds) if (kind !== 'flower') for (const [x, z] of edge) expect([SOIL, ISLE, SLAB, LAWN, 7, 8, 9, 13], `${x}, ${z}`).toContain(tag(x, z))
  })
  it('has paths between them, from crossing to crossing through the middle arch', () => {
    for (let w = -30; w <= 44; w += 1) { expect(tag(...by(0, w)), `${w}`).toBe(ISLE); expect(field.wall(...by(0, w)), `${w}`).toBeGreaterThan(1) }
    for (const u of [-23, 23]) expect(tag(...by(u, 0))).toBe(ISLE)
  })
  it('has asphalt from kerb to kerb round it', () => {
    for (const [x, z] of [[1136, -200], [1140, -222], [1172, -238], [1200, -227], [1206, -186], [1172, -164], [1144, -172], [1206, -180], [1141, -180]]) expect(tag(x, z), `${x}, ${z}`).toBe(ROAD)
    // The pavements begin where the map has their kerbs.
    for (const [x, z] of [[1158, -256], [1200, -246], [1212, -172], [1127, -160], [1118, -222]]) expect(tag(x, z), `${x}, ${z}`).not.toBe(ROAD)
  })
})

describe('the traffic round the Puerta de Alcalá', () => {
  it('keeps to the asphalt in all its lanes', () => {
    for (const s of town.streets) if (s.c.some(([x, z]) => Math.hypot(x - 1172, z + 200) < 62) && !s.f) {
      const wide = (s.w - 0.7 - s.p * 2.05) / s.l
      for (let i = 0; i + 1 < s.c.length; i++) for (let lane = 0; lane < s.l; lane++) {
        const [a, b] = [s.c[i], s.c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, off = (lane - (s.l - 1) / 2) * wide
        for (let d = 0; d <= l; d += 1) { const x = a[0] + ((b[0] - a[0]) * d) / l - ((b[1] - a[1]) / l) * off, z = a[1] + ((b[1] - a[1]) * d) / l + ((b[0] - a[0]) / l) * off; if (Math.hypot(x - 1172, z + 200) < 70) expect(field.road(x, z), `${town.names[s.n]}, ${lane} of ${s.l} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(0.35) }
      }
    }
  })
})

describe('the square behind the gate of the Retiro', () => {
  it('is level up to the steps, and they climb a storey', () => {
    const y = (a: number, v: number) => floor.at(...walked(a, v))
    for (const v of [-12, 0, 12]) for (const a of [2, 10, 15]) expect(Math.abs(y(a, v) - y(2, 0)), `${a}, ${v}`).toBeLessThan(0.25)
    for (const v of [-10, 10]) { const rise = y(41, v) - y(29, v); expect(rise).toBeGreaterThan(1.3); expect(rise).toBeLessThan(2.1); for (let a = 29; a < 41; a += 0.25) expect(y(a + 0.25, v) - y(a, v), `${a}`).toBeGreaterThan(-0.02) }
  })
  it('has its own floor, no water in the ground, and a lawn between the flights', () => {
    for (const [a, v] of [[4, 0], [12, -9], [25, 10]]) expect(tag(...walked(a, v)), `${a}, ${v}`).toBe(YARD)
    expect(tag(...walked((POOL.from + POOL.to) / 2, 0))).toBe(YARD)
    expect(holding(...walked(24, 3.4))).toBe('flower')
    for (const [v0, v1] of COURT.flights) expect(tag(...walked((STEPS[0] + STEPS[10]) / 2, (v0 + v1) / 2))).toBe(SLAB)
    expect(tag(...walked(36, 0))).toBe(LAWN); for (const [a0, a1] of LAWNS) expect(tag(...walked((a0 + a1) / 2, 0))).toBe(LAWN)
    expect(town.ponds.some((p) => p.some(([x, z]) => Math.hypot(x - 1259, z + 153) < 14))).toBe(false)
  })
})

describe('the trees of the Plaza de la Independencia', () => {
  it('stand on the pavements and along the avenue, none on the island or in the way through the gate', () => {
    const at = town.trees.filter(([x, z]) => Math.hypot(x - 1172, z + 200) < 110)
    expect(at.filter(([x, z]) => field.road(x, z) < 0 && Math.hypot(x - 1172, z + 200) < 80).length).toBeGreaterThan(70)
    expect(at.filter(([x, z]) => Math.hypot(x - 1172, z + 200) < 31)).toEqual([])
    for (let a = -8; a < 42; a += 1) for (const v of [-4, 0, 4]) { const [x, z] = walked(a, v); expect(Math.min(...at.map((t) => Math.hypot(t[0] - x, t[1] - z))), `${a}, ${v}`).toBeGreaterThan(2.4) }
  })
})

describe('the Puerta de Alcalá', () => {
  const s = new Shape(), y = floor.at(...by(0, 0)); gate.build(s, (x, z) => floor.at(x, z))
  const { x, z, turn } = GATE, own = Array.from({ length: s.corners }, (_, i) => { const [a, b, c] = [s.pos[i * 3] - x, s.pos[i * 3 + 1] - y, s.pos[i * 3 + 2] - z]; return [a * Math.cos(turn) + c * Math.sin(turn), b, c * Math.cos(turn) - a * Math.sin(turn)] })
  const free = (u: number, w: number) => { const [a, b] = by(u, w); return Math.min(...gate.posts.map((p) => Math.hypot(p.x - a, p.z - b) - p.r)) }
  it('is as long and as high as the books say', () => {
    const on = own.filter(([, v]) => v < 11), long = Math.max(...on.map(([u]) => u)) - Math.min(...on.map(([u]) => u))
    expect(long).toBeGreaterThan(43.3); expect(long).toBeLessThan(44.4)
    // The books measure to the point of the gable; the round roof behind it is a little higher.
    const high = Math.max(...own.filter(([u, , w]) => Math.abs(u) < 0.5 && w < -4.5).map(([, v]) => v)); expect(high).toBeGreaterThan(21.6); expect(high).toBeLessThan(22.3)
  })
  it('lets riders through its three arches and walkers through its two doors, but not through its piers', () => {
    for (let w = -8; w <= 8; w += 0.25) { for (const u of [-11, 0, 11]) expect(free(u, w), `${u}, ${w}`).toBeGreaterThan(1.7); for (const u of [-17.9, 17.9]) expect(free(u, w), `${u}, ${w}`).toBeGreaterThan(1) }
    for (const u of [-20.8, -14.9, -5.5, 5.5, 14.9, 20.8]) for (const w of [-2.6, 3.7]) { const [a, b] = by(u, w); expect(gate.shut!.some((foot) => within(foot, a, b) > 0), `${u}, ${w}`).toBe(true) }
  })
  it('has nothing hanging in its openings', () => {
    for (const [c, half, high] of [[-11, 2.2, 7], [0, 2.2, 7], [11, 2.2, 7], [-17.9, 1.35, 6], [17.9, 1.35, 6]]) expect(own.filter(([u, v]) => Math.abs(u - c) < half && v > 0.05 && v < high), `${c}`).toEqual([])
  })
  it('stands on its feet, and every corner of it is a number', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite) && s.tone.every(Number.isFinite)).toBe(true)
    expect(Math.min(...own.map(([, v]) => v))).toBeLessThan(-0.5)
    expect(s.idx.length / 3).toBeLessThan(90000)
  })
  it('wears its statues: the arms and four children to the east, four trophies to the west, a head on every column', () => {
    const { x, z, turn } = GATE, on = gate.figures!((a, b) => floor.at(a, b)).map((f) => ({ ...f, u: (f.x - x) * Math.cos(turn) + (f.z - z) * Math.sin(turn), w: (f.z - z) * Math.cos(turn) - (f.x - x) * Math.sin(turn), v: f.y - y }))
    const of = (name: string) => on.filter((f) => f.name.startsWith(name))
    expect(of('majesty')).toHaveLength(1); expect(of('majesty')[0].w).toBeGreaterThan(5)
    expect(of('seated').map((f) => f.name.slice(-1)).join('')).toBe('abcd')
    for (const f of of('seated')) { expect(f.w).toBeGreaterThan(3); expect(f.v).toBeGreaterThan(15) }
    expect(of('panoply')).toHaveLength(6); for (const f of of('panoply')) { expect(f.w).toBeLessThan(-2); expect(f.v).toBeGreaterThan(15) }
    expect(of('satyr')).toHaveLength(3); expect(of('lionhead')).toHaveLength(3); expect(of('festoon')).toHaveLength(2); expect(of('horns')).toHaveLength(2)
    // Ten columns to the east, two to the west; the flat piers behind them have heads, too.
    expect(of('ionic').length).toBeGreaterThanOrEqual(12)
    for (const f of on) expect(f.v, f.name).toBeGreaterThan(8.5)
  })
})
