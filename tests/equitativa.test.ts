import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { equitativa, palace } from '../src/city/equitativa'
import { ARCHES, FIRST, PAIR, SECOND, THIRD } from '../src/city/equitativa/bays'
import { COLUMNS, corner, ORDER, SIDE, TABLET, WAIST } from '../src/city/equitativa/corner'
import { ALCALA as RIGHTS, arms, EDGE, front, heads, laid, SEVILLA as LEFTS } from '../src/city/equitativa/fronts'
import { ATTIC, BALL, CLOCK, GALLERY, HOOD, lantern, LOGGIA, SPIRE } from '../src/city/equitativa/lantern'
import { at, EQUITATIVA, FOOT, HOUSES, LEFT, RIGHT, ROUND, SOUTH, WEST, type Part } from '../src/city/equitativa/places'
import { ARM, BASE, CORNICE, IMPOST, OUT, RAIL, SLAB, SPRING, TOP, UPPER } from '../src/city/equitativa/plan'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes, type Axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, over, sight } from './solid'
import { field, ground, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)
/** A place before one of its fronts: so far along it from a to b, so far out. */
const before = ([a, b]: [Spot, Spot], t: number, out: number): Spot => { const [x, y] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(x, y); return at(a[0] + x * t - (y / l) * out, a[1] + y * t + (x / l) * out) }
const SEVILLA: [Spot, Spot] = [SOUTH, LEFT], ALCALA: [Spot, Spot] = [RIGHT, WEST]

