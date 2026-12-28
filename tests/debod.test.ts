import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { debod } from '../src/city/debod'
import { PAIR } from '../src/city/debod/gates'
import { at, axes, BASIN, CAUSEWAY, EDGE, HIGH, LEVEL, ORIGIN, POOL, TERRACE } from '../src/city/debod/places'
import { BODY, CHAPEL, COLUMNS, HALL } from '../src/city/debod/temple'
import { Floor } from '../src/city/floor'
import { SPOTS } from '../src/city/landmarks'
import { Shape } from '../src/city/shape'
import type { Thing } from '../src/city/thing'
import { things } from '../src/city/models'
import { pack } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), WATER = 6, SAND = 5, SLABS = 2, GRASS = 4
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }
const high = (u: number, w: number) => floor.at(...at(u, w)), pavement = (x: number, z: number) => floor.at(x, z)
const by = (name: string) => debod.find((t) => t.name === name)!, built = (t: Thing) => { const s = new Shape(); t.build(s, pavement); return s }
/** Corners in the axes of the temple, metres over the square. */
const corners = (s: Shape) => Array.from({ length: s.corners }, (_, i) => [...axes(s.pos[i * 3], s.pos[i * 3 + 2]), s.pos[i * 3 + 1] - LEVEL] as const)
const span = (list: (readonly number[])[], k: number) => [Math.min(...list.map((p) => p[k])), Math.max(...list.map((p) => p[k]))]
/** How far a wheel stays from the posts of all that stands here. */
const free = (u: number, w: number) => Math.min(...debod.flatMap((t) => t.posts).map((p) => { const [a, b] = axes(p.x, p.z); return Math.hypot(a - u, b - w) - p.r }))

describe('the axes of the temple', () => {
  it('run from its door to the gates, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[5, 30], [-14, -25]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // The gates of the street map stand on the line before the door.
    for (const [x, z] of [[-1251.05, -679.3], [-1231.1, -683.6]] as const) expect(Math.abs(axes(x, z)[0])).toBeLessThan(0.6)
  })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/debod.py', 'utf8')
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, LEVEL, ...Object.values(HIGH), ...[CAUSEWAY, TERRACE, POOL.outer, EDGE].flat(2)]) expect(py, `${n}`).toContain(String(n))
  })
})

