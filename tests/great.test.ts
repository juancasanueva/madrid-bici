import { describe, expect, it } from 'vitest'
import { BLOCK, WALL } from '../src/city/data'
import { compose, EXTRA, ORDERS, planOf, roofSigns, towersOf, type FrontOf, type Order } from '../src/city/great'
import { CELL, cupolas, HOUSE, layout, KITS } from '../src/city/layout'
import { C, pieces } from '../src/city/modules'
import { ONLY } from '../src/city/piece'
import { LINES } from '../src/city/signs'

const GREAT = ORDERS.filter((o) => o !== 'none') as Exclude<Order, 'none'>[]
const LOW = 4.6, UP = 3.45
const front = (order: Order, floors: number, long: number, more: Partial<FrontOf> = {}): FrontOf => ({ order, grand: true, seed: 0.37, id: 77, floors, low: LOW, up: UP, high: LOW + (floors - 1) * UP, long, bay: 3.4, wide: 1.55, start: { cover: 0, mitre: 0, free: true }, end: { cover: 0, mitre: 0, free: true }, flat: true, ...more })
/** Every sort of front there may be. */
const many = GREAT.flatMap((order) => [2, 4, 5, 6, 8, 9, 11, 16].flatMap((floors) => [2.2, 5, 8.4, 14, 23, 41].flatMap((long) => [0.05, 0.3, 0.62, 0.9].map((seed) => front(order, floors, long, { seed, id: Math.round(long * 10 + seed * 100) })))))
/** Those that fill the wall; all others are laid on it. */
const FILLS = new Set<number>([C.blank, C.ringed, C.ringrow, C.stone, C.noble, C.arched, C.triple, C.gallery, C.band, C.deck, C.oriel])

