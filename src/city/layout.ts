/** Works out, from the records of each house, what its street front looks like: bays, storeys, balconies, shops. */
import { Cells } from '../core/cells'
import { Rows } from '../core/rows'
import { dice } from '../core/dice'
import { BLOCK, KERB, WALL, type City } from './data'
import { compose, EXTRA, LOOKS, orderOf, roofSigns, towerItems, towersOf, type End, type Order } from './great'
import { GREAT, mitre, PART, type Dressed, type Kit } from './kits'
import { enclosed } from './descalzas/places'
import { behind as gated } from './longoria/places'
import { arcades as arcadesOf, compose as composeMayor, INSIDE, shopFronts, SHOPS } from './mayor/fronts'
import { FLOOR, inMayor } from './mayor/places'
import { DORMER, EDGE_OF, tilesAt } from './cornices'
import { doorOf, eavesOf, hasDormers, hasEars, scrolled } from './habits'
import { C } from './modules'
import { BLADE, designShop, FRONT, HOMES, KIND, ROOMS, type Shop } from './shops'
import { CARDS, SIGNS_A_TRADE } from './signs'
import { inSquare } from './sol/places'
import { Streets } from './streets'
import { inGarden as holy } from './manuel/places'
import { inGrounds } from './salamanca/places'
import { inGarden as planted } from './senado/places'
import { inGarden } from './thyssen/places'
import { fronts, type Front } from './walls'

export { fronts, HOMES, ROOMS, SIGNS_A_TRADE, type Front }

export type Manner = 'old' | 'stone' | 'modern' | 'mayor'
/** How later houses are built: brick with cut-in terraces, terraces that stand out, clad offices, walls of glass, large panels, white flats with panes for rails. */
export const WAYS = ['none', 'brick', 'terrace', 'office', 'curtain', 'panel', 'light'] as const
export type Way = (typeof WAYS)[number]
export interface Style { manner: Manner; way: Way; wall: number; layer: number; trim: number; frame: number; slats: number; bay: number; wide: number; seed: number
  /** How a great house of 1900 to 1950 is put together, see great.ts. */
  order: Order
  /** One of a row that was drawn as one: no turret on it, no letters on its roof. */
  plain?: boolean
  /** Round the Plaza Mayor: how strongly the front is lit up in the evening, 1 or 2. */
  shone?: number }
/** What a wall is finished with; the shaders know them by these numbers. */
export const FINISH = { plaster: 4, concrete: 5, brick: 6, stone: 8, slabs: 9, panels: 10, later: 11, mosaic: 12 }
/** Height of the storeys between the shops and the first floor, metres. */
const BETWEEN = 2.9
/** Added to a cell's ends when it belongs to the top storey. */
export const LAST = 4

const OLD = [0xd8b07a, 0xe2c698, 0xcf9d70, 0xcb917a, 0xe5d6ba, 0xd6a68c, 0xb9735c, 0xcbbaa0, 0xe8decb, 0xb3b9a8, 0xd9c391, 0xdcb58f, 0xe7cfae, 0xc7a98b]
const BRICKS = [0xb98468, 0xa9745c, 0xc69c7e]
const STONE = [0xd2c6b0, 0xdad1bf, 0xc9bda8, 0xded7c9, 0xc6b69c, 0xd5c8b4]
const FRAMES = [0xefece2, 0xe6e0d2, 0x2f4a3a, 0x5a3b26, 0x3c3a37, 0xefece2, 0x6b4a30]
const SLATS = [0x3f5b48, 0x4b6a55, 0x5e4430, 0x8a8f86, 0x74563c, 0xd9d3c4, 0x35503f]

/** Houses everybody knows, in the order of KNOWN in tools/city/build.py, which writes their number above the flags. */
export const HOUSE = { cibeles: 1, banco: 2, telefonica: 3, capitol: 4, metropolis: 5, bellas: 6, correos: 7, palacio: 8, almudena: 9, teatro: 10, espana: 11, torre: 12, prado: 13, francisco: 14, congreso: 15, miguel: 16, colon: 32, torres: 33, villa: 34, lujanes: 35, lujan: 36, cisneros: 37, isidro: 38, encarnacion: 39, cruz: 40, longoria: 41, salesas: 42, justicia: 43, hospicio: 44, descalzas: 45, espanol: 46, thyssen: 47, gines: 48, santacruz: 49, senado: 50, camara: 51, academia: 52, cason: 53, caixa: 54, calatravas: 55, navy: 56, jose: 57, equitativa: 58, manuel: 60, salamanca: 61, aduana: 62, fernando: 63, casino: 64, bilbao: 65, allende: 66, meneses: 67, hispano: 68, pena: 69, parroco: 70 }
const KNOWN: Record<number, Partial<Style>> = {
  [HOUSE.cibeles]: { wall: 0xe6dfd2, trim: 0xeee8dc, frame: 0x3c3a37, slats: 0xbdb5a6 }, [HOUSE.banco]: { wall: 0xdacfba, trim: 0xe6decf, frame: 0x3c3a37 }, [HOUSE.telefonica]: { wall: 0xdbcfb9, trim: 0xe4dac8, frame: 0x4a4036 },
  [HOUSE.capitol]: { wall: 0xcfc2ab, trim: 0xd9cfbc, frame: 0x3c3a37 }, [HOUSE.metropolis]: { wall: 0xebe5da, trim: 0xf0ebe1, frame: 0xe6e0d2 }, [HOUSE.bellas]: { wall: 0xddd2bd, trim: 0xe4dccc, frame: 0x3c3a37 },
  [HOUSE.correos]: { wall: 0xcbb096, trim: 0xe7dfd0, frame: 0xefece2, layer: 4 },
  [HOUSE.palacio]: { wall: 0xe2dccf, trim: 0xf0ebdf, frame: 0xefece2 }, [HOUSE.almudena]: { wall: 0xd9d2c4, trim: 0xe8e2d5, frame: 0x3c3a37 },
  [HOUSE.espana]: { wall: 0xb0705a, trim: 0xe9e2d3, frame: 0xefece2, layer: 6 }, [HOUSE.torre]: { wall: 0xddd8ce, trim: 0xe9e4da, frame: 0x8d9092, layer: 5 },
  [HOUSE.prado]: { wall: 0xb98872, trim: 0xdcd5c8, frame: 0xefece2, layer: 6 }, [HOUSE.francisco]: { wall: 0xcfc4b0, trim: 0xded5c3, frame: 0x3c3a37 },
  [HOUSE.congreso]: { wall: 0xd0c4ae, trim: 0xded5c3, frame: 0x3c3a37 },
  // The old school beside San Isidro goes by the number of the church; behind the front of the Encarnación stand the cloisters.
  [HOUSE.isidro]: { wall: 0xe0cfb2, trim: 0xd2c9ba, frame: 0x5b4a3a, wide: 1.2 }, [HOUSE.encarnacion]: { wall: 0xb0705a, trim: 0xd8cdbb, frame: 0x3a2f27, layer: 6, wide: 1.1 },
  // Behind the fronts on the Calle de Alcalá: brick and granite, pale ashlar, white stone.
  [HOUSE.aduana]: { wall: 0xb0705a, trim: 0xcfc6b5, frame: 0x5b2a22, layer: 6, wide: 1.25 }, [HOUSE.fernando]: { wall: 0xd6cab2, trim: 0xe2d9c8, frame: 0xefece2, wide: 1.4 }, [HOUSE.casino]: { wall: 0xddd2bb, trim: 0xe9e1d0, frame: 0xe6e0d2 },
  // Behind the front of the Banco de Bilbao: pale grey stone, dark bronze.
  [HOUSE.bilbao]: { wall: 0xcfcabf, trim: 0xdcd7cc, frame: 0x4a3c2e, wide: 1.4 },
  // Behind the fronts on the Plaza de Canalejas: brick, pale stucco, and the white stone of the new floors above the bank.
  [HOUSE.allende]: { wall: 0xb0705a, trim: 0xe0d6c0, frame: 0xd8d4c8, layer: 6, wide: 1.2 }, [HOUSE.meneses]: { wall: 0xe3d9c2, trim: 0xebe3d0, frame: 0x4a4038, wide: 1.2 }, [HOUSE.hispano]: { wall: 0xe4dfd3, trim: 0xece8dd, frame: 0x2f3836, wide: 1.45 },
  // Behind the fronts at the mouth of the Gran Vía: cream stucco, and a paler one with greenish stone.
  [HOUSE.pena]: { wall: 0xe4d3a8, trim: 0xefe9da, frame: 0x4a2c22, wide: 1.25 }, [HOUSE.parroco]: { wall: 0xe9dfc6, trim: 0xb9b8a6, frame: 0x3c2f26, wide: 1.15 },
}
/** Those without shops on the street. */
const CIVIC = new Set([HOUSE.cibeles, HOUSE.banco, HOUSE.correos, HOUSE.palacio, HOUSE.almudena, HOUSE.teatro, HOUSE.prado, HOUSE.francisco, HOUSE.congreso, HOUSE.colon, HOUSE.torres, HOUSE.villa, HOUSE.lujanes, HOUSE.lujan, HOUSE.cisneros, HOUSE.isidro, HOUSE.encarnacion, HOUSE.cruz, HOUSE.longoria, HOUSE.salesas, HOUSE.justicia, HOUSE.hospicio, HOUSE.descalzas, HOUSE.espanol, HOUSE.thyssen, HOUSE.gines, HOUSE.santacruz, HOUSE.senado, HOUSE.camara, HOUSE.academia, HOUSE.cason, HOUSE.caixa, HOUSE.calatravas, HOUSE.navy, HOUSE.jose, HOUSE.manuel, HOUSE.salamanca, HOUSE.aduana, HOUSE.fernando, HOUSE.casino, HOUSE.bilbao, HOUSE.allende, HOUSE.meneses, HOUSE.hispano, HOUSE.metropolis, HOUSE.pena, HOUSE.parroco])
/** A step out of the middle of a front. */
const before = ({ x0, z0, x1, z1 }: Front): [number, number] => { const l = Math.hypot(x1 - x0, z1 - z0); return [(x0 + x1) / 2 + (z1 - z0) / l, (z0 + z1) / 2 - (x1 - x0) / l] }
const ARCADE: Kit = { over: 8, bays: ['arcade'], high: 9.1, wide: 4.8 }
/** Houses whose fronts are made of bays from Blender instead: the first kit the house is high enough for. */
export const KITS: Record<number, Kit[]> = {
  [HOUSE.palacio]: [{ over: 20, bays: ['royal_a', 'royal_b'], pier: ['royal_c', 2], high: 31, wide: 5.6 }, ARCADE],
  [HOUSE.almudena]: [ARCADE],
  ...GREAT,
}