describe('the ground of the temple hill', () => {
  it('lies level all about the pools', () => {
    for (const [u, w] of [[-20, -20], [22, -20], [-24, 40], [26, 40], [-26, 70], [0, 84], [12, 95], [-15, 92], [0, -34], [15, -60], [-17, -60], [0, -84]] as const) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(LEVEL, 1)
  })
  it('has the causeway over the water, the terrace of the temple over the causeway, and between them the way in', () => {
    for (const [u, w] of [[0, 12], [0, 40], [-5, 50], [6, 61]] as const) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(LEVEL + HIGH.causeway, 2)
    for (const [u, w] of [[0, 2.5], [12, 3], [-13, 3], [10, -20], [-10, -20], [0, -23]] as const) expect(high(u, w), `${u}, ${w}`).toBeCloseTo(LEVEL + HIGH.terrace, 2)
    for (const u of [-12, 12]) expect(high(u, 6.8), `${u}`).toBeCloseTo(LEVEL, 1)
  })
  it('is wet where the pools are: about the causeway and in the basin behind the temple', () => {
    for (const [u, w] of [[0, 70], [14, 40], [-14, 40], [0, -60], [6, -45]] as const) { expect(tag(u, w), `${u}, ${w}`).toBe(WATER); expect(high(u, w)).toBeCloseTo(LEVEL + HIGH.water, 1) }
    expect(tag(0, 20)).not.toBe(WATER); expect(BASIN.spout).toHaveLength(2)
  })
  it('is laid with slabs before and behind, with sand beside the pool, and green beyond', () => {
    for (const [u, w] of [[0, 90], [10, 95], [0, -84], [0, 20], [12, 2]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SLABS)
    for (const [u, w] of [[24, 40], [-22, 40], [25, 20]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SAND)
    for (const [u, w] of [[48, 40], [-42, 50]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(GRASS)
  })
  it('stands in a wood that leaves the ground before the temple open, and nothing of the lists stands there', () => {
    const near = town.trees.map(([x, z]) => [...axes(x, z)]).filter(([u, w]) => Math.abs(u) < 75 && w > -95 && w < 110)
    expect(near.length).toBeGreaterThan(110)
    for (const [u, w] of near) expect(Math.abs(u) < 19 && w > -78 && w < 98, `${u}, ${w}`).toBe(false)
    for (const [x, z] of [...town.lamps, ...town.benches] as unknown as number[][]) { const [u, w] = axes(x, z); expect(Math.abs(u) < 20 && w > -85 && w < 98, `${u}, ${w}`).toBe(false) }
    expect(town.ponds.some((p) => p.some(([x, z]) => { const [u, w] = axes(x, z); return Math.abs(u) < 25 && w > -90 && w < 90 }))).toBe(false)
  })
  it('has walls where the temple stands, and nowhere before it', () => { expect(field.wall(...at(0, -10))).toBeLessThan(-3); expect(field.wall(...at(0, 6.8))).toBeGreaterThan(5); expect(field.wall(...at(0, 40))).toBeGreaterThan(15) })
})

describe('the temple', () => {
  const s = built(by('debod')), all = corners(s), foot = HIGH.terrace
  it('takes the place of the old model', () => { expect(things(pack('models/landmarks.bin.gz')).has('debod')).toBe(false); expect(SPOTS.some((p) => p.name === 'debod')).toBe(false); expect(debod.map((t) => t.name).slice(0, 2)).toEqual(['debod', 'debod gates']) })
  it('is a long house with leaning walls and a hollow cornice, and the lower chapel at its side', () => {
    const house = all.filter(([u]) => u > CHAPEL.east + 0.5), [u0, u1] = span(house.filter(([, , y]) => y < foot + 1), 0), [w0, w1] = span(house, 1), [, top] = span(house, 2)
    expect(u1).toBeCloseTo(BODY.half, 0); expect(u0).toBeGreaterThan(-BODY.half - 0.5); expect(w1 - w0).toBeGreaterThan(BODY.deep); expect(w1 - w0).toBeLessThan(BODY.deep + 0.6); expect(top).toBeCloseTo(foot + BODY.wall + BODY.crown, 0)
    // Under the roll the walls stand further in than at their foot.
    const under = span(house.filter(([, , y]) => Math.abs(y - foot - BODY.wall + 0.1) < 0.2), 0); expect(under[1]).toBeLessThan(u1 - 0.12)
    const chapel = all.filter(([u]) => u < CHAPEL.east - 1); expect(span(chapel, 2)[1]).toBeLessThan(foot + 4.7); expect(span(chapel, 0)[0]).toBeCloseTo(CHAPEL.west, 0)
  })
  it('has four columns with capitals between low screens, and a door in the middle through which one sees the hall', () => {
    for (const c of COLUMNS) for (const e of [-1, 1]) { const near = all.filter(([u, w]) => Math.hypot(u - e * c, w + 0.5) < 0.76); expect(near.some(([, , y]) => Math.abs(y - foot - 4.9) < 0.12), `${e * c}`).toBe(true) }
    expect(all.filter(([u, w, y]) => Math.abs(u) < HALL.door - 0.1 && w > -0.9 && w < 0.1 && y > foot + 0.2 && y < foot + 3)).toHaveLength(0)
    expect(all.some(([u, w, y]) => Math.abs(u) > 2 && Math.abs(w - HALL.back) < 0.1 && y > foot + 2.6 && y < foot + 4)).toBe(true)
  })
  it('is closed with clear glass between the columns and lit from within', () => {
    const panes = by('debod').build(new Shape(), pavement) as number[][][]; expect(panes).toHaveLength(5)
    for (const p of panes) for (const [x, , z] of p) expect(axes(x, z)[1]).toBeCloseTo(HALL.glass, 2)
    expect(by('debod').lamps.some((l) => { const [u, w] = axes(l.x, l.z); return Math.abs(u) < HALL.half && w < HALL.glass && w > HALL.back })).toBe(true)
  })
  it('is made of numbers and of no more faces than it needs', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite) && s.tone.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(60_000) })
})

describe('the gates on the causeway', () => {
  const s = built(by('debod gates')), all = corners(s)
  it('stand on the causeway, high as three people, wide enough to walk through', () => {
    for (const g of PAIR) {
      const own = all.filter(([, w]) => Math.abs(w - g.w) < 4), [low, top] = span(own, 2); expect(low, `${g.w}`).toBeCloseTo(HIGH.causeway, 1); expect(top).toBeGreaterThan(HIGH.causeway + 5.3); expect(top).toBeLessThan(HIGH.causeway + 6.9)
      expect(own.filter(([u, , y]) => Math.abs(u) < g.open - 0.12 && y < HIGH.causeway + g.beam - 0.6)).toHaveLength(0)
      for (let w = g.w - 4; w <= g.w + 4; w += 0.5) expect(free(0, w), `${w}`).toBeGreaterThan(0.2)
      for (const e of [-1, 1]) expect(free(e * (g.half + g.open) / 2, g.w)).toBeLessThan(0)
    }
  })
  it('are not of one height: the cornice of the inner one is broken', () => {
    const [outer, inner] = PAIR.map((g) => { const own = all.filter(([, w]) => Math.abs(w - g.w) < 4); return (from: number, to: number) => span(own.filter(([u]) => u > from && u < to), 2)[1] })
    expect(outer(-2, -1) - outer(1, 2)).toBeLessThan(0.2); expect(inner(-2, -1) - inner(1, 2)).toBeGreaterThan(0.25)
  })
  it('have a slab that closes over the cornice all around', () => {
    const g = PAIR[0], own = all.filter(([, w, y]) => Math.abs(w - g.w) < 4 && y > HIGH.causeway + g.roll + 0.8), hollow = all.filter(([, w, y]) => Math.abs(w - g.w) < 4 && y > HIGH.causeway + g.roll + 0.3 && y <= HIGH.causeway + g.roll + 0.8)
    expect(span(own, 0)[0]).toBeLessThan(span(hollow, 0)[0] + 0.02); expect(span(own, 0)[1]).toBeGreaterThan(span(hollow, 0)[1] - 0.02)
  })
  it('are made of numbers and of few faces', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(16_000) })
})
