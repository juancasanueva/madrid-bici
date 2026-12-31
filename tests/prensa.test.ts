import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { palace, prensa, TIP } from '../src/city/prensa'
import { CANOPY, PORCH, SPOTS } from '../src/city/prensa/base'
import { FILMS } from '../src/city/prensa/films'
import { bend, FOOT, FRONT, HEIGHTS, HIGH, laid, OUTLINE, PEAK, place, PROW, SIDE, SOFT, STEP, WING } from '../src/city/prensa/places'
import { BASE, CORNICE, GREAT, MAIN, RAIL, ROWS, SLAB, TOP, UPPER } from '../src/city/prensa/plan'
import { ARCH } from '../src/city/prensa/tower'
import { middles, RAILING, SHOPS } from '../src/city/prensa/wing'
import { Shape } from '../src/city/shape'
import { strokes } from '../src/city/strokes'
import type { Spot } from '../src/city/thing'
import { about } from '../src/city/wound'
import { pack, unpacked } from './files'
import { highest, measured, over, sight } from './solid'
import { field, ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), MAP = { x: 0, z: 0, turn: 0 }
const whole = new Shape(); palace.build(whole, lies)
const all = measured(whole, MAP, BASE), facing = (w: typeof WING) => { const m = measured(whole, w, BASE); return { m, look: sight(whole, m) } }
const front = facing(FRONT), side = facing(SIDE), wing = facing(WING)

describe('the plot of the Palacio de la Prensa', () => {
  it('is written down alike for the build of the city', () => { const py = readFileSync('tools/city/prensa.py', 'utf8'); for (const n of [FOOT, ...Object.values(HEIGHTS)]) expect(py).toContain(String(n)); for (const [x, z] of [...STEP, HIGH[0]].slice(0, 3)) expect(py).toContain(`(${x}, ${z})`) })
  it('lets nobody through its walls, and everybody along them on the pavement', () => { for (const w of [FRONT, SIDE, WING]) for (const t of [-0.8, 0, 0.8]) { expect(field.wall(...place(w, t * w.half, -2)), `${t}`).toBeLessThan(0); expect(field.wall(...place(w, t * w.half, 1.2))).toBeGreaterThan(1); expect(field.road(...place(w, t * w.half, 1.2))).toBeLessThan(0); const [x, z] = place(w, t * w.half, -0.1), [p, q] = place(w, t * w.half, 0.7); expect(palace.posts.some((o) => Math.hypot(o.x - x, o.z - z) < o.r)).toBe(true); expect(palace.posts.some((o) => Math.hypot(o.x - p, o.z - q) < o.r)).toBe(false) } })
  it('keeps of the houses only what throws shade, as high as the tower, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) { const spot: Spot = [(walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2]; if (within(OUTLINE, ...spot) < 0.4) continue; seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64) }
    expect(seen).toBeGreaterThan(12); expect(high).toBeGreaterThan(55)
  })
  it('has walls that end where its round corners begin', () => { for (const b of [SOFT, PROW, PEAK, TIP]) for (const [u, p] of [[-b.long / 2, b.from], [b.long / 2, b.to]] as const) { const [x, z] = about(b.round, u); expect(Math.hypot(x - p[0], z - p[1])).toBeLessThan(0.02) } expect(bend([0, 0], [10, 0], [10, -10], 2).long).toBeCloseTo(Math.PI, 6) })
})

