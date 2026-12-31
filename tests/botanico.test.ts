import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { at, AXIS, axes, CROSSINGS, FLIGHTS, LEAN, leaning, MAIN, ORIGIN, WALLS } from '../src/city/botanico/places'
import { AMONG, Planting, within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { botanico } from '../src/city/botanico'
import { BOWL, LINNAEUS, SAGES } from '../src/city/botanico/basins'
import { LONG, PALMS } from '../src/city/botanico/glasshouses'
import { PAVILION } from '../src/city/botanico/pavilion'
import { placed } from '../src/city/botanico/plan'
import { MURILLO, ROYAL } from '../src/city/botanico/railing'
import { Shape } from '../src/city/shape'
import { highest, measured, over } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), LAWN = 4, SAND = 5, WATER = 6, SOIL = 14
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }
const high = (u: number, w: number) => floor.at(...at(u, w))
const { rim, box, basins, ponds } = town.garden
const inside = (x: number, z: number) => within(rim, x, z)

describe('the axes of the botanical garden', () => {
  it('run from the promenade up to the pavilion, and back again', () => { for (const [u, w] of [[0, 0], [45, 30], [-64, -125]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) } })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/botanico.py', 'utf8')
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, LEAN, AXIS.w, AXIS.half, MAIN, ...CROSSINGS, ...WALLS.flatMap((w) => Object.values(w))]) expect(py, `${n}`).toContain(`${n}`)
  })
})