describe('how a great house is put together', () => {
  it('has a base, a middle and a top as soon as it is high enough, and they add up', () => {
    for (const order of GREAT) for (let floors = 2; floors < 20; floors++) {
      const p = planOf(order, floors - 1)
      expect(p.base + p.mid + p.top).toBe(floors - 1)
      expect(p.mid).toBeGreaterThan(0)
      if (floors >= 6) { expect(p.base).toBeGreaterThan(0); expect(p.top).toBeGreaterThan(0) }
      // No row of columns is higher than five storeys.
      expect(p.tiers.reduce((a, b) => a + b, 0)).toBe(p.mid)
      expect(Math.max(...p.tiers)).toBeLessThanOrEqual(5)
    }
  })
  it('fills its wall storey by storey, without a gap or an overlap, up to the edge of the roof', () => {
    for (const f of many) {
      const rows = new Map<string, [number, number][]>()
      for (const i of compose(f)) if (FILLS.has(i.kind)) {
        const k = i.y.toFixed(2)
        if (!rows.has(k)) rows.set(k, [])
        rows.get(k)!.push([i.u - i.wide / 2, i.u + i.wide / 2])
        expect(i.high).toBeCloseTo(UP, 4)
      }
      expect([...rows.keys()].map(Number).sort((a, b) => a - b)).toEqual(Array.from({ length: f.floors - 1 }, (_, s) => +(LOW + s * UP).toFixed(2)))
      for (const row of rows.values()) {
        row.sort((a, b) => a[0] - b[0])
        expect(row[0][0]).toBeCloseTo(0, 3); expect(row[row.length - 1][1]).toBeCloseTo(f.long, 3)
        for (let i = 1; i < row.length; i++) expect(row[i][0]).toBeCloseTo(row[i - 1][1], 3)
      }
    }
  })
  it('has balconies of its own, not those of the ordinary houses', () => {
    const kinds = new Set(many.flatMap((f) => [f, { ...f, grand: false }]).flatMap((f) => compose(f).map((i) => i.kind)))
    for (const kind of [C.ringed, C.ringrow]) expect(kinds.has(kind)).toBe(true)
    for (const kind of [C.french, C.wide]) expect(kinds.has(kind)).toBe(false)
  })
  it('has no opening wider than its bay or higher than its storey, and nothing that pokes out at the sides', () => {
    for (const f of many) for (const i of compose(f)) {
      expect(i.u - i.wide / 2).toBeGreaterThan(-1e-3); expect(i.u + i.wide / 2).toBeLessThan(f.long + 1e-3)
      if (!FILLS.has(i.kind) || i.kind === C.blank) continue
      expect(i.openW).toBeLessThan(i.wide - 0.2); expect(i.openW).toBeGreaterThan(0.4)
      expect(i.sill + i.openH).toBeLessThan(i.high - 0.05)
    }
  })
  it('holds storeys together with columns, pilasters or bays that start on the base and end under the cornice', () => {
    const upright = new Set<number>([C.column, C.pilaster, C.pier])
    for (const order of GREAT) for (const seed of [0.05, 0.3, 0.62, 0.9]) {
      const f = front(order, 9, 23, { seed }), all = compose(f), p = planOf(order, 8), y0 = LOW + p.base * UP
      const tall = all.filter((i) => upright.has(i.kind) && i.high > UP * 1.9), bays = all.filter((i) => i.kind === C.oriel || i.kind === C.deck)
      expect(tall.length + bays.length).toBeGreaterThan(2)
      for (const i of tall) expect(i.y).toBeGreaterThan(y0 - 0.1)
      // Something runs along the whole front over the base, and something deeper higher up.
      const long = (kind: number) => all.filter((i) => i.kind === kind).reduce((s, i) => s + i.wide, 0)
      expect(long(C.string)).toBeGreaterThan(22.9)
      expect(long(C.cornice) + long(C.eaves) + (order === 'deco' ? long(C.string) : 0)).toBeGreaterThan(22.9)
    }
  })
  it('has windows that differ from storey to storey', () => {
    for (const order of GREAT) {
      const kinds = new Map<string, Set<string>>()
      for (const i of compose(front(order, 9, 23))) if (FILLS.has(i.kind)) { const k = i.y.toFixed(1); if (!kinds.has(k)) kinds.set(k, new Set()); kinds.get(k)!.add(`${i.kind},${i.openH.toFixed(1)}`) }
      expect(new Set([...kinds.values()].map((s) => [...s].sort().join())).size).toBeGreaterThanOrEqual(3)
    }
  })
  it('comes out the same every time', () => { for (const f of many.slice(0, 60)) expect(compose(f)).toEqual(compose(f)) })
  it('has a slim window in every face of a round corner, but none in a short step of the wall', () => {
    for (const order of GREAT) for (const long of [1.05, 1.3, 1.6]) {
      const windows = (f: FrontOf) => compose(f).filter((i) => FILLS.has(i.kind) && i.kind !== C.blank)
      expect(windows(front(order, 7, long, { round: true })).length, order).toBeGreaterThanOrEqual(5)
      for (const w of windows(front(order, 7, long, { round: true }))) { expect(w.openW).toBeGreaterThan(0.45); expect(w.openW).toBeLessThan(long - 0.45); expect(w.openH).toBeGreaterThan(w.openW) }
      expect(windows(front(order, 7, long))).toEqual([])
    }
  })
  it('keeps the wall whole behind the foot of a turret that hides the corner above', () => {
    for (const order of GREAT) {
      const f = front(order, 9, 3, { start: { cover: 99, mitre: 1, free: false } }), from = planOf(order, 8).base
      const row = compose(f).filter((i) => FILLS.has(i.kind) && Math.abs(i.y - (LOW + (from - 1) * UP)) < 0.01)
      expect(row.map((i) => i.kind)).toEqual([C.blank])
    }
  })
  it('gives a part that rises alone over the roof a plain moulding, for a cornice would stop in the air', () => {
    for (const order of GREAT) {
      const deep = (raised: boolean) => compose(front(order, 9, 4, { raised })).filter((i) => i.kind === C.cornice || i.kind === C.eaves || i.kind === C.balus).length
      expect(deep(true), order).toBe(0)
      if (order !== 'deco') expect(deep(false), order).toBeGreaterThan(0)
    }
  })
  it('sets no urns or points before the letters on its roof', () => {
    for (const f of many) expect(compose({ ...f, lettered: true }).filter((i) => i.kind === C.urn || i.kind === C.pinnacle)).toEqual([])
    expect(many.some((f) => compose(f).some((i) => i.kind === C.pinnacle))).toBe(true)
  })
  it('turns runs round the corner only where there is one', () => {
    const all = compose(front('palace', 8, 20, { start: { cover: 0, mitre: 1, free: false }, end: { cover: 0, mitre: 0, free: true } })).filter((i) => i.kind === C.cornice).sort((a, b) => a.u - b.u)
    expect(all[0].sill).toBe(1); expect(all[0].depth).toBe(0)
    for (const i of all.slice(1)) { expect(i.sill).toBe(0); expect(i.depth).toBe(0) }
  })
})

