import { beforeAll, describe, expect, it } from 'vitest'
import * as mines from '../src/city/espana/houses/asturiana'
import * as gallardo from '../src/city/espana/houses/gallardo'
import * as hotel from '../src/city/espana/houses/hotel'
import { houses } from '../src/city/espana/houses'
import { round, street } from '../src/city/espana/houses/plan'
import * as teresa from '../src/city/espana/houses/teresa'
import { Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import type { Spot, Thing } from '../src/city/thing'
import marks from '../data/landmarks.json'
import { land } from './town'

const built = (thing: Thing) => { const s = new Shape(); thing.build(s, (x, z) => land.at(x, z) + 0.13); return s }
const beside = ([ax, az]: Spot, [bx, bz]: Spot, x: number, z: number) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - t * dx, z - az - t * dz) }
/** How far a place lies outside a ring, nothing within. */
const outside = (ring: Spot[], x: number, z: number) => (inside(ring, x, z) ? 0 : Math.min(...ring.map((p, i) => beside(p, ring[(i + 1) % ring.length], x, z))))
const ALL: { name: string; thing: Thing; foot: number; rings: Spot[][]; top: number; out?: number }[] = [
  { name: 'asturiana', thing: mines.asturiana, foot: mines.FOOT, rings: [mines.HULL, [[-847.9, -429.3], [-809.4, -452.8], [-820.7, -471.2]]], top: 37, out: 4.3 },
  { name: 'gallardo', thing: gallardo.gallardo, foot: gallardo.FOOT, rings: [gallardo.HULL], top: 37 },
  { name: 'teresa', thing: teresa.teresa, foot: teresa.FOOT, rings: [teresa.CHURCH, teresa.CONVENT, [[-1041, -503.2], [-1045.5, -506.7], [-1061.6, -485.1], [-1057.1, -481.9]]], top: 31 },
  { name: 'hotel', thing: hotel.hotel, foot: hotel.FOOT, rings: [hotel.HULL], top: 55 },
]
const shapes = new Map<string, Shape>()
beforeAll(() => { for (const { name, thing } of ALL) shapes.set(name, built(thing)) })

