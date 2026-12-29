import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, CEDARS, CHURCH, CYPRESS, DEEP, DRUM, EIGHT, FORECOURT, LEFT, LEVEL, LINK, LOPE, NAVE, PILLARS, PLINTH, RAIL, RIGHT, STEPS, WALK } from '../src/city/encarnacion/places'
import { encarnacion } from '../src/city/encarnacion'
import { kept } from '../src/city/encarnacion/court'
import { GABLED, TURRET } from '../src/city/encarnacion/crown'
import { ARCHES, HALF } from '../src/city/encarnacion/front'
import { BAND, CORNERED, CROSS, STREETED, TIP, WINGED } from '../src/city/encarnacion/plan'
import { LAWNS, PLACE, TALL } from '../src/city/encarnacion/square'
import { FLAMES, STREET } from '../src/city/encarnacion/wings'
import { Floor } from '../src/city/floor'
import { Shape, STUFF } from '../src/city/shape'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SETT = 1, SLABS = 2, GRASS = 4
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Encarnación', () => {
  it('run along the church front and out to its square, and back again', () => { const [u, w] = axes(CHURCH, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); const [a, b] = axes(CHURCH, LOPE.x, LOPE.z); expect(a).toBeLessThan(-20); expect(b).toBeGreaterThan(20) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/encarnacion.py', 'utf8'); for (const n of [CHURCH.x, CHURCH.z, CHURCH.turn, DEEP, EIGHT, LEVEL, PLINTH]) expect(py).toContain(String(n))
    for (const [u, w] of [...NAVE, ...LEFT, ...LINK, ...RIGHT, ...FORECOURT, DRUM, ...CEDARS, CYPRESS, [LOPE.x, LOPE.z]]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    expect(py).toContain(`(${STEPS.join(', ')})`); expect(py).toContain(`(${WALK.join(', ')})`)
  })
})

