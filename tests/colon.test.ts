import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL as FACE, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { about, at, axes, BOW, DECK, DISC, EDGE, END, FOOT, HALL, HOUSE, INNER, ISLAND, KERB, LOW, MIRROR, NORTH, NORTHERN, ORIGIN, OUTER, OVAL, PLATES, POOL, RAMP, RIM, RING, RISE, ROUND, SHORE, SOUTHERN, STAIRS, STONES, STREET, TOWERS, WALL } from '../src/city/colon/places'
import { colon } from '../src/city/colon'
import { BENCHES, LAMPS } from '../src/city/colon/gardens'
import { CAP } from '../src/city/colon/towers'
import { LONG } from '../src/city/colon/water'
import { Shape } from '../src/city/shape'
import { turned, type Thing } from '../src/city/thing'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, GRASS = 4, SAND = 5, WATER = 6
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Plaza de Colón', () => {
  it('run from the round basin into the gardens and along the wall, and back again', () => { expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z]); for (const [u, w] of [[12, 30], [-14, -50]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) } })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/colon.py', 'utf8')
    for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, ...Object.values(ISLAND), RIM, STREET, DECK, LOW, MIRROR, WALL, OUTER, INNER, ROUND, NORTH, EDGE, DISC, SHORE, RING, END, ...STAIRS, FOOT, ...Object.values(RAMP), ...Object.values(TOWERS), KERB, RISE]) expect(py, `${n}`).toMatch(new RegExp(`[^\\d.]${String(n).replace('.', '\\.')}(\\.0)?[^\\d.]`))
    for (const line of [OVAL, POOL, NORTHERN, SOUTHERN, BOW, STONES, HOUSE, HALL]) for (const [x, z] of line) expect(py.replace(/\s+/g, ' ')).toContain(`(${x}, ${z})`)
    for (const p of PLATES) expect(py).toContain(`(${p.join(', ')})`)
  })
})