describe('the houses about the Plaza de España', () => {
  it('are all put up', () => { expect(houses).toEqual(ALL.map((h) => h.thing)) })
  it('stand on their plots, whole, as high as they are', () => {
    for (const { name, foot, rings, top, out = 2.6 } of ALL) {
      const { pos, nor, idx } = shapes.get(name)!
      let far = 0, high = -Infinity, low = Infinity
      for (let i = 0; i < pos.length; i += 3) { far = Math.max(far, Math.min(...rings.map((r) => outside(r, pos[i], pos[i + 2])))); high = Math.max(high, pos[i + 1] - foot); low = Math.min(low, pos[i + 1] - foot) }
      expect(pos.every(Number.isFinite) && nor.every(Number.isFinite), name).toBe(true)
      expect(far, name).toBeLessThan(out); expect(Math.abs(high - top), `${name} ${high}`).toBeLessThan(1.5); expect(low, name).toBeGreaterThan(-7)
      expect(idx.length / 3, name).toBeLessThan(100000); expect(Math.max(...idx.slice(0, 1000)), name).toBeLessThan(pos.length / 3)
    }
  })
  it('go down into the ground along the streets', () => {
    for (const [name, line] of [['asturiana', mines.HULL.slice(0, 6)], ['gallardo', gallardo.HULL.slice(0, 4)], ['teresa', [teresa.CHURCH[0], ...teresa.CONVENT.slice(0, 6)]], ['hotel', hotel.HULL.slice(0, 2)]] as [string, Spot[]][]) {
      const { pos } = shapes.get(name)!
      line.slice(1).forEach((b, k) => {
        const a = line[k], along = [0, 0.25, 0.5, 0.75, 1].map((q) => land.at(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q)); let low = Infinity
        for (let i = 0; i < pos.length; i += 3) if (beside(a, b, pos[i], pos[i + 2]) < 1.2) low = Math.min(low, pos[i + 1])
        expect(low, `${name} from ${a}`).toBeLessThan(Math.min(...along))
      })
    }
  })
  it('hide the plain blocks of the records: none is higher than what is built over it', () => {
    for (const { name, foot } of ALL) for (const mark of (marks as { house?: string; high: number; foot?: number; ring: number[][] }[]).filter((m) => m.house === name)) {
      expect(mark.foot, name).toBe(foot)
      const { pos } = shapes.get(name)!, x = mark.ring.reduce((s, p) => s + p[0], 0) / mark.ring.length, z = mark.ring.reduce((s, p) => s + p[1], 0) / mark.ring.length
      let high = -Infinity; for (let i = 0; i < pos.length; i += 3) if (outside(mark.ring as Spot[], pos[i], pos[i + 2]) < 1.8) high = Math.max(high, pos[i + 1] - foot)
      expect(high, `${name} ${mark.high} at ${x.toFixed(0)}, ${z.toFixed(0)}`).toBeGreaterThan(mark.high)
    }
  })
  it('have a window in every bay, each with a number of its own', () => {
    for (const [name, least] of [['asturiana', 60], ['gallardo', 80], ['teresa', 60], ['hotel', 300]] as const) {
      const { feel, tone } = shapes.get(name)!, seen = new Set<number>()
      for (let i = 0; i < feel.length; i += 4) if (feel[i + 3] === 6) seen.add(tone[(i / 4) * 3 + 2])
      expect(seen.size, name).toBeGreaterThan(least)
    }
  })
  it('have their towers square on the corner, and shut against the wings', () => {
    for (const [name, all, [a, b], tower, foot] of [['asturiana', street(mines.HULL, true), [1, 3], mines.TOWER, mines.FOOT], ['gallardo', street(gallardo.HULL, true), [0, 2], gallardo.TOWER, gallardo.FOOT]] as const) {
      expect(Math.abs(tower.turn - (all[a].turn + all[b].turn) / 2) % (Math.PI / 4), name).toBeLessThan(0.05)
      // Something of the tower stands behind the end of either wing, from the street up to the roof.
      const { pos } = shapes.get(name)!
      for (const end of [all[a].right, all[b].left]) for (const v of [3, 8, 12]) {
        let near = Infinity
        for (const side of round(tower.x, tower.z, tower.r, 8, tower.turn)) near = Math.min(near, beside(side.left, side.right, ...end))
        expect(near, `${name} ${v}`).toBeLessThan(1.6)
        expect(pos.some((y, i) => i % 3 === 1 && y > foot + v && Math.hypot(pos[i - 1] - end[0], pos[i + 1] - end[1]) < 2.4)).toBe(true)
      }
    }
  })
  it('keep clear of the towers: no bay lies under one', () => {
    for (const [all, fronts, tower] of [[street(mines.HULL, true), mines.FRONTS.map((f) => ({ wall: f.wall, bays: f.bays })), mines.TOWER], [street(gallardo.HULL, true), gallardo.FRONTS, gallardo.TOWER]] as const) for (const f of fronts) for (const b of f.bays) {
      const w = all[f.wall], d = [b.from, b.to].map((u) => Math.hypot(w.left[0] + Math.cos(w.turn) * u - tower.x, w.left[1] + Math.sin(w.turn) * u - tower.z))
      expect(b.to).toBeLessThanOrEqual(w.long); expect(Math.min(...d), `${f.wall} ${b.from}`).toBeGreaterThan(tower.r - 0.4)
    }
  })
})

describe('a tower with many sides', () => {
  it('has them in a row from left to right, the first looking where it is told', () => {
    const sides = round(10, 20, 4, 8, 0.3)
    expect(sides).toHaveLength(8); expect(sides[0].turn).toBeCloseTo(0.3, 9)
    sides.forEach((w, i) => {
      const next = sides[(i + 1) % 8], mid = [(w.left[0] + w.right[0]) / 2 - 10, (w.left[1] + w.right[1]) / 2 - 20]
      expect(Math.hypot(w.right[0] - next.left[0], w.right[1] - next.left[1])).toBeLessThan(1e-9); expect(Math.hypot(...mid)).toBeCloseTo(4, 9)
      // It looks away from the middle.
      expect(-Math.sin(w.turn) * mid[0] + Math.cos(w.turn) * mid[1]).toBeCloseTo(4, 9); expect(w.l).toBeCloseTo(Math.tan(Math.PI / 8), 9)
    })
  })
})
