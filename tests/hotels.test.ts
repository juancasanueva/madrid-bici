import { Triangle, Vector3 } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { canovas } from '../src/city/canovas'
import { hotel as palace, WAYS as DOORS } from '../src/city/canovas/hotel'
import { FRONTS, TOWERS } from '../src/city/canovas/places'
import { lealtad } from '../src/city/lealtad'
import { hotel, WAYS } from '../src/city/lealtad/hotel'
import { EDGE, terrace } from '../src/city/lealtad/terrace'
import { HOTEL, TERRACE } from '../src/city/lealtad/places'
import type { Figure } from '../src/city/oriente/figures'
import { paint, Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import type { Spot, Thing } from '../src/city/thing'
import { about, wound } from '../src/city/wound'
import marks from '../data/landmarks.json'
import { land, wall } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13
const beside = ([ax, az]: Spot, [bx, bz]: Spot, x: number, z: number) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - t * dx, z - az - t * dz) }
const outside = (ring: Spot[], x: number, z: number) => (inside(ring, x, z) ? 0 : Math.min(...ring.map((p, i) => beside(p, ring[(i + 1) % ring.length], x, z))))
const near = new Triangle(), spot = new Vector3(), hit = new Vector3()
const away = ({ pos, idx }: Shape, x: number, y: number, z: number, most = 4) => {
  let best = most; spot.set(x, y, z)
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => idx[i + k] * 3)
    if ([0, 1, 2].some((k) => { const v = [x, y, z][k], q = [pos[a + k], pos[b + k], pos[c + k]]; return Math.min(...q) - v > best || v - Math.max(...q) > best })) continue
    near.a.fromArray(pos, a); near.b.fromArray(pos, b); near.c.fromArray(pos, c); best = Math.min(best, near.closestPointToPoint(spot, hit).distanceTo(spot))
  }
  return best
}
type Mass = { house?: string; high: number; foot?: number; ring: number[][] }
const massesOf = (house: string) => (marks as Mass[]).filter((m) => m.house === house)
/** What must hold for a house that stands in the place of plain blocks. */
function stands(house: string, thing: Thing, tall: number, most: number, lines: [Spot, Spot][]) {
  const masses = massesOf(house); let s: Shape, figures: Figure[]
  beforeAll(() => { s = new Shape(); thing.build(s, ground); figures = thing.figures!(ground) })
  it('stands on its plot, as high as it is, in no more triangles than it needs', () => {
    let far = 0, high = -Infinity
    for (let i = 0; i < s.pos.length; i += 3) { far = Math.max(far, Math.min(...masses.map((m) => outside(m.ring as Spot[], s.pos[i], s.pos[i + 2])))); high = Math.max(high, s.pos[i + 1]) }
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true)
    expect(far).toBeLessThan(6); expect(high).toBeGreaterThan(tall - 0.5); expect(high).toBeLessThan(tall + 0.8); expect(s.idx.length / 3).toBeLessThan(most)
  })
  it('goes down into the ground on all sides', () => {
    for (const [a, b] of lines) {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)
      for (let k = 0; k < n; k++) {
        const at = (t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = at(k / n), q = at((k + 1) / n); let low = Infinity
        for (let i = 0; i < s.idx.length; i += 3) for (const j of [0, 1, 2]) { const c = s.idx[i + j] * 3; if (beside(p, q, s.pos[c], s.pos[c + 2]) < 1.5) low = Math.min(low, s.pos[c + 1]) }
        expect(low, `${p}`).toBeLessThan(Math.min(land.at(...p), land.at(...q)))
      }
    }
  })
  it('hides the plain blocks of the records', () => {
    expect(masses.length).toBeGreaterThan(1)
    for (const m of masses.filter((q) => q.high > 12)) for (const [i, p] of m.ring.entries()) {
      const q = m.ring[(i + 1) % m.ring.length], x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2
      if (!lines.some(([a, b]) => beside(a, b, x, z) < 1.6)) continue
      let high = -Infinity; for (let k = 0; k < s.pos.length; k += 3) if (Math.hypot(s.pos[k] - x, s.pos[k + 2] - z) < 4.6) high = Math.max(high, s.pos[k + 1])
      expect(high, `${m.high} at ${p}`).toBeGreaterThan(m.high + (m.foot ?? 0))
    }
  })
  it('has many windows, each with a number of its own', () => {
    const seen = new Set<number>(); for (let i = 0; i < s.feel.length; i += 4) if (s.feel[i + 3] % 128 === 6) seen.add(s.tone[(i / 4) * 3 + 2])
    expect(seen.size).toBeGreaterThan(110)
  })
  it('has carving on its walls, and none of it in the air', () => {
    expect(new Set(figures.map((f) => `${f.name} ${f.x.toFixed(2)} ${f.y.toFixed(2)} ${f.z.toFixed(2)}`)).size).toBe(figures.length)
    expect(figures.length).toBeGreaterThan(30)
    for (const f of figures.filter((_, i) => i % 5 === 0)) expect(away(s, f.x, f.y, f.z), `${f.name} at ${f.x.toFixed(1)}, ${f.y.toFixed(1)}, ${f.z.toFixed(1)}`).toBeLessThan(0.6)
  })
  return () => s
}

