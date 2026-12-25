/** Works out, from the records of each house, what its street front looks like: bays, storeys, balconies, shops. */
import { dice } from '../core/dice'
import { BLOCK, KERB, WALL, type City } from './data'
import { GREAT, type Dressed, type Kit } from './kits'
import { C } from './modules'

export type Manner = 'old' | 'stone' | 'modern' | 'mayor'
export interface Style { manner: Manner; wall: number; layer: number; trim: number; frame: number; slats: number; bay: number; wide: number; seed: number }

const OLD = [0xd8b07a, 0xe2c698, 0xcf9d70, 0xcb917a, 0xe5d6ba, 0xd6a68c, 0xb9735c, 0xcbbaa0, 0xe8decb, 0xb3b9a8, 0xd9c391, 0xdcb58f, 0xe7cfae, 0xc7a98b]
const STONE = [0xd2c6b0, 0xdad1bf, 0xc9bda8, 0xded7c9, 0xc6b69c, 0xd5c8b4]
const BRICK = [0x9a6350, 0xa8745a, 0x875a4a, 0x9c6c58]
const PLAIN = [0xb9b3a9, 0xd6ccb9, 0xc9c2b4, 0xddd6c8]
const FRAMES = [0xefece2, 0xe6e0d2, 0x2f4a3a, 0x5a3b26, 0x3c3a37, 0xefece2, 0x6b4a30]
const SLATS = [0x3f5b48, 0x4b6a55, 0x5e4430, 0x8a8f86, 0x74563c, 0xd9d3c4, 0x35503f]

/** Houses everybody knows, in the order of KNOWN in tools/city/build.py, which writes their number above the flags. */
export const HOUSE = { cibeles: 1, banco: 2, telefonica: 3, capitol: 4, metropolis: 5, bellas: 6, correos: 7, palacio: 8, almudena: 9, teatro: 10, espana: 11, torre: 12, prado: 13, francisco: 14, congreso: 15, miguel: 16 }
const KNOWN: Record<number, Partial<Style>> = {
  [HOUSE.cibeles]: { wall: 0xe6dfd2, trim: 0xeee8dc, frame: 0x3c3a37, slats: 0xbdb5a6 }, [HOUSE.banco]: { wall: 0xdacfba, trim: 0xe6decf, frame: 0x3c3a37 }, [HOUSE.telefonica]: { wall: 0xdbcfb9, trim: 0xe4dac8, frame: 0x4a4036 },
  [HOUSE.capitol]: { wall: 0xcfc2ab, trim: 0xd9cfbc, frame: 0x3c3a37 }, [HOUSE.metropolis]: { wall: 0xebe5da, trim: 0xf0ebe1, frame: 0xe6e0d2 }, [HOUSE.bellas]: { wall: 0xddd2bd, trim: 0xe4dccc, frame: 0x3c3a37 },
  [HOUSE.correos]: { wall: 0xcbb096, trim: 0xe7dfd0, frame: 0xefece2, layer: 4 },
  [HOUSE.palacio]: { wall: 0xe2dccf, trim: 0xf0ebdf, frame: 0xefece2 }, [HOUSE.almudena]: { wall: 0xd9d2c4, trim: 0xe8e2d5, frame: 0x3c3a37 }, [HOUSE.teatro]: { wall: 0xdcc6a2, trim: 0xe9e0cd, frame: 0xefece2 },
  [HOUSE.espana]: { wall: 0xb0705a, trim: 0xe9e2d3, frame: 0xefece2, layer: 6 }, [HOUSE.torre]: { wall: 0xddd8ce, trim: 0xe9e4da, frame: 0x8d9092, layer: 5 },
  [HOUSE.prado]: { wall: 0xb98872, trim: 0xdcd5c8, frame: 0xefece2, layer: 6 }, [HOUSE.francisco]: { wall: 0xcfc4b0, trim: 0xded5c3, frame: 0x3c3a37 },
  [HOUSE.congreso]: { wall: 0xd0c4ae, trim: 0xded5c3, frame: 0x3c3a37 },
}
/** Those without shops on the street. */
const CIVIC = new Set([HOUSE.cibeles, HOUSE.banco, HOUSE.correos, HOUSE.palacio, HOUSE.almudena, HOUSE.teatro, HOUSE.prado, HOUSE.francisco, HOUSE.congreso])
const ARCADE: Kit = { over: 8, bays: ['arcade'], high: 9.1, wide: 4.8 }
/** Houses whose fronts are made of bays from Blender instead: the first kit the house is high enough for. */
export const KITS: Record<number, Kit[]> = {
  [HOUSE.palacio]: [{ over: 20, bays: ['royal_a', 'royal_b'], pier: ['royal_c', 2], high: 31, wide: 5.6 }, ARCADE],
  [HOUSE.almudena]: [ARCADE],
  [HOUSE.teatro]: [{ over: 25, bays: ['teatro_b'], high: 29, wide: 5 }, { over: 15, bays: ['teatro_a'], high: 20, wide: 5 }, ARCADE],
  [HOUSE.prado]: [{ over: 9, bays: ['prado_bay'], high: 16.5, wide: 5.4, ground: true }],
  [HOUSE.miguel]: [{ over: 5, bays: ['market'], high: 7, wide: 3.7 }],
  ...GREAT,
}

