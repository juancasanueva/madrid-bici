import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { cortes } from '../src/city/cortes'
import { APSE, BASE, SIDES, TOP } from '../src/city/cortes/plan'
import { COLUMNS, NAME, PEDESTAL, PEDIMENT, ROW, STEPS } from '../src/city/cortes/porch'
import { CUBES, GREAT, LAMPS, LOOKS, RINGS, slope, STEP, STONES, UP, WALL as RIM, WOODEN } from '../src/city/cortes/square'
import { at, axes, BED, BODY, CERVANTES, HEDGE, ORIGIN, SQUARE } from '../src/city/cortes/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { forms, type Figure } from '../src/city/oriente/figures'
import { SPOTS } from '../src/city/landmarks'
import { STUFF, Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, SOIL = 14
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Congreso', () => {
  it('run from the middle of its columns into the square, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[45, 30], [-20, -60]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // Cervantes where the street map has him.
    const [x, z] = at(...CERVANTES); expect(x).toBeCloseTo(510.2, 0); expect(z).toBeCloseTo(264.7, 0)
  })
  it('are written down alike for the build of the city', () => { const py = readFileSync('tools/city/cortes.py', 'utf8'); for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, BED, ...[BODY, SQUARE, HEDGE].flat(2)]) expect(py, `${n}`).toContain(String(n)) })
})