describe('its ground', () => {
  it('rises in three terraces, each ending at a wall', () => {
    for (const { v, deep } of WALLS) for (const w of [-95, -55, -20, 20, 55]) {
      const [a, b] = [floor.at(...leaning(v - 0.3, w)), floor.at(...leaning(v + 0.3, w))]
      expect(b - a, `${v}, ${w}`).toBeGreaterThan(deep * 0.75); expect(b - a).toBeLessThan(deep + 0.2)
    }
    expect(high(-60, 0)).toBeLessThan(high(0, 0)); expect(high(0, 0)).toBeLessThan(high(30, 0)); expect(high(30, 0)).toBeLessThan(high(70, 0)); expect(high(70, 0)).toBeLessThan(high(120, 12))
  })
  it('has a way for wheels through the walls wherever a walk crosses them, no step of it higher than a kerb', () => {
    for (const { v, run, w } of FLIGHTS) {
      if (inside(...leaning(v, w)) < 3) continue
      const way = Array.from({ length: 21 }, (_, i) => floor.at(...leaning(v - run - 1 + (i / 20) * (run + 2), w)))
      way.slice(1).forEach((h, i) => expect(Math.abs(h - way[i]), `${v}, ${w}, ${i}`).toBeLessThan(0.14))
    }
  })
  it('meets the street outside its railing without a step', () => {
    rim.forEach(([x, z], i) => {
      const [p, q] = rim[(i + 1) % rim.length], l = Math.hypot(p - x, q - z); if (l < 6 || z > 890 || q > 890) return
      const [mx, mz, nx, nz] = [(x + p) / 2, (z + q) / 2, (q - z) / l, (x - p) / l]
      if (field.wall(mx - nx, mz - nz) < 0) return
      expect(Math.abs(floor.at(mx + nx * 0.4, mz + nz * 0.4) - floor.at(mx - nx * 0.4, mz - nz * 0.4)), `${axes(mx, mz)}`).toBeLessThan(0.25)
    })
  })
  it('is never covered by the bare land', () => { for (let u = -80; u < 140; u += 3) for (let w = -140; w < 90; w += 3) if (inside(...at(u, w)) > 1 && at(u, w)[1] < 895) expect(land.at(...at(u, w)) - high(u, w), `${u}, ${w}`).toBeLessThan(0.02) })
  it('has walks of sand between the squares, round the basins and from gate to gate', () => {
    for (const [u, w] of [[-60, -0.6], [-10, -0.6], [30, -0.6], [70, -0.6], [-36.4, -90], [4, 40], [12.6, -60], [47, 20], [-38, -142], [-58, -75], [94, -0.6], [143.4, 0]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SAND)
    for (const [x, z] of basins) if (z < 890) for (const [a, b] of [[1.7, 0], [0, 1.7], [-1.7, 0]]) { floor.at(x + a, z + b); expect(floor.tag, `${x}, ${z}`).toBe(SAND) }
  })
  it('has no grass under its steps, which would grow out of them', () => {
    for (const { v, run, w, half } of FLIGHTS) for (const e of [-0.9, -0.5, 0, 0.5, 0.9]) for (const t of [0.05, 0.5, 0.95, 1.2]) { const [u, q] = [v - run + t * run, w + e * half]; if (inside(...leaning(u, q)) > 3 && leaning(u, q)[1] < 890) expect(floor.at(...leaning(u, q)) && floor.tag, `${v}, ${w}: ${t}, ${e}`).toBe(SAND) }
  })
  it('has turf under the trees, soil in the beds of the patterns, water in the ponds', () => {
    for (const [u, w] of [[-65, -135], [20, 28], [63, 64], [100, -4], [-60, 145]] as const) if (at(u, w)[1] < 895) expect(tag(u, w), `${u}, ${w}`).toBe(LAWN)
    const mine = town.garden.beds
    expect(mine.length).toBeGreaterThan(150); expect(new Set(mine.map((b) => b[0])).size).toBeGreaterThan(3)
    for (const [, e] of mine) { const x = e.reduce((s, p) => s + p[0], 0) / e.length, z = e.reduce((s, p) => s + p[1], 0) / e.length; if (z < 890 && within(e, x, z) > 0.2) { floor.at(x, z); expect(floor.tag, `${x}, ${z}`).toBe(SOIL) } }
    expect(tag(117.6, -1.5)).toBe(WATER); expect(tag(169.6, -48)).toBe(WATER)
  })
})

describe('what grows and stands in it', () => {
  const mine = town.trees.filter(([x, z]) => inside(x, z) > 0)
  it('is a wood of many kinds, but none on the walks or in the basins', () => {
    expect(mine.length).toBeGreaterThan(550); expect(new Set(mine.map((t) => t[2])).size).toBeGreaterThan(8)
    for (const [x, z] of mine) { floor.at(x, z); if (z < 895) expect([LAWN, SOIL], `${axes(x, z)}`).toContain(floor.tag) }
    for (const [x, z] of basins) for (const t of mine) expect(Math.hypot(t[0] - x, t[1] - z)).toBeGreaterThan(2)
  })
  it('has the great elm with two trunks, and room about it', () => {
    const [elm, ...more] = mine.filter((t) => t[2] === 12); expect(more).toHaveLength(0)
    expect(Math.hypot(elm[0] - 956, elm[1] - 720.8)).toBeLessThan(0.1); expect(elm[3]).toBeGreaterThan(18)
    for (const t of mine) if (t !== elm) expect(Math.hypot(t[0] - elm[0], t[1] - elm[1])).toBeGreaterThan(8.9)
  })
  it('has hedges of box that keep off the walks and the railing', () => {
    expect(box.length).toBeGreaterThan(150); expect(basins.length).toBeGreaterThan(27); expect(ponds.length).toBe(4)
    let long = 0
    for (const [closed, tall, line] of box) {
      expect(tall).toBeGreaterThan(0.3); expect(tall).toBeLessThan(1)
      line.forEach(([x, z], i) => { if (i + 1 < line.length || closed) { const q = line[(i + 1) % line.length]; long += Math.hypot(q[0] - x, q[1] - z) } if (z < 895) { floor.at(x, z); expect([LAWN, SOIL], `${axes(x, z)}`).toContain(floor.tag); expect(inside(x, z)).toBeGreaterThan(2) } })
    }
    expect(long).toBeGreaterThan(8000)
  })
  it('has nothing left of the lists and of the houses in the records', () => {
    for (const list of [town.lamps, town.benches] as unknown as number[][][]) for (const [x, z] of list) expect(inside(x, z), `${axes(x, z)}`).toBeLessThan(0)
    for (const pond of town.ponds) expect(inside(...pond[0]), `${pond[0]}`).toBeLessThan(0)
    // One rides in through the porch of Murillo; the pavilion and the glasshouses stand in the way.
    for (const w of [-160, -157, -154, -151, -148, -140]) expect(field.wall(...at(-37.8, w)), `${w}`).toBeGreaterThan(2)
    for (const [u, w] of [[150, -30], [150, 30], [169, 10], [158, -90], [64, -135]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
  })
})

const lies = (x: number, z: number) => floor.at(x, z), things = botanico(town, lies), named = (name: string) => things.find((t) => t.name.startsWith(name))!
/** All that stands in the way of wheels, in squares of four metres; how far a place is from the nearest of it, if that is no more than a square away. */
const CELL = 4, squares = new Map<string, { x: number; z: number; r: number }[]>(), square = (x: number, z: number) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`
for (const p of things.flatMap((t) => t.posts)) { const k = square(p.x, p.z); (squares.get(k) ?? squares.set(k, []).get(k)!).push(p) }
const free = (x: number, z: number) => { let m = Infinity; for (const i of [-CELL, 0, CELL]) for (const j of [-CELL, 0, CELL]) for (const p of squares.get(square(x + i, z + j)) ?? []) m = Math.min(m, Math.hypot(p.x - x, p.z - z) - p.r); return m }
const made = things.map((t) => { const s = new Shape(), leafy = new Shape(), panes = t.build(s, lies) ?? []; t.leafy?.(leafy, lies); return { name: t.name, s, leafy, panes } }), of = (name: string) => made.find((m) => m.name.startsWith(name))!
const solid = (name: string) => { const { s } = of(name); return { s, all: measured(s, ORIGIN, 0) } }

describe('the way into the garden', () => {
  it('leads through the middle of the Puerta de Murillo, wide enough for a bicycle, without a step', () => {
    let before = high(MURILLO.u, MURILLO.w - 8)
    for (let w = MURILLO.w - 8; w < MURILLO.w + 13; w += 0.25) { const [x, z] = at(MURILLO.u, w), h = floor.at(x, z); expect(free(x, z), String(w)).toBeGreaterThan(0.5); expect(field.wall(x, z), String(w)).toBeGreaterThan(0.5); expect(Math.abs(h - before), String(w)).toBeLessThan(0.15); before = h }
  })
  it('is shut at the royal gate, as in life: no wheel fits through its bars', () => { for (let w = ROYAL.w - ROYAL.half; w <= ROYAL.w + ROYAL.half; w += 0.2) { let tight = Infinity; for (let u = ROYAL.u - 2.5; u <= ROYAL.u + 2.5; u += 0.15) tight = Math.min(tight, free(...at(u, w))); expect(tight, String(w)).toBeLessThan(0.25) } })
  it('is nowhere else: the railing, the walls or the houses keep wheels out all round', () => {
    for (let i = 0; i < rim.length; i++) {
      const a = rim[i], b = rim[(i + 1) % rim.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: [number, number] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]
      for (let d = 0.2; d < l; d += 0.4) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l], [u, w] = axes(x, z); if (z > 892 || Math.abs(u - MURILLO.u) < MURILLO.half + 1 && w < -140) continue
        let tight = Infinity; for (let k = -2.4; k <= 2.4; k += 0.2) { const [p, q] = [x + n[0] * k, z + n[1] * k]; tight = Math.min(tight, free(p, q), field.wall(p, q)) } expect(tight, `${u.toFixed(1)}, ${w.toFixed(1)}`).toBeLessThan(0.35)
      }
    }
  })
  it('has both gates of granite higher than any rider, columns before them', () => {
    const r = solid('royal'), m = solid('Puerta de Murillo'), foot = high(ROYAL.u - 3, ROYAL.w), low = high(MURILLO.u, MURILLO.w - 6)
    expect(highest(r.all) - foot).toBeGreaterThan(7); expect(highest(r.all) - foot).toBeLessThan(10); expect(highest(m.all) - low).toBeGreaterThan(5); expect(over(m.s, m.all, MURILLO.u, MURILLO.w)).toBeGreaterThan(low + 4)
  })
})

describe('what is built in the garden', () => {
  it('is sound: every corner a number, every facet a face', () => { for (const { name, s, leafy } of made) { expect(s.pos.every(Number.isFinite), name).toBe(true); expect(leafy.pos.every(Number.isFinite), name).toBe(true); expect(s.idx.length + leafy.idx.length, name).toBeGreaterThan(900) } expect(new Set(things.map((t) => t.name)).size).toBe(things.length) })
  it('leaves its walks free: one rides from the royal gate up to the pavilion and along every cross walk', () => {
    for (let v = -76; v < 88; v += 0.5) expect(free(...leaning(v, AXIS.w)), `${v}`).toBeGreaterThan(1)
    for (const c of CROSSINGS) for (let v = -76; v < (Math.abs(c) < 100 ? 88 : 84); v += 0.5) { const [x, z] = leaning(v, c); if (z < 890 && inside(x, z) > 3) expect(Math.max(...[-0.5, 0, 0.5].map((d) => free(...leaning(v, c + d)))), `${v}, ${c}`).toBeGreaterThan(0.5) }
  })
  it('has a small round fountain at every crossing, water in it, and nobody rides through one', () => {
    const f = named('basins'), jets = f.jets!(lies), here = basins.filter(([, z]) => z < 890); expect(here.length).toBeGreaterThan(24); expect(jets.length).toBeGreaterThanOrEqual(here.length)
    const { s, all } = solid('basins'); for (const [x, z] of here) { expect(free(x, z)).toBeLessThan(0); const top = over(s, all, ...axes(x + BOWL.r - 0.08, z)) - lies(x, z); expect(top, `${x}, ${z}`).toBeGreaterThan(0.6); expect(top).toBeLessThan(0.9) }
  })
  it('has four botanists on their pedestals, and Linnaeus on a pillar over his pond', () => {
    const list = things.flatMap((t) => t.figures?.(lies) ?? []); expect(list.filter((f) => f.name.startsWith('sabio'))).toHaveLength(SAGES.length); for (const f of list.filter((q) => q.name.startsWith('sabio'))) { expect(f.y - lies(f.x, f.z)).toBeGreaterThan(1.2); expect(f.y - lies(f.x, f.z)).toBeLessThan(3) }
    const [bust, ...more] = list.filter((f) => f.name === 'linneo'); expect(more).toHaveLength(0); const [u, w] = axes(bust.x, bust.z); expect(Math.hypot(u - LINNAEUS.u, w - LINNAEUS.w)).toBeLessThan(0.3); expect(ponds.some((p) => within(p, bust.x, bust.z) > -2)).toBe(true)
  })
  it('is lit by lanterns beside the walks, each glow at its lamp also on the terraces', () => {
    const { lamps, halos } = named('lamps'); expect(lamps.length).toBeGreaterThan(40); expect(halos).toHaveLength(lamps.length)
    lamps.forEach((l, i) => { expect([[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => { floor.at(l.x + a, l.z + b); return floor.tag === SAND }), `${axes(l.x, l.z)}`).toBe(true); expect(Math.abs(halos![i].y - (floor.at(l.x, l.z) + l.high)), `${axes(l.x, l.z)}`).toBeLessThan(0.25) })
  })
  it('has benches to sit on along its walks', () => { const seats = named('lamps').seats!(lies); expect(seats.length).toBeGreaterThan(60); for (const q of seats) expect(q.high - lies(q.x, q.z)).toBeCloseTo(0.45, 1) })
  it('ends in the long low pavilion, a porch in its middle, hipped roofs of clay on it', () => { const { s, all } = solid('Villanueva'), foot = high(PAVILION.u - 9, 0), top = highest(all) - foot; expect(top).toBeGreaterThan(6); expect(top).toBeLessThan(13); for (const w of [-28, -15, 0, 14, 26]) expect(over(s, all, PAVILION.u, w) - foot, String(w)).toBeGreaterThan(4) })
  it('has two houses of clear glass with plants in them', () => { for (const [name, h] of [['old glasshouse', PALMS], ['long glasshouse', LONG]] as const) { const m = of(name); expect(m.panes.length, name).toBeGreaterThan(3); expect(m.leafy.idx.length / 3, name).toBeGreaterThan(1500); expect(field.wall(...placed(h.u, h.w, h.turn, 0, -4)), name).toBeLessThan(0) } })
})

const sightOf = (name: string) => (JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }).sights.find((s) => s.name === name)!
it('the Real Jardín Botánico is found by riding in through the Puerta de Murillo or past its royal gate', () => { const s = sightOf('Real Jardín Botánico'); for (const [u, w] of [[MURILLO.u, MURILLO.w + 4], [-60, -40], [ROYAL.u - 4, -30]] as const) { const [x, z] = at(u, w); expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near) } expect(inside(s.x, s.z)).toBeGreaterThan(0) })

describe('what is low in the garden', () => {
  it('is left out from far off, and the rest is not: walls, railing and houses are seen over the promenade', () => {
    const all = botanico(town, () => 0), named = (n: string) => all.find((t) => t.name.startsWith(n))!
    for (const n of ['hedges', 'basins', 'lamps and benches', 'vines', 'scrolls on the railing']) expect(named(n).until, n).toBeGreaterThan(100)
    for (const n of ['railing', 'royal gate', 'Villanueva pavilion', 'terraces']) expect(named(n).until, n).toBeUndefined()
  })
})

describe('its flowers', () => {
  it('stand behind hedges and are drawn only from close by, where others are seen across a whole square', () => {
    const light = { dress: (m: unknown) => m } as never, bed = town.garden.beds.find(([kind]) => kind === 'flower')!, [x, z] = bed[1][0] as [number, number]
    const seen = (beds: Planting, away: number) => { beds.follow({ x: x + away, z }); return beds.group.children.some((c) => c.visible) }
    const here = new Planting([bed], floor, light, AMONG), square = new Planting([bed], floor, light)
    expect(seen(here, 40)).toBe(true); expect(seen(here, 125)).toBe(false); expect(seen(square, 125)).toBe(true)
  })
})
