/**
 * How the great houses of 1900 to 1950 are put together. A front has a base, a middle held together over several storeys,
 * and a richer top; where two streets meet, many have a turret. There are five kinds: palaces with columns, houses with
 * glazed bays, American offices, brick with pale stone, and the smooth houses of the thirties. The pieces are in stonework.ts.
 */
import { dice } from '../core/dice'
import { BLOCK, type City } from './data'
import type { Style } from './layout'
import { C } from './modules'
import { LINES, LONG, SIGNS_A_TRADE, wordOf } from './signs'
import { fronts, type Front } from './walls'

export const ORDERS = ['none', 'palace', 'bays', 'office', 'brick', 'deco'] as const
export type Order = (typeof ORDERS)[number]

/** Added to what a cell says about its ends, for the shaders. rust: cut into large blocks. under: a cornice above it. pillars: at both sides. */
export const EXTRA = { closed: 8, rust: 16, under: 32, pillars: 64 }

/** Which kinds were built when, and how often. */
const TIMES: [number, Partial<Record<Order, number>>][] = [
  [1913, { bays: 6, palace: 3, brick: 1 }], [1926, { palace: 4, bays: 2, office: 2, brick: 2 }], [1934, { office: 7, palace: 5, brick: 5, deco: 4, bays: 1 }],
  [1956, { deco: 5, office: 3, palace: 2, brick: 1.5 }], [Infinity, { deco: 3, office: 3, palace: 2.5, brick: 2, bays: 1 }],
]
/** The kind of a house of that year. not: those of the houses next to it. */
export function orderOf(year: number, throw_: number, not: ReadonlySet<Order> = new Set()): Order {
  const all = Object.entries(TIMES.find(([to]) => (year || 1920) < to)![1]) as [Order, number][], free = all.filter(([o]) => !not.has(o)), list = free.length ? free : all
  let left = throw_ * list.reduce((s, [, w]) => s + w, 0)
  for (const [o, w] of list) if ((left -= w) <= 0) return o
  return list[list.length - 1][0]
}
/** Colours of each kind: walls, what is carved, window frames, the finish of the wall, and the width of a bay. */
export const LOOKS: Record<Exclude<Order, 'none'>, { wall: number[]; trim: number[]; frame: number[]; layer: number; bay: [number, number]; wide: [number, number] }> = {
  palace: { wall: [0xe3dccd, 0xd8ccb4, 0xe6dfd3, 0xcfc3ad, 0xdcd3c2], trim: [0xeae4d8, 0xe4dccb, 0xe9e2d4], frame: [0x3c3a37, 0xe6e0d2, 0x4a3524], layer: 8, bay: [3.1, 3.6], wide: [1.45, 1.7] },
  bays: { wall: [0xe0c08e, 0xd9a988, 0xe9dcc2, 0xc9cdb8, 0xd9b48c, 0xe4cfae], trim: [0xeee8dc, 0xe8dfcd], frame: [0xefece2, 0xe6e0d2, 0x2f4a3a, 0x5a3b26], layer: 4, bay: [2.9, 3.4], wide: [1.3, 1.5] },
  office: { wall: [0xcdc4b4, 0xbfb5a4, 0xd4c9b6, 0xb8b0a2, 0xc9bda6], trim: [0xd9d1c2, 0xcfc6b6], frame: [0x3c3a37, 0x2d3b35, 0x55483a], layer: 8, bay: [3.5, 4.1], wide: [1.6, 1.8] },
  brick: { wall: [0x8a6556, 0x7f5a4b, 0x957060, 0x846152], trim: [0xe2d8c3, 0xdccfb6], frame: [0xefece2, 0x4a3524, 0x2f4a3a], layer: 6, bay: [3.1, 3.7], wide: [1.4, 1.6] },
  deco: { wall: [0xddd3bf, 0xc8b79c, 0xb9aa93, 0xe2dccd, 0xd0b492], trim: [0xe6dfd0, 0xd8cdb8, 0x9d8f7b], frame: [0x3c3a37, 0x4b4a49, 0xd9d6cf], layer: 5, bay: [3.6, 4.2], wide: [1.7, 1.9] },
}