export function styleOf(plot: number, year: number, use: number, floors: number, flags: number): Style {
  const known = KNOWN[flags >> 3], st = guess(plot, year, use, floors, flags)
  return known ? { ...st, manner: 'stone', layer: 8, bay: 3.3, wide: 1.55, slats: 0x8a8f86, ...known } : st
}
function guess(plot: number, year: number, use: number, floors: number, flags: number): Style {
  const r = dice(plot + 11)
  const seed = r.next()
  if (flags & 2) return { manner: 'mayor', wall: 0x9b5f4b, layer: 4, trim: 0xb9b2a5, frame: 0xefece2, slats: 0x5b6a5c, bay: 3.3, wide: 1.25, seed }
  if (year >= 1955 && !(flags & 1 && floors > 6 && r.chance(0.5))) {
    const brick = r.chance(0.5)
    return { manner: 'modern', wall: r.pick(brick ? BRICK : PLAIN), layer: brick ? 6 : 5, trim: 0xb7b0a4, frame: r.pick([0x3b3a38, 0xd9d6cd, 0x5a4a3a, 0x8d9092]), slats: r.pick([0xd8d2c3, 0x8c8f88, 0x6b5140, 0xb9b2a4]), bay: r.range(3.1, 3.8), wide: r.range(1.9, 2.5), seed }
  }
  if (flags & 1 || (use !== 0 && floors >= 5) || r.chance(0.08)) {
    return { manner: 'stone', wall: r.pick(STONE), layer: r.chance(0.7) ? 8 : 5, trim: r.pick([0xdcd4c4, 0xcfc6b4, 0xe3ddd0]), frame: r.pick([0x3c3a37, 0xe6e0d2, 0x5a3b26, 0x2d3b35]), slats: r.pick(SLATS), bay: r.range(3.0, 3.7), wide: r.range(1.45, 1.8), seed }
  }
  return { manner: 'old', wall: r.pick(OLD), layer: r.chance(0.14) ? 6 : 4, trim: r.pick([0xe7dfd0, 0xd9cfbd, 0xcabfae, 0xeee8dc]), frame: r.pick(FRAMES), slats: r.pick(SLATS), bay: r.range(2.55, 3.05), wide: r.range(1.1, 1.3), seed }
}

export interface Front { x0: number; z0: number; x1: number; z1: number; block: number }

/** Street walls in one line, joined where the records split them. */
export function fronts(walls: Float32Array): Front[] {
  const out: (Front & { to: number })[] = []
  for (let i = 0; i < walls.length; i += WALL.width) {
    if (walls[i + WALL.kind] !== 0) continue
    const [block, x0, z0, x1, z1, , to] = walls.subarray(i, i + 7)
    const last = out[out.length - 1]
    if (last && last.block === block && last.to === to && Math.hypot(last.x1 - x0, last.z1 - z0) < 0.05) {
      const a = Math.atan2(last.z1 - last.z0, last.x1 - last.x0), b = Math.atan2(z1 - z0, x1 - x0)
      if (Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.03) {
        last.x1 = x1; last.z1 = z1
        continue
      }
    }
    out.push({ block, x0, z0, x1, z1, to })
  }
  return out
}