export function styleOf(plot: number, year: number, use: number, floors: number, flags: number, go = 0, beside: ReadonlySet<Order> = new Set()): Style {
  const known = KNOWN[flags >> 3], st: Style = { order: 'none', ...guess(plot, year, use, floors, flags, go) }
  if (known) return { ...st, manner: 'stone', way: 'none', layer: 8, bay: 3.3, wide: 1.55, slats: 0x8a8f86, ...known }
  if (st.manner !== 'stone' || floors < 3 || flags >> 3) return st
  const r = dice(plot * 31 + 7 + go * 100003), order = orderOf(year, r.next(), beside)
  if (order === 'none') return st
  const look = LOOKS[order]
  return { ...st, order, wall: r.pick(look.wall), trim: r.pick(look.trim), frame: r.pick(look.frame), layer: look.layer, bay: r.range(...look.bay), wide: r.range(...look.wide) }
}
/** go: another throw of the dice, for a house that came out like the one next to it. */
function guess(plot: number, year: number, use: number, floors: number, flags: number, go: number): Omit<Style, 'order'> {
  const r = dice(plot + 11 + go * 100003)
  const seed = r.next()
  if (flags & 2) return { manner: 'mayor', way: 'none', wall: flags >> 3 === PART.panaderia ? 0xaaa396 : 0xa66257, layer: 4, trim: 0xb9b2a5, frame: 0xf1efe8, slats: 0xf4f2ea, bay: 3.3, wide: 1.3, seed: 0.18, shone: flags >> 3 === PART.panaderia ? 2 : 1 }
  if (year >= 1955 && !(flags & 1 && floors > 6 && r.chance(0.5))) return recent(r, seed, year, use !== 0 && floors >= 3)
  if (flags & 1 || (use !== 0 && floors >= 5) || r.chance(0.08)) {
    return { manner: 'stone', way: 'none', wall: r.pick(STONE), layer: r.chance(0.7) ? 8 : 5, trim: r.pick([0xdcd4c4, 0xcfc6b4, 0xe3ddd0]), frame: r.pick([0x3c3a37, 0xe6e0d2, 0x5a3b26, 0x2d3b35]), slats: r.pick(SLATS), bay: r.range(3.0, 3.7), wide: r.range(1.45, 1.8), seed }
  }
  const plaster = r.pick(OLD), bricks = r.chance(0.14)
  return { manner: 'old', way: 'none', wall: bricks ? BRICKS[Math.floor(seed * 97) % BRICKS.length] : plaster, layer: bricks ? FINISH.brick : FINISH.plaster, trim: r.pick([0xe7dfd0, 0xd9cfbd, 0xcabfae, 0xeee8dc]), frame: r.pick(FRAMES), slats: r.pick(SLATS), bay: r.range(2.55, 3.05), wide: r.range(1.1, 1.3), seed }
}
const ALUMINIUM = 0xa9acad, WHITE = 0xe4e3de, BRONZE = 0x4a3a2c, BLACK = 0x2b2b2c
function recent(r: ReturnType<typeof dice>, seed: number, year: number, works: boolean): Omit<Style, 'order'> {
  const way: Way = works
    ? r.pick(year < 1976 ? ['office', 'office', 'office', 'brick', 'curtain'] as const : year < 1996 ? ['office', 'curtain', 'curtain', 'brick'] as const : ['curtain', 'panel', 'office', 'curtain'] as const)
    : r.pick(year < 1976 ? ['brick', 'brick', 'brick', 'terrace', 'terrace'] as const : year < 1996 ? ['brick', 'brick', 'terrace', 'panel'] as const : ['panel', 'panel', 'light', 'light', 'brick'] as const)
  const base = { manner: 'modern' as const, way, seed, slats: r.pick([0xd8d2c3, 0x8c8f88, 0x6b5140, 0xb9b2a4, 0xe2dfd6]) }
  if (way === 'brick') return { ...base, wall: r.pick([0x9a5a43, 0x84503d, 0xb07a52, 0xb89468, 0x74473a, 0xa86a4c]), layer: r.chance(0.7) ? FINISH.later : FINISH.brick, trim: r.pick([0xc3bcae, 0xd9d3c6, 0x9a948a]), frame: r.pick([ALUMINIUM, WHITE, BRONZE, WHITE]), bay: r.range(3.2, 4.1), wide: r.range(1.7, 2.3) }
  if (way === 'terrace') return { ...base, wall: r.pick([0xd8d0c0, 0xc4bfb4, 0xb9b8a8, 0xa9b5ae, 0xcbb79a, 0xb98f74]), layer: r.pick([FINISH.concrete, FINISH.mosaic, FINISH.mosaic]), trim: r.pick([0xdedacf, 0xc9c4b8, 0xb1aca1]), frame: r.pick([ALUMINIUM, WHITE, BRONZE]), bay: r.range(3.3, 4.2), wide: r.range(2.0, 2.6) }
  if (way === 'office') return { ...base, wall: r.pick([0xcfc4ae, 0xb7ab98, 0x8b8781, 0xd8d2c6, 0x9b7f6d]), layer: FINISH.slabs, trim: r.pick([0xbdb6a9, 0x6d6a66, 0xd2ccbf]), frame: r.pick([BLACK, BRONZE, ALUMINIUM]), bay: r.range(2.7, 3.5), wide: 3 }
  if (way === 'curtain') return { ...base, wall: r.pick([0x3a464b, 0x55483a, 0x2f3b3a, 0x6b7376, 0x35424f]), layer: FINISH.slabs, trim: r.pick([0x8f9294, 0x3b3c3d, 0x6b5c49]), frame: r.pick([BLACK, ALUMINIUM, 0x5d4f3f]), bay: r.range(2.7, 3.3), wide: 3 }
  if (way === 'panel') return { ...base, wall: r.pick([0xd6d3cb, 0x77736c, 0xb58c6c, 0x4b4a49, 0xc5b18f, 0xa4a8a6]), layer: FINISH.panels, trim: r.pick([0x3a3a3b, 0xb9bab8, 0x6a4f3a]), frame: r.pick([BLACK, BLACK, ALUMINIUM]), bay: r.range(3.0, 3.8), wide: r.range(1.15, 1.6) }
  return { ...base, wall: r.pick([0xe3ded3, 0xd9d2c4, 0xc9c3b8, 0xdcc9ae]), layer: r.pick([FINISH.plaster, FINISH.slabs]), trim: r.pick([0xe6e3dc, 0x4a4846, 0x8b6b4c]), frame: r.pick([BLACK, BLACK, ALUMINIUM]), bay: r.range(3.3, 4.2), wide: r.range(2.2, 2.9) }
}

