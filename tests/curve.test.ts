import { describe, expect, it } from 'vitest'
import { basins, BASINS } from '../src/city/oriente/basins'
import { benches } from '../src/city/oriente/benches'
import { circles, curve, FLOWERS, NORTH, pansies, posts, RINGS, SOUTH, type Plot } from '../src/city/oriente/curve'
import { garden } from '../src/city/oriente/garden'
import { kings } from '../src/city/oriente/kings'
import { lamps } from '../src/city/oriente/lamps'
import { monument } from '../src/city/oriente/monument'
import { own } from '../src/city/oriente/places'
import { LIFTS, RAMPS, STAIRS, ways } from '../src/city/oriente/ways'
import { Shape } from '../src/city/shape'
import type { Post, Spot, Thing } from '../src/city/thing'

const flat = () => 0
const local = (posts: Post[]) => posts.map((p) => { const [u, w] = own(p.x, p.z); return { u, w, r: p.r } })
const inside = ([u, w]: Spot, ring: Spot[]) => ring.reduce((odd, [a, b], i) => { const [c, d] = ring[(i + 1) % ring.length]; return b > w !== d > w && u < ((c - a) * (w - b)) / (d - b) + a ? !odd : odd }, false)
const beds: Plot[] = [...NORTH, ...FLOWERS, ...SOUTH]
/** Whether a place lies on a bed of the curve, with so much around it. */
const onBed = (u: number, w: number, more = 0) => beds.some(([a, b, t]) => Math.abs((u - a) * Math.cos(t) + (w - b) * Math.sin(t)) < 1.95 + more && Math.abs((w - b) * Math.cos(t) - (u - a) * Math.sin(t)) < 1.32 + more)

describe('the curve before the opera', () => {
  it('has stone posts at the ends of the rows and between the beds, on no bed', () => {
    for (const row of [NORTH, FLOWERS, SOUTH]) {
      const list = posts(row)
      expect(list).toHaveLength(7)
      for (const [u, w] of list) expect(onBed(u, w, 0.2), `${u.toFixed(1)}, ${w.toFixed(1)}`).toBe(false)
    }
  })
  it('leaves two ways into the garden between the rows', () => {
    const all = local(curve.posts).filter((p) => p.u > 50 && p.u < 56)
    for (const side of [1, -1]) {
      const middle = Math.max(...all.filter((p) => p.w * side < 16).map((p) => p.w * side + p.r)), next = Math.min(...all.filter((p) => p.w * side > 16).map((p) => p.w * side - p.r))
      expect(next - middle, `${side}: ${middle.toFixed(1)} to ${next.toFixed(1)}`).toBeGreaterThan(2.5)
    }
  })
  it('fills the beds of box with rings that keep apart', () => {
    for (const edge of RINGS) {
      const list = circles(edge)
      expect(list.length).toBeGreaterThan(1)
      list.forEach(([u, w, r], i) => { expect(inside([u, w], edge)).toBe(true); for (const [a, b, c] of list.slice(0, i)) expect(Math.hypot(a - u, b - w)).toBeGreaterThan(r + c + 0.5) })
    }
  })
  it('grows flowers on the beds and nowhere else, as many as asked for', () => {
    const s = new Shape()
    pansies(50).build(s, flat)
    for (let i = 0; i < s.pos.length; i += 3) { const [u, w] = own(s.pos[i], s.pos[i + 2]); if (!onBed(u, w, 0.15)) expect.fail(`a flower at ${u.toFixed(1)}, ${w.toFixed(1)}`) }
    const more = new Shape()
    pansies(100).build(more, flat)
    expect(more.corners).toBe(s.corners * 2)
  })
})

describe('the ways down under the Plaza de Oriente', () => {
  it('cuts holes whose corners all point outwards', () => {
    expect(ways.holes).toHaveLength(RAMPS.length * 3 + STAIRS.length)
    for (const hole of ways.holes) {
      const turns = hole.map((p, i) => { const q = hole[(i + 1) % hole.length], r = hole[(i + 2) % hole.length]; return Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0])) })
      expect(new Set(turns).size, JSON.stringify(hole)).toBe(1)
    }
  })
  it('lets nobody ride into them', () => {
    for (const hole of ways.holes) hole.forEach(([x, z], i) => {
      const [a, b] = hole[(i + 1) % hole.length], m: Spot = [(x + a) / 2, (z + b) / 2]
      // Where two pieces of a ramp meet there is no edge to fall over.
      if (ways.holes.some((other) => other !== hole && other.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.01) && other.some((p) => Math.hypot(p[0] - a, p[1] - b) < 0.01))) return
      expect(ways.posts.some((p) => Math.hypot(p.x - m[0], p.z - m[1]) < p.r + 0.4), `${m}`).toBe(true)
    })
  })
  it('keeps the lifts beside the ramps', () => {
    for (const [u, w] of LIFTS) for (const { left, right } of RAMPS) for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; expect(inside([u + Math.cos(a) * 1.75, w + Math.sin(a) * 1.75], [...left, ...right.slice().reverse()]), `${u}, ${w}`).toBe(false) }
  })
})

describe('what stands in the Plaza de Oriente', () => {
  const things: Record<string, Thing[]> = { garden, monument: [monument], kings: [kings], basins: [basins], benches: [benches], lamps, curve: [curve], ways: [ways] }
  it('stands on nothing else, save the kings, who stand in a hedge', () => {
    const names = Object.keys(things), at = names.map((n) => things[n].flatMap((t) => t.posts)), hits: string[] = []
    for (let i = 0; i < names.length; i++) for (let j = 0; j < i; j++) if (names[i] !== 'kings') for (const p of at[i]) for (const q of at[j]) if (Math.hypot(p.x - q.x, p.z - q.z) < (p.r + q.r) * 0.72) hits.push(`${names[i]} on ${names[j]} at ${own(p.x, p.z).map((v) => v.toFixed(1))}`)
    expect([...new Set(hits)]).toEqual([])
  })
  it('has a lamp over every lantern and seats on every bench', () => {
    for (const thing of lamps) expect(thing.lamps.length).toBe(thing.posts.length)
    for (const s of benches.seats!(flat)) { expect(s.high).toBeGreaterThan(0.35); expect(s.high).toBeLessThan(0.55) }
  })
  it('lets water fall in two small basins', () => { expect(BASINS).toHaveLength(2); expect(basins.jets!(flat).length).toBeGreaterThanOrEqual(2) })
  it('is made of proper corners, and not of too many', () => {
    let sum = 0
    for (const [name, list] of Object.entries(things)) for (const thing of list) { const s = new Shape(); thing.build(s, flat); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite), name).toBe(true); if (name !== 'monument' && name !== 'kings') sum += s.corners }
    expect(sum).toBeLessThan(420000)
  })
})
