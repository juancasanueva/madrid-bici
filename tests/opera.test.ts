import { describe, expect, it } from 'vitest'
import { GREAT, PART } from '../src/city/kits'
import { ABOVE, BELOW, operaFront, POLES } from '../src/city/oriente/opera/front'
import { operaHall, operaRoof, PLAYED } from '../src/city/oriente/opera/hall'
import { bow, CROWN, DARK, drawnIn, EAVES, FIRST, GABLE, HULL, LIVELY, SECOND, STAGE, TERRACE, walls } from '../src/city/oriente/opera/plan'
import { oriente } from '../src/city/oriente'
import { at, own } from '../src/city/oriente/places'
import type { Thing } from '../src/city/thing'
import { LEDGE, paint, Shape, THIN } from '../src/city/shape'
import { land, wall } from './town'
import { KERB } from '../src/city/map'

const flat = () => 0, pavement = (x: number, z: number) => land.at(x, z) + KERB
const parts = [operaFront, operaHall, operaRoof]
const built = (thing: Thing, ground: (x: number, z: number) => number = flat) => { const s = new Shape(); thing.build(s, ground); return s }
/** Its corners in the axes of the garden: u, height, w. */
const corners = (s: Shape) => Array.from({ length: s.corners }, (_, i) => { const [u, w] = own(s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1], w] as const })