describe('the ground of the Encarnación', () => {
  it('has a level forecourt of pebbles, steps down to the square, and a walk between lawns', () => {
    for (const [u, w] of [[-7, 2], [0, 8], [6, 13], [0, -2]]) { expect(floor.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(LEVEL, 2); expect(floor.tag).toBe(SETT) }
    expect(floor.at(...at(-0.4, STEPS[2] - 0.1))).toBeLessThan(LEVEL - 0.15); expect(tag(...at(0, 18))).toBe(SLABS); expect(tag(...at(0, 28))).toBe(SETT)
    for (const [u, w] of [[-8, 27], [6, 26]]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(GRASS)
  })
  it('lets nobody through church and wings, and everybody into the forecourt', () => {
    for (const [u, w] of [[0, -12], DRUM, [-12, 5], [-25, 11], [-40, 11], [10.5, 5], [10, -30], [10, -65]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 3], [-5, 8], [4, 12], [0, 20]]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5)
  })
  it('keeps of the monastery on the square only what throws shade', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    const rooms = [NAVE, RIGHT, LINK]
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(CHURCH, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!rooms.some((r) => within(r, u, w) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(10); expect(high).toBeGreaterThan(22)
    // The cloisters behind are its own, without shops.
    let own = 0; for (let o = 0; o < walls.length; o += WALL.width) { const b = walls[o + WALL.block] * BLOCK.width; if (blocks[b + BLOCK.flags] >> 3 === 39) own++ } expect(own).toBeGreaterThan(4)
  })
})

const pavement = (x: number, z: number) => floor.at(x, z)
const find = (name: string) => encarnacion.find((t) => t.name === name)!

describe('the Encarnación', () => {
  const convent = find('Monasterio de la Encarnación'); let s: Shape, all: Point[]
  beforeAll(() => { s = new Shape(); convent.build(s, pavement); all = measured(s, CHURCH, 0) })
  const open = (u0: number, u1: number, v0: number, v1: number, w0: number, w1: number) => { for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]), c = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3); if (c[0] > u0 && c[0] < u1 && c[1] > v0 && c[1] < v1 && c[2] > w0 && c[2] < w1) return false } return true }

  it('stands on its plot, as high as the crosses on its gable and its drum, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(40_000); expect(s.corners).toBeLessThan(260_000)
    expect(highest(all)).toBeCloseTo(TIP, 0); expect(highest(near(all, 0, -0.3, 1))).toBeCloseTo(CROSS, 1); expect(highest(near(all, ...DRUM, 0.8))).toBeCloseTo(TIP, 0)
  })
  it('keeps out of the way of whoever walks past it', () => {
    const rooms = [NAVE, RIGHT, LINK, FORECOURT], left = [...LEFT, [-50, -12], [-5.75, -12]] as [number, number][]
    for (const [u, v, w] of all) if (v < pavement(...at(u, w)) + 2.4 && v > pavement(...at(u, w)) + 0.1 && Math.min(...[...rooms, left].map((r) => -within(r, u, w))) > 0.75 && !(u > STEPS[0] - 0.5 && u < STEPS[1] + 0.5 && w < STEPS[2] + 0.1) && w > -40) throw new Error(`${u}, ${v}, ${w} stands in the street`)
  })
  it('is open under its three arches as far as the doors of the church', () => { for (const [c, r, spring] of ARCHES) expect(open(c - r + 0.15, c + r - 0.15, LEVEL + 0.3, spring - 0.2, -3.3, -0.05) || c === 0, `${c}`).toBe(true); expect(open(-1.1, 1.1, LEVEL + 0.3, 3.2, -3.1, 0)).toBe(true); expect(over(s, all, 0, -2)).toBeGreaterThan(BAND[0]) })
  it('shows the Annunciation in its niche between the arms of the queen', () => {
    const list = convent.figures!(pavement), one = list.filter((f) => f.name === 'annuncia'), arms = list.filter((f) => f.name === 'escut').map((f) => axes(CHURCH, f.x, f.z)); expect(one).toHaveLength(1); const [u, w] = axes(CHURCH, one[0].x, one[0].z); expect(Math.abs(u)).toBeLessThan(0.05); expect(w).toBeLessThan(-0.2); expect(one[0].y).toBeGreaterThan(BAND[1])
    expect(arms).toHaveLength(2); expect(arms[0][0] + arms[1][0]).toBeCloseTo(0, 6); expect(list.every((f) => f.lit)).toBe(true); expect(HALF).toBe(NAVE[1][0])
  })
  it('has a railing before the forecourt that lets nobody through but at the gate', () => {
    const posts = kept().map((p) => ({ ...p, at: axes(CHURCH, p.x, p.z) })), shut = (u: number) => posts.some((p) => Math.abs(p.at[1] - RAIL) < 0.1 && Math.abs(p.at[0] - u) < p.r + 0.3)
    for (let u = -8; u < 7.2; u += 0.2) if (u < PILLARS[2] - 0.1 || u > PILLARS[3] + 0.1) expect(shut(u), `${u}`).toBe(true); expect(shut((PILLARS[2] + PILLARS[3]) / 2)).toBe(false); expect(PILLARS[3] - PILLARS[2]).toBeGreaterThan(3)
    for (const u of PILLARS) expect(highest(near(all, u, RAIL, 0.3)), `${u}`).toBeGreaterThan(3.8)
  })
  it('climbs three steps to the forecourt, none of them hidden in the ground', () => { for (const w of [15, 15.3, 15.7]) { const v = over(s, all, 0, w); expect(v, `${w}`).toBeGreaterThan(pavement(...at(0, w)) - 0.02); expect(v, `${w}`).toBeLessThan(pavement(...at(0, w)) + 0.2) } })
  it('is closed to the rain: tiles over the wings, the nave and the arms, slate over the drum', () => {
    for (const [u, w, low, high] of [[-12, 5, CORNERED, 12.5], [-25, 11, WINGED, 12.3], [-34, 12.5, WINGED, 12.3], [-45, 5, WINGED, 12.3], [10.5, 5, STREETED, 12.6], [10.3, -30, STREETED, 12.6], [10, -65, STREETED, 12.6], [-7, -3, 10.4, 12.8], [6.3, -3, 10.4, 12.8], [0, -12, 19.5, 20.8], [4, -12, 17.5, 20], [-8, -30, 16.6, 19.4], [8, -30, 16.6, 19.4], [0.3, -37.5, 15.5, 18], [-3, -37.5, 15.5, 18]]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(low); expect(v, `${u}, ${w}`).toBeLessThan(high) }
    for (let k = 0; k < 16; k++) for (const [r, low, high] of [[5, 26.2, 27.4], [2, 27, 28.4]]) { const a = (k * Math.PI) / 8, v = over(s, all, DRUM[0] + Math.sin(a) * r, DRUM[1] + Math.cos(a) * r); expect(v, `${k} ${r}`).toBeGreaterThan(low); expect(v, `${k} ${r}`).toBeLessThan(high) }
  })
  it('goes down into the ground along all its walls', () => {
    const lines: [number, number][][] = [[LEFT[5], LEFT[4]], [LEFT[4], LEFT[3]], [LEFT[3], LEFT[2]], [RIGHT[0], RIGHT[1]], [RIGHT[1], RIGHT[2]]]
    for (const [i, [a, b]] of lines.entries()) for (let k = 0; k < 9; k++) { const t = 0.03 + k * 0.117, l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t, foot = near(all, u, w, l * 0.6 + 1).filter((p) => Math.abs((p[0] - u) * o[0] + (p[2] - w) * o[1]) < 0.02).reduce((m, p) => Math.min(m, p[1]), 99); expect(foot, `${i} ${t}`).toBeLessThan(pavement(...at(u + o[0] * 0.5, w + o[1] * 0.5)) - 0.05) }
  })
  it('has flint between the bricks of its wings, clear of every window', () => {
    let many = 0; for (let i = 0; i < s.corners; i++) if (s.feel[i * 4 + 3] % 32 === STUFF.flints && all[i][1] > 2) many++; expect(many / 4).toBeGreaterThan(250)
    const glass = Array.from({ length: s.corners }, (_, i) => i).filter((i) => s.feel[i * 4 + 3] === STUFF.glass).map((i) => all[i]); expect(glass.length / 4).toBeGreaterThan(50); expect(STREET.tall).toHaveLength(5)
  })
  it('has eight windows in its drum, a bell in the gable behind it and one in the little tower', () => {
    const ways = new Set(all.filter(([u, v, w], i) => s.feel[i * 4 + 3] === STUFF.glass && v > 20.7 && v < 23.9 && Math.hypot(u - DRUM[0], w - DRUM[1]) < 6).map(([u, , w]) => Math.round((Math.atan2(u - DRUM[0], w - DRUM[1]) / Math.PI) * 4 + 8) % 8)); expect(ways.size).toBe(8)
    expect(near(all, ...GABLED, 0.5).filter((p) => p[1] > 20.3 && p[1] < 21.4).length).toBeGreaterThan(30); expect(near(all, ...TURRET, 0.4).filter((p) => p[1] > 15.4 && p[1] < 16.2).length).toBeGreaterThan(30); expect(highest(near(all, ...TURRET, 0.3))).toBeCloseTo(18, 0)
  })
  it('has lanterns on the walls of the forecourt and one in the porch, that throw light where they hang', () => { expect(convent.lamps).toHaveLength(FLAMES.length * 2 + 1); for (const l of convent.lamps) { const [u, w] = axes(CHURCH, l.x, l.z); expect(Math.abs(u)).toBeLessThan(7.6); expect(w).toBeGreaterThan(-3); expect(w).toBeLessThan(14); expect(l.high).toBeGreaterThan(2.5); expect(l.high).toBeLessThan(5) } })
})

