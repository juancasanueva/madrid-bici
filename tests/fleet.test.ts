import { describe, expect, it } from 'vitest'
import { turning } from '../src/city/driving'
import * as THREE from 'three/webgpu'
import { AFAR, PART, unpack, words } from '../src/city/fleet'
import { afar } from '../src/core/coarse'
import { alike, anyCar, paintOf } from '../src/city/parked'
import { dice } from '../src/core/dice'
import { pack } from './files'

const fleet = unpack(pack('models/fleet.bin.gz'))
const slim = ['scooter', 'motorbike']
/** The solid parts only: the darkness under a car reaches further. */
const box = ({ pos, solid }: { pos: Float32Array; solid: Uint32Array }) => {
  const lo = [9, 9, 9], hi = [-9, -9, -9]
  for (const i of solid) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[i * 3 + k]); hi[k] = Math.max(hi[k], pos[i * 3 + k]) }
  return { lo, hi }
}

describe('the pack of vehicles', () => {
  it('holds every vehicle the city asks for', () => {
    expect(fleet.map((v) => v.name).sort()).toEqual(['bus', 'electric', 'estate', 'hatch', 'motorbike', 'saloon', 'scooter', 'suv', 'van'])
  })
  it.each(fleet)('$name gets coarser in three steps and keeps its size', (v) => {
    expect(v.levels).toHaveLength(3)
    const all = v.levels.map((l) => (l.solid.length + l.clear.length) / 3)
    expect(all[0]).toBeLessThan(56000)
    expect(all[1]).toBeLessThan(v.name === 'bus' ? 19000 : 17000)
    expect(all[2]).toBeLessThan(v.name === 'bus' ? 6000 : 4000)
    const fine = box(v.levels[0])
    for (const l of v.levels) {
      const b = box(l)
      expect([...l.solid, ...l.clear].reduce((a, b) => Math.max(a, b))).toBeLessThan(l.pos.length / 3)
      expect(b.lo[1]).toBeGreaterThan(-0.05)
      expect(Math.abs(b.hi[2] - b.lo[2] - (fine.hi[2] - fine.lo[2]))).toBeLessThan(0.3)
      expect(Math.abs(b.hi[1] - fine.hi[1])).toBeLessThan(0.3)
    }
  })
  it.each(fleet.filter((v) => !slim.includes(v.name)))('$name is made of paint and glass even far away', (v) => {
    const parts = new Set(Array.from(v.levels[2].feel).filter((_, i) => i % 4 === 0))
    expect(parts).toContain(PART.paint)
    expect(parts).toContain(PART.glass)
    // Clear panes are drawn close by only.
    expect(v.levels[0].clear.length).toBeGreaterThan(300)
    expect(v.levels[1].clear.length + v.levels[2].clear.length).toBe(0)
  })
  it.each(fleet)('$name has its lamps at its ends and its hubs under it', (v) => {
    const [long] = v.size
    expect(v.lamps.front[2]).toBeLessThan(-long * 0.28)
    expect(v.lamps.rear[2]).toBeGreaterThan(long * 0.28)
    for (const l of [v.lamps.front, v.lamps.rear]) { expect(l[1]).toBeGreaterThan(0.35); expect(l[1]).toBeLessThan(1.5) }
    expect(v.hubs[1]).toBeLessThan(0)
    expect(v.hubs[3]).toBeGreaterThan(0)
    expect(v.hubs[0]).toBeGreaterThan(0.2)
  })
})

