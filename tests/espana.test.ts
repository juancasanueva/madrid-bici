import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Town } from '../src/city/data'
import { EDGE, edged, foot, hemmed, resting } from '../src/city/espana/beds'
import { MASTS, POSTS } from '../src/city/espana/masts'
import { growing } from '../src/city/espana/patches'
import { ARCS, HOLLOW, KNOTS, RING, TRACK } from '../src/city/espana/places'
import { share, sown, within } from '../src/city/espana/planting'
import { below, MOUTH, walls } from '../src/city/espana/tunnel'
import { Floor } from '../src/city/floor'
import { turf } from '../src/city/grass'
import { Land } from '../src/city/map'
import { pack } from './files'

const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town, meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8'))
const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land)
/** The beds of this square: others lie at the Plaza de Cibeles. */
const own = town.beds.filter(([, [[x]]]) => x < 0)
const SLAB = 12, BROWN = 13, SOIL = 14, LAWN = 4, SAND = 5, ROAD = 0
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
/** The place farthest from all edges, and from the monument. */
const middle = (edge: [number, number][]) => { let best: [number, number] = edge[0], far = -Infinity; const xs = edge.map((p) => p[0]), zs = edge.map((p) => p[1]); for (let i = 1; i < 30; i++) for (let j = 1; j < 30; j++) { const x = Math.min(...xs) + ((Math.max(...xs) - Math.min(...xs)) * i) / 30, z = Math.min(...zs) + ((Math.max(...zs) - Math.min(...zs)) * j) / 30, d = Math.min(within(edge, x, z), Math.hypot(x + 849.75, z + 572.7) - 14); if (d > far) { far = d; best = [x, z] } } return best }