describe('the square of the Encarnación', () => {
  it('has Lope de Vega on a pedestal twice as high as he is, his back to the convent', () => {
    const lope = find('Lope de Vega'), s = new Shape(), y = pavement(LOPE.x, LOPE.z); lope.build(s, pavement); const all = measured(s, CHURCH, y), list = lope.figures!(pavement), he = list.find((f) => f.name === 'lope')!; expect(highest(all)).toBeCloseTo(TALL, 2); expect(he.y - y).toBeCloseTo(TALL, 6); expect(he.turn).toBe(CHURCH.turn)
    const [u, w] = axes(CHURCH, he.x, he.z); expect(u).toBeCloseTo(PLACE[0], 1); expect(w).toBeCloseTo(PLACE[1], 1); expect(list.filter((f) => f.name === 'mask')).toHaveLength(4); for (const p of all) expect(Math.hypot(p[0] - u, p[2] - w)).toBeLessThan(2.05); expect(s.corners).toBeLessThan(16_000)
    expect(tag(LOPE.x + 2.4, LOPE.z)).toBe(SLABS); expect(field.wall(LOPE.x, LOPE.z)).toBeGreaterThan(5)
  })
  it('has low rails along its lawns, on the edge of the grass and nowhere across a path', () => {
    const green = find('lawns of the Encarnación'), s = new Shape(); green.build(s, pavement); expect(s.corners).toBeLessThan(60_000)
    for (const line of LAWNS) for (let i = 0; i < line.length; i++) { const a = line[i], b = line[(i + 1) % line.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; for (const t of [0.3, 0.5, 0.7]) { const [u, w] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], inner = tag(...at(u + o[0] * 0.55, w + o[1] * 0.55)), outer = tag(...at(u - o[0] * 0.55, w - o[1] * 0.55)); expect([inner, outer].filter((k) => k === GRASS).length, `${u}, ${w}`).toBe(1) } }
    for (const w of [21, 25, 30, 35]) for (const u of [-1.5, 0, 1.5]) { const [x, z] = at(u, w); expect(green.posts.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + 0.4), `${u}, ${w}`).toBe(true) }
  })
  it('has two cedars and an old cypress on its lawns, as high as they are known to be', () => {
    for (const [[x, z], kind] of [[CEDARS[0], 11], [CEDARS[1], 11], [CYPRESS, 10]] as [[number, number], number][]) { const tree = town.trees.find((t) => Math.hypot(t[0] - x, t[1] - z) < 0.1)!; expect(tree[2]).toBe(kind); expect(tree[3]).toBeGreaterThan(16); expect(tag(x, z)).toBe(GRASS); expect(LAWNS.some((line) => within(line.map(([u, w]) => [u, w] as [number, number]), ...axes(CHURCH, x, z)) > 0.4), `${x}`).toBe(true) }
  })
  it('is a sight to be found from the foot of its walk and from the Calle de San Quintín', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Real Monasterio de la Encarnación')!; for (const [u, w] of [[0, 36], [-14, 40]]) { const [x, z] = at(u, w); expect(Math.hypot(x - s.x, z - s.z), `${u}, ${w}`).toBeLessThan(s.near) } })
})