describe('the tower of the Palacio de la Prensa', () => {
  it('has a giant round arch on both streets, cut deep into the brick, over a bay of stone that stands out of it', () => {
    for (const [f, k] of [[front, 1], [side, 0.78]] as const) {
      const r = ARCH.r * k; for (const [u, v] of [[0.55, r * 0.93], [r * 0.7, r * 0.55], [-r * 0.85, 0.1]]) expect(f.look(u, ARCH.from + v), `${u}`).toBeLessThan(-ARCH.deep + 0.2)
      expect(f.look(r + 0.2, ARCH.from + 0.1)).toBeGreaterThan(0.02); expect(f.look(0, ARCH.from + r + 0.6)).toBeGreaterThan(0.2)
      for (const [a, b] of ROWS) { expect(f.look(0.3, (a + b) / 2 + 0.3), `${a}`).toBeLessThan(-0.1); expect(f.look(1.35 * k, (a + b) / 2)).toBeGreaterThan(0.03) }
    }
  })
  it('has a great cornice, half columns between windows, an arched row and a balustrade over it', () => {
    for (const [f, w, k] of [[front, FRONT, 1], [side, SIDE, 0.82]] as const) {
      for (let u = -w.half + 0.3; u < w.half; u += 0.9) { expect(f.look(u, GREAT[1] - 0.1), `${u}`).toBeGreaterThan(0.6); expect(over(whole, f.m, u, -0.1)).toBeGreaterThan(TOP - 1.4) }
      for (const c of [-2.5, 0, 2.5]) { for (const [a, b] of UPPER) expect(f.look(c * k + 0.2, b - 0.3), `${c}, ${a}`).toBeLessThan(0); expect(f.look(c * k + 0.2, 53)).toBeLessThan(-0.1) } expect(f.look(1.25 * k + 0.26 * Math.min(k + 0.12, 1), 46.6)).toBeGreaterThan(0.25)
    }
    expect(highest(all.filter((p) => Math.hypot(p[0] + 274, p[2] + 272) > 2))).toBeLessThan(TOP + 2.2); expect(TOP).toBeGreaterThan(57)
  })
  it('has round corners, a balcony on the one and a round light under the cornice of both', () => {
    for (const b of [PROW, PEAK]) for (const a of [-0.35, 0, 0.35]) { const [x, z] = about(b.round, a * b.long, 0.3); expect(over(whole, all, x, z), `${a}`).toBeGreaterThan(GREAT[0]) }
    const [x, z] = about(PROW.round, 0.2, 0.6), low = all.filter((p) => p[1] < 12); expect(over(whole, all.map((p) => (p[1] > 12 ? [999, 0, 999] as const : p)), x, z)).toBeGreaterThan(RAIL - 0.2); expect(low.length).toBeGreaterThan(1000)
  })
  it('leaves no hole over its rooms, nor in its fronts', () => {
    for (let x = -308; x < -268; x += 2.3) for (let z = -318; z < -268; z += 2.1) if (within(OUTLINE, x, z) > 0.7) expect(over(whole, all, x, z), `${x}, ${z}`).toBeGreaterThan(HEIGHTS.hall - 1)
    for (const [f, w, top] of [[front, FRONT, TOP - 1.2], [side, SIDE, TOP - 1.2], [wing, WING, RAILING - 1.2]] as const) for (let u = -w.half + 0.23; u < w.half; u += 0.71) for (let v = 0.8; v < top; v += 0.63) { if (w === FRONT && Math.abs(u) < 1.3 && v < 3.8) continue; expect(f.look(u, v), `${u.toFixed(2)}, ${v.toFixed(2)}`).toBeGreaterThan(-3) }
  })
})

