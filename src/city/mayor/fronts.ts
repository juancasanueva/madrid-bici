/** What the fronts of the Plaza Mayor are made of over their arcades, in the pieces of modules.ts, and the shops under them. */
import { dice } from '../../core/dice'
import type { Style } from '../layout'
import { C } from '../modules'
import type { Front } from '../walls'
import { OPENING, TALL, TALLER } from './windows'
import { bays, DEEP, half, HIGH, LOW, on, OPEN, reach, SIDES, UP, type Bay, type Way } from './places'

/** One piece: u metres to the right along the front to its middle, y over the pavement; `own` tells it from the others. */
export interface Item { kind: number; u: number; wide: number; y: number; high: number; openW: number; openH: number; sill: number; depth: number; reach: number; own: number }

/** So many of a hundred windows have their white shutters closed. */
const SHUT = 0.68
/** The shaders let the blind of a window down by its own number (see facade.ts): this one all the way, this one not at all. */
const own = (r: ReturnType<typeof dice>) => (Math.floor(r.next() * 13) + (r.chance(SHUT) ? 0.992 : 0.1 + r.next() * 0.3)) / 13.7

/** Three floors of windows over the bays that begin at `from` and end at `to`; the bays of the front may be given, else they are as wide as usual. */
function floors(list: Pick<Bay, 'u0' | 'u1' | 'make' | 'house' | 'middle'>[], seed: number): Item[] {
  const out: Item[] = [], r = dice(seed)
  for (const b of list) {
    const wide = b.u1 - b.u0, two = b.make === 'great' ? 2 : 1, w = wide / two
    for (let i = 0; i < two; i++) {
      const u = b.u0 + w * (i + 0.5), at = (kind: number, s: number, reach: number): Item => ({ kind, u, wide: w, y: LOW + s * UP, high: UP, openW: Math.min(OPENING, w - 0.9), openH: (b.house === 'panaderia' ? TALLER : TALL)[s], sill: 0.1, depth: 0.28, reach, own: own(r) })
      for (let s = 0; s < 3; s++) {
        // The great arches reach up to the second floor; in the middle of the Panadería hang the arms of the king.
        if (two === 2 && s === 0) continue
        if (b.house === 'panaderia' && b.middle && s) { out.push({ ...at(C.blank, s, 0), openW: 0.1, openH: 0.1, sill: 0 }); continue }
        const runs = s === 0 || b.house === 'panaderia' || (b.house && s === 1)
        out.push(at(runs ? C.ringrow : C.ringed, s, s === 0 ? 0.62 : 0.5))
        if (s) out.push({ ...at(C.belt, s, 0), y: LOW + s * UP - 0.12, high: 0.4, openW: 1, openH: 1, sill: 0, depth: 0 })
      }
      out.push({ ...at(C.crown, 0, 0), y: HIGH, high: 1, openW: 1, openH: 1, sill: 0, depth: 0 })
    }
  }
  return out
}

/** The side of the square a wall belongs to, how far along it the wall begins and ends, and how far before its front (or behind it) it stands. */
export function sideOf(f: Pick<Front, 'x0' | 'z0' | 'x1' | 'z1'>): { side: number; from: number; to: number; w: number } | null {
  for (let side = 0; side < 4; side++) {
    // Walls run from right to left as seen from outside, those to the streets behind the other way.
    const [b, wb] = on(side, f.x0, f.z0), [a, wa] = on(side, f.x1, f.z1), w = (wa + wb) / 2
    if (Math.abs(wa - wb) < 0.3 && ((Math.abs(w) < 0.3 && b > a) || (Math.abs(w + DEEP) < 0.8 && a > b))) return { side, from: Math.min(a, b), to: Math.max(a, b), w }
  }
  return null
}

/** The pieces of one wall of the houses round the square, `u` from its left end. On the walls to the streets behind the windows go on in the same way. */
export function compose(f: Front, ways: Way[]): Item[] {
  const at = sideOf(f), long = Math.hypot(f.x1 - f.x0, f.z1 - f.z0)
  if (at && at.w > -1) return floors(bays(at.side, ways).filter((b) => (b.u0 + b.u1) / 2 > at.from && (b.u0 + b.u1) / 2 < at.to), at.side * 7 + Math.round(at.from) + 40).map((i) => ({ ...i, u: i.u - at.from }))
  const blank = (y: number, high: number): Item => ({ kind: C.blank, u: long / 2, wide: long, y, high, openW: 0.1, openH: 0.1, sill: 0, depth: 0.1, reach: 0, own: 0.5 })
  // Below is an arch, see arcades.ts, or nothing but wall.
  const way = at && ways.some(([side, u]) => side === at.side && u > at.from && u < at.to), n = Math.max(1, Math.round(long / 3.3)), under = way ? [] : [blank(0, LOW)]
  return [...under, ...(long / n < 2 ? [blank(LOW, HIGH - LOW)] : floors(Array.from({ length: n }, (_, i) => ({ u0: (long * i) / n, u1: (long * (i + 1)) / n, make: 'lintel' as const })), Math.round(f.x0 * 3 + f.z0)))]
}

/** The middle of every bay of the arcades before which the tables of the bars may stand, one after the other: not in the ways, and not before the two great houses. */
export function arcades(ways: Way[]) {
  return SIDES.flatMap((s, k) => bays(k, ways).filter((b) => b.make !== 'great' && !b.house).map((b) => { const [x, z] = s.at((b.u0 + b.u1) / 2, 0); return { x, z, nx: -Math.sin(s.turn), nz: Math.cos(s.turn) } }))
}

/** How high the wall of the shops is, over the pavement: up to where the vault begins. */
export const SHOPS = 4.7
/** Cream walls, shop fronts of painted wood. */
export const INSIDE: Style = { manner: 'old', way: 'none', order: 'none', wall: 0xeedcae, layer: 4, trim: 0xb9b2a5, frame: 0x2f4a3a, slats: 0x3f5b48, bay: 3.1, wide: 1.2, seed: 0.41 }
/** The granite at each side of a way out, metres. */
export const JAMB = 0.4
/** The ways out of the arcade behind a side, from edge to edge of their granite, from left to right; two beside each other are one. */
export function gaps(side: number, ways: Way[]): [number, number][] {
  const out: [number, number][] = []
  for (const [, u, wide] of ways.filter(([k]) => k === side).sort((a, b) => a[1] - b[1])) {
    const a = u - half(wide) - JAMB, b = u + half(wide) + JAMB, last = out[out.length - 1]
    if (last && a < last[1]) last[1] = Math.max(last[1], b)
    else out.push([a, b])
  }
  return out
}
/** The back walls of the arcades between the ways out, each from right to left as walls run. */
export function shopFronts(ways: Way[]): { x0: number; z0: number; x1: number; z1: number }[] {
  return SIDES.flatMap((s, k) => {
    const [from, to] = reach(k, -OPEN), cuts = gaps(k, ways), starts = [from, ...cuts.map((c) => c[1])], ends = [...cuts.map((c) => c[0]), to]
    return starts.map((a, i) => { const [x1, z1] = s.at(a, -OPEN), [x0, z0] = s.at(ends[i], -OPEN); return { x0, z0, x1, z1 } })
  })
}
