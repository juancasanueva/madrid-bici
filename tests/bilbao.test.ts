import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BACK, BILBAO, CUT, EAVES, ENDS, FOOT, FRONT, spot, TOWERS, WING } from '../src/city/bilbao/places'
import { bank } from '../src/city/bilbao'
import * as P from '../src/city/bilbao/plan'
import { DOOR, GATEWAY, SIDE } from '../src/city/bilbao/street'
import { ATTIC, BLOCK as TOP_BLOCK, PLINTH as SHAFT, TEAM } from '../src/city/bilbao/towers'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { PART } from '../src/city/kits'
import { HOUSE, stylesOf } from '../src/city/layout'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { about, type Round } from '../src/city/wound'
import { pack, unpacked } from './files'
import { highest, measured, over, sight, type Point } from './solid'
import { field, ground, land } from './town'

/** Places along the whole front, from the Calle de Alcalá to the far end on the Calle de Sevilla. */
const along = (step: number, inner = 0.5): [round: Round, u: number][] => ([[FRONT, ENDS.front], [WING, ENDS.wing]] as const).flatMap(([round, [a, b]]) => { const out: [Round, number][] = []; for (let u = a + inner; u < b - inner; u += step) out.push([round, u]); return out })
const before = (round: Round, u: number, w: number): Spot => { const [x, z] = about(round, u, w); return [x, z] }

describe('the ground of the Banco de Bilbao', () => {
  it('has axes that run along its front and out to the street', () => { const [u, w] = axes(BILBAO, ...spot(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(spot(0, 10)[1]).toBeLessThan(BILBAO.z); expect(axes(BILBAO, ...before(FRONT, 0, 0)).every((v) => Math.abs(v) < 0.02)).toBe(true) })
  it('is one long curve: the two arcs touch and look the same way there', () => { const a = about(FRONT, ENDS.front[1]), b = about(WING, ENDS.wing[0]); expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(0.05); expect(a[2]).toBeCloseTo(b[2], 2) })
  it('is cut out of its plot along that curve', () => { for (const [round, u] of along(0.7, 0)) expect(Math.abs(within(CUT, ...axes(BILBAO, ...before(round, u, 0)))), `${u}`).toBeLessThan(0.1) })
  it('is written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/bilbao.py', 'utf8'); expect(py).toContain(`(${BILBAO.x}, ${BILBAO.z}), ${BILBAO.turn}`); expect(py).toContain(`FOOT = ${FOOT}`); for (const v of Object.values(EAVES)) expect(py).toContain(String(v))
    for (const [u, w] of [...CUT, ...BACK, ...TOWERS.flat()]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
  it('lets nobody through its walls, and everybody along the pavement before them', () => { for (const [round, u] of along(1.5, 1)) { expect(field.wall(...before(round, u, -3)), `${u}`).toBeLessThan(0); expect(field.wall(...before(round, u, 1.5)), `${u}`).toBeGreaterThan(1.1); expect(field.road(...before(round, u, 1.2)), `${u}`).toBeLessThan(0) } })
  it('has a pavement before it that is where its heights count from', () => { for (const [round, u] of along(2, 1)) expect(Math.abs(land.at(...before(round, u, 1)) - FOOT), `${u}`).toBeLessThan(0.3) })
})
describe('what the register of the land keeps of it', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), numbers = (b: number) => blocks[b * BLOCK.width + BLOCK.flags] >> 3
  it('is only what throws shade where it is built by hand', () => {
    let seen = 0
    for (let o = 0; o < walls.length; o += WALL.width) { const p = axes(BILBAO, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (within(CUT, ...p) < 0.4) continue; seen++; expect(numbers(walls[o + WALL.block]), String(p)).toBe(PART.opera); expect(walls[o + WALL.to]).toBeLessThan(EAVES.tower) }
    expect(seen).toBeGreaterThan(8)
  })
  it('stays behind its front, in one colour', () => { const styles = stylesOf(blocks, walls), own = Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).filter((b) => numbers(b) === HOUSE.bilbao); expect(own.length).toBeGreaterThan(3); expect(new Set(own.map((b) => styles[b].wall)).size).toBe(1) })
})

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); bank.build(s, lies)
/** Its corners laid out straight: along one of the two arcs, over the pavement, out to the street. */
const unrolled = ({ x, z, r, turn }: Round): Point[] => Array.from({ length: s.corners }, (_, i) => { const a = s.pos[i * 3] - x, b = s.pos[i * 3 + 2] - z; return [(turn - Math.atan2(-a, b)) * r, s.pos[i * 3 + 1] - FOOT, Math.hypot(a, b) - r] as const })
const curve = unrolled(FRONT), street = unrolled(WING), see = sight(s, curve), down = sight(s, street), figures = bank.figures!(lies)
const named = (round: Round, ...names: string[]) => figures.filter((f) => names.includes(f.name)).map((f) => { const a = f.x - round.x, b = f.z - round.z; return { ...f, u: (round.turn - Math.atan2(-a, b)) * round.r, v: f.y - FOOT, w: Math.hypot(a, b) - round.r } })