describe('the wing on the Gran Vía', () => {
  const list = middles(WING.half, 6, 1.5, 3.6)
  it('has six bays, each a shop, a great arch over the balcony and a strip of windows between piers of brick', () => {
    expect(SHOPS).toHaveLength(list.length)
    for (const c of list) { expect(wing.look(c + 0.2, 11)).toBeLessThan(-0.2); expect(wing.look(c, SLAB[1] - 0.1)).toBeGreaterThan(0.9); expect(wing.look(c, RAIL - 0.05)).toBeGreaterThan(0.6); for (const [a, b] of ROWS) expect(wing.look(c + 0.3, (a + b) / 2 + 0.3)).toBeLessThan(-0.3); expect(wing.look(c + 1.1, MAIN[1] + 6.8)).toBeGreaterThan(-0.3) }
    for (let i = 0; i + 1 < list.length; i++) expect(wing.look((list[i] + list[i + 1]) / 2, 25)).toBeGreaterThan(0.1); expect(wing.look(list[2], CORNICE[1] - 0.05)).toBeGreaterThan(0.25)
  })
  it('stands on the pavement, which falls along the street, without a gap', () => { for (const [f, w] of [[wing, WING], [front, FRONT], [side, SIDE]] as const) for (let u = -w.half + 0.3; u < w.half; u += 0.8) { if (w === FRONT && Math.abs(u) < PORCH.half) continue; const [x, z] = place(w, u, 0.5); expect(f.look(u, lies(x, z) - BASE + 0.03, 0.5), `${u}`).toBeGreaterThan(-0.7) } })
})

describe('the cinema', () => {
  it('spreads its canopy over the pavement, high enough for everybody, and not over the road', () => {
    for (const u of [-6.5, 0, 6.5]) for (const w of [0.6, 3]) { const [x, z] = place(FRONT, u, w); expect(CANOPY.foot + BASE - lies(x, z)).toBeGreaterThan(3); expect(field.road(x, z)).toBeLessThan(0); expect(over(whole, front.m.map((p) => (p[1] > 7.2 ? [999, 0, 999] as const : p)), u, w)).toBeGreaterThan(CANOPY.top - 0.1) }
    for (const [u, v, w] of front.m) if (v < 2.5 && Math.abs(u) < FRONT.half && w > 0.6 && w < 6) expect.fail(`${u}, ${v}, ${w}`)
  })
  it('shows four films that nobody has made, each name short enough for its panel', () => { expect(FILMS).toHaveLength(4); expect(new Set(FILMS.map((f) => f.name)).size).toBe(4); for (const { name } of FILMS) expect(strokes(name).lines.length).toBeGreaterThan(5) })
  it('has a porch behind two columns with the gate of the passage at its back', () => { expect(front.look(1.78, 1.5)).toBeGreaterThan(-0.2); expect(front.look(0.05, 3.1, -PORCH.deep + 0.1)).toBeLessThan(-PORCH.deep); expect(front.look(0, PORCH.head + 0.5)).toBeGreaterThan(0) })
  it('lights up the street: lamps under the canopy, panels that glow', () => { expect(palace.lamps.length).toBeGreaterThan(6); for (const l of palace.lamps) { expect(l.high).toBeGreaterThan(3); expect(within(OUTLINE, l.x, l.z)).toBeLessThan(0) } expect(palace.halos!.length).toBe(Math.ceil(SPOTS.length / 2)); let bright = 0; for (let i = 0; i < whole.corners; i++) if (whole.feel[i * 4 + 2] > 0.5) bright++; expect(bright).toBeGreaterThan(400) })
  it('ends in a round hall, lower than the wing', () => { for (const a of [-0.4, 0, 0.4]) { const [x, z] = about(TIP.round, a * TIP.long, -0.15); const v = over(whole, all, x, z); expect(v).toBeGreaterThan(HEIGHTS.hall - 0.3); expect(v).toBeLessThan(HEIGHTS.hall + 0.3) } expect(laid(HIGH[0], PEAK.from).half * 2).toBeGreaterThan(7) })
})

it('the Palacio de la Prensa is found by riding past it', () => { const s = (JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }).sights.find((q) => q.name === 'Palacio de la Prensa')!; for (const [x, z] of [place(FRONT, 0, 6), place(WING, -4, 5), place(SIDE, 0, 4)]) expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near) })
it('the Palacio de la Prensa is sound and stands in the game once', () => { expect(prensa).toEqual([palace]); expect(whole.pos.every(Number.isFinite)).toBe(true); expect(whole.idx.length / 3).toBeLessThan(150000) })