describe('a wall laid about an axis', () => {
  const flat = new Shape(); flat.flat([[-3, 0, 0], [3, 0, 0], [3, 2, 0], [-3, 2, 0]], paint([1, 0.5, 0.2])); flat.box(0.5, 0.5, 0, 0.8, 1, 0.4, paint([0, 0, 1]))
  for (const r of [4, -30]) it(`keeps its distance from it, ${r}`, () => {
    const m = { x: 10, z: -5, r, turn: 0.7 }, s = wound(new Shape(), flat, m, 0.5), wall: number[] = []
    for (let i = 0; i < s.pos.length; i += 3) if (s.tone[i] > 0.9) wall.push(i)
    for (const i of wall) { const dx = s.pos[i] - m.x, dz = s.pos[i + 2] - m.z; expect(Math.hypot(dx, dz)).toBeCloseTo(Math.abs(r), 3); expect((s.nor[i] * dx + s.nor[i + 2] * dz) / r).toBeCloseTo(1, 3) }
    // Nothing of it is lost, and it still looks outwards.
    let area = 0
    for (let i = 0; i < s.idx.length; i += 3) if (s.tone[s.idx[i] * 3] > 0.9) { const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromArray(s.pos, s.idx[i + k] * 3)), n = b.sub(a).cross(c.sub(a)), k = s.idx[i] * 3; area += n.length() / 2; expect(n.dot(new Vector3().fromArray(s.nor, k))).toBeGreaterThan(0) }
    expect(area).toBeGreaterThan(11.9); expect(area).toBeLessThan(12.01)
    const [x, z, turn] = about(m, 1, 0.5); expect(Math.hypot(x - m.x, z - m.z)).toBeCloseTo(Math.abs(r + 0.5), 5); expect(turn).toBeCloseTo(0.7 - 1 / r, 5)
  })
})

describe('the hotel on the Plaza de la Lealtad', () => {
  it('is put up with its terrace', () => { const all = lealtad(ground); expect(all).toContain(hotel); expect(all.map((t) => t.name)).toContain(terrace.name) })
  const shape = stands('lealtad', hotel, 32.2, 150_000, [HOTEL.west, HOTEL.south, [HOTEL.north[0], HOTEL.north[2]], [HOTEL.north[2], HOTEL.north[5]]])
  it('shows its storeys at the heights read from the photographs', () => {
    const s = shape(), at = ([[ax, az], [bx, bz]]: [Spot, Spot], t: number, w: number): Spot => { const l = Math.hypot(bx - ax, bz - az); return [ax + (bx - ax) * t - ((bz - az) / l) * w, az + (bz - az) * t + ((bx - ax) / l) * w] }
    for (const wall of [HOTEL.west, HOTEL.south]) for (const [v, w] of [[6.2, 0.85], [20.75, 1.05], [23.95, 0.45], [27.4, -2.7]]) { const [x, z] = at(wall, 0.5, w); expect(away(s, x, v, z), `${v}`).toBeLessThan(0.35) }
    for (const [x, z] of HOTEL.towers) { expect(away(s, x, 32.2, z)).toBeLessThan(0.3); expect(away(s, x, 28.9, z)).toBeGreaterThan(1.2) }
  })
  it('bears no name', () => { expect(hotel.name.toLowerCase()).not.toMatch(/ritz|mandarin/) })
  it('leaves the ways to its doors free, and keeps people from its lanterns', () => {
    for (const [x, z] of WAYS) { expect(wall(x, z), `${x}, ${z}`).toBeGreaterThan(0.6); for (const p of hotel.posts) expect(Math.hypot(p.x - x, p.z - z), `${p.x}, ${p.z}`).toBeGreaterThan(p.r + 0.4) }
    expect(hotel.posts.length).toBeGreaterThan(3); expect(hotel.lamps.length).toBeGreaterThan(1)
  })
})

