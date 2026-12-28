import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { debod } from '../src/city/debod'
import { PAIR } from '../src/city/debod/gates'
import { at, axes, BASIN, CAUSEWAY, descent, EDGE, HIGH, LANDING, LEVEL, ORIGIN, POOL, RISE, SIDE, SIDES, STAIRS, TERRACE } from '../src/city/debod/places'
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
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, LEVEL, ...Object.values(HIGH), ...[CAUSEWAY, TERRACE, POOL.outer, EDGE, SIDES].flat(2), ...SIDE, ...Object.values(RISE), ...Object.values(STAIRS).flat()]) expect(py, `${n}`).toContain(String(n))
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
  it('rises gently under the steps, so that a wheel comes up to the causeway from both sides and on to the terrace', () => {
    for (const [a, b] of SIDES) { const w = (SIDE[0] + SIDE[1]) / 2; expect(high(b - Math.sign(b) * 0.02, w)).toBeCloseTo(LEVEL, 1); expect(high((a + b) / 2, w)).toBeCloseTo(LEVEL + HIGH.causeway / 2, 1); expect(high(a, w)).toBeGreaterThan(LEVEL + HIGH.causeway - 0.03) }
    expect(high(0, RISE.foot - 0.02)).toBeCloseTo(LEVEL + HIGH.causeway, 1); expect(high(0, (RISE.foot + RISE.top) / 2)).toBeCloseTo(LEVEL + (HIGH.causeway + HIGH.terrace) / 2, 1)
  })
  it('falls to the street in four flights on either side, under the treads of the stairs, with a lawn over the wall', () => {
    const w = (STAIRS.front + STAIRS.to) / 2
    for (let u = 0.3; u < STAIRS.top; u += 0.37) for (const e of [-1, 1]) { const y = high(e * u, w); expect(y, `${e * u}`).toBeLessThan(LEVEL - descent(u) + 0.06); expect(y, `${e * u}`).toBeGreaterThan(LEVEL - descent(u) - STAIRS.rise - 0.02) }
    expect(high(0, w)).toBeCloseTo(LEVEL - LANDING, 1); expect(high(0, (STAIRS.wall + STAIRS.front) / 2)).toBeCloseTo(LEVEL - LANDING, 1)
    for (const e of [-1, 1]) { expect(high(e * 32.5, 110)).toBeCloseTo(LEVEL, 1); expect(tag(e * 32.5, 110)).toBe(SLABS); expect(high(e * 15, 105)).toBeCloseTo(LEVEL, 1); expect(tag(e * 15, 105)).toBe(GRASS) }
    expect(high(0, STAIRS.to + 1.6)).toBeLessThan(LEVEL - LANDING - 0.5)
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

describe('the rims of the pools and the steps', () => {
  const s = built(by('pools and terrace of the temple')), all = corners(s)
  it('keep wheels out of the water and off the walls of the terrace, not off the steps', () => {
    for (const w of [15, 40, 70]) for (const e of [-1, 1]) expect(Math.min(...Array.from({ length: 25 }, (_, i) => free(e * 17.5 + (i - 12) / 4, w))), `${e}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 78.2], [13.2, -50], [0, -76.6], [0, -36.3], [6.4, 25], [-6.5, 25], [14.6, -10], [-14.2, -10]] as const) expect(Math.min(...[-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].flatMap((d) => [free(u + d, w), free(u, w + d)])), `${u}, ${w}`).toBeLessThan(0)
    for (const [a, b] of SIDES) for (let t = 0; t <= 1; t += 0.1) expect(free(a + (b - a) * t, 6.8), `${a}, ${t}`).toBeGreaterThan(0.45)
    for (let w = 1.4; w < 28; w += 0.5) expect(free(0, w), `${w}`).toBeGreaterThan(0.6)
  })
  it('stand half a metre over the square, the steps between causeway and terrace on the sloping ground', () => {
    const edge = all.filter(([u, w]) => Math.abs(w - 78) < 0.7 && Math.abs(u) < 15); expect(edge.length).toBeGreaterThan(20); expect(span(edge, 2)[1]).toBeCloseTo(HIGH.rim, 1)
    for (let k = 0; k < RISE.steps; k++) { const run = (RISE.foot - RISE.top) / RISE.steps, y = HIGH.causeway + ((k + 1) * (HIGH.terrace - HIGH.causeway)) / RISE.steps; expect(all.some(([u, w, v]) => Math.abs(u) < 6 && Math.abs(w - RISE.foot + k * run) < 0.02 && Math.abs(v - y) < 0.02), `${k}`).toBe(true) }
  })
  it('let no light through the joints between their blocks', () => {
    // Between their two faces a wall of mortar runs without a gap, along the outer end of the pool.
    const mid = all.filter(([u, w]) => Math.abs(w - 78.1) < 0.15 && Math.abs(u) < 25), wall: number[][] = []
    for (let i = 0; i < s.idx.length; i += 3) { const t = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (t.every((p) => mid.includes(p)) && span(t, 2)[1] > HIGH.rim - 0.12) wall.push(span(t, 0)) }
    for (let u = -12; u < 12; u += 0.25) expect(wall.some(([a, b]) => u >= a && u <= b), `${u}`).toBe(true)
  })
  it('are sat on, the feet on the square', () => {
    const seats = by('pools and terrace of the temple').seats!(pavement); expect(seats.length).toBeGreaterThan(60)
    for (const p of seats) { expect(p.high).toBeCloseTo(LEVEL + HIGH.rim, 1); floor.at(p.x + Math.sin(p.look) * 0.9, p.z - Math.cos(p.look) * 0.9); expect(floor.tag, `${axes(p.x, p.z)}`).not.toBe(WATER) }
  })
  it('have a jet in the basin behind the temple', () => { const [f] = by('pools and terrace of the temple').jets!(pavement); const [u, w] = axes(f.x, f.z); expect(tag(u, w)).toBe(WATER); expect(Math.max(...f.jets.map((j) => j.top))).toBeGreaterThan(2) })
  it('are made of numbers and of few faces', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(45_000) })
})

describe('the stairs of the hill', () => {
  const s = built(by('stairs of the hill')), all = corners(s)
  it('have treads where the ground slopes, and a parapet along the street', () => {
    const mid = (STAIRS.front + STAIRS.to) / 2
    for (const e of [-1, 1]) for (const u of [28.5, 22, 15.5, 8.6]) { expect(all.some(([a, w, y]) => Math.abs(a - e * u) < 0.4 && Math.abs(w - mid) < 0.1 && Math.abs(y + descent(u)) < 0.16), `${e * u}`).toBe(true); expect(all.some(([a, w, y]) => Math.abs(a - e * u) < 1.6 && Math.abs(w - STAIRS.to) < 0.6 && y > 0.6 - descent(u)), `${e * u}`).toBe(true) }
  })
  it('leave the flights free for feet and keep wheels from falling over their edges', () => {
    for (const e of [-1, 1]) for (let u = 9; u < STAIRS.end - 1; u += 1) { expect(free(e * u, (STAIRS.front + STAIRS.to) / 2), `${e * u}`).toBeGreaterThan(1.5); expect(Math.min(...[-0.3, 0, 0.3].map((d) => free(e * u + d, STAIRS.to - 0.2)))).toBeLessThan(0) }
  })
  it('lead past the memorial in its recess, a man of bronze within a wall of sacks', () => {
    const near = all.filter(([u, w]) => Math.abs(u) < 4 && w > STAIRS.wall && w < STAIRS.front + 1); expect(span(near, 2)[0]).toBeLessThan(-LANDING + 0.1); expect(span(near.filter(([, , y]) => y < -1.1), 2)[1]).toBeGreaterThan(-LANDING + 2)
  })
  it('are made of numbers and of few faces', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(75_000) })
})

describe('the viewpoint', () => {
  const t = by('sunset over the Casa de Campo'), s = built(t)
  it('has a railing at its western edge that nothing gets through', () => { for (let u = -13; u < 15; u += 0.5) expect(free(u, -94)).toBeLessThan(0.05); expect(high(0, -94)).toBeCloseTo(LEVEL, 1) })
  it('is where people stand and watch the sun go down over the park, and others look at the gates across the water', () => {
    const places = t.tours!.map((p) => ({ at: axes(p.x, p.z), west: Math.sin(p.look), tour: p.tour, room: p.room }))
    const west = places.filter((p) => p.at[1] < -85 && !p.tour); expect(west.length).toBeGreaterThan(8); for (const p of west) expect(p.west).toBeLessThan(-0.9)
    const pool = places.filter((p) => p.at[1] > 79 && p.at[1] < 90 && !p.tour); expect(pool.length).toBeGreaterThan(3); for (const p of pool) expect(p.west).toBeLessThan(-0.9)
    expect(places.filter((p) => p.tour)).toHaveLength(3)
    for (const p of places) { expect(free(...p.at), `${p.at}`).toBeGreaterThan(0.3); floor.at(...at(...p.at)); expect(floor.tag, `${p.at}`).not.toBe(WATER) }
  })
  it('has lanterns and benches on dry ground, and seats on the benches', () => {
    for (const l of t.lamps) { const [u, w] = axes(l.x, l.z); expect(tag(u, w), `${u}, ${w}`).not.toBe(WATER) }
    expect(t.seats!(pavement).length).toBeGreaterThan(30); expect(t.halos!.length).toBeGreaterThan(12)
  })
  it('grows rosemary under the railing and laurel at the edges', () => { const g = new Shape(); t.leafy!(g, pavement); expect(g.idx.length).toBeGreaterThan(3000); expect(g.idx.length / 3).toBeLessThan(80_000); expect(g.pos.every(Number.isFinite)).toBe(true) })
  it('is made of numbers and of few faces', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(60_000) })
})
