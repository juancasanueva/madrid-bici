import { Triangle, Vector3 } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { HOUSE, KITS } from '../src/city/layout'
import { SPOTS } from '../src/city/landmarks'
import type { Figure } from '../src/city/oriente/figures'
import { prado } from '../src/city/prado'
import { museum } from '../src/city/prado/museum'
import { HOUSES } from '../src/city/prado/museum/back'
import { NICHES } from '../src/city/prado/museum/gallery'
import { ATTIC, EAVES, FOOT, NORTH, SOUTH, WINGS } from '../src/city/prado/museum/plan'
import { by } from '../src/city/prado/places'
import { Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import type { Spot } from '../src/city/thing'
import marks from '../data/landmarks.json'
import { land } from './town'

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
const masses = (marks as { house?: string; part?: string; high: number; foot?: number; ring: number[][] }[]).filter((m) => m.house === 'prado')
let s: Shape, figures: Figure[]
beforeAll(() => { s = new Shape(); museum.build(s, ground); figures = museum.figures!(ground) })

describe('the Prado Museum', () => {
  it('is put up, and the old portico and bays are gone', () => {
    expect(prado(ground)).toContain(museum)
    expect(SPOTS.map((q) => q.name)).not.toContain('velazquez'); expect(KITS[HOUSE.prado]).toBeUndefined()
  })
  it('stands on its plot, as high as it is, in no more triangles than it needs', () => {
    let far = 0, high = -Infinity, low = Infinity
    for (let i = 0; i < s.pos.length; i += 3) { far = Math.max(far, Math.min(...masses.map((m) => outside(m.ring as Spot[], s.pos[i], s.pos[i + 2])))); high = Math.max(high, s.pos[i + 1] - FOOT); low = Math.min(low, s.pos[i + 1] - FOOT) }
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true)
    expect(far).toBeLessThan(16); expect(high).toBeGreaterThan(24); expect(high).toBeLessThan(27); expect(low).toBeGreaterThan(-9)
    expect(s.idx.length / 3).toBeLessThan(230_000)
  })
  it('goes down into the ground on all sides', () => {
    const lines: [Spot, Spot][] = [[[SOUTH.u0, SOUTH.w1], [SOUTH.u1, SOUTH.w1]], [[SOUTH.u1, SOUTH.w1], [SOUTH.u1, SOUTH.w0]], [[SOUTH.u0, SOUTH.w0], [SOUTH.u1, SOUTH.w0]], [[NORTH.u0, NORTH.w1], [NORTH.u1, NORTH.w1]], [[NORTH.u0, NORTH.w0], [NORTH.u1, NORTH.w0]], [[-56, -9.7], [-9, -9.7]], [[9, -9.7], [55, -9.7]], [[WINGS.north[0], WINGS.back], [WINGS.north[1], WINGS.back]], [[WINGS.south[0], WINGS.back], [WINGS.south[1], WINGS.back]], ...HOUSES.flatMap((h) => h.map((p, i): [Spot, Spot] => [p, h[(i + 1) % h.length]]))]
    for (const [p, q] of lines) {
      const a = by(...p), b = by(...q); let low = Infinity
      for (let i = 0; i < s.pos.length; i += 3) if (beside(a, b, s.pos[i], s.pos[i + 2]) < 1.2) low = Math.min(low, s.pos[i + 1])
      expect(low, `${p} to ${q}`).toBeLessThan(Math.min(...[0, 0.25, 0.5, 0.75, 1].map((t) => land.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))))
    }
  })
  it('hides the plain blocks of the records', () => {
    expect(masses.length).toBeGreaterThan(10)
    for (const m of masses) {
      expect(m.foot).toBe(FOOT); let high = -Infinity
      for (let i = 0; i < s.pos.length; i += 3) if (outside(m.ring as Spot[], s.pos[i], s.pos[i + 2]) < 1.8) high = Math.max(high, s.pos[i + 1] - FOOT)
      expect(high, `${m.high} at ${m.ring[0]}`).toBeGreaterThan(m.high)
    }
  })
  it('has many windows, each with a number of its own', () => {
    const seen = new Set<number>(); for (let i = 0; i < s.feel.length; i += 4) if (s.feel[i + 3] === 6) seen.add(s.tone[(i / 4) * 3 + 2])
    expect(seen.size).toBeGreaterThan(110)
  })
  it('carries a statue, an urn or a shield wherever there is a place for one, and nothing in the air', () => {
    expect(new Set(figures.map((f) => `${f.name} ${f.x.toFixed(2)} ${f.y.toFixed(2)} ${f.z.toFixed(2)}`)).size).toBe(figures.length)
    expect(NICHES).toHaveLength(16)
    for (const f of figures) { expect(f.y - FOOT, f.name).toBeGreaterThan(0.5); expect(f.y - FOOT, f.name).toBeLessThan(EAVES); expect(away(s, f.x, f.y, f.z), `${f.name} at ${f.x.toFixed(1)}, ${f.z.toFixed(1)}`).toBeLessThan(1.2) }
    // Three women, two urns and three women along each gallery, a painter over each of them, the great relief over the portico.
    const on = (f: Figure, u: number) => { const [x, z] = by(u, -10.1); return Math.hypot(f.x - x, f.z - z) < 0.4 }, kinds = NICHES.map((u) => figures.filter((f) => on(f, u)).map((f) => f.name.split('_')[0]).sort().join(' '))
    expect(kinds).toEqual(Array.from({ length: 16 }, (_, i) => (i % 8 === 3 || i % 8 === 4 ? 'shield vase' : 'muse shield')))
    for (const [i, u] of NICHES.entries()) if (i % 8 !== 3 && i % 8 !== 7) { const [a, b] = [u, NICHES[i + 1]].map((q) => figures.find((f) => on(f, q) && !f.name.startsWith('shield'))!.name); expect(a, `${i}`).not.toBe(b) }
    expect(figures.filter((f) => f.name === 'homage').map((f) => Math.round(f.y - FOOT))).toEqual([13])
    expect(figures.filter((f) => f.name === 'corinth')).toHaveLength(6); expect(figures.filter((f) => f.name === 'ionic').length).toBeGreaterThan(28)
  })
  it('keeps people off its stairs and from between its columns', () => {
    for (const u of [-8.5, -5.23, -1.96, 1.96, 5.23, 8.5]) { const [x, z] = by(u, -1.8); expect(museum.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r)).toBe(true) }
    expect(museum.shut!.some((ring) => inside(ring, ...by(-104, -20.3)))).toBe(true)
  })
  it('shows its eaves and the small storey at the heights read from the photographs', () => {
    for (const [u, w, v] of [[80, 3.4, EAVES], [-80, 3.4, EAVES], [80, 1.7, ATTIC]] as const) {
      const [x, z] = by(u, w); expect(away(s, x, FOOT + v, z), `${u}, ${w}, ${v}`).toBeLessThan(0.9)
    }
  })
})
