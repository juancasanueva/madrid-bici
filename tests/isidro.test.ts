import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { at, BODY, CHAPEL, CHAPELS, CHOIR, CROSSING, DOME, DRUM, EIGHT, FRONT, ISIDRO, LOW_END, NAVE, SCHOOL, SIDE, TOWER, TOWERS } from '../src/city/isidro/places'
import { isidro } from '../src/city/isidro'
import { ASIDE, COLUMNS, DOOR, FLAMES, GATE, NICHE } from '../src/city/isidro/front'
import { BASE, BEAM, CORNICE, DOMED, EIGHTS, RAIL, TOWERED } from '../src/city/isidro/plan'
import { GATE as PORTAL, OVER, STREET } from '../src/city/isidro/school'
import { LIT, slope } from '../src/city/isidro/side'
import { Shape, STUFF } from '../src/city/shape'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land } from './town'

const floor = new Floor(ground(), land)
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of San Isidro', () => {
  it('run along the front and out to the Calle de Toledo, and back again', () => { const [u, w] = axes(ISIDRO, ...at(7, -12)); expect(u).toBeCloseTo(7, 6); expect(w).toBeCloseTo(-12, 6); expect(field.road(...at(0, 11))).toBeGreaterThan(0) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/isidro.py', 'utf8'); for (const n of [ISIDRO.x, ISIDRO.z, ISIDRO.turn, TOWER, CROSSING, DRUM, EIGHT, LOW_END]) expect(py).toContain(String(n))
    for (const [u, w] of [...BODY, ...FRONT, ...TOWERS, ...SIDE, DOME, CHAPEL]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const room of [NAVE, CHOIR, ...CHAPELS]) expect(py).toContain(`(${room.join(', ')})`)
  })
})

describe('the ground about San Isidro', () => {
  it('lets nobody through the church, and everybody past it', () => {
    for (const [u, w] of [[0, -4], [0, -20], DOME, [0, -62], [-17, -30], [-6, -75], ...TOWERS] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const u of [-14, -7, 0, 7, 14]) { expect(field.wall(...at(u, 2.2)), `${u}`).toBeGreaterThan(1.5); expect(tag(...at(u, 2.2))).toBe(8) }
  })
  it('keeps of the church only what throws shade: no flats and no shops stand there any more', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(ISIDRO, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (within(BODY, u, w) < 0.35) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(20); expect(high).toBeGreaterThan(45)
  })
  it('counts the old school beside it to the church: a house without shops', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let long = 0
    for (let o = 0; o < walls.length; o += WALL.width) { const x = (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, z = (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2; if (x > -418.5 || x < -422 || z < 582 || z > 619) continue; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3).toBe(38); long += Math.hypot(walls[o + WALL.x1] - walls[o + WALL.x0], walls[o + WALL.z1] - walls[o + WALL.z0]) }
    expect(long).toBeGreaterThan(30)
  })
})

const pavement = (x: number, z: number) => land.at(x, z) + 0.13
type Point = readonly [number, number, number]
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
const near = (all: Point[], u: number, w: number, r: number) => all.filter((p) => Math.hypot(p[0] - u, p[2] - w) < r)
const highest = (list: Point[]) => list.reduce((m, p) => Math.max(m, p[1]), -Infinity)