describe('the axes of the Palacio de la Equitativa', () => {
  it('run out between the Calle de Alcalá and the Calle de Sevilla', () => { const [u, w] = axes(EQUITATIVA, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[0]).toBeGreaterThan(EQUITATIVA.x); expect(at(0, 10)[1]).toBeLessThan(EQUITATIVA.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/equitativa.py', 'utf8'); for (const n of [EQUITATIVA.x, EQUITATIVA.z, EQUITATIVA.turn, FOOT, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring as Spot[])) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Palacio de la Equitativa', () => {
  it('lets nobody through its two fronts and its round corner, and everybody along them', () => {
    for (const t of [0.05, 0.3, 0.6, 0.95]) for (const f of [SEVILLA, ALCALA]) { expect(field.wall(...before(f, t, -2)), String(t)).toBeLessThan(0); expect(field.wall(...before(f, t, 2.2)), String(t)).toBeGreaterThan(1.2); expect(field.road(...before(f, t, 2.2)), String(t)).toBeLessThan(0) }
    expect(field.wall(...at(0, ROUND - 1.5))).toBeLessThan(0); expect(field.wall(...at(0, ROUND + 2.4))).toBeGreaterThan(1.2)
  })
  it('keeps of the house only what throws shade, the lantern too, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(EQUITATIVA, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring as Spot[], ...spot) > 0.4)) continue
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(12); expect(high).toBeGreaterThan(40)
  })
  it('falls along both streets away from the corner', () => { const corner = land.at(...at(0, ROUND + 1.5)) + 0.13; expect(corner).toBeCloseTo(FOOT, 1); for (const [f, t] of [[SEVILLA, 0], [ALCALA, 1]] as const) { const d = FOOT - land.at(...before(f, t, 1)) - 0.13; expect(d).toBeGreaterThan(0.5); expect(d).toBeLessThan(1.3) } })
})

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), built = (part: (s: Shape) => unknown) => { const s = new Shape(); part(s); return s }
/** The axes of one of its fronts: u from its left end, w out of it. */
const facing = ([a, b]: [Spot, Spot]): Axes => { const [x, z] = at(...a); return { x, z, turn: EQUITATIVA.turn + Math.atan2(b[1] - a[1], b[0] - a[0]) } }
const whole = built((s) => palace.build(s, lies)), all = measured(whole, EQUITATIVA, BASE), carved = palace.figures!(lies)
const street = ([a, b]: [Spot, Spot]) => { const f = facing([a, b]); return (u: number, w: number) => lies(f.x + u * Math.cos(f.turn) - w * Math.sin(f.turn), f.z + u * Math.sin(f.turn) + w * Math.cos(f.turn)) - BASE }

for (const [name, f, many] of [['Calle de Sevilla', LEFTS, 15], ['Calle de Alcalá', RIGHTS, 13]] as const) describe(`the front of the Palacio de la Equitativa on the ${name}`, () => {
  const m = facing(f.line), l = laid(f), s = built((q) => front(q, f, street(f.line), 7)), mine = measured(s, m, BASE), look = sight(s, mine), beasts = carved.filter((q) => q.name === 'elefante').map((q) => axes(m, q.x, q.z)).filter(([u, w]) => Math.abs(w) < 0.1 && u > 0 && u < l.long).map(([u]) => u).sort((a, b) => a - b)
  it('stands on arches, one to a bay, a full round one in the middle with a narrower one on either side', () => {
    expect(l.bays).toHaveLength(many); const mid = (many - 1) / 2; l.bays.forEach((b, i) => { expect(b.kind).toBe(i === mid ? 'full' : Math.abs(i - mid) === 1 ? 'narrow' : 'flat'); const { half, rise } = ARCHES[b.kind]; expect(look(b.c + 0.1, SPRING + rise - 0.25, 0.3), String(i)).toBeLessThan(-0.3); expect(look(b.c + half + 0.12, 3.4, 0.5), String(i)).toBeGreaterThan(-0.01) })
  })
  it('has heads of elephants under the long balcony: on every strip, on both sides of the great arch and beside the corner', () => {
    const places = heads(l, f.corner).sort((a, b) => a - b); expect(beasts).toHaveLength(7); places.forEach((u, i) => expect(beasts[i]).toBeCloseTo(u, 3))
    for (const q of carved.filter((c) => c.name === 'elefante')) { expect(q.y - BASE).toBeCloseTo(IMPOST[1] - 0.01, 6); expect(q.y - BASE + 2.6 * q.size!).toBeLessThan(SLAB[0] + 0.02); expect(q.y - BASE + 2.6 * q.size!).toBeGreaterThan(SLAB[0] - 0.2) }
  })
  it('carries a balcony as long as itself, a balustrade on it', () => { for (let u = 0.6; u < l.long - 0.6; u += 1.7) { expect(look(u, SLAB[1] - 0.1), String(u)).toBeGreaterThan(OUT - 0.1); expect(look(u, RAIL - 0.04), String(u)).toBeGreaterThan(EDGE) } expect(over(s, mine, l.long / 2, EDGE)).toBeGreaterThan(RAIL - 0.05) })
  it('has a tall window behind it in every bay, one with an iron balcony and a gable of its own, a plain one, and a pair under the cornice', () => {
    for (const { c } of l.bays) { for (const [half, foot, head] of [FIRST, SECOND, THIRD]) { expect(look(c + 0.2, (foot + head) / 2 + 0.3, 0.02), `${c}, ${foot}`).toBeLessThan(-0.2); expect(look(c + half + 0.1, head + 0.08, 0.3), `${c}, ${foot}`).toBeGreaterThan(0.03) } expect(look(c + 0.5, UPPER[1] - 0.05)).toBeGreaterThan(0.6); expect(look(c, UPPER[1] + 1)).toBeGreaterThan(0.5); expect(look(c, 17.6)).toBeGreaterThan(0.25); for (const e of [-1, 1]) expect(look(c + e * PAIR.off, 24.4, 0.05)).toBeLessThan(-0.2); expect(look(c, 24.4)).toBeGreaterThan(0.05) }
  })
  it('has no hole between its ends, from the base to the parapet', () => { for (let u = 0.31; u < l.long; u += 0.83) for (let v = 0.7; v < TOP - 0.1; v += 0.71) expect(look(u, v), `${u}, ${v}`).toBeGreaterThan(-0.7) })
  it('goes down to the pavement all along, which falls away from the corner, and leaves it free', () => { for (let u = 0.7; u < l.long; u += 2.1) expect(look(u, street(f.line)(u, 0.6) + 0.02), String(u)).toBeGreaterThan(-0.7); for (const [u, v, w] of mine) if (v < street(f.line)(Math.min(Math.max(u, 0), l.long), 0.6) + 2.4) expect(w, `${u}, ${v}`).toBeLessThan(0.3) })
  it('hangs its globes from arms of iron, high enough for anybody', () => { for (const u of arms(l)) { expect(look(u, ARM.globe)).toBeGreaterThan(ARM.out); expect(ARM.globe - ARM.r).toBeGreaterThan(3) } })
})

describe('the round corner of the Palacio de la Equitativa', () => {
  const s = built((q) => corner(q, -0.02, 7)), mine = measured(s, EQUITATIVA, BASE), look = sight(s, mine), on = (u: number, out = 0): Spot => { const a = u / ROUND; return [Math.sin(a) * (ROUND + out), Math.cos(a) * (ROUND + out)] }
  it('is round: its cornice stands as far from the axis on every side', () => { for (let a = -100; a <= 100; a += 10) { const [u, w] = on((a * Math.PI * ROUND) / 180, 0.8); expect(over(s, mine, u, w), String(a)).toBeGreaterThan(CORNICE[1] - 0.2) } expect(Math.max(...mine.map(([u, , w]) => Math.hypot(u, w)))).toBeLessThan(ROUND + 1.6) })
  it('opens in a gate between two windows, a head of an elephant on every pier', () => { expect(look(0.3, 6.2)).toBeLessThan(ROUND - 0.3); const four = carved.filter((q) => q.name === 'elefante').map((q) => axes(EQUITATIVA, q.x, q.z)).filter(([u, w]) => Math.abs(Math.hypot(u, w) - ROUND) < 0.06); expect(four).toHaveLength(4); for (const u of [-COLUMNS[1], -COLUMNS[0], ...COLUMNS]) expect(four.some((q) => Math.hypot(q[0] - on(u)[0], q[1] - on(u)[1]) < 0.1), String(u)).toBe(true) })
  it('has four columns of granite before it, over them', () => { for (const u of COLUMNS) for (const e of [-1, 1]) { const [x, z] = on(e * u, ORDER.w), near = mine.filter((p) => Math.hypot(p[0] - x, p[2] - z) < ORDER.r * 1.1 && p[1] > ORDER.shaft && p[1] < ORDER.neck - 0.6); expect(near.length, String(e * u)).toBeGreaterThan(12) } expect(ORDER.head).toBeLessThanOrEqual(WAIST[0]) })
  it('has a tablet with a round head in the middle, and nothing written on it', () => { expect(look(0.2, 12)).toBeGreaterThan(ROUND - 0.25); expect(look(0.2, 12)).toBeLessThan(ROUND); expect(TABLET.spring + TABLET.half).toBeLessThan(15); expect(palace.painted).toBeUndefined(); expect(carved.filter((q) => q.name === 'cartouche')).toHaveLength(1) })
  it('has a window in an arch with a balcony of its own on either side', () => { for (const e of [-1, 1]) { const [u, w] = on(e * SIDE, 0.4); expect(over(s, mine.map((p) => (p[1] > 13.2 ? [99, 0, 99] as const : p)), u, w)).toBeGreaterThan(12.9) } })
})
describe('the lantern of the Palacio de la Equitativa', () => {
  const s = built(lantern), mine = measured(s, EQUITATIVA, BASE), look = sight(s, mine), gold = carved.filter((q) => q.name === 'fortuna')
  it('carries a clock over the corner that looks out between the two streets, a golden figure on either side', () => { expect(look(0.3, CLOCK.v + 0.3)).toBeCloseTo(CLOCK.w + 0.03, 1); expect(look(CLOCK.r + 0.1, CLOCK.v)).toBeGreaterThan(CLOCK.w); expect(gold).toHaveLength(2); const us = gold.map((q) => axes(EQUITATIVA, q.x, q.z)); expect(us[0][0]).toBeCloseTo(-us[1][0], 3); for (const q of gold) { expect(q.of).toBe('gilt'); expect(q.y - BASE).toBeCloseTo(ATTIC, 3) } })
  it('rises in a bell of lead, a gallery, a small house of eight columns and a ball of copper to a long spire', () => {
    expect(highest(mine)).toBeCloseTo(SPIRE, 2); for (const [i, [r]] of HOOD.entries()) if (i) expect(r).toBeLessThan(HOOD[i - 1][0]); const wide = (v0: number, v1: number) => Math.max(...mine.filter((p) => p[1] > v0 && p[1] < v1).map((p) => Math.hypot(p[0], p[2])))
    expect(wide(GALLERY[1] - 0.2, GALLERY[1])).toBeGreaterThan(2.4); expect(wide(BALL[0] + 0.3, BALL[1] - 0.3)).toBeCloseTo(1.2, 1); expect(wide(BALL[1] + 1, SPIRE)).toBeLessThan(0.1)
    // One looks through between the columns, past the bell.
    const mid = (LOGGIA.foot + LOGGIA.head) / 2 + 0.2; expect(look(0.72, mid)).toBe(-Infinity); expect(look(0.05, mid)).toBeGreaterThan(-1.5)
  })
})
describe('the Palacio de la Equitativa as a whole', () => {
  it('leaves no hole over its rooms', () => { for (let u = -20; u < 21; u += 2.7) for (let w = -52; w < 1; w += 2.3) if (within(HOUSES.house.ring as Spot[], u, w) > 0.6) expect(over(whole, all, u, w), `${u}, ${w}`).toBeGreaterThan(CORNICE[1]) })
  it('has its later storeys drawn back behind the parapet', () => { for (const [u, w] of HOUSES.step.ring.slice(0, 6) as Spot[]) expect(within(HOUSES.house.ring as Spot[], u, w)).toBeGreaterThan(-0.03); expect(highest(all.filter((p) => p[2] < -12))).toBeLessThan(HOUSES.top.eaves + 0.4) })
  it('shows courses of stone, not bare plaster, where it steps out before its neighbours', () => {
    const ring = HOUSES.house.ring as Spot[]; for (const [a, b] of [[ring[10], ring[11]], [ring[18], ring[0]]] as [Spot, Spot][]) { const m = facing([a, b]), look = sight(whole, measured(whole, m, BASE)), long = Math.hypot(a[0] - b[0], a[1] - b[1]); for (const u of [1, 3, long - 1]) { const outs = Array.from({ length: 120 }, (_, i) => look(u, 1 + i * 0.17, 0.6)); expect(Math.min(...outs), `${u}`).toBeGreaterThan(-0.05); expect(outs.filter((w) => w > 0.06).length, `${u}`).toBeGreaterThan(85); expect(outs.filter((w) => w < 0.05).length, `${u}`).toBeGreaterThan(5) } }
  })
  it('is sound: every corner a number, every facet a face', () => { expect(whole.pos.every(Number.isFinite)).toBe(true); expect(whole.idx.length % 3).toBe(0) })
  it('stands in the game once, its lamps high enough for anybody', () => { expect(equitativa).toEqual([palace]); for (const l of palace.lamps) expect(l.high).toBeGreaterThan(3); expect(palace.halos!.length).toBeGreaterThan(15) })
})

describe('Palacio de la Equitativa as a sight', () => {
  it('is found by riding up to it from either street', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Palacio de la Equitativa')!; for (const [x, z] of [at(0, 9), before(ALCALA, 0.4, 5), before(SEVILLA, 0.7, 5)]) { expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near); expect(field.wall(x, z)).toBeGreaterThan(1) } })
})