/** Four groups of four numbers a cell. */
export const CELL = 16
export const TRADES = ['food', 'bar', 'clothes', 'books', 'pharmacy', 'bakery', 'bank', 'hotel', 'other'] as const
const TRADE_OF: Record<string, number> = {
  restaurant: 0, fast_food: 0, supermarket: 0, convenience: 0, deli: 0, greengrocer: 0, bar: 1, cafe: 1, pub: 1, nightclub: 1, ice_cream: 5, clothes: 2, shoes: 2, fashion_accessories: 2, jewelry: 2, bag: 2,
  books: 3, art: 3, music: 3, stationery: 3, pharmacy: 4, optician: 4, perfumery: 4, cosmetics: 4, beauty: 4, bakery: 5, pastry: 5, confectionery: 5, bank: 6, bureau_de_change: 6, hotel: 7,
}
export const SIGNS_A_TRADE = 12
/** Which pictures of tools/assets/rooms.py go with each trade; those from HOMES on are for the floors above. */
export const ROOMS = [[0, 1, 2, 3], [0, 4, 6, 7], [8, 9, 10, 11], [12, 13, 14], [15], [5, 6, 2], [17], [18, 19], [9, 10, 11, 14, 16]]
export const HOMES = 20

export interface Layout { cells: Float32Array; kinds: Uint32Array; styles: Style[]; shops: { x: number; z: number; nx: number; nz: number; trade: number; wide: number }[]
  /** Ways through houses, with the height of their ceiling. */
  gates: { x0: number; z0: number; x1: number; z1: number; wide: number; top: number }[]
  /** Fronts that wait for bays from Blender. */
  dressed: Dressed[]
  /** Walls over a lower neighbour that get them too, by their place in the table. */
  clothed: Set<number> }