/** Blocks of 28 by 28 metres in a row along the x axis, one house each, streets all round. */
function town(count: number, more: Partial<Record<keyof typeof BLOCK, number>> = {}, side = 28, gap = 14) {
  const blocks = new Float32Array(count * BLOCK.width), walls = new Float32Array(count * 4 * WALL.width)
  for (let i = 0; i < count; i++) {
    const b = i * BLOCK.width, x = i * (side + gap)
    const t = { plot: 500 + i * 7, floors: 8, year: 1925, use: 1, flags: 1, foot: 600, low: 4.6, up: 3.45, high: 4.6 + 7 * 3.45, ...more }
    for (const [k, v] of Object.entries(t)) blocks[b + BLOCK[k as keyof typeof BLOCK]] = v
    ;[[x, 0, x + side, 0], [x + side, 0, x + side, side], [x + side, side, x, side], [x, side, x, 0]].forEach((w, k) => walls.set([i, ...w, 0, t.high, 0], (i * 4 + k) * WALL.width))
  }
  return { blocks, walls, land: { at: () => 600 }, town: { trade: {}, gates: [], streets: [], names: [] } } as any
}
const cellsOf = (made: ReturnType<typeof layout>, ...kinds: number[]) => [...made.kinds].flatMap((k, i) => (kinds.includes(k) ? [made.cells.subarray(i * CELL, (i + 1) * CELL)] : []))
const TOWER = [C.tfoot, C.tstone, C.tglass, C.tband, C.tring, C.drum, C.dome, C.spire, C.tflat]