describe('its terrace', () => {
  let s: Shape
  beforeAll(() => { s = new Shape(); terrace.build(s, ground) })
  it('lies behind a railing nobody rides through', () => {
    for (const line of EDGE) for (let i = 0; i + 1 < line.length; i++) for (const t of [0, 0.25, 0.5, 0.75]) { const x = line[i][0] + (line[i + 1][0] - line[i][0]) * t, z = line[i][1] + (line[i + 1][1] - line[i][1]) * t; expect(terrace.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.12), `${x}, ${z}`).toBe(true) }
    expect(terrace.shut!.some((ring) => inside(ring, 806, 294))).toBe(true)
  })
  it('stays within its bounds and stands on the ground', () => {
    let far = 0; for (let i = 0; i < s.pos.length; i += 3) far = Math.max(far, outside(TERRACE, s.pos[i], s.pos[i + 2]))
    expect(far).toBeLessThan(0.7); expect(s.idx.length / 3).toBeLessThan(60_000)
    for (const line of EDGE) for (const [x, z] of line) { let low = Infinity; for (let i = 0; i < s.pos.length; i += 3) if (Math.hypot(s.pos[i] - x, s.pos[i + 2] - z) < 0.6) low = Math.min(low, s.pos[i + 1]); expect(low, `${x}, ${z}`).toBeLessThan(land.at(x, z)) }
  })
  it('has guests at its tables', () => {
    const seats = terrace.seats!(ground); expect(seats.length).toBeGreaterThan(20)
    for (const q of seats) { expect(inside(TERRACE, q.x, q.z)).toBe(true); expect(away(s, q.x, q.high, q.z), `${q.x}, ${q.z}`).toBeLessThan(0.25) }
  })
})

describe('the great hotel on the Plaza de Cánovas del Castillo', () => {
  it('is put up', () => { expect(canovas(ground)).toContain(palace) })
  const shape = stands('canovas', palace, 41.6, 260_000, Object.values(FRONTS))
  it('shows its storeys at the heights read from the photographs', () => {
    const s = shape(), at = ([[ax, az], [bx, bz]]: [Spot, Spot], u: number, w: number): Spot => { const l = Math.hypot(bx - ax, bz - az), t = u / l; return [ax + (bx - ax) * t - ((bz - az) / l) * w, az + (bz - az) * t + ((bx - ax) / l) * w] }
    // A plain bay in the middle of the eastern front, and one with a bay window beside it.
    for (const [u, v, w] of [[21.9, 7.83, 0.8], [21.9, 8.94, 0.75], [21.9, 18, 0.5], [17, 12, 0.95], [17, 17.9, 1.2], [17, 24.05, 1], [17, 25.2, 0.75], [19.5, 29.8, -3]]) { const [x, z] = at(FRONTS.east, u, w); expect(away(s, x, v, z), `${u}, ${v}`).toBeLessThan(0.4) }
    for (const [x, z] of TOWERS) { expect(away(s, x, 32.2, z)).toBeLessThan(2.6); let low = Infinity; for (let i = 0; i < s.pos.length; i += 3) if (Math.hypot(s.pos[i] - x, s.pos[i + 2] - z) < 6 && s.pos[i + 1] > 31.9) low = Math.min(low, s.pos[i + 1]); expect(low).toBeLessThan(32.6) }
  })
  it('bears no name but what it is', () => { expect(palace.name.toLowerCase()).not.toMatch(/palace|westin/) })
  it('leaves the ways to its doors free, and keeps people from what stands before it', () => {
    for (const [x, z] of DOORS) { expect(wall(x, z), `${x}, ${z}`).toBeGreaterThan(0.5); for (const p of palace.posts) expect(Math.hypot(p.x - x, p.z - z), `${p.x}, ${p.z}`).toBeGreaterThan(p.r + 0.4) }
    expect(palace.posts.length).toBeGreaterThan(5); expect(palace.lamps.length).toBeGreaterThan(3)
  })
})
