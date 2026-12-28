import { describe, expect, it } from 'vitest'
import { almudena } from '../src/city/almudena'
import { CROSS } from '../src/city/almudena/body'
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
    const own = front.figures!(pavement); expect(own.filter((f) => f.of === 'umber').length).toBeGreaterThan(40)
    // From left to right as the square sees them, which is from east to west: Isidore, his wife, the Virgin over the middle, Teresa and King Ferdinand.
    expect(own.filter((f) => f.of === 'weathered' && f.y > PARAPET).sort((a, b) => b.x - a.x).map((f) => f.name)).toEqual(['isidro', 'cabeza', 'virgin', 'teresa', 'king_a'])
    expect(own.filter((f) => f.name === 'angel')).toHaveLength(2); expect(own.filter((f) => f.name === 'scribe' || f.name === 'john')).toHaveLength(4)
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
  it('keep Peter with his keys and Paul with his sword in their pavilions', () => {
    const saints = by('wings of the cathedral').figures!(pavement).filter((f) => f.of === 'bronze').map((f) => [f.name, Math.round(axes(f.x, f.z)[0])]); expect(saints).toHaveLength(2)
    for (const [name, u] of [['paul', -61], ['peter', 61]] as const) expect(Math.abs((saints.find((f) => f[0] === name)?.[1] as number) - u), name).toBeLessThanOrEqual(1)
  })
  it('are closed: nobody sees the sky through them', () => {
    expect(open(shape, at, [[40, 20, 1.8], [30, 38, 1.8]], { u: [21, 53], y: [0.5, 16], w: 59 })).toEqual([]); expect(open(shape, at, [[-40, 20, 1.8], [-28, 38, 1.8]], { u: [-53, -21], y: [0.5, 16], w: 59 })).toEqual([])
    for (const e of [-1, 1]) expect(open(shape, at, [[e * 61, 20, 1.8], [e * 50, 30, 1.8]], { u: [e * 60.75 - 4.25, e * 60.75 + 4.25], y: [0.5, 17], w: 54 }), `${e}`).toEqual([])
  })
  it('are built of whole numbers of corners and no more than they need', () => { expect(shape.pos.every(Number.isFinite) && shape.nor.every(Number.isFinite)).toBe(true); expect(shape.idx.length / 3).toBeLessThan(60_000) })
})

describe('the nave and the dome', () => {
  const nave = built(by('nave of the cathedral')), dome = built(by('dome of the cathedral')), body = corners(nave), round = corners(dome)
  // The same axes for one who looks from the street in the east.
  const street = (u: number, w: number) => at(-w, CROSS.w + u)
  it('rise as high as they do in the land register and the photographs', () => {
    expect(Math.max(...round.map((c) => c[2]))).toBeCloseTo(74.9, 0); const near = round.filter((c) => c[2] > 48.2 && c[2] < 51).map((c) => Math.hypot(c[0], c[1] - CROSS.w)); expect(Math.max(...near)).toBeGreaterThan(9.9); expect(Math.max(...near)).toBeLessThan(12.4)
    expect(Math.max(...body.filter((c) => Math.abs(c[0]) < 1 && c[1] > 57 && c[1] < 98).map((c) => c[2]))).toBeCloseTo(32, 0)
  })
  it('are closed: nobody sees the sky through nave, gate, drum or dome', () => {
    expect(open(nave, at, [[-30, 60, 24]], { u: [-6, 6], y: [16, 26], w: 70 })).toEqual([]); expect(open(dome, at, [[0, 40, 45], [30, 60, 40]], { u: [-6.5, 6.5], y: [37.6, 53], w: CROSS.w })).toEqual([])
    expect(open(nave, street, [[0, -70, 1.8], [8, -66, 1.8], [-8, -80, 1.8]], { u: [-6.5, 6.5], y: [0.3, 31], w: -28 })).toEqual([]); expect(open(dome, street, [[0, -100, 2], [10, -60, 30]], { u: [-6.5, 6.5], y: [38, 52], w: 0 })).toEqual([])
  })
  it('keep all but the gate and the chapels off the street: nothing reaches into the square', () => { expect(Math.min(...body.map((c) => c[1]))).toBeGreaterThan(FRONT + 4) })
  it('carry twelve apostles of bronze on the balustrade under the dome', () => { const own = by('dome of the cathedral').figures!(pavement); expect(own).toHaveLength(12); expect(own.every((f) => f.of === 'bronze' && f.y > 37 && f.y < 39)).toBe(true); expect(own.filter((f) => f.name === 'peter')).toHaveLength(1); expect(own.some((f) => f.name.startsWith('king'))).toBe(false) })
  it('are built of whole numbers of corners and no more than they need', () => { for (const s of [nave, dome]) { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(45_000) } })
})
