import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ballroom, cason, PLATFORM } from '../src/city/cason'
import { ARCH, from, LOGGIA, MID, STEPS } from '../src/city/cason/east'
import { at, by, CASON, HOUSES, ISLE, QUEEN, type Part } from '../src/city/cason/places'
import { BLOCK as PIER, monument, RAIL, UP, WORDS } from '../src/city/cason/monument'
import { BASE, DEEP, FLOOR, LEDGE } from '../src/city/cason/plan'
import { EAST, EAVES, FIVE, GALLERY, THREES } from '../src/city/cason/sides'
import { ATTIC, COLUMNS, DOOR, HEADS, REAR, WING } from '../src/city/cason/west'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Roads } from '../src/city/roads'
import { Shape } from '../src/city/shape'
import { divided, type Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the Casón', () => {
  it('run along its front towards the Academia and out to the west', () => { const [u, w] = axes(CASON, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeGreaterThan(CASON.z); expect(at(0, 10)[0]).toBeLessThan(CASON.x); expect(by(0, 3)[0]).toBeCloseTo(QUEEN.x - 3, 6) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/cason.py', 'utf8'); for (const n of [CASON.x, CASON.z, CASON.turn, QUEEN.x, QUEEN.z, ISLE, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring)) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Casón', () => {
  it('lets nobody through its walls, and everybody round it', () => {
    for (const [u, w] of [[-9, -4], [9, -4], [0, -8], [0, -20], [0, -40], [9, -40], [0, -60], [0, -66]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 4], [-9, 3], [9, 3], [0, -72]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CASON, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(20)
  })
  it('climbs from the front towards the Academia to that towards the Retiro', () => expect(land.at(...at(0, -72)) - land.at(...at(0, 3))).toBeGreaterThan(2.5))
})

describe('the island of the monument', () => {
  it('lies out of the road, which goes by on both sides', () => {
    for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; expect(field.road(...by(Math.cos(a) * (ISLE - 0.7), Math.sin(a) * (ISLE - 0.7))), String(k)).toBeLessThan(0) }
    for (const u of [-6.6, 6.6]) expect(field.road(...by(u, 0)), String(u)).toBeGreaterThan(0)
  })
  it('is not driven over: cars, vans and buses keep a body\'s breadth from its kerb, whichever way they turn', () => {
    const map = JSON.parse(readFileSync('public/city/town.json', 'utf8')), roads = new Roads(map.streets, map.signals), open = roads.lanes.filter((l) => !roads.shut.has(l)); let near = 99
    for (const l of open) for (const way of [l, ...roads.onward(l)]) for (let s = 0; s <= way.long; s += 0.5) { const p = roads.at(way, s); near = Math.min(near, Math.hypot(p.x - QUEEN.x, p.z - QUEEN.z)) }
    // They do go by, half a bus and a bit away from its corners at the nearest.
    expect(near).toBeGreaterThan(ISLE / Math.cos(Math.PI / 8) + 1.275); expect(near).toBeLessThan(9)
  })
})

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), built = (t: { build: (s: Shape, g: typeof lies) => unknown }) => { const s = new Shape(); t.build(s, lies); return s }
const sound = (s: Shape) => s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite) && s.tone.every(Number.isFinite), lowest = (list: Point[]) => list.reduce((m, p) => Math.min(m, p[1]), Infinity)
const house = built(ballroom), all = measured(house, CASON, BASE)

describe('the front of the Casón towards the Academia', () => {
  it('has four fluted columns between the deck and the beam, a deep loggia behind them', () => {
    expect(sound(house)).toBe(true); expect(COLUMNS.u).toHaveLength(4); for (const u of COLUMNS.u) { const list = near(all, u, COLUMNS.w, 1.02).filter((p) => p[1] > COLUMNS.foot - 0.01 && p[1] < COLUMNS.head + 0.01); expect(lowest(list), `${u}`).toBeCloseTo(COLUMNS.foot, 1); expect(highest(list), `${u}`).toBeCloseTo(COLUMNS.head, 1); expect(list.length, `${u}`).toBeGreaterThan(300) }
    expect(COLUMNS.w - REAR).toBeGreaterThan(9); expect(COLUMNS.foot).toBeLessThan(LEDGE[1])
  })
  it('stands between two wings with a gable and a door each', () => {
    for (const e of [-1, 1]) {
      const u = e * WING.u, top = near(all, u, 0.3, 0.5); expect(highest(top), `${e}`).toBeGreaterThan(HEADS.cornice + HEADS.gable); expect(over(house, all, u, -4)).toBeGreaterThan(HEADS.top - 0.1)
      for (const [a, v] of [[u - DOOR.half, DOOR.head], [u + DOOR.half, DOOR.head]]) expect(all.some((p) => Math.abs(p[0] - a) < 0.01 && Math.abs(p[1] - v) < 0.01 && Math.abs(p[2]) < 0.01), `${a}`).toBe(true); const [x, z] = at(u, 1); expect(Math.abs(lies(x, z) - BASE)).toBeLessThan(0.35)
    }
    expect(ATTIC.top).toBeLessThan(HEADS.top)
  })
  it('has its name on the beam, three wreaths over it, the flag above', () => {
    const name = all.filter((p) => Math.abs(p[0]) < 4.6 && p[1] > 14.95 && p[1] < 15.26 && p[2] > -2.4 && p[2] < -2.36); expect(name.length).toBeGreaterThan(400); expect(ballroom.figures!(lies).filter((f) => f.name === 'laurea')).toHaveLength(3); const [f] = ballroom.flags!(lies); expect(Math.abs(axes(CASON, f.x, f.z)[0])).toBeLessThan(0.3); expect(f.y - BASE).toBeGreaterThan(HEADS.top + 2)
  })
})

describe('the front of the Casón towards the Retiro', () => {
  it('has three arches one can look into, six columns over them, its name on top', () => {
    expect(ARCH.at).toHaveLength(3); for (const c of ARCH.at) { const crown = near(all, ...from(c, 0), 0.3).filter((p) => p[1] > ARCH.spring && p[1] < ARCH.spring + ARCH.r + 0.02); expect(highest(crown), `${c}`).toBeCloseTo(ARCH.spring + ARCH.r, 1) }
    expect(LOGGIA.u).toHaveLength(6); for (const u of LOGGIA.u) { const list = near(all, ...from(u, LOGGIA.w), 0.66).filter((p) => p[1] > LOGGIA.foot - 0.01 && p[1] < LOGGIA.head + 0.01); expect(lowest(list), `${u}`).toBeCloseTo(LOGGIA.foot, 1); expect(highest(list), `${u}`).toBeCloseTo(LOGGIA.head, 1); expect(list.length, `${u}`).toBeGreaterThan(100) }
    const name = all.filter((p) => p[2] < MID.w - 0.003 && p[2] > MID.w - 0.02 && p[1] > LOGGIA.head + 0.8 && p[1] < LOGGIA.head + 2.1); expect(name.length).toBeGreaterThan(500)
  })
  it('has wide steps from its platform to the pavement that nobody rides up', () => {
    for (let i = 0; i < STEPS.many; i++) expect(over(house, all, ...from(9, STEPS.out + (i - 0.5) * STEPS.deep)), `${i}`).toBeCloseTo(FLOOR - i * STEPS.high, 2); for (const u of [-10, 0, 10]) { const y = lies(...at(...from(u, STEPS.out + STEPS.many * STEPS.deep + 0.3))) - BASE; expect(Math.abs(FLOOR - STEPS.many * STEPS.high - y), `${u}`).toBeLessThan(0.25) }
    expect(ballroom.shut).toHaveLength(1); expect(within(PLATFORM, ...from(8, 1.5))).toBeGreaterThan(0.5); expect(within(PLATFORM, ...from(0, 5))).toBeLessThan(0)
  })
})

describe('the long sides and the roofs of the Casón', () => {
  const RING = HOUSES, line = (e: number): Spot[] => (e < 0 ? [RING.east.ring[3], RING.middle.ring[3], RING.middle.ring[0], RING.west.ring[0]] : [RING.west.ring[5], RING.middle.ring[1], RING.middle.ring[2], RING.east.ring[2]]) as Spot[]
  it('go down to the climbing street all along', () => { for (const e of [-1, 1]) for (const p of line(e)) { const list = near(all, ...p, 0.4); expect(lowest(list), String(p)).toBeCloseTo(DEEP, 1) } for (const e of [-1, 1]) for (const p of divided(line(e), 2)) expect(lies(...at(...p)) - BASE, String(p)).toBeGreaterThan(DEEP + 0.3) })
  it('have their windows in threes, fives and threes', () => {
    expect([EAST.length, FIVE.length, THREES.length]).toEqual([3, 5, 3]); for (const e of [-1, 1]) { const [a, b, c, d] = line(e), mid = ([p, q]: [Spot, Spot]): Spot => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [one, two, three] = [[a, b], [b, c], [c, d]].map((x) => mid(x as [Spot, Spot])), [broad, thin] = e < 0 ? [one, three] : [three, one]
      for (const [m, list, v] of [[broad, EAST, 7.55], [two, FIVE, 8.05], [thin, THREES, 12.35]] as [Spot, number[], number][]) for (const k of list) expect(near(all, m[0], m[1] + k, 0.95).some((p) => Math.abs(p[1] - v) < 0.02), `${e} ${v} ${k}`).toBe(true) }
  })
  it('are closed on top, the ends higher than the middle', () => {
    for (let u = -12; u < 12.5; u += 1.6) for (let w = -64; w < -8.5; w += 1.9) for (const p of [RING.west, RING.middle, RING.east]) if (within(p.ring as Spot[], u, w) > 0.6) expect(over(house, all, u, w), `${u}, ${w}`).toBeGreaterThan(GALLERY.floor)
    for (const [u, w, high] of [[0, -57, EAVES.top + 2], [9.5, -18, EAVES.top + 1], [-9.5, -18, EAVES.top + 1], [0, -39, GALLERY.top + 1]]) expect(over(house, all, u, w), `${u}, ${w}`).toBeGreaterThan(high); expect(over(house, all, 0, -8)).toBeGreaterThan(ATTIC.top - 0.1)
  })
  it('stands in the game', () => { expect(cason).toContain(ballroom); expect(ballroom.lamps.length).toBeGreaterThan(3) })
})

describe('the monument to María Cristina', () => {
  const s = built(monument), y = lies(...by(0, 0)), stone = measured(s, QUEEN, y), far = (p: Point) => Math.hypot(p[0], p[2]), figures = monument.figures!(lies), of = (n: string) => figures.filter((f) => f.name === n), place = (f: { x: number; z: number }) => axes(QUEEN, f.x, f.z)
  it('stands on its island inside a railing nobody rides through', () => {
    expect(sound(s)).toBe(true); expect(Math.max(...stone.map(far))).toBeLessThan(ISLE + 0.1); const mine = stone.filter((p) => far(p) > RAIL.far - 0.1); expect(highest(mine)).toBeGreaterThan(RAIL.high); expect(highest(mine)).toBeLessThan(2)
    for (let k = 0; k < 64; k++) { const a = (k * Math.PI) / 32, [x, z] = by(Math.sin(a) * RAIL.far * 1.03, Math.cos(a) * RAIL.far * 1.03); expect(Math.min(...monument.posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r)), String(k)).toBeLessThan(0.2) }
  })
  it('has the queen on top looking down the street, a muse on the block before her, bronze round the drum', () => {
    const [queen] = of('cristina'), [muse] = of('musica'); expect(figures).toHaveLength(6); expect(Math.hypot(...place(queen))).toBeLessThan(0.01); expect(queen.y - y).toBeCloseTo(UP.stand + 0.17, 5); expect(queen.of).toBe('umber'); expect(over(s, stone, 0.3, 0.1)).toBeCloseTo(queen.y - y, 1); expect(queen.turn).toBeCloseTo(QUEEN.turn, 6)
    const [u, w] = place(muse); expect(u).toBeCloseTo(0, 5); expect(over(s, stone, u, w)).toBeCloseTo(PIER.top, 1); expect(muse.y - y).toBeCloseTo(PIER.top, 5); expect(w).toBeGreaterThan(1.5); expect(of('escena')).toHaveLength(3); for (const f of of('escena')) expect(f.y - y).toBeGreaterThan(UP.band)
    const [arms] = of('royal'); expect(arms.y - y + 3.2 * arms.size!).toBeLessThan(UP.stand)
  })
  it('names her on the drum, and on the band below what she founded', () => { expect(WORDS).toHaveLength(7); expect(stone.filter((p) => p[2] > 0.98 && p[2] < 1.01 && p[1] > 5.3 && p[1] < 6.05 && Math.abs(p[0]) < 0.45).length).toBeGreaterThan(150); expect(cason).toEqual([ballroom, monument]) })
})