/** Storeys above the ground floor: how many belong to the base, the middle and the top, and how many each row of columns takes in. */
export function planOf(order: Order, storeys: number) {
  const base = storeys >= 9 ? 2 : storeys >= 5 ? 1 : 0, top = order === 'deco' ? (storeys >= 5 ? 1 : 0) + (storeys >= 12 ? 1 : 0) : storeys >= 11 ? 3 : storeys >= 7 ? 2 : storeys >= 4 ? 1 : 0
  const mid = storeys - base - top, rows = Math.ceil(mid / 5)
  return { base, mid, top, tiers: Array.from({ length: rows }, (_, i) => Math.floor(mid / rows) + (i < mid % rows ? 1 : 0)) }
}
/** The storey on which a turret begins. */
export const turretFrom = (order: Order, storeys: number) => Math.max(planOf(order, storeys).base, 1)

/** cover: how much wall a turret hides there. mitre: how far what stands out runs on per metre, to meet its like round the corner. free: the row of the house ends. */
export interface End { cover: number; mitre: number; free: boolean }
/** Heights from the foot of the house, lengths from the front's first end, metres. grand: it stands on one of the great streets. flat: a roof one can walk on.
 * round: one of the short faces of a round corner. raised: a narrow part that rises over the rest of its house. lettered: letters stand on its roof. */
export interface FrontOf { round?: boolean; raised?: boolean; lettered?: boolean; order: Order; grand: boolean; seed: number; id: number; floors: number; low: number; up: number; high: number; long: number; bay: number; wide: number; start: End; end: End; flat: boolean }
/** A cell of the front; u: metres along it to the middle of the cell. In what runs along the front sill and depth are its mitres. */
export interface Item { kind: number; u: number; wide: number; y: number; high: number; openW: number; openH: number; sill: number; depth: number; reach: number; extra: number }