describe('the ground of the Plaza de Colón', () => {
  it('has a full oval pool with an island of stone in it, out of the way of the cars', () => {
    const { x, z, turn, half } = ISLAND
    for (const [u, w] of [[0, 0], [5.6, 5.6], [-5.6, 5.6]]) expect(tag(...turned({ x, z, turn }, u, w))).toBe(SLABS)
    for (const [u, w] of [[0, 9], [0, -9], [0, -20], [0, 20], [10, 0], [-10, 0]]) { const p = turned({ x, z, turn }, u, w); expect(tag(...p), `${u}, ${w}`).toBe(WATER); expect(floor.at(...p)).toBeCloseTo(STREET + RISE, 2) }
    for (const [a, b] of OVAL) { const d = Math.hypot(a - x, b - z), p: [number, number] = [x + (a - x) * (1 - 1 / d), z + (b - z) * (1 - 1 / d)]; expect(tag(...p), `${p}`).toBe(SLABS); expect(field.road(a, b), `${a}, ${b}`).toBeLessThan(0) }
  })
  it('has a deck two metres over the street, a pool under its wall and one along its edge', () => {
    for (const w of [-55, -30, -5]) {
      expect(tag(...at(-(WALL + OUTER) / 2, w)), `under the wall ${w}`).toBe(WATER); expect(floor.at(...at(-(WALL + OUTER) / 2, w))).toBeCloseTo(LOW + RISE, 2)
      expect(tag(...at(-9, w)), `over the wall ${w}`).toBe(WATER); expect(floor.at(...at(-9, w))).toBeCloseTo(DECK + RISE, 2)
      expect(tag(...at(0, Math.min(w, -20))), `beside it ${w}`).toBe(SLABS); expect(floor.at(...at(0, Math.min(w, -20)))).toBeCloseTo(DECK, 2)
    }
    // The land behind it carries on at the same height, and the street before it stays where it was.
    for (const w of [-50, -30, -12]) { expect(Math.abs(floor.at(...at(EDGE + 0.4, w)) - DECK), `${w}`).toBeLessThan(0.12); expect(floor.at(...at(-OUTER - 0.6, w))).toBeLessThan(LOW + 0.6) }
  })
  it('can be ridden up to from the north, and from the south over round stairs', () => {
    let last = -Infinity; for (let w = RAMP.foot - 1; w <= NORTH + 1; w += 0.5) { const y = floor.at(...at(-1.5, w)); if (last > -Infinity) expect(Math.abs(y - last), `${w}`).toBeLessThan(0.16); last = y }
    expect(last).toBeCloseTo(DECK, 2); const mid = (STAIRS[0] + STAIRS[1]) / 2, on = (r: number) => floor.at(...at(...about(r, mid, mid + 1, 1)[0]))
    expect(on(DISC - 0.3)).toBeCloseTo(DECK, 1); expect(on(FOOT - 0.1)).toBeLessThan(LOW + 0.25); expect(on((DISC + FOOT) / 2)).toBeCloseTo((DECK + LOW) / 2, 0)
  })
  it('has gravel between its walks of slabs, lawns with trees, and a pool that mirrors the stones', () => {
    for (const [x, z] of [[1130, -760], [1140, -720], [1112, -750]]) expect(tag(x, z), `${x}, ${z}`).toBe(SAND)
    for (const [x, z] of [[1140, -749], [1130, -708], [1190, -730], [1215, -742]]) expect(tag(x, z), `${x}, ${z}`).toBe(SLABS)
    for (const [x, z] of [[1130, -788], [1180, -678]]) expect(tag(x, z), `${x}, ${z}`).toBe(GRASS)
    expect(tag(1202, -728)).toBe(WATER); expect(floor.at(1202, -728)).toBeCloseTo(MIRROR + RISE, 2)
    const trees = town.trees.filter(([x, z]) => x > 1090 && x < 1215 && z > -792 && z < -668); expect(trees.length).toBeGreaterThan(35); expect(trees.filter((t) => t[2] === 6).length).toBeGreaterThan(8)
    for (const [x, z] of trees) expect([WATER, SLABS], `${x}, ${z}`).not.toContain(tag(x, z))
  })
  it('bears no house over the hall below it but for the small one that stands there', () => {
    for (const [x, z] of [[1130, -750], [1160, -730], [1120, -720], [1150, -760], [1175, -700]]) expect(field.wall(x, z), `${x}, ${z}`).toBeGreaterThan(5)
    expect(field.wall(1113, -777.5)).toBeLessThan(-1)
  })
  it('has the two towers across the square as high as they are', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), high = [0, 0]
    for (let o = 0; o < walls.length; o += FACE.width) for (const [i, p] of PLATES.entries()) {
      const c = Math.cos(TOWERS.turn), s = Math.sin(TOWERS.turn), dx = (walls[o + FACE.x0] + walls[o + FACE.x1]) / 2 - TOWERS.x, dz = (walls[o + FACE.z0] + walls[o + FACE.z1]) / 2 - TOWERS.z, u = dx * c + dz * s, w = dz * c - dx * s
      if (u > p[0] - 1 && u < p[2] + 1 && w > p[1] - 1 && w < p[3] + 1) { const b = walls[o + FACE.block] * BLOCK.width; high[i] = Math.max(high[i], blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(40) }
    }
    for (const h of high) expect(h).toBeCloseTo(105, 0); expect(within(HALL, 0, 0)).toBeGreaterThan(0)
  })
})

const pavement = (x: number, z: number) => floor.at(x, z), posts = colon.flatMap((t) => t.posts), shut = colon.flatMap((t) => t.shut ?? [])
const near = ([x, z]: readonly [number, number]) => Math.min(...posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r))
/** Whether a wheel that goes straight from one place to another meets something. */
const stopped = (a: readonly [number, number], b: readonly [number, number]) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1); for (let i = 0; i <= n; i++) if (near([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]) < 0.25) return true; return false }
const built = (t: Thing) => { const s = new Shape(); t.build(s, pavement); return s }