describe('San Isidro', () => {
  const church = isidro.find((t) => t.name === 'Colegiata de San Isidro')!; let s: Shape, all: Point[], own: Point[]
  // The door of the school stands outside the plot of the church.
  beforeAll(() => { s = new Shape(); church.build(s, pavement); all = Array.from({ length: s.corners }, (_, i) => { const [u, w] = axes(ISIDRO, s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1] - BASE, w] as const }); own = all.filter(([u]) => u < 20) })

  it('stands on its plot, as high as the vane on its dome, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(40_000); expect(s.corners).toBeLessThan(260_000)
    for (const [u, v, w] of own) if (within(BODY, u, w) < (v > 2.6 ? -1.85 : -0.6) && !(w > 0 && Math.abs(u) < 7.9 && w < 1.9 && v < 2.2)) throw new Error(`${u}, ${v}, ${w} stands in the street`)
    expect(highest(own)).toBeCloseTo(DOMED.vane, 0)
  })
  it('has four great columns before its three bays, from their blocks to the beam', () => {
    expect(COLUMNS).toHaveLength(4)
    for (const c of COLUMNS) { const shaft = near(own, c, -0.58, 1.3).filter((p) => p[2] > -0.1); expect(shaft.reduce((m, p) => Math.min(m, p[1]), 99)).toBeLessThan(0); for (const v of [4, 8, 12]) expect(shaft.some((p) => Math.abs(p[1] - v) < 1.2), `${c} at ${v}`).toBe(true); expect(highest(shaft)).toBeGreaterThan(BEAM - 0.2) }
  })
  it('is open in the middle, up to the doors of the church, and has a door behind bars on either side', () => {
    for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (p.every(([u, v, w]) => Math.abs(u) < GATE.half - 0.2 && v > 1.2 && v < GATE.spring - 0.4 && w > -3.9 && w < 1)) throw new Error('the arch is walled up') }
    const iron = own.filter(([u, v, w]) => Math.abs(Math.abs(u) - ASIDE) < 0.95 && v > DOOR[2] && v < DOOR[3] && w > -1.6 && w < -1.3); expect(iron.length).toBeGreaterThan(80)
  })
  it('has the ploughman and his wife in the niche over the arch, looking out to the street', () => {
    const [pair] = church.figures!(pavement).filter((f) => f.name === 'saints'), [u, w] = axes(ISIDRO, pair.x, pair.z); expect(Math.abs(u)).toBeLessThan(0.1); expect(w).toBeLessThan(-1.2); expect(w).toBeGreaterThan(-2.1); expect(pair.y - BASE).toBeCloseTo(NICHE.foot, 1)
  })
  it('has two towers alike beside a rail of stone, each with a bell on every side, a cap of slate and a cross', () => {
    for (const [u, w] of TOWERS) { const tower = near(own, u, w, 5); expect(highest(tower), `${u}`).toBeCloseTo(TOWERED.cross, 0); expect(over(s, all, u + 2, w)).toBeGreaterThan(TOWERED.head[1]); for (const [du, dw] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) expect(near(tower, u + du * 2.1, w + dw * 2.1, 0.5).filter((p) => p[1] > 30 && p[1] < 31.2).length, `${u}: ${du}, ${dw}`).toBeGreaterThan(6) }
    for (const u of [-5, 0, 5]) { expect(over(s, all, u, -0.55)).toBeGreaterThan(CORNICE[1]); expect(over(s, all, u, -0.55)).toBeLessThan(RAIL + 0.1) }
  })
  it('is closed to the rain: tiles over the nave, the arms and the chapels, slate over the dome', () => {
    for (const [u, w, low, high] of [[0, -20, 19, 22], [-7, -20, 16.5, 20], [8, -30, 16.5, 20], [-13, -30, 8.5, 11.5], [14, -20, 8.5, 11.5], [-13, -46, 20, 24], [14, -46, 20, 24], [0, -61, 16, 20], [-22, -26, 6, 8.2], [-17.5, -44, 10, 12], [-12, -62, 9.5, 12], [-6, -79, 9.5, 12], [-21, -18, 6, 8.2]]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(low); expect(v, `${u}, ${w}`).toBeLessThan(high) }
    for (let k = 0; k < 16; k++) for (const [r, low, high] of [[8, 35.7, 41], [5, 39, 43.9], [1.2, 50.3, 57.9]]) { const a = (k * Math.PI) / 8, v = over(s, all, DOME[0] + Math.sin(a) * r, DOME[1] + Math.cos(a) * r); expect(v, `${k} ${r}`).toBeGreaterThan(low); expect(v, `${k} ${r}`).toBeLessThan(high) }
  })
  it('has eight windows in the drum of its dome, one on every side', () => {
    const glass = own.filter((_, i) => i * 4 + 3 < s.feel.length && s.feel[all.indexOf(own[i]) * 4 + 3] === STUFF.glass && own[i][1] > 27 && own[i][1] < 30.3); const ways = new Set(glass.map(([u, , w]) => Math.round((Math.atan2(u - DOME[0], w - DOME[1]) / Math.PI) * 4 + 8) % 8)); expect(ways.size).toBe(8)
  }, 20_000)
  it('has the octagon of a chapel over the side street, with a point of slate and a ball of copper', () => { const all_ = near(own, ...CHAPEL, 4.6); expect(highest(all_)).toBeCloseTo(EIGHTS.cross, 0); expect(near(all_, ...CHAPEL, 0.4).some((p) => Math.abs(p[1] - EIGHTS.ball) < 0.2)).toBe(true) })
  it('goes down into the ground along the whole street, as far as that climbs', () => {
    for (let i = 0; i < 3; i++) for (const t of [0.05, 0.3, 0.55, 0.8, 0.92]) { const [a, b] = [SIDE[i], SIDE[i + 1]], u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t; expect(over(s, all, u + 1, w), `${i} ${t}`).toBeGreaterThan(5); expect(pavement(...at(u, w)) - BASE).toBeLessThan(3.3) }
    const long = Math.hypot(SIDE[1][0] - SIDE[0][0], SIDE[1][1] - SIDE[0][1]); for (const t of [0, 10, 20, 30, 40]) { const k = t / long, u = SIDE[0][0] + (SIDE[1][0] - SIDE[0][0]) * k - 0.4, w = SIDE[0][1] + (SIDE[1][1] - SIDE[0][1]) * k; expect(Math.abs(pavement(...at(u, w)) - BASE - slope(t)), `${t}`).toBeLessThan(0.25) }
  })
  it('has lanterns on the front and on the side, that throw light where they hang', () => {
    expect(church.lamps).toHaveLength(FLAMES.length + 1 + LIT.length); for (const l of church.lamps) { const [u, w] = axes(ISIDRO, l.x, l.z); expect(Math.abs(within(BODY, u, w)), `${u}, ${w}`).toBeLessThan(3); expect(l.high).toBeGreaterThan(3); expect(l.high).toBeLessThan(8) }
  })
  it('has the carved door of the old school on its front, a window with a balcony over it', () => {
    const door: Point[] = []; for (let i = 0; i < s.corners; i++) { const [u, w] = axes(SCHOOL, s.pos[i * 3], s.pos[i * 3 + 2]); if (Math.abs(u) < 4 && Math.abs(w) < 1.4) door.push([u, s.pos[i * 3 + 1] - STREET, w]) }
    expect(door.some(([u, v]) => Math.abs(u) < PORTAL.half && Math.abs(v - PORTAL.high) < 0.1)).toBe(true); expect(door.some(([, v, w]) => v > OVER[2] && v < OVER[3] && w > 0.8)).toBe(true); expect(highest(door)).toBeLessThan(10.6); for (const [u, v, w] of door) if (v < 2.4 && w > 0.95) throw new Error(`${u}, ${v}, ${w} is in the way`)
  })
})
