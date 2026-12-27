import { beforeAll, describe, expect, it } from 'vitest'
import * as house from '../src/city/cibeles/linares'
import { cibeles } from '../src/city/cibeles'
import type { Figure } from '../src/city/oriente/figures'
import { Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import type { Spot, Thing } from '../src/city/thing'
import marks from '../data/landmarks.json'
import { land } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13
const beside = ([ax, az]: Spot, [bx, bz]: Spot, x: number, z: number) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - t * dx, z - az - t * dz) }
const outside = (ring: Spot[], x: number, z: number) => (inside(ring, x, z) ? 0 : Math.min(...ring.map((p, i) => beside(p, ring[(i + 1) % ring.length], x, z))))
/** name as in data/landmarks.json; reach: how far cornices, bays and railings come over the plot; street: corners along the streets. */
const ALL: { name: string; thing: Thing; foot: number; hull: Spot[]; top: number; reach: number; street: Spot[]; windows: number }[] = [
  { name: 'linares', thing: house.linares, foot: house.FOOT, hull: house.OUTLINE, top: 22.6, reach: 6.5, street: house.HULL.slice(0, 6), windows: 45 },
]
const shapes = new Map<string, Shape>(), figures = new Map<string, Figure[]>()
beforeAll(() => { for (const { name, thing } of ALL) { const s = new Shape(); thing.build(s, ground); shapes.set(name, s); figures.set(name, thing.figures?.(ground) ?? []) } })

describe('the palaces about the Plaza de Cibeles', () => {
  it('are all put up', () => { const all = cibeles(ground); for (const { thing } of ALL) expect(all).toContain(thing) })
  it('stand on their plots, whole, as high as they are', () => {
    for (const { name, foot, hull, top, reach } of ALL) {
      const { pos, nor, idx } = shapes.get(name)!
      let far = 0, high = -Infinity, low = Infinity
      for (let i = 0; i < pos.length; i += 3) { far = Math.max(far, outside(hull, pos[i], pos[i + 2])); high = Math.max(high, pos[i + 1] - foot); low = Math.min(low, pos[i + 1] - foot) }
      expect(pos.every(Number.isFinite) && nor.every(Number.isFinite), name).toBe(true)
      expect(far, name).toBeLessThan(reach); expect(Math.abs(high - top), `${name} ${high}`).toBeLessThan(1.5); expect(low, name).toBeGreaterThan(-7)
      expect(idx.length / 3, name).toBeLessThan(130000)
    }
  })
  it('go down into the ground along the streets', () => {
    for (const { name, street } of ALL) street.slice(1).forEach((b, k) => {
      const { pos } = shapes.get(name)!, a = street[k], along = [0, 0.25, 0.5, 0.75, 1].map((q) => land.at(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q)); let low = Infinity
      for (let i = 0; i < pos.length; i += 3) if (beside(a, b, pos[i], pos[i + 2]) < 1.2) low = Math.min(low, pos[i + 1])
      expect(low, `${name} from ${a}`).toBeLessThan(Math.min(...along))
    })
  })
  it('hide the plain blocks of the records', () => {
    for (const { name, foot } of ALL) for (const mark of (marks as { house?: string; high: number; foot?: number; ring: number[][] }[]).filter((m) => m.house === name)) {
      expect(mark.foot, name).toBe(foot)
      const { pos } = shapes.get(name)!; let high = -Infinity
      for (let i = 0; i < pos.length; i += 3) if (outside(mark.ring as Spot[], pos[i], pos[i + 2]) < 1.8) high = Math.max(high, pos[i + 1] - foot)
      expect(high, `${name} ${mark.high}`).toBeGreaterThan(mark.high)
    }
  })
  it('have many windows, each with a number of its own', () => {
    for (const { name, windows } of ALL) { const { feel, tone } = shapes.get(name)!, seen = new Set<number>(); for (let i = 0; i < feel.length; i += 4) if (feel[i + 3] === 6) seen.add(tone[(i / 4) * 3 + 2]); expect(seen.size, name).toBeGreaterThan(windows) }
  })
  it('carry what is carved on their walls and roofs, none of it in the air or twice in one place', () => {
    for (const { name, foot, hull, top } of ALL) {
      const list = figures.get(name)!, { pos } = shapes.get(name)!
      expect(new Set(list.map((f) => `${f.name} ${f.x.toFixed(2)} ${f.y.toFixed(2)} ${f.z.toFixed(2)}`)).size, name).toBe(list.length)
      for (const f of list) {
        expect(outside(hull, f.x, f.z), `${name} ${f.name}`).toBeLessThan(1.3); expect(f.y - foot, f.name).toBeGreaterThan(2); expect(f.y - foot, f.name).toBeLessThan(top)
        let near = Infinity; for (let i = 0; i < pos.length; i += 3) near = Math.min(near, Math.hypot(pos[i] - f.x, pos[i + 1] - f.y, pos[i + 2] - f.z)); expect(near, `${name} ${f.name} at ${f.x.toFixed(1)}, ${f.z.toFixed(1)}`).toBeLessThan(2.1)
      }
    }
  })
})

describe('the Palacio de Linares', () => {
  const { MIDDLE, RAILING } = house, way = [-Math.sin(MIDDLE.turn), Math.cos(MIDDLE.turn)]
  const named = (name: string) => figures.get('linares')!.filter((f) => f.name === name)
  it('has its arms over the door, a winged woman on either side, all looking at the square', () => {
    const [arms] = named('mantle'), [a] = named('victory_a'), [b] = named('victory_b')
    for (const f of [arms, a, b]) expect(Math.cos(f.turn - MIDDLE.turn)).toBeGreaterThan(0.97)
    expect((arms.x - MIDDLE.x) * way[0] + (arms.z - MIDDLE.z) * way[1]).toBeGreaterThan(MIDDLE.r - 1)
    const right = (f: Figure) => (f.x - arms.x) * Math.cos(MIDDLE.turn) + (f.z - arms.z) * Math.sin(MIDDLE.turn)
    expect(right(a)).toBeCloseTo(-right(b), 1); expect(right(a)).toBeLessThan(-2)
  })
  it('rests its balcony on four pairs of heads, and carries urns along both fronts', () => { expect(named('bracket')).toHaveLength(8); expect(named('urn').length).toBeGreaterThanOrEqual(12) })
  it('has a railing before its doors that nobody rides through', () => {
    const { posts, shut } = house.linares
    for (let i = 0; i + 1 < RAILING.length; i++) for (let t = 0; t < 1; t += 0.05) { const x = RAILING[i][0] + (RAILING[i + 1][0] - RAILING[i][0]) * t, z = RAILING[i][1] + (RAILING[i + 1][1] - RAILING[i][1]) * t; expect(posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3)).toBe(true) }
    expect(inside(shut![0], 870.5, -181)).toBe(true); expect(inside(shut![0], 864, -176)).toBe(false)
  })
  it('has a middle that is round between the two slanted walls', () => {
    const on = (a: number): Spot => { const t = MIDDLE.turn - a; return [MIDDLE.x - Math.sin(t) * MIDDLE.r, MIDDLE.z + Math.cos(t) * MIDDLE.r] }, [, , l, r] = house.HULL
    for (const [a, p] of [[-MIDDLE.half, l], [MIDDLE.half, r]] as const) { const [x, z] = on(a); expect(Math.hypot(x - p[0], z - p[1])).toBeLessThan(0.12) }
  })
})