/** The houses of the Puerta del Sol were drawn by one hand in 1857: pale plaster, white trim, balconies in rows. */
const PALE = [0xeae2cf, 0xe5dac2, 0xeee9dc, 0xe7d6c2, 0xe2dccb]
const ofSol = (plot: number, near: Style[]): Partial<Style> => { const r = dice(plot + 1857), free = PALE.filter((c) => near.every((o) => o.wall !== c)); return { manner: 'stone', way: 'none', order: 'palace', wall: r.pick(free.length ? free : PALE), trim: 0xf0ece1, frame: 0xefece2, slats: r.pick([0xbfae92, 0xcfc8b8]), layer: FINISH.plaster, bay: r.range(3.1, 3.4), wide: r.range(1.35, 1.5), plain: true } }

/** The look of every house. Who stands wall to wall never gets the same colour, nor the same way of building in a like tone. */
export function stylesOf(blocks: Float32Array, walls: Float32Array) {
  const count = blocks.length / BLOCK.width, plot = (b: number) => blocks[b * BLOCK.width + BLOCK.plot]
  const beside = new Map<number, Set<number>>(), at = new Cells<number>(1, 0.5)
  const meet = (a: number, b: number) => { if (!beside.has(a)) beside.set(a, new Set()); beside.get(a)!.add(b) }
  for (let i = 0; i < walls.length; i += WALL.width) if (walls[i + WALL.kind] === 0) for (const e of [1, 3]) {
    const p = plot(walls[i]), x = walls[i + e], z = walls[i + e + 1]
    at.each(x, z, (q) => { if (q !== p) { meet(p, q); meet(q, p) } })
    at.add(x, z, p)
  }
  const square = new Set<number>(), pale = new Map<number, Style>()
  for (let i = 0; i < walls.length; i += WALL.width) if (walls[i + WALL.kind] === 0 && inSquare((walls[i + 1] + walls[i + 3]) / 2, (walls[i + 2] + walls[i + 4]) / 2)) square.add(plot(walls[i]))
  const done = new Map<number, Style>(), out: Style[] = []
  for (let b = 0; b < count; b++) {
    const t = blocks.subarray(b * BLOCK.width, (b + 1) * BLOCK.width), id = t[BLOCK.plot]
    const near = [...(beside.get(id) ?? [])].flatMap((q) => done.get(q) ?? []), orders = new Set(near.map((o) => o.order)), first = done.get(id)
    let st = styleOf(id, t[BLOCK.year], t[BLOCK.use], t[BLOCK.floors], t[BLOCK.flags], 0, orders)
    // The parts of one house may differ in height; what the first of them got holds for all.
    if (first && first.manner === st.manner && (first.order === 'none') === (st.order === 'none')) st = { ...first }
    else for (let go = 1; go < 9 && near.some((o) => o.wall === st.wall || (o.way !== 'none' && o.way === st.way && alike(o.wall, st.wall))); go++) st = styleOf(id, t[BLOCK.year], t[BLOCK.use], t[BLOCK.floors], t[BLOCK.flags], go, orders)
    // Every part of them, however low the first one is.
    if (square.has(id) && !(t[BLOCK.flags] >> 3)) { st = { ...st, ...(pale.get(id) ?? ofSol(id, near)) }; pale.set(id, st); if (t[BLOCK.floors] < 3) st = { ...st, order: 'none' } }
    if (!first) done.set(id, st)
    out.push(st)
  }
  return out
}
const alike = (a: number, b: number) => [16, 8, 0].reduce((d, s) => d + Math.abs(((a >> s) & 255) - ((b >> s) & 255)), 0) < 60

/** Which columns of a later house are terraces: the same on every floor, and the same from both ends. */
function terraced(way: Way, n: number, r: ReturnType<typeof dice>) {
  const every = way === 'terrace' ? r.pick([1, 1, 2]) : r.pick([2, 2, 3]), from = r.chance(0.5) ? 0 : 1
  const out = Array.from({ length: n }, (_, i) => (way === 'brick' || way === 'terrace' || way === 'light') && (Math.min(i, n - 1 - i) + from) % every === 0)
  if (way === 'brick' && r.chance(0.15)) return out.fill(false)
  return out
}

/** Tells whether the row of houses turns at the end of a front. */
function corners(all: Front[]) {
  const at = new Cells<[number, number]>(1, 0.5)
  for (const f of all) { const l = Math.hypot(f.x1 - f.x0, f.z1 - f.z0), way: [number, number] = [(f.x1 - f.x0) / l, (f.z1 - f.z0) / l]; if (l > 2) { at.add(f.x0, f.z0, way); at.add(f.x1, f.z1, way) } }
  return (x: number, z: number, ax: number, az: number) => at.some(x, z, (b) => Math.abs(ax * b[0] + az * b[1]) < 0.65)
}