describe('the ground of the Plaza de las Cortes', () => {
  it('is paved from street to street, with a bed under the hedge', () => {
    for (const [u, w] of [[0, 25], [32, 30], [32, 38], [40, 30], [10, 45], [5, 60], [-10, 30], [54, 25]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(SLABS)
    for (let i = 1; i < HEDGE.length; i++) { const [a, b] = [HEDGE[i - 1], HEDGE[i]]; expect(tag((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), `${i}`).toBe(SOIL) }
  })
  it('has its cedars, holm oaks and planes, and nothing of the lists', () => {
    const near = town.trees.map(([x, z, kind, tall]) => [...axes(x, z), kind, tall]).filter(([u, w]) => within(SQUARE, u, w) > 0)
    expect(near).toHaveLength(16); expect(near.filter((t) => t[2] === 8).length).toBeGreaterThan(3); expect(near.filter((t) => t[2] === 7).length).toBeGreaterThan(3)
    for (const [u, w] of near) expect(Math.hypot(u - CERVANTES[0], w - CERVANTES[1])).toBeGreaterThan(6)
    for (const list of [town.lamps, town.benches] as unknown as number[][][]) for (const [x, z] of list) expect(within(SQUARE, ...axes(x, z)), `${axes(x, z)}`).toBeLessThan(0)
  })
  it('leaves the porch open, and lets nobody through the house', () => {
    for (const u of [-6, 0, 6]) for (const w of [0.5, 4, 8]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(0)
    for (const [u, w] of [[-20, -10], [0, -30], [20, -50], [0, -66]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
  })
  it('keeps of the house only what throws shade, with no front of its own, and no model beside its place', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes((walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      const b = walls[o + WALL.block] * BLOCK.width
      // The covered bridge to the house across the street in the west hangs high over it, and ends in its wall.
      if (within(BODY, u, w) < 0.2 || blocks[b + BLOCK.foot] > 12) continue
      many++; expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(8)
    expect(SPOTS.some((s) => s.name === 'congreso')).toBe(false)
  })
})

describe('the house of the Congreso', () => {
  const house = cortes[0], ground_ = (x: number, z: number) => land.at(x, z) + 0.13; let s: Shape
  /** Its corners in the axes of the house: across, over the floor of the porch, out into the street. */
  const corners = () => Array.from({ length: s.corners }, (_, i) => { const [u, w] = axes(s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1] - BASE, w] as const })
  beforeAll(() => { s = new Shape(); house.build(s, ground_) })

  it('stands on its plot, as high as it is, in no more than it needs', () => {
    let high = -Infinity
    for (const [u, v, w] of corners()) { expect(u > SIDES.west - 1.2 && u < SIDES.east + 1.2 && w > APSE.back - 1.2 && w < STEPS.end + 0.3, `${u}, ${v}, ${w}`).toBe(true); high = Math.max(high, v) }
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true)
    expect(PEDIMENT.apex).toBeGreaterThan(TOP + 1); expect(high).toBeGreaterThan(PEDIMENT.apex); expect(s.corners).toBeLessThan(130_000)
  })
  it('has six fluted columns with leaves on their heads, and four flat ones behind them', () => {
    expect(COLUMNS).toHaveLength(6); const heads = house.figures!(ground_).filter((f) => f.name === 'corinth'); expect(heads).toHaveLength(10)
    for (const c of COLUMNS) {
      const round = corners().filter(([u, v, w]) => v > 2 && v < 5 && Math.hypot(u - c, w - ROW) < 0.45); expect(round.length, `${c}`).toBeGreaterThan(80)
      expect(heads.filter((f) => { const [u, w] = axes(f.x, f.z); return Math.hypot(u - c, w - ROW) < 0.01 })).toHaveLength(1)
      // Nobody rides through them.
      expect(house.posts.some((p) => { const [u, w] = axes(p.x, p.z); return Math.hypot(u - c, w - ROW) < 0.8 }), `${c}`).toBe(true)
    }
  })
  it('bears its name between the capitals and the cornice', () => {
    expect(NAME.text).toBe('CONGRESO DE LOS DIPUTADOS')
    const letters = corners().filter(([u, v, w], i) => w > NAME.w && w < NAME.w + 0.12 && v > NAME.v - 0.05 && v < NAME.v + NAME.high + 0.05 && Math.abs(u) < 5 && s.tone[i * 3] < 0.05)
    expect(Math.max(...letters.map(([u]) => u))).toBeGreaterThan(4); expect(Math.min(...letters.map(([u]) => u))).toBeLessThan(-4)
  })
  it('leads down to the street in steps no higher than one climbs, as far as the pavement falls', () => {
    const treads = [...new Set(corners().filter(([u, v, w]) => Math.abs(u) < STEPS.half + 0.01 && w > STEPS.start - 0.01 && v <= 0.001 && v > -3).map(([, v]) => Math.round(v * 1000) / 1000))].sort((a, b) => b - a)
    expect(treads[0]).toBeCloseTo(0, 2)
    for (let i = 1; i < STEPS.many; i++) expect(treads[i - 1] - treads[i], `${i}`).toBeLessThan(0.18)
    expect(-STEPS.many * STEPS.high).toBeLessThan(ground_(...at(STEPS.half, STEPS.end)) - BASE)
  })
  it('has windows on all four sides, and goes down into the ground', () => {
    const panes: number[][] = []; for (let i = 0; i < s.corners; i++) if (s.feel[i * 4 + 3] % 32 === STUFF.glass) panes.push([...axes(s.pos[i * 3], s.pos[i * 3 + 2])])
    const near = (own: (u: number, w: number) => boolean) => panes.filter(([u, w]) => own(u, w)).length / 4
    expect(near((_, w) => w > SIDES.front - 0.8)).toBeGreaterThanOrEqual(24)
    for (const side of [near((u) => u < SIDES.west + 0.9), near((u) => u > SIDES.east - 0.9)]) expect(side).toBeGreaterThanOrEqual(45)
    expect(near((_, w) => w < SIDES.back + 0.9)).toBeGreaterThanOrEqual(24)
    const low = corners()
    for (const [u, w] of [[-20, SIDES.front], [20, SIDES.front], [SIDES.east, -10], [SIDES.east, -50], [SIDES.west, -30], [22, SIDES.back], [0, APSE.back], [-20, SIDES.back]] as const) {
      const near_ = low.filter(([a, , c]) => (w === SIDES.front || w === SIDES.back || w === APSE.back ? Math.abs(c - w) < 0.6 && Math.abs(a - u) < 16 : Math.abs(a - u) < 0.6 && Math.abs(c - w) < 20))
      expect(Math.min(...near_.map(([, v]) => v)), `${u}, ${w}`).toBeLessThan(ground_(...at(u, w)) - BASE)
    }
  })
})

/** Corners of a figure where it stands, in the axes of the house: across, over the floor of the porch, out into the street. */
const shapes = forms(pack('models/cortes.bin.gz')), standing = (f: Figure) => {
  const at_ = shapes.get(f.name)![0].getAttribute('position'), c = Math.cos(f.turn), k = Math.sin(f.turn), m = f.size ?? 1
  return Array.from({ length: at_.count }, (_, i) => { const [x, y, z] = [at_.getX(i) * m, at_.getY(i) * m, at_.getZ(i) * m], [u, w] = axes(f.x + x * c - z * k, f.z + x * k + z * c); return [u, f.y + y - BASE, w] as const })
}
const span = (list: (readonly number[])[], k: number) => list.reduce(([a, b], p) => [Math.min(a, p[k]), Math.max(b, p[k])], [Infinity, -Infinity])
const pavement = (x: number, z: number) => land.at(x, z) + 0.13

describe('the figures of the house', () => {
  const list = cortes[0].figures!(pavement), one = (name: string) => list.filter((f) => f.name === name)
  it('are two lions that rest on the pedestals beside the steps, each a paw on its ball, larger than life', () => {
    for (const [name, e] of [['leon_a', 1], ['leon_b', -1]] as const) {
      expect(one(name)).toHaveLength(1)
      const all = standing(one(name)[0]), [u0, u1] = span(all, 0), [v0, v1] = span(all, 1), [w0, w1] = span(all, 2)
      const [from, to] = [PEDESTAL.from, PEDESTAL.to].map((u) => u * e).sort((a, b) => a - b)
      expect(u0, name).toBeGreaterThan(from - 0.12); expect(u1, name).toBeLessThan(to + 0.12); expect(w1, name).toBeLessThan(PEDESTAL.front + 0.12)
      expect(v0, name).toBeLessThan(0.2); expect(v1 - v0, name).toBeGreaterThan(1.6); expect(v1 - v0, name).toBeLessThan(2.6); expect(w1 - w0, name).toBeGreaterThan(1.5)
    }
  })
  it('are thirty and more in the field of the pediment, under its slopes and not over its edge', () => {
    expect(one('cortes')).toHaveLength(1)
    const all = standing(one('cortes')[0]), [u0, u1] = span(all, 0)
    expect(u1 - u0).toBeGreaterThan(9); expect(Math.abs(u1 + u0)).toBeLessThan(0.6)
    for (const [u, v] of all) if (v > PEDIMENT.apex - PEDIMENT.fall * Math.abs(u)) throw new Error(`${u}, ${v} stands out of the slope`)
  })
  it('are light enough for a telephone: a far form of a tenth at most', () => {
    for (const [name, [fine, , far]] of shapes) expect(far.index!.count / fine.index!.count, name).toBeLessThan(0.1)
  })
  it('stand where no cabinet or lamp of the street is put into the walls', () => {
    const { room } = cortes[0]
    BODY.forEach(([u, w], i) => { const [U, W] = BODY[(i + 1) % BODY.length], n = Math.ceil(Math.hypot(U - u, W - w)); for (let k = 0; k <= n; k++) { const [x, z] = at(u + ((U - u) * k) / n, w + ((W - w) * k) / n); expect(room.some((r) => Math.hypot(r.x - x, r.z - z) < r.r + 0.3), `${i}: ${k}`).toBe(true) } })
  })
})

describe('the square before the Congreso', () => {
  const by = (part: string) => cortes.filter((t) => t.name.includes(part)), [monument] = by('Cervantes'), [bed] = by('hedge'), [cubes] = by('cubes'), [benches] = by('benches')
  const trees = town.trees.map(([x, z]) => axes(x, z)), away = (a: Spot, list: Spot[]) => Math.min(...list.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))
  const hedge = (u: number, w: number) => Math.min(...HEDGE.slice(1).map((b, i) => { const a = HEDGE[i], [dx, dz] = [b[0] - a[0], b[1] - a[1]], t = Math.min(1, Math.max(0, ((u - a[0]) * dx + (w - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + dx * t - u, a[1] + dz * t - w) }))
  it('has Cervantes on his pedestal, who looks over the street at the house, and four scenes in bronze under him', () => {
    const y = pavement(...at(...CERVANTES)), list = monument.figures!(pavement), [man, ...scenes] = list
    expect(man.name).toBe('cervantes_b'); expect(axes(man.x, man.z)[0]).toBeCloseTo(CERVANTES[0], 3)
    const feet = span(standing(man), 1)[0] + BASE - y; expect(Math.abs(feet - UP.top)).toBeLessThan(0.2)
    const [u, w] = [-Math.sin(LOOKS), Math.cos(LOOKS)]; expect(w).toBeLessThan(-0.8); expect(u).toBeGreaterThan(0)
    expect(scenes).toHaveLength(4); for (const f of scenes) { expect(f.y - y).toBeGreaterThan(UP.die); expect(f.y - y).toBeLessThan(UP.flutes) }
  })
  it('has steps about him that people sit on with their feet on the ring below', () => {
    const seats = monument.seats!(pavement), y = pavement(...at(...CERVANTES)); expect(seats).toHaveLength(12)
    for (const p of seats) {
      const r = Math.hypot(...axes(p.x, p.z).map((v, i) => v - CERVANTES[i]) as Spot), [u, w] = axes(p.x + Math.sin(p.look) * 0.4, p.z - Math.cos(p.look) * 0.4)
      expect(p.high - y).toBeCloseTo(RINGS[2][1]); expect(r).toBeLessThan(RINGS[1][0]); expect(Math.hypot(u - CERVANTES[0], w - CERVANTES[1])).toBeGreaterThan(RINGS[1][0])
    }
    expect(monument.posts.length).toBeGreaterThan(12)
  })
  it('is closed to the street in the east by a hedge in a trough of granite, with a long step to sit on before it', () => {
    const s = new Shape(), g = new Shape(); bed.build(s, pavement); bed.leafy!(g, pavement); expect(g.idx.length).toBeGreaterThan(3000)
    for (let i = 0; i < s.corners; i += 7) { const [x, y, z] = [s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]]; expect(hedge(...axes(x, z))).toBeLessThan(STEP.off + 0.25); expect(y - pavement(x, z)).toBeLessThan(RIM.high + 0.12) }
    const seats = bed.seats!(pavement); expect(seats.length).toBeGreaterThan(40)
    for (const p of seats) { const [u, w] = axes(p.x, p.z), [a, b] = axes(p.x + Math.sin(p.look), p.z - Math.cos(p.look)); expect(hedge(a, b), `${u}, ${w}`).toBeGreaterThan(hedge(u, w) + 0.5); expect(hedge(u, w)).toBeGreaterThan(RIM.off) }
  })
  it('keeps cars off with cubes along both kerbs, that stand on the pavement and let people through', () => {
    for (const [u, w] of CUBES) { expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(-0.3); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(-2.2); expect(away([u, w], CUBES.filter(([a]) => a !== u))).toBeGreaterThan(1.6) }
    expect(cubes.posts).toHaveLength(CUBES.length)
  })
  it('has benches and lamps that stand clear of the trees, the bed, the road and of each other', () => {
    const wooden = WOODEN.map(([u, w]): Spot => [u, w]), all: Spot[] = [...STONES, ...wooden, ...LAMPS, ...GREAT]
    all.forEach((p, i) => {
      const what = `${p}`; expect(away(p, trees), what).toBeGreaterThan(1); expect(hedge(...p), what).toBeGreaterThan(STEP.off + 0.3); expect(away(p, all.filter((_, k) => k !== i)), what).toBeGreaterThan(1.6); expect(away(p, CUBES), what).toBeGreaterThan(0.6)
      expect(Math.hypot(p[0] - CERVANTES[0], p[1] - CERVANTES[1]), what).toBeGreaterThan(4.5); expect(field.road(...at(...p)), what).toBeLessThan(-0.5); expect(field.wall(...at(...p)), what).toBeGreaterThan(0.8)
    })
    expect(benches.seats!(pavement).length).toBeGreaterThan(24)
    // The glow hangs in the lanterns, though the land falls.
    for (const [u, w] of [...LAMPS, ...GREAT]) expect(Math.abs(slope(u, w) - pavement(...at(u, w))), `${u}, ${w}`).toBeLessThan(0.25)
  })
  it('is shown to two groups, who stand on open ground', () => {
    const tours = cortes.flatMap((t) => t.tours ?? []); expect(tours).toHaveLength(2)
    for (const { x, z } of tours) { expect(field.road(x, z)).toBeLessThan(-1.5); expect(field.wall(x, z)).toBeGreaterThan(1.5); expect(away(axes(x, z), trees)).toBeGreaterThan(1); expect(cortes.every((t) => t.posts.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + 0.3))).toBe(true) }
  })
  it('is made of numbers and of no more faces than it needs', () => {
    let faces = 0
    for (const t of cortes) { const s = new Shape(); t.build(s, pavement); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite) && s.tone.every(Number.isFinite), t.name).toBe(true); faces += s.idx.length / 3 }
    expect(faces).toBeLessThan(400_000)
  })
})