/** What is seen of a vehicle from far away, looked at along x or z: for each square of 2 cm the part and how bright it is, -1 where one sees past it. */
function seen(l: { pos: Float32Array; feel: Uint8Array; tone: Uint8Array; solid: Uint32Array; clear: Uint32Array }, along: 0 | 2, way: 1 | -1) {
  const step = 0.02, W = 700, H = 170, near = new Float32Array(W * H).fill(-1e9), part = new Int16Array(W * H).fill(-1), bright = new Uint8Array(W * H), u = 2 - along
  for (const list of [l.solid, l.clear]) for (let t = 0; t < list.length; t += 3) {
    const p = [0, 1, 2].map((k) => { const i = list[t + k] * 3; return [l.pos[i + u] / step + W / 2, l.pos[i + 1] / step, l.pos[i + along] * way] })
    const of = l.feel[list[t] * 4], [a, b, c] = p, area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if (Math.abs(area) < 1e-6 || of === PART.shade) continue
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1])))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area
      if (v < -1e-4 || w < -1e-4 || v + w > 1.0001) continue
      const z = a[2] + (b[2] - a[2]) * v + (c[2] - a[2]) * w, i = y * W + x
      if (z > near[i]) { near[i] = z; part[i] = of; bright[i] = l.tone[list[t] * 4] }
    }
  }
  return { part, W, H }
}

describe('the coarser copies', () => {
  const views = [['front', 2, -1], ['back', 2, 1], ['side', 0, 1]] as const
  it.each(fleet.filter((v) => !slim.includes(v.name)).flatMap((v) => views.map(([from, along, way]) => ({ name: v.name, from, along, way, levels: v.levels, hubs: v.hubs }))))('of $name are whole, seen from the $from', ({ along, way, levels, hubs }) => {
    const [fine, ...coarse] = levels.map((l) => seen(l, along, way)), { W, H } = fine
    // Squares amid paint, where a gap or a sliver of something else would be a tear.
    const amid: number[] = []
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      let all = true
      for (let b = -2; b <= 2 && all; b++) for (let a = -2; a <= 2 && all; a++) all = fine.part[(y + b) * W + x + a] === PART.paint
      if (all) amid.push(y * W + x)
    }
    expect(amid.length).toBeGreaterThan(400)
    // The seam of a door is one square wide and may shift a little; a tear is wider.
    const torn = coarse.map((c) => amid.filter((i) => [0, 1, -1, W, -W].every((d) => c.part[i + d] !== PART.paint)).length / amid.length)
    expect(torn[0]).toBeLessThan(0.0005)
    expect(torn[1]).toBeLessThan(0.02)
    // Nor can one see through them, but for what hangs lower than the hubs.
    const beneath = Math.round(hubs[0] / 0.02) * W
    const open = coarse.map((c) => fine.part.reduce((n, p, i) => n + (i > beneath && p >= 0 && c.part[i] < 0 ? 1 : 0), 0) / fine.part.reduce((n, p) => n + (p >= 0 ? 1 : 0), 0))
    expect(open[0]).toBeLessThan(0.012)
    expect(open[1]).toBeLessThan(0.07)
  })
})

describe('a vehicle a street away', () => {
  it.each(fleet)('$name takes few triangles, but is as large and as solid', (v) => {
    const l = v.levels[2], g = new THREE.BufferGeometry(), { from, side } = AFAR[slim.includes(v.name) ? 'slim' : 'car']
    for (const [name, a, size] of [['position', l.pos, 3], ['normal', l.nor, 4], ['tone', l.tone, 4], ['feel', l.feel, 4], ['uv', l.uv, 2]] as const) g.setAttribute(name, new THREE.BufferAttribute(a as Float32Array<ArrayBuffer>, size, name !== 'position'))
    g.setIndex(new THREE.BufferAttribute(l.solid as Uint32Array<ArrayBuffer>, 1))
    const far = afar(g, side), solid = Uint32Array.from(far.index!.array), was = box(l), is = box({ pos: l.pos, solid })
    // It shares its corners with the copy it is made from.
    expect(far.attributes.position).toBe(g.attributes.position)
    expect(solid.length / l.solid.length).toBeLessThan(0.5)
    expect(side / from).toBeLessThan(0.0014)
    for (let k = 0; k < 3; k++) { expect(Math.abs(is.lo[k] - was.lo[k])).toBeLessThan(side); expect(Math.abs(is.hi[k] - was.hi[k])).toBeLessThan(side) }
    if (slim.includes(v.name)) return
    for (const [along, way] of [[2, -1], [2, 1], [0, 1]] as const) {
      const [a, b] = [seen(l, along, way), seen({ ...l, solid }, along, way)], beneath = Math.round(v.hubs[0] / 0.02) * a.W
      let through = 0, all = 0; a.part.forEach((p, i) => { if (p < 0 || i < beneath) return; all++; if (b.part[i] < 0) through++ })
      expect(through / all, `${along} ${way}`).toBeLessThan(0.08)
    }
  })
})