describe('corners of great houses', () => {
  const city = town(60), made = layout(city), towers = towersOf(city, made.styles)
  it('many get a turret, but not all of them', () => {
    expect(towers.length).toBeGreaterThan(40); expect(towers.length).toBeLessThan(200)
    expect(cellsOf(made, C.tfoot).length).toBe(towers.length)
  })
  it('a turret covers the corner of the wall and stands out over the pavement, but not far', () => {
    for (const t of towers) {
      const i = Math.floor(t.x / 42), corner = [[i * 42, 0], [i * 42 + 28, 0], [i * 42 + 28, 28], [i * 42, 28]].map(([x, z]) => Math.hypot(x - t.x, z - t.z)).sort((a, b) => a - b)[0]
      // Its sides are flat and lie closer to the axis than its edges.
      expect(corner).toBeLessThan(t.r * 0.9)
      const inside = Math.min(t.x - i * 42, i * 42 + 28 - t.x, t.z, 28 - t.z)
      expect(inside).toBeGreaterThan(0.8); expect(t.r - inside).toBeLessThan(1.4)
    }
  })
  it('it rises storey by storey to the roof and ends in a dome, a spire or a flat top', () => {
    const floors = cellsOf(made, C.tstone, C.tglass, C.tband), ends = cellsOf(made, C.dome, C.spire, C.tflat)
    expect(ends.length).toBe(towers.length)
    for (const t of towers) {
      const own = floors.filter((c) => Math.hypot(c[0] - t.x, c[2] - t.z) < 0.01).sort((a, b) => a[1] - b[1])
      expect(own.length).toBeGreaterThan(3)
      for (let i = 1; i < own.length; i++) expect(own[i][1]).toBeCloseTo(own[i - 1][1] + own[i - 1][5], 2)
      expect(own[own.length - 1][1] + own[own.length - 1][5]).toBeCloseTo(600 + 4.6 + 7 * 3.45, 1)
    }
  })
  it('no window of the fronts is cut by one', () => {
    const feet = cellsOf(made, C.tfoot)
    for (const c of cellsOf(made, C.noble, C.arched, C.triple, C.gallery, C.band, C.deck, C.oriel, C.stone, C.ringed, C.ringrow)) for (const t of towers) {
      const away = Math.hypot(c[0] - t.x, c[2] - t.z)
      if (away > 9 || c[1] < feet[0][1] - 40) continue
      const foot = feet.find((k) => Math.hypot(k[0] - t.x, k[2] - t.z) < 0.01)!
      if (c[1] + 1 < foot[1]) continue
      const ax = Math.cos(c[3]), az = Math.sin(c[3])
      for (const s of [-1, 1]) expect(Math.hypot(c[0] + (ax * c[6] * s) / 2 - t.x, c[2] + (az * c[6] * s) / 2 - t.z)).toBeGreaterThan(t.r - 0.05)
    }
  })
  it('never stand on a house that has a model or bays of its own, on a low or on a late one', () => {
    for (const more of [{ flags: 1 + HOUSE.banco * 8 }, { flags: 1 + 47 * 8 }, { floors: 3, high: 11.5 }, { year: 1995, floors: 5 }]) {
      const other = town(30, more), laid = layout(other)
      expect(towersOf(other, laid.styles)).toEqual([])
      expect(cellsOf(laid, ...TOWER)).toEqual([])
    }
  })
  it('leave the cupolas from Blender to the other corners', () => {
    for (const c of cupolas(city, made.styles)) for (const t of towers) expect(Math.hypot(c.x - t.x, c.z - t.z)).toBeGreaterThan(8)
  })
})

describe('great houses in a street', () => {
  // Wall to wall, 21 metres each.
  const row = town(80, {}, 21, 0), made = layout(row)
  it('differ from the house next door in the way they are built or in colour, mostly in both', () => {
    let both = 0
    for (let i = 1; i < made.styles.length; i++) {
      const [a, b] = [made.styles[i - 1], made.styles[i]]
      expect(a.order !== 'none').toBe(true)
      expect(a.order !== b.order).toBe(true)
      if (a.wall !== b.wall) both++
    }
    expect(both).toBeGreaterThan(70)
    expect(new Set(made.styles.map((s) => s.order)).size).toBeGreaterThanOrEqual(4)
  })
  it('go with their time', () => {
    const at = (year: number) => { const all = layout(town(80, { year })).styles.map((s) => s.order); return (o: Order) => all.filter((x) => x === o).length }
    expect(at(1908)('deco')).toBe(0); expect(at(1908)('bays')).toBeGreaterThan(at(1942)('bays')); expect(at(1942)('deco')).toBeGreaterThan(20)
  })
  it('those with a kit or a name keep what they have', () => {
    for (const house of Object.values(HOUSE)) {
      const laid = layout(town(3, { flags: 1 + house * 8, high: 40, floors: 11 }))
      expect(laid.styles.every((s) => s.order === 'none')).toBe(true)
      if (KITS[house]) expect(laid.dressed.length).toBeGreaterThan(0)
      expect(cellsOf(laid, C.column, C.pilaster, C.pier, C.cornice, C.oriel, ...TOWER)).toEqual([])
    }
  })
  it('stand on blocks of stone down to the pavement, also where the street falls away below the first floor', () => {
    // The ground lies three metres lower, so that there is room for a row of windows over the doors.
    const steep = { ...town(20), land: { at: () => 597 } }, between = cellsOf(layout(steep), C.stone).filter((c) => c[1] < 600 + 4.6 - 0.1)
    expect(between.length).toBeGreaterThan(20)
    for (const c of between) expect(Math.floor(c[14] / EXTRA.rust) % 2).toBe(1)
  })
  it('have windows all the way round a corner that is drawn as many short faces', () => {
    // A tower of twelve faces, a metre and a half each, as at the mouth of the Gran Vía.
    const one = town(1), n = 12, r = 0.75 / Math.sin(Math.PI / n), at = (k: number) => [r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)]
    for (const more of [{}, { year: 1890, flags: 0, floors: 5, high: 4.6 + 4 * 3.45 }]) {
      const t = town(1, more), walls = new Float32Array(n * WALL.width)
      for (let k = 0; k < n; k++) walls.set([0, ...at(k), ...at(k + 1), 0, t.blocks[BLOCK.high], 0], k * WALL.width)
      const laid = layout({ ...one, blocks: t.blocks, walls }), windows = cellsOf(laid, C.stone).filter((c) => c[1] > 600 + 4)
      expect(windows.length).toBeGreaterThanOrEqual(n * 3)
      expect(new Set(windows.map((c) => c[3].toFixed(2))).size).toBe(n)
      expect(cellsOf(laid, C.grille).length).toBe(n)
    }
  })
  it('come out the same every time', () => { const again = layout(row); expect(again.cells).toEqual(made.cells); expect(again.kinds).toEqual(made.kinds) })
})