export function layout(city: City): Layout {
  const { blocks, walls, land, town } = city
  const count = blocks.length / BLOCK.width
  const styles: Style[] = []
  for (let b = 0; b < count; b++) {
    const t = blocks.subarray(b * BLOCK.width, (b + 1) * BLOCK.width)
    styles.push(styleOf(t[BLOCK.plot], t[BLOCK.year], t[BLOCK.use], t[BLOCK.floors], t[BLOCK.flags]))
  }
  const trades = new Map<string, [number, number, number][]>()
  for (const [name, spots] of Object.entries(town.trade)) for (const [x, z] of spots) {
    const key = `${Math.floor(x / 16)},${Math.floor(z / 16)}`
    if (!trades.has(key)) trades.set(key, [])
    trades.get(key)!.push([x, z, TRADE_OF[name] ?? 8])
  }
  const tradeNear = (x: number, z: number) => {
    let best = 13, found = -1
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, t] of trades.get(`${Math.floor(x / 16) + i},${Math.floor(z / 16) + j}`) ?? []) {
      const d = Math.hypot(a - x, b - z)
      if (d < best) { best = d; found = t }
    }
    return found
  }

  const cells: number[] = [], kinds: number[] = [], shops: Layout['shops'] = [], dressed: Dressed[] = [], gates: Layout['gates'] = town.gates.map(([x0, z0, x1, z1, wide]) => ({ x0, z0, x1, z1, wide, top: -1e3 }))
  const kitOf = (t: Float32Array) => KITS[t[BLOCK.flags] >> 3]?.find((k) => t[BLOCK.high] > k.over)
  const clothed = new Set<number>()
  for (let i = 0; i < walls.length; i += WALL.width) if (walls[i + WALL.kind] === 2 && walls[i + WALL.to] - walls[i + WALL.from] > 5) {
    const [b, x0, z0, x1, z1] = walls.subarray(i, i + 5), t = blocks.subarray(b * BLOCK.width, (b + 1) * BLOCK.width), kit = kitOf(t)
    if (kit) { clothed.add(i); dressed.push({ x0, z0, x1, z1, foot: t[BLOCK.foot], top: t[BLOCK.foot] + t[BLOCK.high], from: walls[i + WALL.from], kit }) }
  }
  /** Houses that have their rain pipe. */
  const piped = new Set<number>()
  for (const front of fronts(walls)) {
    const t = blocks.subarray(front.block * BLOCK.width, (front.block + 1) * BLOCK.width)
    const st = styles[front.block], civic = CIVIC.has(t[BLOCK.flags] >> 3)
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
    const plain = w < 1.75
    const put = (kind: number, i: number, y: number, high: number, openW: number, openH: number, sill: number, depth: number, reach: number, extra: number, sunk = 0) => {
      const x = front.x0 + ax * w * (i + 0.5), z = front.z0 + az * w * (i + 0.5)
      cells.push(x, y, z, turn, w, high, openW, openH, sill, depth, reach, r.next(), front.block, kind, extra, sunk)
      kinds.push(kind)
    }
    // How this house does its storeys.
    const manner = st.manner
    // Where a way leads through the house its ground floor stays open.
    const open = new Set<number>()
    for (const g of gates) for (const [ex, ez] of [[g.x0, g.z0], [g.x1, g.z1]]) {
      const u = (ex - front.x0) * ax + (ez - front.z0) * az, off = Math.abs((ex - front.x0) * nx + (ez - front.z0) * nz)
      const wide = g.wide / Math.max(Math.abs(((g.x1 - g.x0) * nx + (g.z1 - g.z0) * nz) / Math.hypot(g.x1 - g.x0, g.z1 - g.z0)), 0.6)
      if (off > 0.9 || u < wide / 2 - 0.4 || u > long - wide / 2 + 0.4) continue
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
    const bays = manner === 'old' && n >= 3 && floors >= 4 && st.seed > 0.74
    const shuttered = manner === 'old' && st.seed < 0.3
    const topKind = floors >= 5 && (st.seed * 7) % 1 < 0.35 ? C.stone : C.french
    const some = dice(t[BLOCK.plot] + 77)
    // What the people of the house have hung out.
    const flowers = some.chance(manner === 'old' ? 0.45 : manner === 'stone' ? 0.16 : 0.25) ? some.range(0.2, 0.6) : 0
    const shades = some.chance(manner === 'modern' ? 0.45 : manner === 'old' ? 0.2 : 0.04) ? some.range(0.35, 0.8) : 0, cooled = manner === 'modern' ? 0.13 : manner === 'old' ? 0.035 : 0
    const simple = manner === 'old' && some.chance(0.4)
    const bare: number = simple ? C.simple : C.french
    const modernBalconies = manner === 'modern' && (st.seed * 5) % 1 < 0.4
    /** Flower pots, a sunblind or a cooler on the cell just made. */
    const hang = (i: number, y: number, up: number) => {
      const o = cells.length - CELL, kind = kinds[kinds.length - 1], [openW, openH, sill, depth, reach] = cells.slice(o + 6, o + 11)
      const railed = kind === C.french || kind === C.wide || kind === C.simple || kind === C.shutter
      if (railed && some.chance(flowers)) put(C.plants, i, y, up, openW, openH, sill, depth, reach, 0)
      if (railed && some.chance(shades)) put(C.toldo, i, y, up, openW, openH, sill, depth, reach, 0)
      // Between this window and the one before it.
      if (i > 0 && kind !== C.bay && some.chance(cooled)) put(C.cool, i, y, up, openW, openH, sill, depth, 0, 0)
    }
    for (let i = 0; i < n; i++) {
      const x = front.x0 + ax * w * (i + 0.5), z = front.z0 + az * w * (i + 0.5)
      const here = land.at(x + nx * 0.6, z + nz * 0.6) + KERB
      // The ground floor takes up the slope of the street.
      const high = foot + low - here
      const doorAt = Math.floor(n / 2)
      // Cells at the ends of the house carry its corner stones.
      const ends = (i === 0 ? 1 : 0) + (i === n - 1 ? 2 : 0)
      if (open.has(i)) { /* a way through */ }
      else if (plain) put(C.blank, i, here, high, 0.1, 0.1, 0, 0.1, 0, 0, 0.8)
      else if (manner === 'mayor') put(C.arcade, i, here, high, w - 0.95, Math.min(high - 0.9, 3.7), 0, 2.4, 0, 0, 0.8)
      else if (i === doorAt && (long > 6 || n < 3) && !(n < 3 && r.chance(0.5))) put(C.door, i, here, high, Math.min(1.55, w - 0.8), Math.min(high - 0.75, 3.35), 0.05, 0.35, 0, 0, 0.8)
      else {
        const trade = civic ? -1 : tradeNear(x, z)
        if (civic ? false : trade >= 0 ? r.chance(0.93) : r.chance(manner === 'stone' ? 0.55 : 0.3)) {
          const kind = trade >= 0 ? trade : 8
          const pair = Math.floor(i / 2), sign = kind * SIGNS_A_TRADE + Math.floor(((st.seed * 97 + pair * 0.37) % 1) * SIGNS_A_TRADE), room = ROOMS[kind][Math.floor(((st.seed * 53 + pair * 0.61) % 1) * ROOMS[kind].length)]
          // Two bays look into one room: its middle lies between them.
          put(C.shop, i, here, high, w - (manner === 'old' ? 0.75 : 0.55), Math.min(high - 1.15, 3.2), 0.12, 0.28, i % 2 ? w / 2 : -w / 2, sign + room * 128, 0.8)
          shops.push({ x, z, nx, nz, trade: kind, wide: w })
        } else put(manner === 'modern' ? C.stone : C.grille, i, here, high, Math.min(st.wide, w - 0.8), Math.min(2.1, high - 1.8), 1.0, 0.24, 0, ends, 0.8)
      }
      put(C.belt, i, foot + low - 0.02, 0.4, 1, 1, 0, 0, 0, 0)
      for (let s = 1; s < floors; s++) {
        const y = foot + low + (s - 1) * up
        const last = s === floors - 1
        if (plain) { put(C.blank, i, y, up, 0.1, 0.1, 0, 0.1, 0, 0); continue }
        const wide = Math.min(st.wide, w - 0.85)
        if (manner === 'modern') {
          if (modernBalconies && i % 2 === 0) put(C.wide, i, y, up, wide, Math.min(2.15, up - 0.6), 0.1, 0.2, 0.95, ends)
          else put(C.modern, i, y, up, Math.min(st.wide, w - 0.7), 1.45, 0.95, 0.16, 0, ends)
          hang(i, y, up)
        } else if (manner === 'stone') {
          const long_ = s === 1 || (floors > 6 && s === floors - 2)
          if (long_) put(C.wide, i, y, up, wide, up - 0.95, 0.1, 0.3, 0.7, ends)
          else put(C.stone, i, y, up, last ? wide * 0.8 : wide, last ? up - 1.55 : up - 1.25, 0.6, 0.28, 0, ends)
          hang(i, y, up)
        } else if (manner === 'mayor') put(s === 1 ? C.wide : C.french, i, y, up, wide, up - 1.05, 0.1, 0.26, 0.5, 0)
        else {
          const tall = last ? up - 1.35 : up - 1.0
          if (bays && !last && (i === 0 || i === n - 1)) put(C.bay, i, y, up, Math.min(1.7, w - 0.9), 2.4, 0.1, 0.1, 0.75, 0)
          else if (last && topKind === C.stone) put(C.stone, i, y, up, wide * 0.9, up - 1.75, 0.85, 0.22, 0, ends)
          else if (s === 1 && st.seed > 0.45) put(C.wide, i, y, up, wide, tall, 0.1, 0.26, 0.6, ends)
          else put(shuttered ? C.shutter : bare, i, y, up, wide, tall, 0.1, 0.26, s === 1 ? 0.6 : 0.48, ends)
        }
        hang(i, y, up)
      }
      if (i === n - 1 && long > 6 && manner !== 'mayor' && !piped.has(front.block)) {
        piped.add(front.block)
        put(C.pipe, i, here, foot + t[BLOCK.high] - here, 1, 1, 0, 0, 0, 0)
      }
      if (floors > 1 || long > 3) put(C.crown, i, foot + t[BLOCK.high], 1, 1, 1, 0, 0, 0, 0)
    }
  }
  return { cells: new Float32Array(cells), kinds: new Uint32Array(kinds), styles, shops, dressed, clothed, gates: gates.filter((g) => g.top > -1e3) }
}

/** Little domes over the corners of old stone houses, as along the Gran Vía and the Calle de Alcalá: at most one a house, and never two close together. */
export function cupolas(city: City, styles: Style[]) {
  const { blocks, walls } = city, all = fronts(walls), out: { x: number; y: number; z: number; turn: number; size: number; kind: number }[] = [], done = new Set<number>()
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
    if (out.some((o) => Math.hypot(o.x - spot.x, o.z - spot.z) < 24)) continue
    done.add(a.block); out.push(spot)
  }
  return out
}