/** Everything on a great front above the ground floor. */
export function compose(f: FrontOf): Item[] {
  const items: Item[] = [], storeys = f.floors - 1, p = planOf(f.order, storeys), { up, low, long, order, grand } = f
  const from = turretFrom(order, storeys), roof = f.high, Y = (s: number) => low + s * up, throw_ = (k: number) => (f.seed * 97.13 * k + f.id * 0.0137 * k) % 1
  const add = (kind: number, u: number, wide: number, y: number, high: number, openW = 1, openH = 1, sill = 0, depth = 0, reach = 0, extra = 0) => { items.push({ kind, u, wide, y, high, openW, openH, sill, depth, reach, extra }) }
  /** The bays of a storey between what turrets hide. */
  const grid = (s: number) => {
    const a = s >= from ? Math.min(f.start.cover, long) : 0, b = s >= from ? Math.min(f.end.cover, long - a) : 0, left = long - a - b
    if (left < 0.6) return { a, b, n: 0, w: 0 }
    const n = left < 1.75 ? 1 : Math.max(1, Math.min(Math.round(left / f.bay), Math.floor(left / 1.75)))
    return { a, b, n, w: left / n }
  }
  const first = grid(from), n = first.n, w = first.w, mid = (n - 1) / 2, at = (i: number) => first.a + w * i
  /** One cell of wall with its window. less: metres at its head that something else takes; k: how much of the usual width. */
  const cell = (kind: number, s: number, u: number, wide: number, { less = 0, extra = 0, k = 1, raise = 0 } = {}) => {
    const y = Y(s), t = up - less, usual = f.wide * k
    const fits = (openW: number, openH: number, sill: number, depth: number, reach = 0) => {
      if (openW < 0.5 || openH < 0.7) add(C.blank, u, wide, y, up, 0.1, 0.1, 0, 0.1, 0, extra)
      else add(kind, u, wide, y, up, openW, openH, sill, depth, reach, extra)
    }
    if (f.round && wide >= 1 && wide < 1.75) { fits(Math.min(usual, wide - 0.54, 1), t - 1.12 - raise, 0.52 + raise, 0.28); if (items[items.length - 1].kind !== C.blank) items[items.length - 1].kind = C.stone; return items[items.length - 1] }
    if (wide < 1.7) kind = C.blank
    else if (wide < 2.6 && kind !== C.ringed && kind !== C.oriel) kind = C.stone
    if (kind === C.noble) fits(Math.min(usual, wide - 1.05), t - 1.32, 0.12, 0.3)
    else if (kind === C.ringed || kind === C.ringrow) fits(Math.min(usual, wide - 0.9), t - 0.95, 0.1, 0.28, kind === C.ringrow ? 0.72 : 0.5)
    else if (kind === C.stone) fits(Math.min(usual, wide - 0.85), t - 1.12 - raise, 0.52 + raise, 0.28)
    else if (kind === C.arched) { const o = Math.min(usual, wide - 0.95, (t - 0.72) / 1.56), h = o * 1.56; fits(o, h, Math.max(0.1, Math.min(0.75, t - 0.48 - h)), 0.3) }
    else if (kind === C.triple) fits(Math.min(wide - 1.05, 3), t - 1.25, 0.78, 0.3)
    else if (kind === C.gallery) fits(Math.min(wide - 0.85, 3.4), t - 1.2, 0.78, 0.3)
    else if (kind === C.band) fits(wide - 0.3, t - 1.55, 0.95, 0.22)
    else if (kind === C.deck) fits(Math.min(wide - 1.3, 2.4), t - 0.85, 0.08, 0.24, 1.15)
    else if (kind === C.oriel) fits(Math.min(wide - 0.75, 2.2), t - 1.3, 0.85, 0.1, 0.95)
    else fits(0, 0, 0, 0.1)
    return items[items.length - 1]
  }
  const ends = (i: number, m: number) => (i === 0 && f.start.free && !f.start.cover ? 1 : 0) + (i === m - 1 && f.end.free && !f.end.cover ? 2 : 0)
  /** A whole storey; `pick` says what stands in each bay. */
  const storey = (s: number, pick: (i: number, n: number) => [number, Parameters<typeof cell>[4]?], extra = 0) => {
    const g = grid(s)
    // The foot of a turret hangs before the storey under it, where that is the corner itself.
    if (!g.n || (s === from - 1 && f.start.cover >= long)) { add(C.blank, long / 2, long, Y(s), up, 0.1, 0.1, 0, 0.1, 0, extra); return }
    if (g.a > 0.001) add(C.blank, g.a / 2, g.a, Y(s), up, 0.1, 0.1, 0, 0.1, 0, extra)
    if (g.b > 0.001) add(C.blank, long - g.b / 2, g.b, Y(s), up, 0.1, 0.1, 0, 0.1, 0, extra)
    for (let i = 0; i < g.n; i++) { const [kind, more = {}] = pick(i, g.n); cell(kind, s, g.a + g.w * (i + 0.5), g.w, { ...more, extra: extra + (more.extra ?? 0) + (s === storeys - 1 ? 4 : 0) }) }
  }
  /** What runs along the whole front, round its corners and into its turrets. */
  const along = (kind_: number, y: number, size = 3.2, a = y > Y(from) - 0.6 ? f.start.cover : 0, b = y > Y(from) - 0.6 ? f.end.cover : 0, joins = true) => {
    const x0 = a > 0 ? a - 0.35 : 0, x1 = long - (b > 0 ? b - 0.35 : 0), m = Math.max(1, Math.round((x1 - x0) / size)), v = (x1 - x0) / m
    if (v < 0.05) return
    const kind = f.raised && (kind_ === C.cornice || kind_ === C.eaves) ? C.string : kind_
    for (let i = 0; i < m; i++) add(kind, x0 + v * (i + 0.5), v, y, kind === C.mansard ? 5 : 1, Math.min(1.1, v * 0.4), 1.35, i === 0 && !a && joins ? f.start.mitre : 0, i === m - 1 && !b && joins ? f.end.mitre : 0, 0, (i === 0 && (f.start.free || a > 0 || !joins)) || (i === m - 1 && (f.end.free || b > 0 || !joins)) ? EXTRA.closed : 0)
  }
  /** Pillars between the bays, u by u. At the ends of the front they stand just inside it. */
  const pillars = (kind: number, y: number, high: number, wide: number, take: (i: number) => boolean = () => true) => {
    if (n < 1 || w < 2.3 || high < 2) return
    const half = wide / 2 + 0.15
    for (let i = 0; i <= n; i++) {
      if (!take(i) || (i === 0 && (first.a > 0 || !f.start.free && f.start.mitre < 0)) || (i === n && (first.b > 0 || !f.end.free && f.end.mitre < 0))) continue
      add(kind, Math.min(Math.max(at(i), half), long - half), half * 2, y, high, wide)
    }
  }
  /** Things hung on the wall in the middle of a bay. */
  const hang = (kind: number, i: number, y: number, openW: number, openH = 1, sill = 0, reach = 0) => { if (i >= 0 && i < n && w > 2.3) add(kind, at(i + 0.5), w, y, up, openW, openH, sill, 0, reach) }
  const middle = n % 2 ? [mid] : [mid - 0.5, mid + 0.5], isMiddle = (i: number) => middle.includes(i)
  /** The edge of a flat roof: balusters, with urns or points of stone on some of their posts, or a roof of slate behind them. */
  const parapet = (y: number, crown: 'urns' | 'points' | 'slate' | 'none') => {
    if (!f.flat || f.raised) return
    along(C.balus, y, 2.9)
    if (crown === 'slate') {
      const a = f.start.cover ? f.start.cover + 0.6 : f.start.free ? 0.3 : 5.4, b = f.end.cover ? f.end.cover + 0.6 : f.end.free ? 0.3 : 5.4
      if (long - a - b > 8) { along(C.mansard, y - 0.3, Math.max(w, 2.9), a + 0.35, b + 0.35, false); return }
      crown = 'urns'
    }
    const kind = crown === 'urns' ? C.urn : crown === 'points' ? C.pinnacle : -1
    if (kind < 0 || f.lettered || long < 5) return
    const posts = items.filter((i) => i.kind === C.balus && Math.abs(i.y - y) < 0.01), every = posts.length > 8 ? 3 : 2
    posts.forEach((q, i) => { if (i % every === 0 || i === posts.length - 1) add(kind, i === posts.length - 1 && i % every ? q.u + q.wide / 2 - 0.4 : q.u - q.wide / 2 + (i ? 0 : 0.4), 0.7, y + 1.0, 1) })
  }
  const topped = p.base + p.mid

  const RUST = EXTRA.rust, last = storeys - 1
  /** The base: large blocks of stone with plain windows, the storey under the middle with arches. */
  const base = (arches: boolean, lower: (i: number, m: number) => boolean = () => false) => {
    for (let s = 0; s < p.base; s++) storey(s, (i, m) => (s === p.base - 1 && lower(i, m) ? [C.stone, { less: 0.85, k: 0.95 }] : [arches && s === p.base - 1 ? C.arched : C.stone, { less: 0.3 }]), RUST)
    along(C.string, Y(p.base))
  }

  if (order === 'palace') {
    base(throw_(3) < 0.6)
    const columns = grand && n >= 3 && p.tiers[0] >= 2 && throw_(5) < 0.62, wing = n >= 6 ? 1 : 0
    let s = p.base
    p.tiers.forEach((count, t) => {
      const lastTier = t === p.tiers.length - 1, less = lastTier ? 0.98 : 0.36
      for (let j = 0; j < count; j++, s++) {
        const here = j === count - 1 ? less : 0.12, kind = j === 0 && count > 1 ? C.noble : j === count - 1 ? (throw_(7) < 0.3 && here < 0.9 ? C.arched : C.stone) : j % 2 ? C.ringed : C.stone
        storey(s, () => [kind, { less: here }], j === count - 1 && lastTier ? EXTRA.under : 0)
        if (j === 0 && count > 1 && t === 0) for (let i = 0; i < n; i++) if (grand ? i % 2 === Math.round(mid) % 2 : isMiddle(i)) { const c = items.find((q) => q.y === Y(s) && q.kind === C.noble && Math.abs(q.u - at(i + 0.5)) < 0.01); if (c && w - c.openW > 1.25) hang(C.tribune, i, c.y, c.openW, c.openH, c.sill, 0.82) }
      }
      const y = Y(s - count), high = count * up, inner = (i: number) => i > wing && i < n - wing
      if (columns && t === 0) pillars(C.column, y, high - (lastTier ? 0 : 0.34), 0.8, inner)
      pillars(C.pilaster, y, high - (lastTier ? 0.98 : 0.34), 0.62, columns && t === 0 ? (i) => !inner(i) : undefined)
      if (!lastTier) along(C.string, Y(s))
    })
    along(C.cornice, Y(topped))
    for (; s <= last; s++) {
      const kind = throw_(11) < 0.45 ? C.arched : throw_(11) < 0.7 && s === last ? C.gallery : C.stone
      storey(s, () => [kind, { less: s === last ? 0.36 : 0.1, k: 0.92, raise: s === topped ? 0.2 : 0 }], s === topped ? 0 : 0)
      if (grand && kind === C.stone && s === last) for (let i = 0; i < n; i++) if (w > 2.6) hang(C.garland, i, Y(s), Math.min(f.wide * 0.8, w - 1.2), 0.58)
    }
    if (p.top) { pillars(C.pier, Y(topped) + 0.4, p.top * up - 0.74, 0.46); along(C.string, roof) }
    parapet(roof + 0.12 + (p.top ? 0 : 0.14), throw_(13) < 0.42 && grand ? 'slate' : throw_(13) < 0.8 ? 'urns' : 'none')
    if (grand && f.flat && n >= 3) hang(C.shield, Math.round(mid), roof + 0.02, 1)
  } else if (order === 'bays') {
    // Glazed bays, one above the other, the same from both sides.
    const own = n >= 7 ? [1, n - 2, ...middle] : n >= 5 ? [1, n - 2] : n === 4 ? [0, 3] : n === 3 ? (throw_(3) < 0.5 ? [1] : [0, 2]) : n === 2 ? [0, 1] : [0], bay = new Set(w > 2.5 ? own : []), start = Math.max(p.base, 1)
    const over = (i: number, m: number) => { if (m === n) return bay.has(i); return true }
    base(false, over)
    for (let s = p.base, j = 0; s < topped; s++, j++) {
      const less = s === topped - 1 ? 0.36 : 0.1
      storey(s, (i) => (s >= start && bay.has(i) ? [C.oriel] : s < start && bay.has(i) ? [C.stone, { less: 0.95 }] : [s === start ? (grand ? C.noble : C.ringrow) : j % 3 === 2 ? C.stone : C.ringed, { less }]))
    }
    for (const c of items.filter((i) => i.kind === C.oriel && i.y < Y(start) + 0.1)) add(C.orielfoot, c.u, c.wide, c.y, 1, c.openW, 1, 0, 0, c.reach)
    for (const c of items.filter((i) => i.kind === C.oriel && i.y > Y(topped - 1) - 0.1)) add(C.orielcap, c.u, c.wide, Y(topped), 1, c.openW, 1, 0, 0, c.reach, p.top && throw_(5) < 0.6 ? EXTRA.closed : 0)
    if (p.top || p.base < start) along(C.string, p.top ? Y(topped) : Y(start) - 0.02)
    const arches = throw_(7) < 0.5
    for (let s = topped; s <= last; s++) storey(s, (i) => (bay.has(i) && s === topped ? [C.ringed, { less: 0.98 }] : [arches ? C.arched : C.stone, { less: s === last ? 1 : 0.1, k: 0.95 }]), s === last ? EXTRA.under : 0)
    for (let i = 0; i < n; i++) if (w > 2.6 && !bay.has(i) && p.top) hang(C.garland, i, Y(topped - 1) + (grand ? 0 : up), Math.min(f.wide * 0.85, w - 1.2), 0.54)
    along(f.flat || throw_(9) < 0.5 ? C.cornice : C.eaves, roof)
    parapet(roof + 0.3, throw_(13) < 0.6 ? 'urns' : 'none')
    if (f.flat && n >= 3) hang(C.shield, Math.round(mid), roof + 0.2, 1)
  } else if (order === 'office') {
    base(throw_(3) < 0.5)
    let s = p.base
    p.tiers.forEach((count, t) => {
      const y = Y(s)
      for (let j = 0; j < count; j++, s++) storey(s, () => [w < 2.6 ? C.stone : C.triple, { less: j === count - 1 ? 0.36 : 0 }], EXTRA.pillars)
      pillars(C.pier, y, count * up - 0.34, 0.72)
      if (t < p.tiers.length - 1) along(C.string, Y(s))
    })
    if (p.top) along(C.string, Y(topped))
    const open = throw_(5)
    for (; s <= last; s++) storey(s, () => [s === last ? (open < 0.65 ? C.gallery : C.arched) : open < 0.4 ? C.stone : C.triple, { less: s === last ? 1 : 0.15 }], s === last ? EXTRA.under : 0)
    if (p.top > 1) pillars(C.pier, Y(topped) + 0.3, (p.top - 1) * up - 0.3, 0.6)
    along(C.cornice, roof)
    if (throw_(7) < 0.7) parapet(roof + 0.3, throw_(7) < 0.3 ? 'points' : 'none')
    if (grand && p.top) for (let i = 1; i < n; i++) if (first.w > 3) add(C.shield, at(i), 1.6, Y(last) + 0.5, 1, 1)
  } else if (order === 'brick') {
    const bay = new Set(throw_(3) < 0.55 && w > 2.5 && p.mid > 1 ? (n >= 5 ? [1, n - 2] : n === 3 ? [1] : []) : []), start = Math.max(p.base, 1)
    base(throw_(5) < 0.5, (i, m) => bay.size > 0 && (m !== n || bay.has(i)))
    for (let s = p.base, j = 0; s < topped; s++, j++) storey(s, (i, m) => (s >= start && bay.has(i) ? [C.oriel] : s < start && bay.has(i) ? [C.stone, { less: 0.95 }] : [j === 0 ? C.noble : s === topped - 1 && throw_(7) < 0.5 ? C.arched : j % 2 ? C.ringed : C.stone, { less: s === topped - 1 ? 0.36 : 0.1, extra: ends(i, m) }]))
    for (const c of items.filter((i) => i.kind === C.oriel && i.y < Y(start) + 0.1)) add(C.orielfoot, c.u, c.wide, c.y, 1, c.openW, 1, 0, 0, c.reach)
    for (const c of items.filter((i) => i.kind === C.oriel && i.y > Y(topped - 1) - 0.1)) add(C.orielcap, c.u, c.wide, Y(topped), 1, c.openW, 1, 0, 0, c.reach, EXTRA.closed)
    pillars(C.pilaster, Y(p.base), p.mid * up - 0.34, 0.62, (i) => i === 0 || i === n || (n >= 4 && (i === 1 || i === n - 1) && !bay.size))
    if (p.top) along(C.string, Y(topped))
    for (let s = topped; s <= last; s++) storey(s, (i, m) => [bay.has(i) && s === topped ? C.ringed : s === last ? C.gallery : C.arched, { less: s === last ? 0.95 : 0.1, extra: ends(i, m) }], s === last ? EXTRA.under : 0)
    if (!p.top) along(C.string, Y(1))
    along(C.eaves, roof)
    parapet(roof + 0.32, 'points')
    if (grand && p.top && n >= 3) for (const i of [0, n - 1]) hang(C.garland, i, Y(topped), Math.min(f.wide * 0.85, w - 1.2), 0.5)
  } else {
    // Smooth walls, long windows, balconies with round ends that climb the front one above the other.
    const every = throw_(3) < 0.45 ? 3 : 0, deck = new Set(Array.from({ length: n }, (_, i) => i).filter((i) => (w > 2.7 && p.mid > 1 ? (every && n > 4 ? Math.min(i, n - 1 - i) % every === 1 : n >= 4 ? i === 0 || i === n - 1 : i === 0) : false)))
    const slim = throw_(5) < 0.4
    for (let s = 0; s < p.base; s++) storey(s, () => [w < 2.8 ? C.stone : C.triple, { less: 0.3 }], RUST)
    along(C.string, Y(p.base))
    for (let s = p.base; s < topped; s++) storey(s, (i, m) => (m === n && deck.has(i) && s >= 1 ? [C.deck, { less: 0.12 }] : [slim ? C.stone : C.band, { less: 0.12, k: 1.05 }]))
    // Thin fins stand between the balconies and the rest.
    pillars(C.pier, Y(Math.max(p.base, 0)), p.mid * up - (p.top ? 0.34 : 0.36), 0.4, (i) => i > 0 && i < n && (slim || deck.has(i) !== deck.has(i - 1)))
    if (p.top) along(C.string, Y(topped))
    for (let s = topped; s <= last; s++) storey(s, () => [throw_(7) < 0.5 ? C.stone : C.band, { less: 0.36, k: 0.9 }])
    along(C.string, roof)
    if (throw_(9) < 0.35) parapet(roof + 0.12, 'none')
  }
  return items.filter((i) => i.wide > 0.02).map((i) => clip(i, long))
}
/** Keeps a cell on its front where bays are narrow. */
function clip(i: Item, long: number): Item {
  const half = Math.min(i.wide / 2, long / 2), u = Math.min(Math.max(i.u, half), long - half)
  return half * 2 === i.wide && u === i.u ? i : { ...i, u, wide: half * 2 }
}