describe('the floor of the Plaza de España', () => {
  it('has slabs all over the great circle and up to the road', () => {
    for (let a = 0; a < 6.28; a += 0.4) for (const r of [0, 12, 22, 29]) expect(tag(RING.x + Math.cos(a) * r, RING.z + Math.sin(a) * r), `${a}, ${r}`).toBe(SLAB)
    for (const [x, z] of [[HOLLOW.x, HOLLOW.z], ...KNOTS]) expect(tag(x, z), `${x}, ${z}`).toBe(SLAB)
  })
  it('has a brown path for bicycles north of it', () => { for (const [x, z] of TRACK.slice(1, -1)) expect(tag(x, z), `${x}, ${z}`).toBe(BROWN) })
  it('has sand under the old planes', () => { for (const [x, z] of [[-905, -565], [-900, -500], [-935, -545]]) expect(tag(x, z), `${x}, ${z}`).toBe(SAND) })
  it('has a bed of soil or lawn wherever the lists say so', () => {
    expect(own.length).toBe(36)
    for (const [kind, edge] of own) { const [x, z] = middle(edge); expect(tag(x, z), `${kind} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(kind === 'lawn' || kind === 'meadow' ? LAWN : SOIL) }
  })
  it('lies higher in the beds with edges of stone', () => {
    for (const bed of own.filter(edged)) { const [x, z] = middle(bed[1]); expect(floor.at(x, z) - land.at(x, z), `${bed[0]} at ${x}, ${z}`).toBeGreaterThan(0.38) }
  })
  it('has bands that share one far middle, inside the circle', () => { for (let r = ARCS.first; r < 155; r += ARCS.next) expect(Math.abs(Math.hypot(RING.x - ARCS.x, RING.z - ARCS.z) - r)).toBeLessThan(RING.r) })
})

describe('the beds of the Plaza de España', () => {
  it('knows inside from outside', () => {
    const square: [number, number][] = [[0, 0], [0, 4], [4, 4], [4, 0]]
    expect(within(square, 2, 2)).toBeCloseTo(2); expect(within(square, 1, 2)).toBeCloseTo(1); expect(within(square, 6, 2)).toBeCloseTo(-2)
  })
  it('run against the clock, so that the stone lies inside', () => {
    for (const [kind, edge] of own) { const area = edge.reduce((s, p, i) => { const q = edge[(i + 1) % edge.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0); expect(area, kind).toBeLessThan(0) }
  })
  it('have a foot without steps', () => {
    for (const bed of own.filter(edged)) { const low = foot(bed[1], (x, z) => floor.at(x, z)); low.forEach((v, i) => { const [a, b] = [bed[1][i], bed[1][(i + 1) % low.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); expect(Math.abs(low[(i + 1) % low.length] - v), `${a}`).toBeLessThan(0.16 + l * 0.12) }) }
  })
  it('are planted inside their edges and nowhere else', () => {
    let many = 0
    for (const bed of own) for (const list of sown(bed, floor)) for (const p of list) { many++; expect(within(bed[1], p.x, p.z)).toBeGreaterThan(edged(bed) ? 0.5 : 0) }
    expect(many).toBeGreaterThan(8000)
    for (const bed of own) if (bed[0] === 'lawn') expect(sown(bed, floor).flat()).toEqual([])
  })
  it('have no grass that comes through their edges of stone', () => {
    const covered = hemmed(own)
    let kept = 0, gone = 0
    for (const [i, j] of [[-111, -91], [-112, -90], [-114, -93], [-117, -94]]) for (const { x, z } of turf(floor, i, j)) { const d = Math.max(...own.filter(edged).map(([, edge]) => within(edge, x, z))); if (d > -0.2 && d < EDGE.wide + 0.1) { gone++; expect(covered(x, z), `${x}, ${z}`).toBe(true) } else if (d > EDGE.wide + 0.2) { kept++; expect(covered(x, z)).toBe(false) } }
    expect(gone).toBeGreaterThan(20); expect(kept).toBeGreaterThan(200)
    expect(turf(floor, -111, -91, covered).length).toBeLessThan(turf(floor, -111, -91).length)
  })
  it('grow the same for everybody', () => { const bed = own.find(([kind]) => kind === 'shrub')!; expect(sown(bed, floor)).toEqual(sown(bed, floor)) })
  it('have patches of three kinds', () => { expect([0.2, 0.55, 0.8].map((v) => growing(() => v, 0, 0))).toEqual([0, 1, 2]) })
  it('thin out with the distance, never all at once', () => {
    expect(share(0)).toBe(1)
    let last = 1
    for (let d = 0; d < 160; d += 2) { expect(share(d)).toBeLessThanOrEqual(last); expect(last - share(d)).toBeLessThan(0.06); last = share(d) }
    expect(last).toBeGreaterThan(0.2)
  })
  it('have seats that look out over pavement', () => {
    const list = resting(own)
    expect(list.length).toBeGreaterThan(8); expect(list.length).toBeLessThan(60)
    for (const [a, b] of list) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * 0.8, z = (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * 0.8; expect([SLAB, SAND, BROWN], `${x}, ${z}`).toContain(tag(x, z)) }
  })
})

describe('masts and lamps of the Plaza de España', () => {
  it('stand on pavement, not in a bed and not on the road', () => { for (const [x, z] of [...MASTS, ...POSTS]) { expect([SLAB, SAND], `${x}, ${z}`).toContain(tag(x, z)); for (const [, edge] of own) expect(within(edge, x, z), `${x}, ${z}`).toBeLessThan(0) } })
  it('leave no lamp and no bench of the lists of the city in the square', () => { for (const list of [town.lamps, town.benches]) expect(list.filter(([x, z]) => Math.hypot(x - RING.x, z - RING.z) < 38)).toEqual([]) })
})

describe('the Cuesta de San Vicente', () => {
  const { walls: w, level, lane } = town.tunnel, under = below(town.tunnel)
  it('goes down between its walls to the mouth', () => {
    const deep = w.north.map(([, , road, ground]) => ground - road)
    expect(Math.max(...deep)).toBeGreaterThan(5); expect(level).toBeLessThan(-16)
    for (const [x, , road] of w.mouth) { expect(x).toBeCloseTo(MOUTH.x, 0); expect(road).toBeCloseTo(level, 0) }
    for (const [x, z] of [[-810, -512], [-840, -498], [-855, -487]]) { expect(tag(x, z), `${x}`).toBe(ROAD); expect(floor.at(x, z), `${x}`).toBeLessThan(land.at(x, z) - 0.6) }
  })
  it('has walls without a gap, but for the three openings', () => {
    for (const { line, open } of walls(town.tunnel)) line.forEach(([x, z], i) => { if (i) expect(Math.hypot(x - line[i - 1][0], z - line[i - 1][1]), `${x}, ${z}`).toBeLessThan(open.has(i - 1) ? 20 : 6) })
    expect(walls(town.tunnel).map(({ open }) => new Set(open.values()).size)).toEqual([1, 2])
  })
  it('has a lane of its own for buses, that dives under the pavement and comes out below', () => {
    const covered = lane.filter(([x, z]) => ROAD !== tag(x, z)); expect(covered.length).toBeGreaterThan(3)
    for (const [x, z, road] of lane) expect(under(x, z), `${x}, ${z}`).toBeCloseTo(road, 1)
    // High enough for a bus where it is covered, and never steeper than one can drive.
    for (const [x, z, road] of covered.slice(1, -1)) expect(floor.at(x, z) - road, `${x}, ${z}`).toBeGreaterThan(3.3)
    lane.forEach(([x, z, road], i) => { if (i) expect(Math.abs(road - lane[i - 1][2]) / Math.hypot(x - lane[i - 1][0], z - lane[i - 1][1]), `${x}, ${z}`).toBeLessThan(0.24) })
  })
  it('lets cars go on under the park, and nobody else', () => {
    expect(under(-880, -484.2)).toBe(level)
    for (const [x, z] of [[-810, -512], [-840, -498], [-880, -500], [RING.x, RING.z]]) expect(under(x, z), `${x}, ${z}`).toBeUndefined()
  })
  it('is one road for cars, not two dead ends', () => {
    const end = (street: Town['streets'][number]) => [street.c[0], street.c[street.c.length - 1]], under = town.streets.filter((s) => end(s).some(([x, z]) => Math.hypot(x + 885, z + 484.2) < 0.5))
    expect(under).toHaveLength(2)
  })
})

describe('the trees of the Plaza de España', () => {
  const trees = town.trees.filter(([x, z]) => x < -740 && x > -1000 && z > -700 && z < -390)
  it('are the great pine, the old planes, young ones and small oaks', () => {
    expect(trees.filter((t) => t[2] === 6)).toHaveLength(1)
    expect(trees.filter((t) => t[2] === 0).length).toBeGreaterThan(100)
    expect(trees.filter((t) => t[2] === 7).length).toBeGreaterThan(3)
  })
  it('leave the great circle open', () => { expect(trees.filter(([x, z]) => Math.hypot(x - RING.x, z - RING.z) < 33)).toEqual([]) })
  it('do not stand in the road down to the tunnel', () => { for (const [x, z] of trees) expect(tag(x, z), `${x}, ${z}`).not.toBe(ROAD) })
})