describe('the opera', () => {
  it('has five bays between six columns in each storey of its front, the same on both sides of the middle', () => {
    for (const [row, long] of [[BELOW, 32.04], [ABOVE, 35.03]] as const) { expect(row).toHaveLength(6); row.forEach((u, i) => expect(u + row[5 - i], `column ${i}`).toBeCloseTo(long, 1)) }
  })
  it('swings back in its middle, as the garden does before it', () => {
    const [a, m, b] = bow([80, -16], [80, 16], 1.75, [0, 16, 32])
    expect(a).toEqual([80, -16]); expect(m[0]).toBeCloseTo(81.75); expect(b[0]).toBeCloseTo(80)
  })
  it('is higher than the wings in front, and highest over the stage', () => {
    expect([TERRACE, FIRST, EAVES, SECOND, CROWN, STAGE, GABLE]).toEqual([TERRACE, FIRST, EAVES, SECOND, CROWN, STAGE, GABLE].sort((a, b) => a - b))
    const top = (s: Shape) => Math.max(...corners(s).map((p) => p[1]))
    expect(top(built(operaFront))).toBeGreaterThan(SECOND); expect(top(built(operaFront))).toBeLessThan(CROWN + 1); expect(top(built(operaHall))).toBeLessThan(EAVES + 0.5); expect(top(built(operaRoof))).toBeGreaterThan(GABLE)
  })
  it('has walls that look outwards, their mouldings meeting at the corners', () => {
    const ring = drawnIn(0)
    ring.forEach((w, i) => { const mu = (w.left[0] + w.right[0]) / 2, mw = (w.left[1] + w.right[1]) / 2, turn = w.turn - 0.0912; expect(-Math.sin(turn) * (mu - 140) + Math.cos(turn) * mw, `wall ${i}`).toBeGreaterThan(0); expect(w.r).toBeCloseTo(ring[(i + 1) % ring.length].l); expect(w.r).toBeGreaterThan(0) })
    expect(walls([[0, 0], [0, 5], [5, 5]])[0].r).toBeCloseTo(1)
  })
  it('stands inside the outline the city keeps for it, but for cornices, steps and flags', () => {
    for (const thing of parts) for (const [u, , w] of corners(built(thing))) { expect(u, thing.name).toBeGreaterThan(78.4); expect(u, thing.name).toBeLessThan(193.6); expect(Math.abs(w), thing.name).toBeLessThan(37) }
  })
  it('reaches the ground on every side, though the streets round it lie lower to the north and east', () => {
    const y = pavement(...at(78, 0)), list = corners(built(operaHall, pavement))
    for (const [i, w] of drawnIn(0).entries()) if (i) for (const t of [0.2, 0.5, 0.8]) {
      const u = w.left[0] + (w.right[0] - w.left[0]) * t, v = w.left[1] + (w.right[1] - w.left[1]) * t, low = Math.min(...list.filter((p) => Math.hypot(p[0] - u, p[2] - v) < 9).map((p) => p[1]))
      expect(low, `wall ${i} at ${t}`).toBeLessThan(pavement(...at(u, v)) + 0.1)
      expect(low).toBeGreaterThan(y - 4)
    }
  })
  it('is closed on both sides, from the arcade to the wings and from the pavement up: nobody looks into the empty house', () => {
    const y = pavement(...at(78, 0)), tris: (readonly [number, number, number])[][] = []
    for (const s of [built(operaFront, pavement), built(operaHall, pavement)]) { const c = corners(s); for (let i = 0; i < s.idx.length; i += 3) { const t = [c[s.idx[i]], c[s.idx[i + 1]], c[s.idx[i + 2]]]; if (Math.max(...t.map((p) => p[0])) > 80 && Math.min(...t.map((p) => p[0])) < 104) tris.push(t) } }
    /** How far from the middle line one looking straight at the wall meets something first. */
    const met = (side: number, u: number, v: number) => {
      let far = 0
      for (const [a, b, c] of tris) {
        const area = (p: readonly number[], q: readonly number[], x: number, z: number) => (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]), d = area(a, b, c[0], c[1])
        if (Math.abs(d) < 1e-6) continue
        const [k, l, m] = [area(b, c, u, v) / d, area(c, a, u, v) / d, area(a, b, u, v) / d]
        if (k >= -1e-6 && l >= -1e-6 && m >= -1e-6) far = Math.max(far, side * (k * a[2] + l * b[2] + m * c[2]))
      }
      return far
    }
    const open: string[] = []
    for (const side of [-1, 1]) for (let u = 81.6; u < 103; u += 0.41) for (let v = y - 0.3; v < y + (u < 87.6 ? TERRACE - 0.2 : 18); v += 0.63) if (met(side, u, v) < 14.5) open.push(`${side < 0 ? 'north' : 'south'} ${u.toFixed(1)} ${(v - y).toFixed(1)}`)
    expect(open).toEqual([])
  })
  it('is a wall to those who walk and ride', () => {
    for (const [u, w] of [[84, 0], [92, -17], [92, 17], [120, -20], [120, 20], [185, 0], [150, 30]]) expect(wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[77.5, 0], [77.5, 12]]) expect(wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('gets no bays from Blender', () => { expect(GREAT[PART.opera][0].bays).toEqual([]) })
  it('is lit from its ledges in the evening, the gable cold and white', () => {
    const marks = (s: Shape) => Array.from({ length: s.corners }, (_, i) => [s.feel[i * 4], s.feel[i * 4 + 3] % THIN] as const).filter(([, kind]) => kind >= LEDGE).map(([high]) => high)
    const front = marks(built(operaFront)), roof = marks(built(operaRoof))
    expect(front.length).toBeGreaterThan(1000); expect(Math.min(...front)).toBeGreaterThan(0); expect(Math.max(...front)).toBeLessThan(12)
    expect(Math.max(...roof)).toBeLessThan(0)
  })
  it('flies three flags and plays three operas', () => { expect(POLES).toHaveLength(3); expect(PLAYED.map((p) => p.name)).toEqual(['CARMEN', 'AIDA', 'TOSCA']) })
  it('is made of proper corners, and not too many', () => {
    let all = 0
    for (const thing of parts) { const s = built(thing); all += s.idx.length / 3; for (const list of [s.pos, s.nor, s.tone, s.feel]) expect(list.every(Number.isFinite), thing.name).toBe(true); expect(s.idx.every((i) => i < s.corners), thing.name).toBe(true) }
    expect(all).toBeLessThan(90000)
  })
})

describe('faces', () => {
  it('that are seen from both sides are there once, or they would fight over which is seen', () => {
    const square: [number, number, number][] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], cloth = paint([1, 1, 1], 'cloth')
    const one = new Shape().flat(square, cloth), two = new Shape().flat(square, cloth, true)
    expect(two.idx).toEqual(one.idx); expect(two.corners).toBe(4)
    expect(two.feel[3]).toBe(one.feel[3] + THIN)
  })
  it('are not two in one place anywhere in the square, but for the ends of mouldings that touch', () => {
    for (const thing of oriente) {
      const s = built(thing), seen = new Set<string>(), at = (i: number) => [0, 1, 2].map((k) => s.pos[i * 3 + k])
      let twice = 0
      for (let i = 0; i < s.idx.length; i += 3) {
        const [a, b, c] = [s.idx[i], s.idx[i + 1], s.idx[i + 2]].map(at), [p, q] = [b, c].map((o) => o.map((v, k) => v - a[k]))
        if (Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]) < 0.04) continue
        const key = [a, b, c].map((v) => v.map((x) => x.toFixed(3)).join(' ')).sort().join('|')
        if (seen.has(key)) twice++
        seen.add(key)
      }
      expect(twice, thing.name).toBe(0)
    }
  })
  it('of the terrace look up', () => {
    const s = built(operaFront), floor = Array.from({ length: s.corners }, (_, i) => i).filter((i) => Math.abs(s.pos[i * 3 + 1] - TERRACE - 0.03) < 1e-3 && Math.abs(s.nor[i * 3 + 1]) > 0.99)
    expect(floor.length).toBeGreaterThan(20); expect(floor.every((i) => s.nor[i * 3 + 1] > 0)).toBe(true)
  })
})

describe('the panes of the opera', () => {
  // As the shader in stone.ts reads a pane's own number: a curtain, a blind, a lamp by day and in the evening.
  const part = (x: number) => x - Math.floor(x), told = (own: number) => ({ curtain: own <= 0.62, blind: part(own * 113.3) >= 0.62, day: part(own * 57.9) >= 0.88, evening: part(own * 57.9) >= 0.62 })
  it('show a dark room, or one that is lit in the evening only', () => {
    for (const near of [-0.0004, 0, 0.0004]) {
      expect(told(DARK + near)).toEqual({ curtain: false, blind: false, day: false, evening: false })
      expect(told(LIVELY + near)).toEqual({ curtain: false, blind: false, day: false, evening: true })
    }
  })
})