/** r: from its axis to its edges. turn: where it looks. y: its foot and the edge of the roof. covers: fronts, by their place in the list, and how much of which end it hides. */
export interface Tower { x: number; z: number; r: number; turn: number; block: number; from: number; to: number; storeys: number; up: number; body: number; end: number; drum: number; covers: { front: number; at: 'start' | 'end'; long: number }[] }

const wall = (f: Front) => { const l = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) || 1; return { ax: (f.x1 - f.x0) / l, az: (f.z1 - f.z0) / l, long: l } }
/** Fronts of each house in their order round it. */
function rounds(all: Front[]) {
  const starts = new Map<string, number[]>(), key = (b: number, x: number, z: number) => `${b},${Math.round(x)},${Math.round(z)}`
  all.forEach((f, i) => { const k = key(f.block, f.x0, f.z0); if (!starts.has(k)) starts.set(k, []); starts.get(k)!.push(i) })
  return (i: number) => {
    const f = all[i]
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of starts.get(key(f.block, f.x1 + a, f.z1 + b)) ?? []) if (j !== i && Math.hypot(all[j].x0 - f.x1, all[j].z0 - f.z1) < 0.3) return j
    return -1
  }
}

/** Turrets on the corners of great houses: they stand out over the pavement above the base and end over the roof. */
export function towersOf(city: Pick<City, 'blocks' | 'walls'>, styles: Style[], all = fronts(city.walls)): Tower[] {
  const out: Tower[] = [], next = rounds(all), of = new Map<number, number>()
  all.forEach((a, i) => {
    const st = styles[a.block], t = city.blocks.subarray(a.block * BLOCK.width, (a.block + 1) * BLOCK.width), floors = t[BLOCK.floors], order = st.order ?? 'none'
    if (order === 'none' || st.plain || floors < 5 || t[BLOCK.flags] >> 3) return
    const grand = (t[BLOCK.flags] & 1) === 1, r = dice(t[BLOCK.plot] * 3 + Math.round(a.x1) * 7 + Math.round(a.z1)), A = wall(a), up = t[BLOCK.up]
    if (!r.chance(grand ? 0.85 : 0.4) || A.long < 5.5) return
    // Round the corner, over the short faces that cut it off.
    const cuts: number[] = []
    let j = next(i), cut = 0
    while (j >= 0 && wall(all[j]).long < 4.4 && cuts.length < 6 && cut < 6) { cuts.push(j); cut += wall(all[j]).long; j = next(j) }
    if (j < 0 || j === i) return
    const b = all[j], B = wall(b), angle = Math.atan2(A.ax * B.az - A.az * B.ax, A.ax * B.ax + A.az * B.az)
    // Outside is at the left of the way round, so an outer corner turns right.
    if (B.long < 5.5 || angle < 0.75 || angle > 2) return
    // Where both walls would meet, and the way from there into the house.
    const over = ((b.x0 - a.x1) * B.az - (b.z0 - a.z1) * B.ax) / Math.sin(angle), vx = a.x1 + A.ax * over, vz = a.z1 + A.az * over, half = angle / 2
    let nx = A.az + B.az, nz = -A.ax - B.ax
    const l = Math.hypot(nx, nz); nx /= l; nz /= l
    const size = r.range(2.3, 2.9), points = [[a.x1, a.z1], [b.x0, b.z0], ...cuts.map((c) => [all[c].x1, all[c].z1])]
    for (let p = 0.8; p < 1.36; p += 0.05) {
      const d = size - p, e = d / Math.cos(half), x = vx - nx * e, z = vz - nz * e
      if (points.some(([u, v]) => Math.hypot(u - x, v - z) > size * 0.9 - 0.04)) continue
      const reach = Math.tan(half) * d + Math.sqrt(size * size - d * d) + 0.1, back = Math.hypot(b.x0 - vx, b.z0 - vz), c0 = reach - over, c1 = reach - back
      if (A.long - c0 < 2.6 || B.long - c1 < 2.6 || (of.get(t[BLOCK.plot]) ?? 0) > 1 || out.some((q) => Math.hypot(q.x - x, q.z - z) < 15)) return
      const from = turretFrom(order, floors - 1), foot = t[BLOCK.foot]
      const body = order === 'deco' ? C.tband : order === 'bays' || (order === 'brick' && r.chance(0.5)) ? C.tglass : C.tstone
      const end = order === 'deco' ? C.tflat : order === 'brick' || (order === 'bays' && r.chance(0.45)) ? C.spire : C.dome
      out.push({ x, z, r: size, turn: Math.atan2(-nx, nz), block: a.block, from: foot + t[BLOCK.low] + from * up, to: foot + t[BLOCK.high], storeys: floors - 1 - from, up, body, end, drum: end === C.dome && (order !== 'bays' || r.chance(0.5)) ? 1 : 0,
        covers: [{ front: i, at: 'end', long: Math.max(c0, 0.5) }, { front: j, at: 'start', long: Math.max(c1, 0.5) }, ...cuts.map((front) => ({ front, at: 'start' as const, long: 99 }))] })
      of.set(t[BLOCK.plot], (of.get(t[BLOCK.plot]) ?? 0) + 1)
      return
    }
  })
  return out
}
/** The pieces of one turret, from its foot to the point of its roof. */
export function towerItems(t: Tower): { kind: number; y: number; high: number }[] {
  const items = [{ kind: C.tfoot, y: t.from, high: 1 }], step = (t.to - t.from) / t.storeys
  for (let s = 0; s < t.storeys; s++) items.push({ kind: t.body, y: t.from + s * step, high: step })
  let y = t.to
  if (t.end !== C.tflat) { items.push({ kind: C.tring, y, high: 1 }); y += 0.44 }
  if (t.drum) { items.push({ kind: C.drum, y, high: 3.5 }); y += 3.6 }
  items.push({ kind: t.end, y, high: t.end === C.dome ? t.r * 2.35 : t.end === C.spire ? t.r * 3.9 : 9.5 })
  return items
}

