import { describe, expect, it } from 'vitest'
import { almudena } from '../src/city/almudena'
import { CROWN, FIRST, FRONT, PARAPET, SECOND, STEPS, TOWER } from '../src/city/almudena/plan'
import { COLUMNS, STAIR } from '../src/city/almudena/porch'
import { at, axes, POSTS, SQUARE } from '../src/city/armeria/places'
import { SPOTS } from '../src/city/landmarks'
import { Shape } from '../src/city/shape'
import { shut } from '../src/city/shut'
import type { Thing } from '../src/city/thing'
import { open } from './rays'
import { field, land } from './town'

const pavement = (x: number, z: number) => land.at(x, z) + 0.13, by = (name: string) => almudena.find((t) => t.name === name)!
const built = (t: Thing) => { const s = new Shape(); t.build(s, pavement); return s }
const corners = (s: Shape) => Array.from({ length: s.corners }, (_, i) => [...axes(s.pos[i * 3], s.pos[i * 3 + 2]), s.pos[i * 3 + 1]] as const)
const free = (u: number, w: number, r: number) => almudena.every((t) => t.posts.every((p) => { const [a, b] = axes(p.x, p.z); return Math.hypot(a - u, b - w) > p.r + r }))
const out = STAIR.out + (STAIR.many - 1) * STAIR.deep, aside = STAIR.half + (STAIR.many - 1) * STAIR.aside

describe('the front of the cathedral', () => {
  const front = by('front of the cathedral'), shape = built(front), all = corners(shape)
  it('has taken the place of the model', () => { expect(SPOTS.some((s) => s.name === 'almudena')).toBe(false) })
  it('rises in two porches, a gable and two towers with a cross on each', () => {
    const top = (u: number) => Math.max(...all.filter((c) => Math.abs(c[0] - u) < 0.6).map((c) => c[2]))
    for (const e of [-1, 1]) expect(top(e * TOWER.u)).toBeCloseTo(59.4, 0)
    expect(top(0)).toBeCloseTo(40.2, 0); expect([STEPS, FIRST, SECOND, CROWN, PARAPET]).toEqual([...[STEPS, FIRST, SECOND, CROWN, PARAPET]].sort((a, b) => a - b))
  })
  it('looks the same from the left and from the right, but for its statues', () => {
    const near = (e: number) => all.filter((c) => c[0] * e > 1).length; expect(Math.abs(near(1) - near(-1)) / near(1)).toBeLessThan(0.01)
  })
  it('has steps from the square up to the doors, where wheels stop and nobody is put', () => {
    const closed = shut(front.shut!), x = aside - 0.8
    for (let u = -x; u <= x; u += 0.1) expect(Array.from({ length: 12 }, (_, i) => FRONT - out - 0.1 + i * 0.1).every((w) => free(u, w, 0.1)), `${u}`).toBe(false)
    for (const u of [-12, -4, 0, 7]) { expect(closed(...at(u, FRONT - 2)), `${u}`).toBe(true); expect(closed(...at(u, FRONT - out - 1)), `${u}`).toBe(false) }
    expect(FRONT - out).toBeLessThan(SQUARE.south); for (const [u, w] of POSTS) expect(Math.abs(u) > aside + 0.5 || w < FRONT - out - 0.5, `${u}, ${w}`).toBe(true)
    // The square itself stays free to ride over.
    for (let u = -40; u <= 40; u += 2) expect(field.wall(...at(u, FRONT - out - 1.5)), `${u}`).toBeGreaterThan(1)
  })
  it('has six columns to each porch, evenly set on both sides of the middle', () => { expect(COLUMNS).toHaveLength(6); COLUMNS.forEach((u, i) => expect(u).toBeCloseTo(-COLUMNS[5 - i], 6)) })
  it('has scenes of bronze on its doors, saints in its niches and on its roof', () => {
    const own = front.figures!(pavement); expect(own.filter((f) => f.of === 'bronze').length).toBeGreaterThan(40)
    expect(own.filter((f) => f.of !== 'bronze' && f.y > PARAPET).length).toBe(5)
  })
  it('is closed: nobody sees the sky through it', () => {
    expect(open(shape, at, [[0, 20, 1.8], [-30, 24, 1.8], [22, 30, 1.8]], { u: [-16.5, 18.5], y: [3.4, 26], w: FRONT + 6 })).toEqual([])
  })
  it('is built of whole numbers of corners and no more than it needs', () => { expect(shape.pos.every(Number.isFinite) && shape.nor.every(Number.isFinite)).toBe(true); expect(shape.idx.length / 3).toBeLessThan(90_000) })
})

describe('the wings of the cathedral', () => {
  const shape = built(by('wings of the cathedral')), all = corners(shape)
  it('run along the square on both sides, as high as each other', () => {
    for (const e of [-1, 1]) { const side = all.filter((c) => c[0] * e > 20); const far = Math.max(...side.map((c) => c[0] * e)); expect(far).toBeGreaterThan(66.7); expect(far).toBeLessThan(68); expect(Math.max(...side.map((c) => c[2]))).toBeCloseTo(Math.max(...all.map((c) => c[2])), 1) }
  })
  it('are built of whole numbers of corners and no more than they need', () => { expect(shape.pos.every(Number.isFinite) && shape.nor.every(Number.isFinite)).toBe(true); expect(shape.idx.length / 3).toBeLessThan(60_000) })
})
