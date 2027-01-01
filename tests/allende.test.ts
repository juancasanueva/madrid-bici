import { describe, expect, it } from 'vitest'
import { allende } from '../src/city/canalejas'
import * as A from '../src/city/canalejas/allende/plan'
import { CUT, ENDS, FOOT, SIDE, SQUARE, TOWER } from '../src/city/canalejas/places'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { SHOPS as PRENSA } from '../src/city/prensa/wing'
import { Shape } from '../src/city/shape'
import { NAMES } from '../src/city/signs'
import { about } from '../src/city/wound'
import { facing, highest, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); allende.build(s, lies)
const tower = facing(s, TOWER, FOOT), side = facing(s, SIDE, FOOT), bay = facing(s, SQUARE, FOOT), figures = allende.figures!(lies), deg = (a: number) => (a * Math.PI * TOWER.r) / 180
const named = (...names: string[]) => figures.filter((f) => names.includes(f.name))
/** What is of such a colour where one looks. */
const tone = ({ all, idx }: typeof tower, is: (r: number, g: number, b: number) => boolean) => idx.filter((i) => is(s.tone[i * 3], s.tone[i * 3 + 1], s.tone[i * 3 + 2])).map((i) => all[i])

describe('the fronts of the Casa de Allende', () => {
  it('are whole walls from the pavement to the eaves, round the corner from street to square', () => {
    for (let u = ENDS[0] + 0.1; u < ENDS[1]; u += 0.23) for (let v = 0.45; v < A.CORNICE[0]; v += 0.37) expect(tower.see(u, v, 2), `tower ${u}, ${v}`).toBeGreaterThan(-0.9)
    for (let u = 0.1; u < SIDE.long - 0.1; u += 0.31) for (let v = 0.1; v < 21.9; v += 0.37) expect(side.see(u, v, 2.2), `side ${u}, ${v}`).toBeGreaterThan(-1.3)
    for (let u = 0.1; u < SQUARE.long - 0.05; u += 0.23) for (let v = 0.4; v < A.BAY.eaves; v += 0.37) expect(bay.see(u, v, 2), `bay ${u}, ${v}`).toBeGreaterThan(-0.9)
  })
  it('go down to the pavement', () => { for (const [front, at, a, b] of [[tower, (u: number) => about(TOWER, u, 0.4), ...ENDS], [side, (u: number) => [SIDE.from[0] + Math.cos(SIDE.turn) * u - Math.sin(SIDE.turn) * 0.4, SIDE.from[1] + Math.sin(SIDE.turn) * u + Math.cos(SIDE.turn) * 0.4], 0, SIDE.long]] as const) for (let u = a + 0.2; u < b; u += 0.7) { const [x, z] = at(u); expect(front.see(u, lies(x, z) - FOOT + 0.07, 1), `${u}`).toBeGreaterThan(-0.9) } })
  it('have a tall column with hollows in the middle of the tower and one at either side, and two about the bay at the far end', () => {
    for (const [front, at] of [[tower, [0, -deg(59), deg(59)]], [side, [0.5, 4.6]]] as const) for (const u of at) { const ws = Array.from({ length: 30 }, (_, i) => front.see(u - 0.15 + i * 0.01, 12, 1.1)); expect(Math.max(...ws), `${u}`).toBeGreaterThan(0.6); expect(Math.max(...ws) - Math.min(...ws), `${u}`).toBeGreaterThan(0.03); expect(front.see(u + 0.42, 12, 1.1), `${u}`).toBeLessThan(0.45) }
  })
  it('have balconies of iron with gilt balls over the street, rounder and smaller ones over that', () => {
    for (const u of [-2, 2]) expect(Math.max(...Array.from({ length: 30 }, (_, i) => tower.see(u + i * 0.02, 8.7, 1.2)))).toBeGreaterThan(0.6)
    expect(side.see(10, A.SLAB[1] - 0.1, 2)).toBeGreaterThan(0.8); for (const u of A.AXES) { expect(side.see(u, 12.1, 2), `${u}`).toBeGreaterThan(0.85); expect(side.see(u + 0.8, 12.1, 2), `${u}`).toBeLessThan(side.see(u, 12.1, 2) - 0.2) }
    const gilt = tone(side, (r, g, b) => r > 0.5 && g > 0.3 && b < 0.2); expect(gilt.length).toBeGreaterThan(60)
    // Each has its railing, and nothing hangs in the air beside the house.
    for (const u of A.AXES) expect(gilt.filter((p) => Math.abs(p[0] - u) < 0.9 && p[1] > 13 && p[1] < 13.6 && p[2] > 0.5).length, `${u}`).toBeGreaterThan(5); expect(side.idx.reduce((m, i) => Math.min(m, side.all[i][0]), 0)).toBeGreaterThan(-0.6)
  })
  it('have shells of stone all over the brick', () => { expect(A.shellsOf('side').length).toBeGreaterThan(40); expect(A.shellsOf('drum').length).toBeGreaterThan(24); for (const [u, v] of A.shellsOf('side')) expect(side.see(u, v, 0.6), `${u}, ${v}`).toBeGreaterThan(0.06) })
  it('have shops with invented names', () => { const taken = [...PRENSA, ...NAMES.flat().map(([n]) => n)]; expect(new Set(A.SHOPS).size).toBe(A.SHOPS.length); for (const n of A.SHOPS) expect(taken).not.toContain(n); expect(A.SHOPS.length).toBeGreaterThan(3) })
})
describe('its wooden gallery', () => {
  it('stands out over the street under long eaves, dark, on turned posts', () => {
    const { from, to, floor: f, rail, head, out } = A.GALLERY
    for (let u = from + 0.3; u < to; u += 0.9) { expect(side.see(u, f - 0.05, 2), `${u}`).toBeCloseTo(out, 0); expect(side.see(u, rail - 0.05, 2), `${u}`).toBeGreaterThan(out - 0.2) }
    const open = Array.from({ length: 40 }, (_, i) => side.see(from + 0.4 + i * 0.2, (rail + head) / 2, 2)); expect(open.filter((w) => w < 0.1).length).toBeGreaterThan(25); expect(open.some((w) => w > out - 0.2)).toBe(true)
    expect(Math.max(...[22.25, 22.3, 22.35].map((v) => side.see(10, v, 3)))).toBeGreaterThan(out + 0.3); expect(tone(side, (r, _, b) => r < 0.1 && b < r * 0.6).filter(([, v]) => v > f - 1 && v < 23.4).length).toBeGreaterThan(300)
  })
})
describe('its tower', () => {
  it('has ten round windows, a band of coloured tiles over them, and stands out with a deep cornice', () => {
    // A twisted column of the front on the square stands before the fifth of those one sees.
    for (let k = -2; k < 2; k++) { expect(tower.see(deg(36 * k), 26.9, 0.3), `${k}`).toBeLessThan(-0.1); expect(tower.see(deg(36 * k + 18), 26.9, 0.3), `${k}`).toBeGreaterThan(-0.05) }
    const blue = tone(tower, (...of) => of.every((c, i) => Math.abs(c - A.SKY.tone[i]) < 0.01)); expect(blue.length).toBeGreaterThan(200); for (const [, v] of blue) { expect(v).toBeGreaterThan(25.5); expect(v).toBeLessThan(30.5) }
    for (let a = -160; a < 170; a += 20) expect(tower.see(deg(a), A.CORNICE[1] - 0.05, 2), `${a}`).toBeGreaterThan(0.5)
  })
  it('carries a cone of slate with four dormers, a white lantern and a needle', () => {
    const all = near(measured(s, { x: TOWER.x, z: TOWER.z, turn: TOWER.turn }, FOOT), 0, 0, 5); expect(highest(all)).toBeCloseTo(50.8, 1)
    const wide = (v: number) => all.filter((p) => Math.abs(p[1] - v) < 0.35).reduce((m, p) => Math.max(m, Math.hypot(p[0], p[2])), 0); expect(wide(31.1)).toBeGreaterThan(4.2); expect(wide(39)).toBeLessThan(1.2); expect(wide(39)).toBeGreaterThan(0.7); expect(wide(46)).toBeLessThan(0.6)
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, [u, w] = [Math.sin(a) * 2.85, Math.cos(a) * 2.85]; expect(over(s, measured(s, { x: TOWER.x, z: TOWER.z, turn: TOWER.turn }, FOOT), u, w), `${k}`).toBeGreaterThan(34) }
  })
  it('is watched over by bears and two people of stone', () => { expect(named('osa').length).toBeGreaterThan(2); expect([named('paje_a').length, named('paje_b').length]).toEqual([1, 1]); expect(named('aguila').length).toBeGreaterThan(0); for (const f of named('paje_a', 'paje_b')) expect(f.y - FOOT).toBeGreaterThan(16) })
})
describe('the rest of it', () => {
  it('has a door to the square under a small pediment', () => { for (const v of [0.6, 2, 3.2]) expect(bay.see(A.BAY.door, v, 0.3), `${v}`).toBeLessThan(-0.15); expect(bay.see(A.BAY.door, 4.3, 1)).toBeGreaterThan(0.05); expect(bay.see(A.BAY.door, 3.99, 1)).toBeGreaterThan(0.2) })
  it('is covered, and closed towards the lower house beside it', () => {
    const all = measured(s, { x: 0, z: 0, turn: 0 }, FOOT); for (let x = 194; x < 219; x += 0.9) for (let z = 173.5; z < 184; z += 0.9) if (within(CUT.allende, x, z) > 0.35) expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(21.5)
    const end = facing(s, { from: [219.05, 179.76], turn: Math.atan2(174.49 - 179.76, 218.89 - 219.05) }, FOOT); for (let u = 0.3; u < 5; u += 0.5) for (let v = 0.5; v < 21.5; v += 0.9) expect(end.see(u, v, 0.6), `${u}, ${v}`).toBeGreaterThan(-0.3)
  })
  it('is made of numbers, and of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(120_000) })
})