describe('the paint of the cars in a row', () => {
  const r = dice(5), row: number[] = [], bikes: number[] = []
  for (let i = 0; i < 6000; i++) { row.push(paintOf(anyCar(r), r, row[i - 1])); bikes.push(paintOf(r.chance(0.68) ? 'scooter' : 'motorbike', r, bikes[i - 1])) }
  it('never puts two alike side by side', () => {
    expect(alike(0xeeeeec, 0xe8e8e4)).toBe(true)
    expect(alike(0xeeeeec, 0xbdc4cc)).toBe(true)
    expect(alike(0xeeeeec, 0x0e0f11)).toBe(false)
    for (const all of [row, bikes]) expect(all.filter((c, i) => i && alike(c, all[i - 1]))).toHaveLength(0)
  })
  it('is a third white, a third grey, and then black, blue and red', () => {
    const share = (test: (r: number, g: number, b: number) => boolean) => row.filter((c) => test(c >> 16, (c >> 8) & 255, c & 255)).length / row.length
    const spread = (r: number, g: number, b: number) => Math.max(r, g, b) - Math.min(r, g, b)
    const white = share((r) => r > 215), grey = share((r, g, b) => r >= 55 && r <= 215 && spread(r, g, b) < 26), black = share((r, g, b) => Math.max(r, g, b) < 60)
    const blue = share((r, g, b) => b > 70 && b - r > 40), red = share((r, g, b) => r - b > 60)
    expect(white).toBeGreaterThan(0.29); expect(white).toBeLessThan(0.38)
    expect(grey).toBeGreaterThan(0.29); expect(grey).toBeLessThan(0.38)
    expect(black).toBeGreaterThan(blue); expect(blue).toBeGreaterThan(red); expect(red).toBeGreaterThan(0.03)
  })
})

describe('what a vehicle tells its shader', () => {
  it('packs taxi, indicators and the turn of the front wheels into one number', () => {
    for (const taxi of [false, true]) for (const side of [-1, 0, 1]) for (const steer of [-0.5, 0, 0.31]) {
      const w = words(taxi, side, steer), flags = Math.floor(w)
      expect(flags & 1).toBe(taxi ? 1 : 0)
      expect(flags & 6).toBe(side < 0 ? 2 : side > 0 ? 4 : 0)
      expect(((w - flags) / 0.9 - 0.5) * 1.2).toBeCloseTo(steer, 5)
    }
  })
})

describe('indicators', () => {
  /** Curves over a crossing know where they lead, lanes do not. */
  const lane = (points: [number, number][], curve = false): any => ({ pts: points.flat(), next: curve ? {} : null, long: points.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0) })
  const north = lane([[0, 0], [0, -40]])
  const car = (s: number, ...route: any[]): any => ({ lane: north, s, route })
  const right = lane([[0, -40], [3, -46], [9, -49]], true), left = lane([[0, -40], [-3, -46], [-9, -49]], true), ahead = lane([[0, -40], [0.3, -52]], true)
  it('tell the side of the next turn, early enough', () => {
    expect(turning(car(25, right))).toBe(1)
    expect(turning(car(25, left))).toBe(-1)
  })
  it('stay dark on the way straight on and when the turn is far away', () => {
    expect(turning(car(25, ahead))).toBe(0)
    expect(turning(car(2, right))).toBe(0)
    expect(turning(car(25))).toBe(0)
  })
  it('go on until the turn is done', () => {
    expect(turning({ lane: right, s: 2, route: [lane([[9, -49], [60, -50]])] } as any)).toBe(1)
  })
})