describe('letters on roofs', () => {
  const city = town(60, { floors: 10, high: 4.6 + 9 * 3.45, year: 1930 }), made = layout(city), all = roofSigns(city, made.styles)
  it('there are some, never two close together, all with a name from the list', () => {
    expect(all.length).toBeGreaterThan(4); expect(all.length).toBeLessThan(40)
    for (const s of all) expect(LINES[s.line]).toBeDefined()
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(45)))
  })
  it('keep clear of the turrets', () => {
    const towers = towersOf(city, made.styles)
    for (const s of all) for (const t of towers) for (const e of [-0.5, 0, 0.5]) expect(Math.hypot(s.x + Math.cos(s.turn) * s.wide * e - t.x, s.z + Math.sin(s.turn) * s.wide * e - t.z)).toBeGreaterThan(t.r + 0.5)
  })
  it('stand on the roof and are no wider than the house', () => { for (const s of all) { expect(s.y).toBeCloseTo(600 + 4.6 + 9 * 3.45, 1); expect(s.wide).toBeLessThan(28); expect(s.size).toBeGreaterThan(1) } })
})

describe('glazed bays of old houses', () => {
  const old = town(80, { flags: 0, use: 0, year: 1880, floors: 5, high: 4.2 + 4 * 3.2, low: 4.2, up: 3.2 }, 14, 0), made = layout(old), bays = cellsOf(made, C.bay)
  const stacks = new Map<string, Float32Array[]>()
  for (const b of bays) { const k = `${b[12]},${b[0].toFixed(1)},${b[2].toFixed(1)}`; if (!stacks.has(k)) stacks.set(k, []); stacks.get(k)!.push(b) }
  it('hang on many of them, but not on most', () => {
    const with_ = new Set(bays.map((b) => b[12])), all = made.styles.filter((s) => s.manner === 'old').length
    expect(with_.size).toBeGreaterThan(all * 0.25); expect(with_.size).toBeLessThan(all * 0.65)
  })
  it('stand one above the other, the lowest on brackets, with a balcony on the roof of the highest', () => {
    for (const list of stacks.values()) {
      list.sort((a, b) => a[1] - b[1])
      expect(list.length).toBe(3)
      list.forEach((b, i) => { expect(b[1]).toBeCloseTo(600 + 4.2 + i * 3.2, 2); expect(Math.floor(b[14] / 8) % 2).toBe(i ? 0 : 1) })
      const over = cellsOf(made, C.french, C.eared).find((c) => c[12] === list[0][12] && Math.hypot(c[0] - list[0][0], c[2] - list[0][2]) < 0.01 && c[1] > list[2][1] + 1)
      expect(over).toBeDefined(); expect(over![10]).toBeGreaterThan(0.8)
    }
  })
})