/** Finds the front that goes on where another one ends, of the same house and as high, and how what stands out turns from one to the other. */
function joins(all: Front[], blocks: Float32Array, lower = false) {
  const at = new Cells<number>(1, 0.5)
  all.forEach((f, i) => { at.add(f.x0, f.z0, i); at.add(f.x1, f.z1, i) })
  const of = (f: Front, k: keyof typeof BLOCK) => blocks[f.block * BLOCK.width + (BLOCK[k] as number)]
  return (i: number, end: 'start' | 'end') => {
    const f = all[i], x = end === 'start' ? f.x0 : f.x1, z = end === 'start' ? f.z0 : f.z1
    let turn: number | undefined
    at.some(x, z, (j) => {
      const o = all[j], near = end === 'start' ? Math.hypot(o.x1 - x, o.z1 - z) : Math.hypot(o.x0 - x, o.z0 - z)
      if (j === i || near > 0.3 || of(f, 'plot') !== of(o, 'plot')) return false
      if (lower) { if (of(f, 'foot') + of(f, 'high') - of(o, 'foot') - of(o, 'high') <= 1) return false; turn = 1; return true }
      if (Math.abs(of(f, 'foot') + of(f, 'high') - of(o, 'foot') - of(o, 'high')) > 0.05 || of(f, 'floors') !== of(o, 'floors')) return false
      turn = end === 'start' ? mitre(o, f) : mitre(f, o)
      return true
    })
    return turn
  }
}

/** How deep a house is behind a place on one of its fronts: metres to its own wall over against it, endless where it leans against another as high. */
function depths(walls: Float32Array) {
  const of = new Map<number, number[]>()
  for (let i = 0; i < walls.length; i += WALL.width) { const b = walls[i + WALL.block]; if (!of.has(b)) of.set(b, []); of.get(b)!.push(i) }
  return (block: number, x: number, z: number, inX: number, inZ: number) => of.get(block)!.reduce((least, i) => {
    const px = walls[i + WALL.x0] - x, pz = walls[i + WALL.z0] - z, ux = walls[i + WALL.x1] - walls[i + WALL.x0], uz = walls[i + WALL.z1] - walls[i + WALL.z0], d = inX * uz - inZ * ux
    if (Math.abs(d) < 1e-6) return least
    const back = (px * uz - pz * ux) / d, along = (px * inZ - pz * inX) / d
    return along >= 0 && along <= 1 && back > 0.05 ? Math.min(least, back) : least
  }, Infinity)
}

/** Four groups of four numbers a cell. */
export const CELL = 16
export const TRADES = ['food', 'bar', 'clothes', 'books', 'pharmacy', 'bakery', 'bank', 'hotel', 'other'] as const
const TRADE_OF: Record<string, number> = {
  restaurant: 0, fast_food: 0, supermarket: 0, convenience: 0, deli: 0, greengrocer: 0, bar: 1, cafe: 1, pub: 1, nightclub: 1, ice_cream: 5, clothes: 2, shoes: 2, fashion_accessories: 2, jewelry: 2, bag: 2,
  books: 3, art: 3, music: 3, stationery: 3, pharmacy: 4, optician: 4, perfumery: 4, cosmetics: 4, beauty: 4, bakery: 5, pastry: 5, confectionery: 5, bank: 6, bureau_de_change: 6, hotel: 7,
}
/** What a note on the wall shows: one of CARDS, from here on the number of a house, from there on the name of a street. */
export const NOTE = { number: 100, street: 1000 }
/** As many names of streets as the sheet of signs has room for. */
const PLATES = 512
/** Signs hang at least this high over the pavement. */
const HEAD = 2.55

export interface Layout { cells: Float32Array; kinds: Uint32Array; styles: Style[]; shops: { x: number; z: number; nx: number; nz: number; trade: number; wide: number; sign?: number; /** Under the arcades. */ inside?: boolean }[]
  /** The bays of the arcades round the Plaza Mayor, one after the other. */
  arcades: { x: number; z: number; nx: number; nz: number }[]
  /** How each shop looks; its cells hold its number times 16. */
  signs: Shop[]
  /** Names on the plates at the corners. */
  plates: string[]
  /** Ways through houses, with the height of their ceiling. */
  gates: { x0: number; z0: number; x1: number; z1: number; wide: number; top: number }[]
  /** Fronts that wait for bays from Blender. */
  dressed: Dressed[]
  /** Walls over a lower neighbour that get them too, by their place in the table. */
  clothed: Set<number> }