describe('the front of the Banco de Bilbao', () => {
  it('is a whole wall from the pavement to the cornice, round the corner from street to street', () => {
    for (let u = ENDS.front[0] + 0.1; u < ENDS.front[1]; u += 0.31) for (let v = 0.05; v < P.CORNICE[1]; v += 0.41) expect(see(u, v, 1.6), `${u}, ${v}`).toBeGreaterThan(-1.5)
    for (let u = ENDS.wing[0] + 0.1; u < ENDS.wing[1]; u += 0.31) for (let v = 0.05; v < P.CORNICE[1]; v += 0.41) expect(down(u, v, 1.6), `${u}, ${v}`).toBeGreaterThan(-0.9)
  })
  it('goes down to the pavement before it', () => { for (const [round, u] of along(1.1, 0.3)) { const y = lies(...before(round, u, 0.5)) - FOOT; expect(Math.abs(y), `${u}`).toBeLessThan(0.35); expect((round === FRONT ? see : down)(u, y + 0.06, 0.6), `${u}`).toBeGreaterThan(-0.9) } })
  it('has six tall columns between its pavilions and two in each, their heads gilt, before windows of bronze', () => {
    const at = [...P.COLUMNS, ...P.PAVILIONS.flatMap((c) => [c - 2.05, c + 2.05])]; for (const u of at) { const w = see(u, 18, 1); expect(w, `${u}`).toBeGreaterThan(-0.15); expect(see(u + 0.3, 18, 1), `${u}`).toBeLessThan(w) }
    for (const c of P.BAYS) for (const [a, b] of P.ROWS) for (const e of [-0.9, 0.7]) expect(see(c + e, a + (b - a) * 0.6, 1), `${c}, ${a}`).toBeLessThan(-0.95)
    const heads = named(FRONT, 'ionic'); expect(heads).toHaveLength(at.length); for (const u of at) expect(heads.some((f) => Math.abs(f.u - u) < 0.02), `${u}`).toBe(true); for (const f of heads) { expect(f.of).toBe('tarnished'); expect(f.v + 1.16 * f.size!).toBeCloseTo(P.ARCHITRAVE, 1) }
  })
  it('has pavilions that stand a little before the rest', () => { for (const c of P.PAVILIONS) for (const e of [-3.6, 3.6]) expect(see(c + e, 18, 1)).toBeCloseTo(P.OUT, 1); for (const c of P.PAVILIONS) expect(see(c, 24.7, 2)).toBeGreaterThan(see(0, 24.7, 2) + 0.1) })
  it('has a great door in its middle and one on either side, open to the pavement', () => { for (const [c, half, head] of [[0, DOOR.half, DOOR.head], [-SIDE.c, GATEWAY.half, GATEWAY.head], [SIDE.c, GATEWAY.half, GATEWAY.head]]) { for (const u of [-0.6, 0.6]) for (const v of [0.3, 2, head - 0.4]) expect(see(c + u * half, v, 0.3), `${c}, ${v}`).toBeLessThan(-0.45); expect(see(c + half + 0.25, 2, 0.8), `${c}`).toBeGreaterThan(0.05); expect(see(c, head + 0.3, 0.8), `${c}`).toBeGreaterThan(0.05) } })
  it('has a long balcony from end to end, shields under it, rings over it', () => { for (const u of [-18, -9, 0, 7, 16]) expect(see(u, 9.4, 2), `${u}`).toBeGreaterThan(0.95); for (const u of [-8, 0, 8]) expect(down(u, 9.4, 2)).toBeCloseTo(P.LEDGE.wing, 1); expect(named(FRONT, 'cartela')).toHaveLength(10); for (const f of named(FRONT, 'cartela')) expect(f.v + 1.1).toBeLessThan(P.SLAB[0] + 0.1); const holes = Array.from({ length: 60 }, (_, i) => see(-9 + i * 0.1, (P.SLAB[1] + P.RINGS) / 2, 1.3)); expect(holes.some((w) => w < 0.2)).toBe(true); expect(holes.some((w) => w > 0.7)).toBe(true) })
  it('has seven windows on every floor of the Calle de Sevilla between flat pillars, every second of these with hollows', () => {
    expect(P.AXES).toHaveLength(7); for (const u of P.AXES) for (const [a, b] of [[P.BEAM, P.MEZZANINE], P.SECOND, ...P.ROWS]) expect(down(u + 0.2, a + (b - a) * 0.6, 0.4), `${u}, ${a}`).toBeLessThan(-0.2); for (const u of P.PILLARS) for (const v of [4, 7, 11, 15, 19, 22]) expect(down(u + 0.26, v, 0.4), `${u}, ${v}`).toBeGreaterThan(-0.1)
    const deep = P.PILLARS.map((u) => { const ws = Array.from({ length: 25 }, (_, i) => down(u - 0.24 + i * 0.02, 19, 0.3)); return Math.max(...ws) - Math.min(...ws) > 0.04 }); expect(deep).toEqual(P.PILLARS.map((_, i) => P.FLUTED.includes(i)))
  })
  it('has a heavy cornice, a balustrade with urns on it', () => { expect(see(1, 24.75, 2)).toBeGreaterThan(0.85); expect(down(1, 24.75, 2)).toBeGreaterThan(0.85); const urns = named(FRONT, 'urn'); expect(urns.map((f) => +f.u.toFixed(1)).sort((a, b) => a - b)).toEqual([-6, -2, 2, 6]); for (const f of urns) expect(f.v).toBeGreaterThan(P.TOP) })
})
describe('its towers', () => {
  it('carry a tall plinth over a low storey with three windows', () => { for (const c of P.PAVILIONS) { expect(see(c, 27.3, 0)).toBeLessThan(see(c + 0.9, 27.3, 0) - 0.2); expect(see(c + 2, 32.6, 0.5)).toBeCloseTo(SHAFT.w + P.OUT, 0); expect(highest(curve.filter(([u]) => Math.abs(u - c) < 2.9))).toBeCloseTo(TOP_BLOCK.top, 1) } expect(ATTIC.half).toBeGreaterThan(SHAFT.half) })
  it('stand on the roof behind their low storey', () => { for (const c of P.PAVILIONS) expect(Math.min(...curve.filter(([u, v, w]) => Math.abs(u - c) < 3.4 && v > 27.5 && w < SHAFT.back + P.OUT + 0.3 && w > SHAFT.back - 0.3).map(([, v]) => v)), `${c}`).toBeLessThan(P.BACKED) })
  it('have a team of four horses each, abreast, that look out over the street, a chariot and its driver behind them', () => {
    const horses = named(FRONT, 'corcel_a', 'corcel_b'), [cars, drivers] = [named(FRONT, 'carro'), named(FRONT, 'auriga')]; expect(horses).toHaveLength(8); expect(cars).toHaveLength(2); expect(drivers).toHaveLength(2); for (const f of [...horses, ...cars, ...drivers]) expect(f.of).toBe('umber')
    P.PAVILIONS.forEach((c, k) => { const team = horses.filter((f) => Math.abs(f.u - c) < 4).sort((a, b) => a.u - b.u); expect(team).toHaveLength(TEAM.length); for (let i = 1; i < 4; i++) { expect(team[i].u - team[i - 1].u).toBeGreaterThan(1); expect(team[i].name).not.toBe(team[i - 1].name) } const car = cars.find((f) => Math.abs(f.u - c) < 1)!, driver = drivers.find((f) => Math.abs(f.u - c) < 1)!; for (const f of team) { expect(f.w).toBeGreaterThan(car.w + 3); expect(f.v).toBeCloseTo(TOP_BLOCK.top, 1); expect(Math.cos(f.turn - about(FRONT, c)[2])).toBeGreaterThan(0.99) } expect(driver.v, String(k)).toBeGreaterThan(car.v + 2) })
  })
  it('have somebody seated at either corner, what is made and what is sold, outside always the same', () => { const sat = named(FRONT, 'oficio_a', 'oficio_b').sort((a, b) => a.u - b.u); expect(sat).toHaveLength(4); expect(sat.map((f) => f.name)).toEqual(['oficio_a', 'oficio_b', 'oficio_b', 'oficio_a']); for (const f of sat) expect(f.v).toBeGreaterThan(P.CORNICE[1]) })
})
describe('the rest of it', () => {
  it('is covered, and closed where the houses beside it are lower', () => {
    const mine = measured(s, BILBAO, FOOT); for (let u = -17; u < 37; u += 1.9) for (let w = -17.5; w < -1; w += 1.7) if (within(CUT, u, w) > 0.5) expect(over(s, mine, u, w), `${u}, ${w}`).toBeGreaterThan(24.6)
    const n = CUT.length, far = CUT.findIndex(([u]) => u === 37.63); for (const [a, b] of [[CUT[far], CUT[far + 1]], [CUT[far + 1], CUT[far + 2]], [CUT[n - 1], CUT[0]]] as [Spot, Spot][]) { const [x, z] = spot(...a), turn = BILBAO.turn + Math.atan2(b[1] - a[1], b[0] - a[0]), look = sight(s, measured(s, { x, z, turn }, FOOT)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let u = 0.3; u < l - 0.2; u += 0.7) for (let v = 0.5; v < 24.5; v += 1.3) expect(look(u, v, 0.6), `${u}, ${v}`).toBeGreaterThan(-0.3) }
  })
  it('has lamps with three globes on both pavilions, two flags, and is lit from below', () => { expect(bank.halos!.filter((h) => h.y > FOOT + 11)).toHaveLength(12); const flags = bank.flags!(lies); expect(flags).toHaveLength(2); expect(flags.filter((f) => f.cloth)).toHaveLength(1); expect(bank.lamps!.length).toBeGreaterThan(5) })
  it('is made of numbers, and of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(100_000) })
})