/** Letters on an iron frame on a roof. y: the roof under it, wide and size: of the letters, metres, line: in the list of names. */
export interface RoofSign { x: number; y: number; z: number; turn: number; line: number; wide: number; size: number; colour: number; block: number }
/** Hotels, banks and insurers put up letters, and the one or other café and cinema. */
const PAYS = [...[0, 2, 4, 6, 10].map((i) => 7 * SIGNS_A_TRADE + i), ...[0, 1, 6].map((i) => 6 * SIGNS_A_TRADE + i), wordOf(7), wordOf(7), wordOf(11), wordOf(10)]
const TUBES = [0xff4a32, 0xfff0d8, 0x58c8ff, 0xffb347, 0x6dffb0, 0xff5f8a]
export function roofSigns(city: Pick<City, 'blocks' | 'walls'>, styles: Style[], all = fronts(city.walls), towers = towersOf(city, styles, all)): RoofSign[] {
  const out: RoofSign[] = [], used = new Map<number, number>(), best = new Map<number, Front>()
  for (const f of all) { const b = best.get(f.block); if (!b || wall(f).long > wall(b).long) best.set(f.block, f) }
  for (const [block, f] of best) {
    const t = city.blocks.subarray(block * BLOCK.width, (block + 1) * BLOCK.width), order = styles[block].order ?? 'none', W = wall(f), r = dice(t[BLOCK.plot] * 5 + 3)
    if (order === 'none' || styles[block].plain || !(t[BLOCK.flags] & 1) || t[BLOCK.flags] & 4 || t[BLOCK.flags] >> 3 || t[BLOCK.floors] < 7 || W.long < 11 || !r.chance(order === 'office' || order === 'deco' ? 0.75 : 0.25)) continue
    // What turrets leave of the edge of the roof.
    let a = 1.2, b = W.long - 1.2
    for (const q of towers) {
      const u = (q.x - f.x0) * W.ax + (q.z - f.z0) * W.az, off = Math.abs((q.x - f.x0) * W.az - (q.z - f.z0) * W.ax), wide = q.r + 1.1
      if (off < wide && u > -wide && u < W.long + wide) { if (u < W.long / 2) a = Math.max(a, u + wide); else b = Math.min(b, u - wide) }
    }
    const u = (a + b) / 2, x = f.x0 + W.ax * u - W.az * 0.6, z = f.z0 + W.az * u + W.ax * 0.6
    if (b - a < 6 || out.some((s) => Math.hypot(s.x - x, s.z - z) < 48)) continue
    // The name that was up least often so far.
    const line = PAYS.slice().sort((p, q) => (used.get(p) ?? 0) - (used.get(q) ?? 0) || ((p * 37 + t[BLOCK.plot]) % 11) - ((q * 37 + t[BLOCK.plot]) % 11))[0], long = LONG[line]
    const size = Math.min(2.7, (b - a) / long, 25 / long)
    if (size < 1.05 || !LINES[line]) continue
    used.set(line, (used.get(line) ?? 0) + 1)
    out.push({ x, y: t[BLOCK.foot] + t[BLOCK.high], z, turn: Math.atan2(-W.az, -W.ax), line, wide: long * size, size, colour: TUBES[Math.floor(r.next() * TUBES.length)], block })
  }
  return out
}