export function layout(city: City): Layout {
  const { blocks, walls, land, town } = city
  const styles = stylesOf(blocks, walls)
  const trades = new Cells<[number, number, number]>(16)
  for (const [name, spots] of Object.entries(town.trade)) for (const [x, z] of spots) trades.add(x, z, [x, z, TRADE_OF[name] ?? 8])
  const tradeNear = (x: number, z: number) => {
    let best = 13, found = -1
    trades.each(x, z, ([a, b, t]) => {
      const d = Math.hypot(a - x, b - z)
      if (d < best) { best = d; found = t }
    })
    return found
  }

  const cells = new Rows(CELL), kinds: number[] = [], shops: Layout['shops'] = [], arcades: Layout['arcades'] = [], signs: Shop[] = [], plates: string[] = [], dressed: Dressed[] = [], gates: Layout['gates'] = town.gates.map(([x0, z0, x1, z1, wide]) => ({ x0, z0, x1, z1, wide, top: -1e3 }))
  const mouths = gates.flatMap((g) => [[g, g.x0, g.z0], [g, g.x1, g.z1]] as const)
  const kitOf = (t: Float32Array) => KITS[t[BLOCK.flags] >> 3]?.find((k) => t[BLOCK.high] > k.over)
  const clothed = new Set<number>()
  for (let i = 0; i < walls.length; i += WALL.width) if (walls[i + WALL.kind] === 2 && walls[i + WALL.to] - walls[i + WALL.from] > 5) {
    const [b, x0, z0, x1, z1] = walls.subarray(i, i + 5), t = blocks.subarray(b * BLOCK.width, (b + 1) * BLOCK.width), kit = kitOf(t)
    if (kit) { clothed.add(i); dressed.push({ x0, z0, x1, z1, foot: t[BLOCK.foot], top: t[BLOCK.foot] + t[BLOCK.high], from: walls[i + WALL.from], kit }) }
  }
  const streets = new Streets(town.names, town.streets), all = fronts(walls), turns = corners(all)
  // There is no room for all of them: those nearest to the middle of the map come first.
  const middle_ = new Map<string, number>()
  for (const st of town.streets) { const name = town.names[st.n]; if (name) middle_.set(name, st.c.reduce((least, [x, z]) => Math.min(least, Math.hypot(x, z)), middle_.get(name) ?? Infinity)) }
  const central = new Set([...middle_].sort((a, b) => a[1] - b[1]).slice(0, PLATES).map(([name]) => name))
  /** The plate of the street a front looks on to, or -1. */
  const plateOf = (x: number, z: number) => {
    const name = streets.near(x, z)?.name
    if (!name || !central.has(name)) return -1
    const at = plates.indexOf(name)
    return at >= 0 ? at : plates.push(name) - 1
  }
  const towers = towersOf(city, styles, all), hidden = new Map<string, number>()
  for (const w of towers) {
    for (const c of w.covers) hidden.set(`${c.front},${c.at}`, c.long)
    for (const i of towerItems(w)) { cells.push(w.x, i.y, w.z, w.turn, w.r * 2, i.high, 1.1, 1.95, 0.72, 0, w.r, dice(Math.round(w.x * 31 + w.z * 17 + i.y * 7)).next(), w.block, i.kind, 0, 0); kinds.push(i.kind) }
  }
  const deepAt = depths(walls), joined = joins(all, blocks), over = joins(all, blocks, true), lettered = new Set(roofSigns(city, styles, all, towers).map((s) => s.block))
  /** Whether a short face belongs to a round corner: the wall turns gently at one of its ends. */
  const gentle = (turn?: number) => turn !== undefined && Math.abs(turn) > 0.02 && Math.abs(turn) < 0.33
  /** Houses that have their rain pipe. */
  const piped = new Set<number>()
  // Round the Plaza Mayor: windows over the arcades, and shops at their back as if they were a low house of their own.
  const ways = town.arches ?? [], ring = all.filter((f) => blocks[f.block * BLOCK.width + BLOCK.flags] & 2), behind = new Map<Front, Float32Array>()
  for (const g of gates) if (inMayor(g.x0, g.z0) || inMayor(g.x1, g.z1)) g.top = FLOOR + 4
  if (ring.length) {
    arcades.push(...arcadesOf(ways))
    for (const [i, line] of shopFronts(ways).entries()) {
      const row = blocks.slice(ring[0].block * BLOCK.width, (ring[0].block + 1) * BLOCK.width)
      row[BLOCK.plot] = 1e6 + i; row[BLOCK.floors] = 1; row[BLOCK.high] = row[BLOCK.low] = SHOPS; row[BLOCK.flags] = 0
      behind.set({ ...line, block: styles.length }, row)
    }
    styles.push(INSIDE)
  }
  for (const [index, front] of [...all, ...behind.keys()].entries()) {
    const inside = behind.get(front), t = inside ?? blocks.subarray(front.block * BLOCK.width, (front.block + 1) * BLOCK.width)
    const st = styles[front.block], civic = CIVIC.has(t[BLOCK.flags] >> 3) || gated(...before(front)) || enclosed(...before(front)) || inGarden(...before(front)) || planted(...before(front)) || holy(...before(front)) || inGrounds(...before(front))
    const floors = t[BLOCK.floors], foot = t[BLOCK.foot], low = t[BLOCK.low], up = t[BLOCK.up]
    const long = Math.hypot(front.x1 - front.x0, front.z1 - front.z0)
    const kit = kitOf(t)
    if (kit) { dressed.push({ x0: front.x0, z0: front.z0, x1: front.x1, z1: front.z1, foot, top: foot + t[BLOCK.high], kit }); continue }
    // Even the shortest side is built, or one looks through the house.
    if (long < 0.03) continue
    const ax = (front.x1 - front.x0) / long, az = (front.z1 - front.z0) / long
    const turn = Math.atan2(-az, -ax), nx = az, nz = -ax
    const n = long < 1.7 ? 1 : Math.max(1, Math.round(long / st.bay))
    const w = long / n
    const r = dice(t[BLOCK.plot] * 7 + Math.round(long * 10))
    const plain = w < 1.75, great = st.order !== 'none', round = plain && w >= 1 && (gentle(joined(index, 'start')) || gentle(joined(index, 'end')))
    /** u: metres along the front to the middle of the cell. */
    const place = (kind: number, u: number, wide: number, y: number, high: number, openW: number, openH: number, sill: number, depth: number, reach: number, extra: number, sunk = 0) => {
      cells.push(front.x0 + ax * u, y, front.z0 + az * u, turn, wide, high, openW, openH, sill, depth, reach, r.next(), front.block, kind, extra, sunk)
      kinds.push(kind)
    }
    const put = (kind: number, i: number, y: number, high: number, openW: number, openH: number, sill: number, depth: number, reach: number, extra: number, sunk = 0) => place(kind, w * (i + 0.5), w, y, high, openW, openH, sill, depth, reach, extra, sunk)
    // How this house does its storeys.
    const manner = st.manner
    if (manner === 'mayor') {
      for (const o of composeMayor(front, ways)) { cells.push(front.x1 - ax * o.u, foot + o.y, front.z1 - az * o.u, turn, o.wide, o.high, o.openW, o.openH, o.sill, o.depth, o.reach, o.own, front.block, o.kind, 0, 0); kinds.push(o.kind) }
      continue
    }
    // Where a way leads through the house its ground floor stays open.
    const open = new Set<number>()
    for (const [g, ex, ez] of mouths) {
      const off = Math.abs((ex - front.x0) * nx + (ez - front.z0) * nz)
      if (off > 0.9) continue
      const u = (ex - front.x0) * ax + (ez - front.z0) * az, wide = g.wide / Math.max(Math.abs(((g.x1 - g.x0) * nx + (g.z1 - g.z0) * nz) / Math.hypot(g.x1 - g.x0, g.z1 - g.z0)), 0.6)
      if (u < wide / 2 - 0.4 || u > long - wide / 2 + 0.4) continue
      const lo = Math.max(Math.floor((u - wide / 2 - 0.5) / w), 0), hi = Math.min(Math.ceil((u + wide / 2 + 0.5) / w), n)
      for (let i = lo; i < hi; i++) open.add(i)
      const here = land.at(ex + nx * 0.6, ez + nz * 0.6) + KERB, high = foot + low - here, tall = Math.min(high - 0.75, 4.1)
      g.top = Math.max(g.top, here + tall)
      const piece = (a: number, b: number, kind: number, openW: number, openH: number) => {
        if (b - a < 0.02) return
        const m = (a + b) / 2
        cells.push(front.x0 + ax * m, here, front.z0 + az * m, turn, b - a, high, openW, openH, 0, 0.5, 0, r.next(), front.block, kind, 0, 0.8)
        kinds.push(kind)
      }
      const a = Math.max(u - wide / 2 - 0.5, lo * w), b = Math.min(u + wide / 2 + 0.5, hi * w), half = Math.min(u - a, b - u)
      piece(lo * w, u - half, C.blank, 0.1, 0.1); piece(u - half, u + half, C.gate, Math.min(wide, half * 2 - 0.1), tall); piece(u + half, hi * w, C.blank, 0.1, 0.1)
    }
    // Glazed bays: at both ends, in the middle, or in every second bay.
    const luck = dice(t[BLOCK.plot] + 991), glazed = manner === 'old' && !plain && n >= 2 && floors >= 4 && w > 2.3 && (st.seed > 0.74 || luck.chance(0.32)), kindly = luck.next()
    const bays = Array.from({ length: n }, (_, i) => glazed && (n === 2 ? i === 1 : n > 4 && kindly < 0.25 ? i % 2 === 1 : n % 2 && kindly < 0.55 ? i === (n - 1) / 2 : i === 0 || i === n - 1))
    const shuttered = manner === 'old' && st.seed < 0.3
    const topKind: number = floors >= 5 && (st.seed * 7) % 1 < 0.35 ? C.stone : C.french
    const some = dice(t[BLOCK.plot] + 77)
    // What the people of the house have hung out.
    const way = st.way, living = way === 'none' || way === 'brick' || way === 'terrace' || way === 'light'
    const flowers = living && some.chance(manner === 'old' ? 0.45 : manner === 'stone' ? 0.16 : 0.4) ? some.range(0.15, 0.6) : 0
    const shades = living && some.chance(way === 'brick' ? 0.8 : manner === 'modern' ? 0.45 : manner === 'old' ? 0.2 : 0.04) ? some.range(0.35, 0.8) : 0, cooled = way === 'brick' || way === 'terrace' ? 0.16 : manner === 'old' ? 0.035 : 0
    const simple = manner === 'old' && some.chance(0.4)
    // Blinds of slats over the rails, shutters that stay closed, awnings with a cut hem: by a throw of their own.
    const shade = dice(t[BLOCK.plot] + 4177), blinds = manner === 'old' && living && shade.chance(0.36) ? shade.range(0.18, 0.5) : 0, closing_ = shade.range(0.18, 0.34), waves = manner === 'old' && shade.chance(0.55) ? 8 : 0
    // Later houses: where their terraces are, whether people have glazed them in, fins before the panes, a top floor that steps back.
    const cut = terraced(way, n, some), closing = some.range(0.15, 0.5), solid = some.chance(0.45), finned = (way === 'office' && some.chance(0.55)) || (way === 'curtain' && some.chance(0.3))
    const attic = floors >= 4 && some.chance(way === 'light' || way === 'panel' ? 0.6 : way === 'terrace' ? 0.4 : way === 'brick' ? 0.25 : 0), strewn = some.chance(0.6)
    const wired = manner === 'old' && !inside && some.chance(0.6)
    let free = 0
    /** Flower pots, a sunblind or a cooler on the cell just made. */
    const hang = (i: number, y: number, up: number) => {
      const kind = kinds[kinds.length - 1], [openW, openH, sill, depth, reach] = cells.last.slice(6, 11)
      const cutIn = kind === C.loggia, railed = cutIn || kind === C.french || kind === C.eared || kind === C.wide || kind === C.simple || kind === C.shutter || kind === C.shut || kind === C.terrace || kind === C.glassy
      const potted = railed && some.chance(flowers)
      if (potted) put(C.plants, i, y, up, openW, openH, sill, depth, reach, 0)
      if (railed && some.chance(shades)) put(C.toldo, i, y, up, openW, openH, sill, depth, cutIn ? 0.95 : reach, waves)
      // Over the rail, or, a third of them and where flowers are, straight down before the door.
      else if (blinds && railed && kind !== C.shut && shade.chance(blinds)) put(C.drape, i, y, up, openW, openH, sill, depth, shade.chance(0.3) || potted ? 0.02 : reach, 0)
      // Between this window and the one before it, where the wall is wide enough.
      const margin = (w - openW) / 2
      if (i > 0 && margin > 0.42 && free > 0.42 && kind !== C.bay && some.chance(cooled)) put(C.cool, i, y, up, openW, openH, sill, depth, 0, 0)
      free = kind === C.terrace ? 0 : margin
    }
    /** One storey of one bay of a later house. */
    const storey = (i: number, s: number, y: number, up: number, ends: number) => {
      const last = s === floors - 1, set = 0.95
      if (last && attic) { put(C.attic, i, y, up, Math.min(st.wide + 0.5, w - 0.7), Math.min(2.25, up - 0.55), 0.06, 1.5, 0, ends + (solid ? 8 : 0)); return }
      if (way === 'curtain') put(C.curtain, i, y, up, w, up - 0.75, 0.35, 0.06, 0, ends)
      else if (way === 'office') put(C.ribbon, i, y, up, w, Math.min(1.75, up - 1.25), set, 0.22, 0, ends)
      else if (way === 'panel') {
        // The windows of one floor stand off from those of the next.
        const part = Math.max(st.wide + 0.5, w * 0.55), rest = w - part, left = strewn ? (s + 8 + Math.floor(st.seed * 9)) % 2 === 0 : i < n / 2
        place(C.panel, w * i + (left ? part / 2 : rest + part / 2), part, y, up, st.wide, up - 0.75, 0.35, 0.3, 0, ends)
        place(C.blank, w * i + (left ? part + rest / 2 : rest / 2), rest, y, up, 0.1, 0.1, 0, 0.1, 0, ends)
        return
      } else if (cut[i] && way === 'brick') put(some.chance(closing) ? C.closed : C.loggia, i, y, up, w - 0.4, up - 0.42, 0.06, 1.3, 0, ends + (solid ? 8 : 0))
      else if (cut[i] && way === 'terrace') put(C.terrace, i, y, up, Math.min(st.wide, w - 0.8), Math.min(2.25, up - 0.55), 0.08, 0.2, 1.15, ends + (solid ? 8 : 0))
      else if (cut[i]) put(C.glassy, i, y, up, Math.min(st.wide, w - 0.8), Math.min(2.4, up - 0.5), 0.06, 0.26, s % 2 && strewn ? 0.12 : 0.9, ends)
      else if (way === 'light') put(C.panel, i, y, up, Math.min(1.5, w - 0.8), up - 0.7, 0.25, 0.26, 0, ends)
      else put(C.modern, i, y, up, Math.min(st.wide, w - 0.8), 1.4, set, 0.16, 0, ends)
      if (kinds[kinds.length - 1] === C.glassy) { hang(i, y, up); put(C.pane, i, y, up, Math.min(st.wide, w - 0.8), Math.min(2.4, up - 0.5), 0.06, 0.26, s % 2 && strewn ? 0.12 : 0.9, 0) } else hang(i, y, up)
    }
    // The ground floor takes up the slope of the street; where that leaves too much bare wall there are windows between.
    const bay = Array.from({ length: n }, (_, i) => {
      const x = front.x0 + ax * w * (i + 0.5), z = front.z0 + az * w * (i + 0.5), here = land.at(x + nx * 0.6, z + nz * 0.6) + KERB, whole = foot + low - here
      return { x, z, here, rows: plain || open.has(i) ? 0 : Math.max(0, Math.min(3, Math.floor((whole - 3.9) / BETWEEN))) }
    })
    const doorAt = !plain && (long > 6 || n < 3) && !(n < 3 && r.chance(0.5)) ? Math.floor(n / 2) : -1
    const note = (u: number, y: number, wide: number, high: number, code: number, reach = 0) => place(C.note, u, wide, y, high, wide, high, 0, 0, reach, code)
    /** Bays that belong to a shop. */
    const sold = new Set<number>()
    const free_ = (i: number) => i < n && !open.has(i) && i !== doorAt && !sold.has(i)
    if (!plain && !civic) for (let a = 0; a < n; a++) {
      if (!free_(a)) continue
      // One to three bays to a shop, as many as stand next to each other at the same height.
      let b = a + 1
      const most = r.pick([1, 2, 2, 3, 3])
      while (b - a < most && (b + 1 - a) * w < 11 && free_(b) && bay[b].rows === bay[a].rows) b++
      const list = bay.slice(a, b), found = list.map(({ x, z }) => tradeNear(x, z)).find((t) => t >= 0) ?? -1
      if (!(found >= 0 ? r.chance(0.94) : r.chance(inside ? 0.8 : manner === 'stone' ? 0.55 : 0.3))) { a = b - 1; continue }
      const ceiling = foot + low - bay[a].rows * BETWEEN, ground = Math.max(...list.map((o) => o.here)), wide = (b - a) * w
      // Some shops let an awning out.
      const high = Math.min(r.range(0.46, 0.76), Math.max(ceiling - ground - 0.6 - 2.5, 0.4)), foot_ = Math.min(ceiling - 0.6 - high, ground + r.range(2.85, 3.3))
      if (foot_ - ground < 2.35) { a = b - 1; continue }
      const shop = designShop(r, found >= 0 ? found : 8, wide - 0.24, high, way), k = signs.push(shop) - 1, middle = w * (a + b) / 2, classic = shop.front === FRONT.wood || shop.front === FRONT.tiles ? 8 : 0
      const entry = a + (b - a === 3 ? 1 : r.chance(0.5) ? 0 : b - a - 1), pier = shop.front === FRONT.metal ? 0.34 : 0.56
      for (let i = a; i < b; i++) {
        const { x, z, here, rows } = bay[i], extra = k * 16 + (i === a ? 1 : 0) + (i === b - 1 ? 2 : 0) + classic, whole = foot + low - here - rows * BETWEEN, tall = foot_ - 0.07 - here - 0.04, u = w * (i + 0.5)
        sold.add(i)
        // All bays look into one room: its middle lies in the middle of the shop.
        put(i === entry ? C.entry : C.shop, i, here, whole, w - pier, tall, 0.04, i === entry ? 1.05 : 0.24, u - middle, extra, 0.8)
        if (shop.down > 0) { const drop = shop.down === 1 ? tall : tall * shop.down; put(C.roller, i, here, whole, w - pier, drop, 0.04 + tall - drop, 0.12, 0, extra) }
        if (shop.lamps) put(C.lamp, i, foot_ + high, 0.3, 1, 1, 0, 0, 0, extra)
        shops.push({ x, z, nx, nz, trade: shop.trade, wide: w, sign: k, ...(inside && { inside: true }) })
      }
      place(C.board, middle, wide, foot_, high, wide - 0.24, high, 0, shop.kind === KIND.box ? 0.2 : 0.08, 0, k * 16 + classic)
      if (shop.trade === 6) { const i = entry === a ? b - 1 : a; if (i !== entry) note(w * (i + 0.5), bay[i].here + 0.72, 1.0, 1.0, CARDS.cash, 0.02) }
      if (!inside && foot_ - ground > 2.85 && shop.trade !== 6 && shop.trade !== 4 && r.chance(shop.trade < 2 ? 0.4 : 0.22)) place(C.canopy, middle, wide, foot_, 1, wide - 0.4, 1, 0, 0, r.range(0.75, 1.05), k * 16)
      if (shop.blade !== BLADE.none) {
        // Between two bays, where no window above gets in its way; tall ones climb past the floors, if no balcony runs through there.
        const u = w * (r.chance(0.5) ? a : b), inside = Math.min(Math.max(u, 0.15), long - 0.15), runs = manner === 'stone' || way === 'terrace' || (manner === 'old' && (st.seed > 0.45 || n >= 3))
        const tall = shop.blade === BLADE.tall && !runs && floors > 3 && (w - st.wide > 1 || way === 'office' || way === 'curtain')
        const size = tall ? 2.6 + r.next() * 1.4 : 0.62, y = tall ? foot + low + 0.5 : Math.min(Math.max(foot_ - 0.1, ground + HEAD), foot + low - 0.2 - size)
        if (y - ground >= HEAD - 0.01) place(C.blade, inside, 0.2, y, size, 0.12, size, 0, tall ? 1 : 0, tall ? 0.72 : 0.7, k * 16 + (!tall && shop.blade === BLADE.disc ? 8 : 0))
      }
      a = b - 1
    }
    const living_ = way === 'none' || living, number = 1 + Math.floor(st.seed * 131)
    for (let i = 0; i < n; i++) {
      const { here, rows } = bay[i], whole = foot + low - here, high = whole - rows * BETWEEN
      // Cells at the ends of the house carry its corner stones.
      const ends_ = (i === 0 ? 1 : 0) + (i === n - 1 ? 2 : 0)
      if (open.has(i) || sold.has(i)) { /* a way through, or a shop */ }
      else if (plain && round && living_ && high > 3.3) put(C.grille, i, here, high, Math.min(w - 0.56, 1), Math.min(2.1, high - 1.8), 1.0, 0.24, 0, 0, 0.8)
      else if (plain) put(C.blank, i, here, high, 0.1, 0.1, 0, 0.1, 0, 0, 0.8)
      else if (i === doorAt) {
        const wide = way === 'none' ? Math.min(1.55, w - 0.8) : Math.min(2.3, w - 0.6), side = w * (i + 0.5) + (wide / 2 + (way === 'none' ? 0.3 : 0.16))
        const leaves = manner === 'old' ? doorOf(st.seed) : 'wood'
        if (way === 'none') put(leaves === 'iron' ? C.forged : C.door, i, here, high, wide, Math.min(high - 0.75, 3.35), 0.05, 0.35, 0, leaves === 'glazed' ? 8 : 0, 0.8)
        else put(C.lobby, i, here, high, wide, Math.min(high - 0.9, 2.75), 0.04, 0.75, 0, 0, 0.8)
        // Bells, and over them the number of the house.
        note(side, here + 1.25, 0.17, 0.3, CARDS.bells); note(side, here + 2.0, 0.19, 0.19, NOTE.number + number)
      } else if (!living_ || way === 'light') put(C.curtain, i, here, high, w, Math.min(high - 0.62, 4.4), 0.12, 0.06, 0, ends_, 0.8)
      else {
        put(C.grille, i, here, high, Math.min(st.wide, w - 0.8), Math.min(2.1, high - 1.8), 1.0, 0.24, 0, ends_, 0.8)
        if (i > 0 && i - 1 !== doorAt && !sold.has(i - 1) && !open.has(i - 1) && some.chance(0.35)) note(w * i, here + 0.75, 0.36, 0.52, CARDS.power)
      }
      for (let k = 1; k <= rows; k++) {
        const y = foot + low - k * BETWEEN
        if (manner === 'modern') storey(i, -k, y, BETWEEN, ends_)
        else put(C.stone, i, y, BETWEEN, Math.min(st.wide, w - 0.8) * 0.9, 1.45, 0.75, 0.24, 0, ends_ + (great ? EXTRA.rust : 0))
      }
      if (living) put(C.belt, i, foot + low - 0.02, 0.4, 1, 1, 0, 0, 0, 0)
      // Old fronts carry the wires of a hundred years.
      if (wired && !plain) put(C.cable, i, foot + low - 0.18, 0.2, 1, 1, 0, 0, 0, some.chance(0.22) ? 8 : 0)
      for (let s = 1; s < floors && !great; s++) {
        const y = foot + low + (s - 1) * up
        const last = s === floors - 1
        if (plain && round && (way === 'curtain' || way === 'office')) { storey(i, s, y, up, 0); continue }
        if (plain && round) { put(manner === 'modern' ? C.modern : C.stone, i, y, up, Math.min(w - 0.54, 1), manner === 'modern' ? 1.4 : up - 1.4, manner === 'modern' ? 0.95 : 0.6, manner === 'modern' ? 0.16 : 0.26, 0, 0); continue }
        if (plain) { put(C.blank, i, y, up, 0.1, 0.1, 0, 0.1, 0, 0); continue }
        const wide = Math.min(st.wide, w - 0.85), ends = ends_ + (last ? LAST : 0)
        if (manner === 'modern') {
          storey(i, s, y, up, ends)
          if (finned) put(C.fins, i, y, up, w, up, 0, 0, 0.32, 0)
          continue
        } else if (manner === 'stone') {
          const long_ = s === 1 || (floors > 6 && s === floors - 2)
          if (long_) put(C.wide, i, y, up, wide, up - 0.95, 0.1, 0.3, 0.7, ends)
          else put(C.stone, i, y, up, last ? wide * 0.8 : wide, last ? up - 1.55 : up - 1.25, 0.6, 0.28, 0, ends)
        } else {
          const tall = last ? up - 1.35 : up - 1.0, framed: number = s > 1 && hasEars(st.seed) ? C.eared : C.french, bare: number = simple ? C.simple : framed, bare_ = ends + (s === 1 && scrolled(st.seed) ? 0 : 8)
          if (bays[i] && !last) put(C.bay, i, y, up, Math.min(1.7, w - 0.9), 2.4, 0.1, 0.1, 0.75, s === 1 ? 8 : 0)
          // Its roof is the balcony of the storey above.
          else if (bays[i]) put(framed, i, y, up, Math.min(1.7, w - 0.9), up - 1.35, 0.1, 0.26, 0.92, bare_)
          else if (last && topKind === C.stone) put(C.stone, i, y, up, wide * 0.9, up - 1.75, 0.85, 0.22, 0, ends)
          else if (s === 1 && st.seed > 0.45) put(C.wide, i, y, up, wide, tall, 0.1, 0.26, 0.6, bare_)
          else if (shuttered && shade.chance(closing_)) put(C.shut, i, y, up, wide, tall, 0.1, 0.26, s === 1 ? 0.6 : 0.48, ends + (shade.chance(0.6) ? 8 : 0))
          else put(shuttered ? C.shutter : bare, i, y, up, wide, tall, 0.1, 0.26, s === 1 ? 0.6 : 0.48, bare_)
        }
        hang(i, y, up)
        if (s < 4 && [C.french, C.eared, C.simple].includes(kinds[kinds.length - 1]) && r.chance(0.02)) note(w * (i + 0.5), y + 0.26, 0.62, 0.62, CARDS.let, 0.5)
      }
      if (i === n - 1 && long > 6 && !inside && !great && !piped.has(front.block)) {
        piped.add(front.block)
        put(C.pipe, i, here, foot + t[BLOCK.high] - here, 1, 1, 0, 0, 0, 0)
      }
      // The name of the street, at both of its corners.
      if (long > 4 && !plain && !inside && ((i === 0 && turns(front.x0, front.z0, ax, az)) || (i === n - 1 && turns(front.x1, front.z1, ax, az)))) {
        const at = plateOf(bay[i].x + nx * 4, bay[i].z + nz * 4)
        if (at >= 0) note(i === 0 ? 0.62 : long - 0.62, foot + low - 0.55, 0.68, 0.34, NOTE.street + at)
      }
      if (!great && !inside && (floors > 1 || long > 3)) {
        const top = foot + t[BLOCK.high]
        if (way !== 'none') put(C.coping, i, top, 1, 1, 1, 0, 0, 0, 0)
        else {
          // What runs along the front meets its like round the corner, or is closed where the house ends.
          const first = i === 0 ? joined(index, 'start') : 0, last = i === n - 1 ? joined(index, 'end') : 0, ends = first === undefined || last === undefined ? EXTRA.closed : 0
          const tiled = (t[BLOCK.flags] & 4) > 0, rests = manner === 'old' ? eavesOf(st.seed, tiled) : 'brackets', edge = EDGE_OF[rests]
          put(rests === 'wood' ? C.rafters : rests === 'plain' ? C.mould : C.corbels, i, top, 1, 1, 1, first ?? 0, last ?? 0, 0, ends)
          if (tiled) put(C.tiles, i, top, 1, 1, tilesAt(edge), first ?? 0, last ?? 0, edge, ends)
          // A dormer in every second bay, where there is a house behind it.
          if (tiled && manner === 'old' && i % 2 === 1 && i < n - 1 && floors > 2 && hasDormers(t[BLOCK.plot]) && deepAt(front.block, front.x0 + ax * w * (i + 0.5), front.z0 + az * w * (i + 0.5), -nx, -nz) > DORMER.back + 0.8) put(C.dormer, i, top, 1, 0.8, 1.02, 0.98, 0.9, 0, 0)
        }
      }
    }
    if (great) {
      const end = (at: 'start' | 'end'): End => { const m = joined(index, at); return { cover: hidden.get(`${index},${at}`) ?? 0, mitre: m ?? 0, free: m === undefined } }
      const all_ = compose({ order: st.order, grand: (t[BLOCK.flags] & 1) === 1, seed: st.seed, id: t[BLOCK.plot], floors, low, up, high: t[BLOCK.high], long, bay: st.bay, wide: st.wide, start: end('start'), end: end('end'), flat: !(t[BLOCK.flags] & 4),
        round, lettered: lettered.has(front.block), raised: long < 5 && joined(index, 'start') === undefined && joined(index, 'end') === undefined && (over(index, 'start') ?? over(index, 'end')) !== undefined })
      for (const o of all_) place(o.kind, o.u, o.wide, foot + o.y, o.high, o.openW, o.openH, o.sill, o.depth, o.reach, o.extra)
    }
  }
  return { cells: cells.all(), kinds: new Uint32Array(kinds), styles, shops, arcades, signs, plates, dressed, clothed, gates: gates.filter((g) => g.top > -1e3) }
}