describe('what stands on the Plaza de Colón', () => {
  const [pool, water, garden, twins] = colon
  it('has Columbus in marble eighteen metres over the water, looking south, a herald at each corner and a scene on each side', () => {
    const list = pool.figures!(pavement), one = list.filter((f) => f.name === 'colon'); expect(one).toHaveLength(1)
    expect(Math.hypot(one[0].x - ISLAND.x, one[0].z - ISLAND.z)).toBeLessThan(0.01); expect(one[0].y - STREET).toBeGreaterThan(16); expect(Math.abs(one[0].turn - ISLAND.turn)).toBeLessThan(0.01); expect(one[0].of).toBe('marble')
    expect(list.filter((f) => f.name === 'herald')).toHaveLength(4); expect(list.filter((f) => f.name === 'isabel' || f.name === 'caravel')).toHaveLength(4)
    for (const f of list) expect(Math.hypot(f.x - ISLAND.x, f.z - ISLAND.z)).toBeLessThan(2.7)
  })
  it('keeps wheels out of every pool, and lets them over the ramp, the bridge and the stairs', () => {
    for (const [x, z] of OVAL) expect(stopped([x, z], [ISLAND.x, ISLAND.z]), `${x}, ${z}`).toBe(true)
    for (const w of [-55, -30, -4]) { expect(stopped(at(-22, w), at(-16, w))).toBe(true); expect(stopped(at(2, Math.min(w, -14)), at(-9, Math.min(w, -14)))).toBe(true) }
    for (const a of [0.4, 1.2, 2.2]) expect(stopped(at(...about(5, a, a + 1, 1)[0]), at(...about(14, a, a + 1, 1)[0])), `${a}`).toBe(true)
    expect(stopped(at(-1.3, RAMP.foot - 2), at(-1.3, -20))).toBe(false); expect(stopped(at(0, -20), at(0, -5))).toBe(false)
    const mid = (STAIRS[0] + STAIRS[1]) / 2; expect(stopped(at(...about(FOOT + 2, mid, mid + 1, 1)[0]), at(...about(13, mid, mid + 1, 1)[0]))).toBe(false)
    for (const [x, z] of [at(-16, -30), at(-9, -30), at(0, 9), [ISLAND.x, ISLAND.z], [1202, -728]] as const) expect(shut.some((ring) => within(ring, x, z) > 0), `${x}, ${z}`).toBe(true)
    expect(shut.some((ring) => within(ring, ...at(0, 4)) > 0)).toBe(false)
  })
  it('has water that falls before the letters, from under the band into the lower pool', () => {
    const [wall] = water.jets!(pavement), [film] = wall.curtains!; expect(film.y).toBeGreaterThan(LOW + 1.8); expect(film.foot).toBeCloseTo(LOW + RISE, 2); expect(LONG).toBeLessThan(-NORTH - 8)
    for (const [x, z] of film.line) { const [u, w] = axes(x, z), r = w > 0 ? Math.hypot(u, w) : -u; expect(r).toBeGreaterThan(WALL + 0.2); expect(r).toBeLessThan(OUTER) }
  })
  it('flies the great flag well over the trees, from a mast of fifty metres', () => { const [f] = garden.flags!(pavement); expect(f.long).toBe(21); expect(f.y - pavement(f.x, f.z)).toBeGreaterThan(49); expect(near([f.x, f.z])).toBeLessThan(0) })
  it('has benches to sit on between lamps, none of them in the water or on a lawn', () => {
    expect(garden.lamps.length).toBeGreaterThan(30); expect(garden.seats!(pavement).length).toBeGreaterThan(80)
    for (const b of BENCHES) expect([WATER, GRASS], `${b.x}, ${b.z}`).not.toContain(tag(b.x, b.z)); for (const [x, z] of LAMPS) expect(tag(x, z), `${x}, ${z}`).not.toBe(WATER)
    for (const [x, z] of town.trees) expect(Math.min(...BENCHES.map((b) => Math.hypot(b.x - x, b.z - z))), `${x}, ${z}`).toBeGreaterThan(0.9)
  })
  it('weighs little enough for a phone', () => { for (const [t, most] of [[pool, 90_000], [water, 14_000], [garden, 40_000], [twins, 26_000]] as const) { const n = built(t).corners; expect(n, t.name).toBeLessThan(most); expect(n, t.name).toBeGreaterThan(2000) } })
  it('has towers whose green head lies over everything about them', () => { const s = built(twins); let top = 0; for (let i = 1; i < s.pos.length; i += 3) top = Math.max(top, s.pos[i]); expect(top - 14).toBeGreaterThan(CAP.to + 15); expect(top - 14).toBeLessThan(134) })
})
