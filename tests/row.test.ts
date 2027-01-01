import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { PART } from '../src/city/kits'
import { HOUSE, stylesOf } from '../src/city/layout'
import { Floor } from '../src/city/floor'
import { academy, club, customs, row } from '../src/city/row'
import * as A from '../src/city/row/aduana'
import * as C from '../src/city/row/casino'
import * as F from '../src/city/row/fernando'
import { ADUANA, CASINO, FERNANDO, spot, type House } from '../src/city/row/places'
import { BOW, CLOCK, GABLE, GATE, MIDST, TALL } from '../src/city/row/tower'
import { Shape } from '../src/city/shape'
import type { Spot, Thing } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, sight } from './solid'
import { field, ground, land } from './town'

const ROW = { aduana: ADUANA, fernando: FERNANDO, casino: CASINO }, NAMES = Object.keys(ROW) as (keyof typeof ROW)[]

describe('three houses in a row on the Calle de Alcalá', () => {
  it('have axes that run along their fronts and out to the street', () => { for (const h of Object.values(ROW)) { const [u, w] = axes(h.axes, ...spot(h, 3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(spot(h, 10, 0)[0]).toBeGreaterThan(h.axes.x); expect(spot(h, 0, 10)[1]).toBeGreaterThan(h.axes.z) } })
  it('stand side by side without a gap', () => { for (const [a, b] of [[ADUANA, FERNANDO], [FERNANDO, CASINO]]) { const [x0, z0] = spot(a, ...a.cut[1]), [x1, z1] = spot(b, ...b.cut[0]); expect(Math.hypot(x0 - x1, z0 - z1)).toBeLessThan(0.1) } })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/row.py', 'utf8')
    for (const { axes: { x, z, turn }, foot, cut, parts } of Object.values(ROW)) { expect(py).toContain(`(${x}, ${z}, ${turn}, ${foot})`); for (const p of parts) expect(py).toContain(String(p.eaves)); for (const [u, w] of [...cut, ...parts.flatMap((p) => p.ring)]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`) }
  })
  it('let nobody through their walls, and everybody along the pavement before them', () => {
    for (const h of Object.values(ROW)) { const [a, b] = [h.cut[0][0] + 1, h.cut[1][0] - 1]; for (let u = a; u <= b; u += 2) { expect(field.wall(...spot(h, u, -3)), `${u}`).toBeLessThan(0); expect(field.wall(...spot(h, u, 1.5)), `${u}`).toBeGreaterThan(1.2); expect(field.road(...spot(h, u, 1.5)), `${u}`).toBeLessThan(0) } }
  })
  it('have a pavement before them that is where their heights count from', () => { expect(land.at(...spot(ADUANA, 37, 1))).toBeCloseTo(ADUANA.foot, 0); for (const h of [FERNANDO, CASINO]) for (const u of [-12, 0, 12]) expect(Math.abs(land.at(...spot(h, u, 1)) - h.foot)).toBeLessThan(0.45) })
})
describe('what the register of the land keeps of them', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), numbers = (b: number) => blocks[b * BLOCK.width + BLOCK.flags] >> 3
  it('is only what throws shade where they are built by hand', () => {
    for (const h of Object.values(ROW)) {
      let seen = 0
      for (let o = 0; o < walls.length; o += WALL.width) { const p = axes(h.axes, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (within(h.cut, ...p) < 0.4) continue; seen++; expect(numbers(walls[o + WALL.block]), String(p)).toBe(PART.opera); expect(walls[o + WALL.to]).toBeLessThan(Math.max(...h.parts.map((q) => q.eaves))) }
      expect(seen).toBeGreaterThan(3)
    }
  })
  it('stays behind their fronts, in their own colours', () => {
    const styles = stylesOf(blocks, walls), known = { aduana: HOUSE.aduana, fernando: HOUSE.fernando, casino: HOUSE.casino }
    for (const name of NAMES) { const own = Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).filter((b) => numbers(b) === known[name]); expect(own.length, name).toBeGreaterThan(3); expect(new Set(own.map((b) => styles[b].wall)).size).toBe(1) }
    expect(styles[Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).find((b) => numbers(b) === HOUSE.aduana)!].layer).toBe(6)
  })
})

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z)
const built = (t: Thing, h: House) => { const s = new Shape(); t.build(s, lies); const mine = measured(s, h.axes, h.foot), seen = sight(s, mine), carved = t.figures!(lies).map((f) => { const [u, w] = axes(h.axes, f.x, f.z); return { ...f, u, w, v: f.y - h.foot } }); return { s, mine, see: seen, named: (...names: string[]) => carved.filter((f) => names.includes(f.name)) } }
/** One of its flanks, looked at from the side. */
const aside = ({ s }: ReturnType<typeof built>, h: House, left: Spot, a: number) => { const [x, z] = spot(h, ...left); return sight(s, measured(s, { x, z, turn: h.axes.turn - a }, h.foot)) }
const arched = (half: number, spring: number, x: number) => spring + Math.sqrt(half * half - x * x)

describe('the old customs house', () => {
  const house = built(customs, ADUANA), { see, mine, named } = house
  it('is a whole wall from the pavement to the cornice, its openings set back in it', () => { for (let u = -37.6; u < 37.6; u += 0.37) for (let v = A.street(u) + 0.05; v < A.CORNICE[1]; v += 0.43) expect(see(u, v, 1.6), `${u}, ${v}`).toBeGreaterThan(-0.9) })
  it('goes down to the pavement that climbs before it', () => { for (let u = -37; u < 37.5; u += 2) { const y = lies(...spot(ADUANA, u, 0.6)) - ADUANA.foot; expect(Math.abs(y - A.street(u)), String(u)).toBeLessThan(0.3); expect(see(u, y + 0.1, 1.6), String(u)).toBeGreaterThan(-0.9) } })
  it('has seventeen windows on every floor of brick, set back in white frames', () => { expect(A.BAYS).toHaveLength(17); for (const c of A.BAYS) for (const [half, a, b] of [A.FIRST, A.SECOND, A.ATTIC]) { expect(see(c + half * 0.5, (a + b) / 2 + 0.2, 0.2), `${c}, ${a}`).toBeLessThan(-0.05); expect(see(c + half + 0.1, (a + b) / 2, 0.3), `${c}, ${a}`).toBeGreaterThan(0.03) } })
  it('has three arched gates and two low doors, one may walk up to them', () => { expect(A.GATES.map((i) => A.BAYS[i])).toEqual([-17.08, 0, 17.08]); for (const i of A.GATES) { expect(see(A.BAYS[i] + 0.5, 3, 0.3)).toBeLessThan(-0.3); expect(see(A.BAYS[i] + 0.5, arched(A.ARCH.half, A.ARCH.spring, 0.5) + 0.2, 0.3)).toBeGreaterThan(0.05) } for (const i of A.DOORS) expect(see(A.BAYS[i] + 0.4, 2, 0.3)).toBeLessThan(-0.2) })
  it('has pediments by turns round and pointed, the arms of the king over the middle window', () => { const tip = (i: number, x: number) => highest(mine.filter(([u, v, w]) => Math.abs(u - A.BAYS[i] - x) < 0.25 && v > 11.9 && v < 13.4 && w > 0.3)); for (const i of [0, 2, 4, 6, 10, 12, 14, 16]) expect(tip(i, 0.95), 'a bow').toBeGreaterThan(tip(i + (i < 8 ? 1 : -1), 0.95) + 0.05); const [arms] = named('royal'); expect(arms.u).toBeCloseTo(0, 5); expect(arms.v).toBeGreaterThan(A.FIRST[2]) })
  it('has a long balcony over the middle gate that four carved heads hold up', () => { const heads = named('satyr'); expect(heads.map((f) => f.u).sort((a, b) => a - b).map((u) => +u.toFixed(2))).toEqual([...A.ARM.heads]); for (const f of heads) { const top = f.v + 1.76 * f.size!; expect(top).toBeGreaterThan(6.9); expect(top).toBeLessThan(A.ARM.floor) } for (const u of [-7.6, -3, 3, 7.6]) expect(see(u, A.ARM.floor - 0.1, 2)).toBeCloseTo(A.ARM.out, 1); expect(customs.flags!(lies)).toHaveLength(1) })
  it('has a heavy cornice on pairs of brackets, a low wall set back on it', () => { expect(see(2.1, 21.4, 2)).toBeGreaterThan(1.2); for (let i = 0; i < 17; i++) { const u = (i - 8) * 4.27 + 2.135; if (u < 37) for (const e of [-0.42, 0.42]) expect(see(u + e, 20.6, 1.25), String(u)).toBeGreaterThan(0.8) } expect(see(1, 22.2, 1)).toBeLessThan(-0.2); expect(highest(mine.filter(([u]) => Math.abs(u) > 9))).toBeCloseTo(A.TOP, 0) })
  it('is closed where the house beside it is lower, and covered', () => { const look = aside(house, ADUANA, [37.69, 0], Math.PI / 2); for (let u = 0.4; u < 8.6; u += 0.9) for (let v = 1; v < 22; v += 1.3) expect(look(u, v, 1), `${u}, ${v}`).toBeGreaterThan(-0.7); for (let u = -36; u < 37; u += 1.7) for (const w of [-1, -4, -8]) expect(over(house.s, mine, u, w), `${u}, ${w}`).toBeGreaterThan(21.3) })
})
describe('the Real Academia de Bellas Artes de San Fernando', () => {
  const house = built(academy, FERNANDO), { see, mine } = house, others = F.BAYS.filter((_, i) => i !== 3)
  it('is a whole wall from the pavement to the cornice', () => { for (let u = -17.5; u < 17.5; u += 0.33) for (let v = 0.05; v < F.CORNICE[1]; v += 0.37) expect(see(u, v, 1.6), `${u}, ${v}`).toBeGreaterThan(-1.1) })
  it('has seven windows on two floors over the street, every one behind a balcony of iron', () => { expect(F.BAYS).toHaveLength(7); for (const [i, c] of F.BAYS.entries()) for (const [[half, a, b], foot] of [[F.FIRST, i === 3 ? F.DOOR.floor : F.STRING[1]], [F.SECOND, F.NARROW]] as const) { expect(see(c + half * 0.5, b - 0.9, 0.3), `${c}, ${a}`).toBeLessThan(-0.05); const rail = mine.filter(([u, v, w]) => Math.abs(u - c) < 1.5 && v > foot + 0.9 && v < foot + 1.75 && w > 0.5); expect(rail.length, `${c}, ${a}`).toBeGreaterThan(40) } })
  it('has cages of iron before the windows on the street, none before the door', () => { for (const c of others) expect(mine.filter(([u, v, w]) => Math.abs(u - c) < 1.3 && v > 4 && v < 6 && w > 0.35 && w < 0.5).length, String(c)).toBeGreaterThan(40); expect(mine.filter(([u, v, w]) => Math.abs(u - F.MIDST) < 1.2 && v > 1 && v < 5.5 && w > 0.1)).toHaveLength(0) })
  it('has a doorway between two columns that stand free, a balcony over them', () => { for (const e of [-1, 1]) for (const v of [1.5, 3.5, 5.5]) { const w = see(F.MIDST + e * F.DOOR.at, v, 1.5); expect(w).toBeGreaterThan(F.DOOR.out + 0.2); expect(w).toBeLessThan(F.DOOR.out + 0.45) } expect(see(F.MIDST + 0.5, 3, 1.2)).toBeLessThan(-0.6); expect(see(F.MIDST, F.DOOR.floor - 0.1, 2)).toBeCloseTo(F.DOOR.reach, 1) })
  it('carries two white pavilions with a niche between two windows, and two lanterns far back between them', () => { for (const [far, a, b] of F.PAVILIONS) { const l = Math.abs(b - a), mid = (a + b) / 2; expect(Math.abs(b)).toBeLessThan(Math.abs(far)); for (const e of [-1, 1]) expect(see(mid + e * l * 0.265 + 0.2, 21.2, 0)).toBeLessThan(-0.75); expect(see(mid, 22.9, 0)).toBeGreaterThan(-0.65) } for (const c of F.LANTERNS) expect(highest(near(mine, c, -10.1, 1))).toBeGreaterThan(28.9); expect(see(1.2, 20.5, -1)).toBeCloseTo(F.TILED.w, 0) })
  it('flies two flags, that of the country over the door and red with seven stars beside it', () => {
    const flags = academy.flags!(lies); expect(flags).toHaveLength(2); expect(flags[0].cloth).toBeUndefined(); const pale = (u: number, v: number) => flags[1].cloth!(u, v)[2] > 0.5; expect([0.2, 0.4, 0.6, 0.8].every((u) => pale(u, 0.64)) && [0.3, 0.5, 0.7].every((u) => pale(u, 0.36))).toBe(true); expect(pale(0.1, 0.36) || pale(0.5, 0.5) || pale(0.5, 0.9)).toBe(false)
    for (const f of flags) { const [u, w] = axes(FERNANDO.axes, f.x, f.z); expect(mine.some(([a, v, b]) => Math.hypot(a - u, v - (f.y - FERNANDO.foot), b - w) < 0.3)).toBe(true); expect(f.y - FERNANDO.foot).toBeGreaterThan(8) }
  })
  it('has a roof everywhere', () => { for (let u = -16; u < 17; u += 1.7) for (const w of [-1, -4, -7, -10, -13]) expect(over(house.s, mine, u, w), `${u}, ${w}`).toBeGreaterThan(18) })
})
describe('the Casino de Madrid', () => {
  const house = built(club, CASINO), { see, mine, named } = house
  it('is a whole wall from the pavement to the cornice, the gallery deep in it', () => { for (let u = -14.9; u < 14.9; u += 0.31) for (let v = 0.05; v < C.CORNICE[1]; v += 0.37) expect(see(u, v, 2.3), `${u}, ${v}`).toBeGreaterThan(-C.DEPTH - 0.6) })
  it('has five wide windows on the street under red awnings, lanterns between them', () => { expect(C.BAYS).toHaveLength(5); for (const c of C.BAYS) { expect(see(c + 0.5, 4.6, 0.7)).toBeLessThan(-0.35); expect(see(c + 0.5, C.SHADE.low - 0.1, 2)).toBeCloseTo(C.SHADE.out, 1); expect(see(c + 0.5, C.SHADE.low + 0.5, 2)).toBeGreaterThan(0.3) } for (const u of C.PIERS.slice(1, -1)) expect(mine.filter(([a, v, w]) => Math.hypot(a - u, w - C.SCONCE.w) < 0.3 && Math.abs(v - C.SCONCE.v) < 0.8).length).toBeGreaterThan(20) })
  it('has five tall arches on columns before an open gallery, two children of stone on each', () => { for (const c of C.BAYS) { expect(see(c + 0.6, 10.6, 0.2)).toBeLessThan(-C.DEPTH + 0.1); expect(see(c + 0.6, arched(C.ARCH.half, C.ARCH.spring, 0.6) + 0.15, 0.6)).toBeGreaterThan(0.04) } for (const u of C.PIERS.slice(1, -1)) { const w = see(u, 11, 0.5); expect(w).toBeGreaterThan(-0.2); expect(w).toBeLessThan(0.05) } const kids = named('genius_a', 'genius_b'); expect(kids).toHaveLength(12); for (const c of [...C.BAYS, MIDST]) expect(kids.filter((k) => Math.abs(k.u - c) < 1)).toHaveLength(2) })
  it('has arches that are open below, vines with flowers round every one', () => {
    const flat = (c: number, half: number, v: number) => { let n = 0; for (let i = 0; i < house.s.idx.length; i += 3) if ([0, 1, 2].every((k) => { const [u, y, w] = mine[house.s.idx[i + k]]; return Math.abs(y - v) < 0.01 && Math.abs(u - c) < half + 0.01 && w < 0.01 && w > -0.95 })) n++; return n }
    for (const c of C.BAYS) expect(flat(c, C.ARCH.half, C.ARCH.spring), String(c)).toBe(0); const flowers = named('flor'); for (const c of [...C.BAYS, MIDST]) expect(flowers.filter((f) => Math.abs(f.u - c) < 2)).toHaveLength(6)
  })
  it('has a long balcony before them, and a lamp on every pedestal of the roof', () => { for (const c of C.BAYS) expect(see(c, C.SLAB[1] - 0.1, 2.5)).toBeCloseTo(C.OUT, 1); for (const u of C.PIERS) expect(highest(near(mine, u, -0.15, 0.6))).toBeCloseTo(C.LAMP, 0); expect(club.halos!.length).toBeGreaterThan(14) })
  it('has a great arch with a gate of iron, a balcony that swells out over it', () => { for (const [x, v] of [[0.9, 2], [-1.6, 3], [0.9, 5]]) { const w = see(MIDST + x + 0.07, v, 0.5); expect(w, `${x}, ${v}`).toBeLessThan(-0.8) } expect(mine.filter(([u, v, w]) => Math.hypot(u - MIDST, Math.max(v - GATE.spring, 0)) < GATE.half && v > 0 && Math.abs(w + 0.95) < 0.15).length).toBeGreaterThan(600); expect(see(MIDST, C.SLAB[1] - 0.05, 3)).toBeCloseTo(BOW.out + BOW.more, 1); expect(see(MIDST + 3.2, C.SLAB[1] - 0.05, 3)).toBeCloseTo(BOW.out, 1); expect(see(MIDST + 0.5, 11, 0.4)).toBeLessThan(-0.5); expect(see(MIDST + 0.5, arched(TALL.half, TALL.spring, 0.5) + 0.2, 0.6)).toBeGreaterThan(0.04) })
  it('has a tower over the gate: a garlanded arch in a gable, a shield and a crown on its point', () => { const top = highest(mine); expect(top).toBeCloseTo(GABLE.tip, 0); const [x] = mine.find(([, v]) => v === top)!; expect(x).toBeCloseTo(MIDST, 1); for (const v of [25.6, 31]) expect(see(MIDST + 0.3, v, 0.3), String(v)).toBeLessThan(-0.9); for (const e of [-1, 1]) { expect(see(MIDST + e * 3, 26, 0.3)).toBeCloseTo(-0.12, 1); expect(see(MIDST + e * 3, GABLE.shoulder - 0.5, 0.3)).toBeGreaterThan(-0.2) } expect(named('escut')).toHaveLength(1); expect(named('drop').filter((f) => f.v > 23 && f.v < 33).length).toBeGreaterThan(8) })
  it('has slates behind it and a clock to either side', () => { for (const e of [-1, 1]) { const dial = mine.filter(([u, v, w]) => Math.hypot(v - CLOCK.v, w - CLOCK.w) < CLOCK.r + 0.1 && e * (u - MIDST) > 3.6); expect(dial.length, String(e)).toBeGreaterThan(40) } expect(over(house.s, mine, MIDST, -6)).toBeGreaterThan(32) })
  it('has a terrace behind the balustrade, closed flanks', () => { for (let u = -5; u < 14.5; u += 1.7) for (const w of [-1, -4, -7, -10]) expect(over(house.s, mine, u, w), `${u}, ${w}`).toBeGreaterThan(21.5); const look = aside(house, CASINO, [-14.5, -10.84], -Math.PI / 2); for (let u = 0.5; u < 10; u += 0.9) for (let v = 1; v < 21; v += 1.3) expect(look(u, v, 1.3), `${u}, ${v}`).toBeGreaterThan(-0.9) })
})
describe('the three of them', () => {
  const all = [[customs, ADUANA], [academy, FERNANDO], [club, CASINO]] as const
  it('are sound: every corner a number, every facet a face, none too heavy', () => { for (const [t, h] of all) { const { s } = built(t, h); expect(s.pos.every(Number.isFinite), t.name).toBe(true); expect(s.idx.reduce((m, i) => Math.max(m, i), 0)).toBeLessThan(s.corners); expect(s.idx.length % 3).toBe(0); expect(s.corners, t.name).toBeLessThan(260000) } })
  it('hide the plain masses that throw their shade', () => { for (const [t, h] of all) { const { s, mine } = built(t, h); for (const { eaves, ring } of h.parts) { const c = ring.reduce((m, p) => [m[0] + p[0] / ring.length, m[1] + p[1] / ring.length], [0, 0]); for (const [u, w] of ring) { const l = Math.hypot(c[0] - u, c[1] - w), p: Spot = [u + ((c[0] - u) * 1.3) / l, w + ((c[1] - w) * 1.3) / l]; if (within(ring, ...p) > 0.5) expect(over(s, mine, ...p), `${t.name} ${u}, ${w}`).toBeGreaterThan(eaves - 0.6) } } } })
  it('are found by riding past them, each at its own front', () => {
    const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, far = (name: string, p: Spot) => { const s = sights.find((q) => q.name === name)!; return Math.hypot(p[0] - s.x, p[1] - s.z) - s.near }
    const names = ['Real Casa de la Aduana', 'Real Academia de Bellas Artes', 'Casino de Madrid']; names.forEach((name, i) => { const h = all[i][1]; for (const w of [4, 14]) { expect(far(name, spot(h, 0, w) as Spot), name).toBeLessThan(0); for (const other of names) if (other !== name) expect(far(other, spot(h, 0, w) as Spot), `${name}, ${other}`).toBeGreaterThan(0) } })
  })
  it('stand in the game once, their lamps over everybody\'s head', () => { expect(row).toEqual([customs, academy, club]); for (const t of row) for (const l of t.lamps!) expect(l.high).toBeGreaterThan(2.5); expect(readFileSync('src/game.ts', 'utf8').match(/\.\.\.row\b/g)).toHaveLength(1) })
})