describe('pieces of great houses', () => {
  const NEW = Object.entries(C).filter(([, k]) => k >= C.noble).map(([name]) => name), shapes = new Map(pieces())
  const corner = (g: any, i: number, cell = { wide: 3.4, high: 3.45, openW: 1.6, openH: 2.3, sill: 0.4, depth: 0.3, reach: 1.7 }) => {
    const p = g.getAttribute('position'), h = g.getAttribute('high'), o = g.getAttribute('out')
    return [p.getX(i) * cell.openW * 0.5 + p.getY(i) * cell.wide * 0.5 + p.getZ(i), h.getX(i) * cell.openH + h.getY(i) * cell.high + h.getZ(i) * cell.sill + h.getW(i), o.getX(i) + o.getY(i) * cell.depth + o.getZ(i) * cell.reach]
  }
  it('all have a name in the list', () => { expect(NEW.length).toBeGreaterThan(20); for (const n of NEW) expect(shapes.has(n), n).toBe(true); expect([...shapes.keys()]).toHaveLength(Object.keys(C).length) })
  it('get coarser with distance', () => {
    for (const n of NEW) {
      const [near, mid, far] = shapes.get(n)!
      expect(near!.index!.count, n).toBeGreaterThan(mid!.index!.count)
      if (far) expect(mid!.index!.count, n).toBeGreaterThan(far.index!.count)
      // A turret has eight sides, so it takes a little more.
      const round = C[n as keyof typeof C] >= C.tfoot
      expect(near!.index!.count / 3, n).toBeLessThan(1500); expect(mid!.index!.count / 3, n).toBeLessThan(round ? 380 : 220); if (far) expect(far.index!.count / 3, n).toBeLessThan(round ? 80 : 60)
    }
  })
  it('show their faces to the outside: corners run the way the normals say', () => {
    for (const n of NEW) for (const g of shapes.get(n)!) if (g) {
      const idx = g.index!.array, normal = g.getAttribute('normal')
      let wrong = 0
      for (let i = 0; i < idx.length; i += 3) {
        const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]].map((k) => corner(g, k)), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k])
        const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = [0, 1, 2].map((k) => normal.getComponent(idx[i], k) + normal.getComponent(idx[i + 1], k) + normal.getComponent(idx[i + 2], k))
        if (Math.hypot(...x) > 1e-7 && x[0] * m[0] + x[1] * m[1] + x[2] * m[2] < 0) wrong++
      }
      expect(wrong, n).toBe(0)
    }
  })
  it('have normals of length one and no broken numbers', () => {
    for (const n of NEW) for (const g of shapes.get(n)!) if (g) for (const [name, a] of Object.entries(g.attributes) as [string, any][]) for (let i = 0; i < a.count; i++) {
      for (let k = 0; k < a.itemSize; k++) if (!Number.isFinite(a.getComponent(i, k))) throw new Error(`${n} ${name} ${i}`)
      if (name === 'normal' && Math.abs(Math.hypot(a.getX(i), a.getY(i), a.getZ(i)) - 1) > 1e-3) throw new Error(`${n} normal ${i}`)
    }
  })
  it('runs reach from one side of their cell to the other, so that cells next to each other join', () => {
    for (const n of ['cornice', 'string', 'eaves', 'balus', 'mansard']) for (const g of shapes.get(n)!) if (g) {
      const p = g.getAttribute('position'), o = g.getAttribute('out')
      let left = 0, right = 0
      for (let i = 0; i < p.count; i++) if (Math.floor(o.getW(i) / 100) === ONLY.mitre) { if (p.getY(i) === -1 && p.getZ(i) === 0) left++; if (p.getY(i) === 1 && p.getZ(i) === 0) right++ }
      expect(left, n).toBeGreaterThan(1); expect(right, n).toBe(left)
    }
  })
})
