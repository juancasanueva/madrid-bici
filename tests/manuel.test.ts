import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { church, manuel } from '../src/city/manuel'
import { dome } from '../src/city/manuel/dome'
import { at, BELLS, CHAPEL, DOME, FOOT, GARDEN, HOUSES, inGarden, MANUEL, type Part, PAVED, RINGS, ROUND } from '../src/city/manuel/places'
import { ARM, BASE, CORNICE, CREST, CROWN, DOWN, LANCETS, TURRETS } from '../src/city/manuel/plan'
import { BELFRY, SPIRE, tower } from '../src/city/manuel/tower'
import { DOORS, walls as built_ } from '../src/city/manuel/walls'
import { garden, GATES, HIGH, LINES, POST, WALL as FOOTED, WALLED } from '../src/city/manuel/yard'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, sight } from './solid'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of San Manuel y San Benito', () => {
  it('run along the front of the tower to the north and out to the corner of the Calle de Alcalá', () => { const [u, w] = axes(MANUEL, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeLessThan(MANUEL.z); expect(at(0, 10)[0]).toBeGreaterThan(MANUEL.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/manuel.py', 'utf8'); for (const n of [MANUEL.x, MANUEL.z, MANUEL.turn, FOOT, ROUND, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), DOME, CHAPEL, ...RINGS, ...BELLS, ...GARDEN, ...PAVED.flat()]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of San Manuel y San Benito', () => {
  it('lets nobody through its walls, and everybody round the corner before the tower', () => {
    for (const [u, w] of [[0, -2], [0, -10], [5, -12], [0, -25], [8, -20], [-8, -30], [12, -25], [-13, -25], [0.5, -40], [-4, -36]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 2.4], [-14, -4.6], [-24, -11.8], [11, -4.7], [25.6, -14]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
  })
  it('keeps of the church only what throws shade, tower and dome too, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, tower = 0, dome = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(MANUEL, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2), high = walls[o + WALL.to]
      if (Math.hypot(spot[0] - DOME[0], spot[1] - DOME[1]) < 7) dome = Math.max(dome, high); if (Math.hypot(spot[0], spot[1] + 2.7) < 3) tower = Math.max(tower, high)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.25)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(20); expect(tower).toBeGreaterThan(34); expect(dome).toBeGreaterThan(29)
  })
  it('has a green garden round it, slabs before the two porches', () => {
    const paved = new Set(([[-5.5, -4.2], [5.6, -4.2]] as Spot[]).map(([u, w]) => tag(u, w))), green = new Set(([[-12, -12], [-22, -20], [14.6, -16], [16, -25], [2, -45]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(paved.size).toBe(1); expect(green.size).toBe(1); expect([...green][0]).not.toBe([...paved][0]); expect(inGarden(...at(-15, -15))).toBe(true); expect(inGarden(...at(0, 3))).toBe(false)
  })
  it('has its two tall cypresses towards the Retiro, and no tree where one goes in', () => {
    const mine = town.trees.filter((t) => inGarden(t[0], t[1])); expect(mine.length).toBeGreaterThan(9); const tall = mine.filter((t) => t[2] === 2 && t[3] > 15).map((t) => axes(MANUEL, t[0], t[1])); expect(tall.filter(([u, w]) => u < -7 && w > -15)).toHaveLength(2)
    for (const t of mine) { const p = axes(MANUEL, t[0], t[1]); for (const ring of PAVED) expect(within(ring, ...p), String(p)).toBeLessThan(-0.5); for (const { ring } of PARTS) expect(within(ring, ...p), String(p)).toBeLessThan(-0.9) }
  })
})

const lies = (x: number, z: number) => floor.at(x, z), built = (part: (s: Shape) => unknown) => { const s = new Shape(); part(s); return s }
/** What is built, its corners in the axes of one wall: its left end, which way it looks from the front to the right. */
const before = (s: Shape, left: Spot, a: number) => { const [x, z] = at(...left); return measured(s, { x, z, turn: MANUEL.turn - a }, BASE) }
const whole = built((s) => church.build(s, lies)), all = measured(whole, MANUEL, BASE)

describe('the walls of San Manuel y San Benito', () => {
  const s = built(built_), mine = measured(s, MANUEL, BASE), see = sight(s, mine)
  it('stand whole on either side of the tower, a door under a pointed arch and a great window over it', () => {
    for (const e of [-1, 1]) {
      for (let u = 2.8; u < 6.4; u += 0.17) for (let v = 0.3; v < CORNICE[0]; v += 0.23) { const face = -3.75 - (u - 2.7) * 0.68, w = see(e * u, v); expect(w, `${e * u}, ${v}`).toBeGreaterThan(face - 1.9); expect(w, `${e * u}, ${v}`).toBeLessThan(face + 1.1) }
      const mid = e * 4.575, face = -5.025; expect(see(mid, 3)).toBeLessThan(face - 0.5); expect(see(mid + 0.3, 12)).toBeLessThan(face - 0.1); expect(see(mid, 9.3)).toBeGreaterThan(face); expect(highest(near(mine, mid, face, 0.5))).toBeCloseTo(18.1, 0)
    }
    expect(DOORS).toHaveLength(2)
  })
  it('have three narrow pointed windows on either side', () => {
    for (const [left, a, flip] of [[[6.45, -6.3], Math.PI / 2, 1], [[-6.45, -14.6], -Math.PI / 2, -1]] as [Spot, number, number][]) {
      const look = sight(s, before(s, left, a)); expect(LANCETS).toHaveLength(3)
      for (const w of LANCETS) { const u = flip > 0 ? -6.3 - w : w + 14.6; expect(look(u, 11.4, 1), String(w)).toBeLessThan(-0.15); expect(look(u, 8, 1)).toBeGreaterThan(-0.02); expect(look(u + 0.6, 11.4, 1)).toBeGreaterThan(-0.02) }
    }
  })
  it('end to the north-east in a gable with a great cross of stone on it', () => {
    const look = sight(s, before(s, [ARM.u, -25], Math.PI / 2)); for (let u = -4.5; u < 4.6; u += 0.3) for (let v = -2; v < 14; v += 0.4) expect(look(u, v), `${u}, ${v}`).toBeGreaterThan(-0.02)
    expect(look(0.05, ARM.tip - 0.3)).toBeGreaterThan(-0.02); expect(look(3, ARM.tip - 0.5)).toBeLessThan(-1); expect(look(0, 12.6)).toBeGreaterThan(0.2); expect(look(0.66, 12.6)).toBeGreaterThan(0.2); expect(look(1.3, 12.6)).toBeLessThan(0.15); expect(look(0, 5)).toBeGreaterThan(0.7)
  })
  it('go down to the ground, which falls away behind it', () => { for (const { ring } of PARTS) for (const [u, w] of ring) { const [x, z] = at(u, w), low = lies(x, z); if (Number.isFinite(low) && low > 0) expect(low - BASE, `${u}, ${w}`).toBeGreaterThan(DOWN) } })
  it('carry a roof over every room', () => { for (let u = -15; u < 13; u += 0.9) for (let w = -43; w < -4; w += 0.9) if (PARTS.some((p) => within(p.ring, u, w) > 0.5)) expect(over(whole, all, u, w), `${u}, ${w}`).toBeGreaterThan(PARTS.filter((p) => within(p.ring, u, w) > 0.5).reduce((m, p) => Math.max(m, p.eaves), 0) - 0.6) })
  it('have a crest of leaves along their edge', () => { const top = mine.filter(([u, v, w]) => v > CREST - 0.15 && v < CREST + 0.15 && Math.abs(Math.abs(u) - 6.4) < 0.5 && w > -14 && w < -6.5); expect(top.length).toBeGreaterThan(40) })
})
describe('its dome', () => {
  const s = built(dome), mine = measured(s, MANUEL, BASE)
  it('stands between eight turrets, each with a little cupola and a rod', () => { expect(TURRETS).toHaveLength(8); for (const [u, w] of TURRETS) { expect(Math.hypot(u - DOME[0], w - DOME[1])).toBeCloseTo(11.26, 1); expect(highest(near(mine, u, w, 0.2))).toBeCloseTo(28, 0); expect(near(mine, u, w, 1.6).some(([, v]) => v < DOWN + 0.1)).toBe(true); expect(over(s, mine, u + 0.5, w)).toBeGreaterThan(24) } })
  it('closes over the whole round and ends in a lantern with a cross', () => {
    for (let r = 0.1; r < 7.9; r += 0.37) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8 + 0.05; expect(over(s, mine, Math.sin(a) * r, DOME[1] + Math.cos(a) * r), `${r}, ${k}`).toBeGreaterThan(r < 5.5 ? 29.9 : 23.5) }
    expect(highest(near(mine, ...DOME, 0.3))).toBeCloseTo(CROWN, 1); expect(CROWN).toBeCloseTo(41.9, 1)
  })
  it('has sixteen twin windows round its drum, one of them towards the tower', () => { const look = sight(s, mine); for (const e of [-1, 1]) { expect(look(e * 0.42, 23.3), 'glass').toBeLessThan(DOME[1] + 8.25); expect(look(e * 1.1, 23.3), 'wall').toBeGreaterThan(DOME[1] + 8.2) } expect(look(0, 23)).toBeGreaterThan(look(0.42, 23)) })
})
describe('its bell tower', () => {
  const s = built(tower), mine = measured(s, MANUEL, BASE), see = sight(s, mine)
  it('is slim and closed up to its bells, slit windows one over the other', () => { for (let u = -2.2; u < 2.3; u += 0.19) for (let v = -0.4; v < BELFRY.foot; v += 0.27) { const w = see(u, v); expect(w, `${u}, ${v}`).toBeGreaterThan(-0.95); expect(w, `${u}, ${v}`).toBeLessThan(0.75) } for (const v of [16.4, 19.6, 22.8]) expect(see(0.05, v), String(v)).toBeLessThan(see(1.75, v) - 0.2) })
  it('is open where the bells hang, on all four sides', () => { expect(see(0.9, 30.6)).toBeLessThan(-3); const aside = sight(s, before(s, [2.7, -2.7], Math.PI / 2)); expect(aside(0.9, 30.6)).toBeLessThan(-3); expect(near(mine, 0, -2.7, 0.9).filter(([, v]) => v > 30 && v < 33).length).toBeGreaterThan(60) })
  it('ends in a stepped spire of brown stone with an iron cross', () => { expect(highest(mine)).toBeCloseTo(SPIRE.cross, 1); expect(SPIRE.cross).toBeCloseTo(45, 1); for (let v = SPIRE.foot; v < SPIRE.tip; v += 0.5) { const wide = mine.filter(([, y]) => Math.abs(y - v) < 1).reduce((m, [u]) => Math.max(m, Math.abs(u)), 0); expect(wide, String(v)).toBeLessThan(v > 38.3 ? 1.4 : 2.4) } })
  it('stands out over the dome from the street', () => expect(SPIRE.cross).toBeGreaterThan(CROWN + 2))
})
describe('its garden', () => {
  const s = built((g) => garden.build(g, lies)), mine = measured(s, MANUEL, BASE), g = new Shape(); garden.leafy!(g, lies); const green = measured(g, MANUEL, BASE)
  const along = (line: Spot[], step: number) => line.slice(1).flatMap((b, i) => { const a = line[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step); return Array.from({ length: n }, (_, k): Spot => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]) })
  it('has iron all round towards the streets, higher than a man, and two gates', () => { expect(GATES).toHaveLength(2); for (const line of [...LINES, ...GATES]) for (const [u, w] of along(line, 0.7)) { const [x, z] = at(u, w), by = near(mine, u, w, 0.6), top = highest(by) - (lies(x, z) - BASE); expect(top, `${u}, ${w}`).toBeGreaterThan(HIGH * 0.8); expect(top, `${u}, ${w}`).toBeLessThan(6) } })
  it('has white posts with an iron cross on them, about five metres apart', () => { const many = along(LINES[0], POST.step).length, tops = mine.filter(([u, v, w]) => { const [x, z] = at(u, w); return v - (lies(x, z) - BASE) > FOOTED.low + POST.high + 0.8 }); expect(tops.length).toBeGreaterThan(many * 20) })
  it('stands on a wall that goes down to the ground everywhere', () => { for (const line of [...LINES, WALLED]) for (const [u, w] of along(line, 1.1)) { const [x, z] = at(u, w); if (lies(x, z) > 0) expect(Math.min(...near(mine, u, w, 3.2).map(([, v]) => v)), `${u}, ${w}`).toBeLessThan(lies(x, z) - BASE) } })
  it('keeps every wheel out and the pavement free', () => { for (const line of [...LINES, ...GATES]) for (const [u, w] of along(line, 0.4)) { const [x, z] = at(u, w); expect(garden.posts.some((p) => Math.hypot(p.x - x, p.z - z) < 0.4), `${u}, ${w}`).toBe(true) } for (const [u, v, w] of [...mine, ...green]) expect(within(GARDEN, u, w), `${u}, ${v}, ${w}`).toBeGreaterThan(-0.5) })
  it('has bushes inside, none in a wall or in the way to a door', () => { expect(green.length).toBeGreaterThan(400); for (const [u, , w] of green) { for (const { ring } of PARTS) expect(within(ring, u, w), `${u}, ${w}`).toBeLessThan(0); for (const ring of PAVED) expect(within(ring, u, w), `${u}, ${w}`).toBeLessThan(0.1) } })
  it('is sound, and left out far away', () => { expect(s.pos.every(Number.isFinite)).toBe(true); expect(s.corners).toBeLessThan(90000); expect(garden.until).toBeGreaterThan(120) })
})
describe('San Manuel y San Benito as a whole', () => {
  it('leaves the pavement free', () => { for (const [u, v, w] of all) if (v < 3) expect(w, `${u}, ${v}`).toBeLessThan(0.75) })
  it('is sound: every corner a number, every facet a face', () => { expect(whole.pos.every(Number.isFinite)).toBe(true); expect(whole.idx.reduce((m, i) => Math.max(m, i), 0)).toBeLessThan(whole.corners); expect(whole.idx.length % 3).toBe(0); expect(whole.corners).toBeLessThan(260000) })
  it('hides the plain masses that throw its shade', () => { for (const [r, high] of RINGS) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8 + 0.1; expect(over(whole, all, DOME[0] + Math.sin(a) * (r - 0.4), DOME[1] + Math.cos(a) * (r - 0.4)), `${r}, ${k}`).toBeGreaterThan(high - 0.3) } for (const [half, high] of BELLS) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) expect(over(whole, all, a * (half - 0.05), -2.7 + b * (half - 0.05)), `${half}`).toBeGreaterThan(high - 0.4) })
  it('stands in the game once, its lamps over everybody\'s head', () => { expect(manuel).toContain(church); for (const l of church.lamps) expect(l.high).toBeGreaterThan(2.5) })
  it('is found by riding past it on the Calle de Alcalá', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'San Manuel y San Benito')!; for (const [x, z] of [at(0, 9), at(-18, 4), at(17, -2)]) { expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near); expect(field.wall(x, z)).toBeGreaterThan(0.6) } })
})