/** Little domes over the corners of old stone houses, as along the Gran Vía and the Calle de Alcalá: at most one a house, and never two close together. */
export function cupolas(city: City, styles: Style[]) {
  const { blocks, walls } = city, all = fronts(walls), towers = towersOf(city, styles, all), out: { x: number; y: number; z: number; turn: number; size: number; kind: number }[] = [], done = new Set<number>()
  const along = (f: Front) => { const l = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) || 1; return [(f.x1 - f.x0) / l, (f.z1 - f.z0) / l, l] }
  const starts = new Map<number, Front[]>()
  for (const f of all) { if (!starts.has(f.block)) starts.set(f.block, []); starts.get(f.block)!.push(f) }
  const next = (f: Front) => starts.get(f.block)!.find((o) => o !== f && Math.hypot(o.x0 - f.x1, o.z0 - f.z1) < 0.3)
  for (const a of all) {
    const t = blocks.subarray(a.block * BLOCK.width, (a.block + 1) * BLOCK.width), st = styles[a.block]
    if (done.has(a.block) || st.manner !== 'stone' || t[BLOCK.flags] >> 3 || t[BLOCK.floors] < 5 || t[BLOCK.year] > 1950 || !(t[BLOCK.flags] & 1 || st.seed < 0.35)) continue
    const [ax, az, long] = along(a)
    if (long < 7) continue
    // Round the corner, or across the short face that cuts it off.
    let b = next(a)
    const cut = b && along(b)[2] < 8 ? b : undefined
    if (cut) b = next(cut)
    if (!b) continue
    const [bx, bz, wide] = along(b), angle = Math.atan2(ax * bz - az * bx, ax * bx + az * bz)
    // Outside is at the left of the way round, so an outer corner turns right.
    if (wide < 7 || angle < 0.8 || angle > 2.3) continue
    const x = cut ? (cut.x0 + cut.x1) / 2 : a.x1, z = cut ? (cut.z0 + cut.z1) / 2 : a.z1, nx = az + bz, nz = -ax - bx, l = Math.hypot(nx, nz), size = 0.85 + st.seed * 0.3, back = (cut ? 3.1 : 3.3 / Math.max(Math.cos(angle / 2), 0.5)) * size
    const spot = { x: x - (nx / l) * back, y: t[BLOCK.foot] + t[BLOCK.high] + 1.1 * size, z: z - (nz / l) * back, turn: Math.atan2(-nx, nz), size, kind: Math.floor(st.seed * 23) % 2 }
    if (out.some((o) => Math.hypot(o.x - spot.x, o.z - spot.z) < 24) || towers.some((o) => o.block === a.block || Math.hypot(o.x - spot.x, o.z - spot.z) < 12)) continue
    done.add(a.block); out.push(spot)
  }
  return out
}
