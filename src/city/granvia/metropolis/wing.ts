/** The two long fronts of the Edificio Metrópolis, on the Gran Vía and on the Calle de Alcalá, up to their cornice: shops between two arches in the street, seven windows in each of two storeys, at either end a part whose ledges bend forward over great consoles. */
import { small } from '../../../core/small'
import { dragged, low as arc, posts } from '../../cibeles/masonry'
import { glass, type Opening } from '../../jeronimos/gothic'
import type { Shape } from '../../shape'
import { strokes, write } from '../../strokes'
import type { Spot } from '../../thing'
import { balusters } from '../../bilbao/plan'
import { along, between, block, both, carve, curl, fine, glazed, guard, IRON, moulding, own, plain, quad, reveal, run, teeth } from '../../canalejas/plan'
import { arch, balcony, BOARD, bronze, casement, CORNICE, DOWN, FIRST, gold, GOLD, JOINT, LEDGE, lintel, PANEL, rustic, SECOND, shopfront, SHOPS, STONE, STRING, TEETH, WOOD } from './plan'

/** A front: how long it is, at which end of it the tower stands, the middles of its two ends, its windows, its shops in the street, the door between them. */
export interface Wing { long: number; near: 0 | 1; ends: readonly [number, number]; axes: readonly number[]; shops: readonly [Spot, Spot]; door: 'narrow' | 'arch'; names: readonly string[] }
const seven = (from: number, gap: number) => Array.from({ length: 7 }, (_, k) => from + gap * k)
export const GRAN_VIA: Wing = { long: 30.29, near: 0, ends: [3.4, 27.6], axes: seven(6.85, 2.9), shops: [[5.95, 13.2], [17.9, 25.05]], door: 'narrow', names: SHOPS.gracia }
export const CALLE: Wing = { long: 32.13, near: 1, ends: [2.5, 28.9], axes: seven(6.4, 3.1), shops: [[5.05, 11.9], [19.5, 26.35]], door: 'arch', names: SHOPS.alcala }

/** Its ends: half as wide as their ledges bend, how far those come forward; where they stop. */
export const HALF = 1.95, DEEP = 0.62, SIDE = 2.35
const bow = (c: number, half = HALF, deep = DEEP, more = 0) => arc(c, more, half, deep, fine(10))
/** How far a ledge of these ends comes forward at a place. */
const out = (c: number, u: number) => { const r = (HALF * HALF + DEEP * DEEP) / (2 * DEEP), d = u - c; return Math.abs(d) < HALF ? DEEP - r + Math.sqrt(r * r - d * d) : 0 }
/** The line of a ledge along all of the front, round its corner at the tower, with what else comes forward in its middle. */
function edge({ long, near, ends }: Wing, back: number, middle: Spot[] = []): Spot[] {
  const line: Spot[] = [[0, 0], ...bow(ends[0]), ...middle, ...bow(ends[1]), [long, 0]]
  return near ? [...line, [long, -back]] : [[0, -back], ...line]
}
/** Courses of smooth blocks with thin deep joints. */
function courses(s: Shape, a: number, b: number, v0: number, v1: number, back = 0, side = '') {
  quad(s, a, b, v0, v1, 0.01, JOINT); const n = Math.round((v1 - v0) / 0.5 / (small ? 2 : 1)), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) block(s, a, b, v0 + i * h, v0 + (i + 1) * h - 0.05, 0.08, STONE, `k${side}`, -back)
}

export function wing(s: Shape, w: Wing, low: (u: number) => number) {
  const { long, near, ends, axes } = w, mid = axes[3]
  street(s, w, low); upstairs(s, w)
  // The ledge over the street, what one stands behind on it.
  const jog: Spot[] = w.door === 'narrow' ? [[mid - 2.05, 0], [mid - 2.05, 0.5], [mid + 2.05, 0.5], [mid + 2.05, 0]] : []
  run(s, edge(w, 0.9, jog), [[-0.66, 7.38], [0.1, 7.38], [0.14, 7.5], [0.3, 7.56], [0.34, 7.66], [0.6, 7.72], [0.64, 7.86], [0.7, 7.9], [0.7, 8], [-0.66, 8.02]], STONE, false)
  for (const c of ends) {
    const line = bow(c, 1.55, 0.38, 0.46); run(s, line, [[-0.17, 8], [0.17, 8], [0.17, 8.3], [-0.17, 8.3]], STONE, false); posts(s, line, 8.3, 0.95, STONE, small ? 0.62 : 0.27, 0.13)
    both((e) => { block(s, c + e * 1.55, c + e * 2.02, 8, 9.28, 0.68, STONE, 'b'); block(s, c + e * 1.52, c + e * 2.06, 9.28, 9.4, 0.72, STONE, 'b') })
  }
  const stone = (a: number, b: number, at: number, blocks: readonly Spot[]) => { balusters(s, a, b, 8.02, 1.1, at, STONE, blocks, 0.28, 0.14); for (const [u, h] of blocks) block(s, u - h, u + h, 8, 9.2, at + 0.2, STONE, 'kb', at - 0.2) }
  const iron = (a: number, b: number) => { guard(s, [[a, 0], [a, 0.52], [b, 0.52], [b, 0]], 8.02, 1.12, [], [], 0.18); along(a, b, 1.45, (u) => gold(s, 'laureola', u, 8.62, 0.55, 1)) }
  if (w.door === 'narrow') { stone(mid - 2.05, mid + 2.05, 0.95, [[mid - 1.8, 0.25], [mid + 1.8, 0.25]]); both((e) => block(s, mid + e * 1.55, mid + e * 2.05, 8, 9.2, 0.75, STONE, 'kb')); iron(ends[0] + 2.1, mid - 2.08); iron(mid + 2.08, ends[1] - 2.1) }
  else { const [a, b] = [axes[1] - 0.95, axes[4] + 1.35]; stone(a, b, 0.46, [[a + 0.25, 0.25], ...[1, 2, 3].map((k): Spot => [(axes[k] + axes[k + 1]) / 2, 0.42]), [b - 0.25, 0.25]]); iron(ends[0] + 2.1, a - 0.03); iron(b + 0.03, ends[1] - 2.1) }
  // The cornice, which bends forward over both ends, and the stone rail on it.
  const h = CORNICE; run(s, edge(w, 2.2), [[0, 18.42], [0.08, 18.44], [0.1, 18.6], [0.04, 18.64], [0.04, TEETH[0] - 0.04], [0.08, TEETH[0]], [0.08, TEETH[1]], [0.2, TEETH[1] + 0.04], [0.22, TEETH[1] + 0.12], [0.16, TEETH[1] + 0.14], [0.16, h[0]], [0.6, h[0]], [0.61, h[0] + 0.24], [0.66, h[0] + 0.28], [0.78, h[1] - 0.08], [0.78, h[1]], [-0.9, h[1]]], STONE, false)
  for (const [a, b] of [[0, ends[0] - HALF], [ends[0] + HALF, ends[1] - HALF], [ends[1] + HALF, long]]) teeth(s, a, b, TEETH[0] + 0.01, TEETH[1], 0.05, 0.17, 0.17, STONE)
  along(0.1, long - 0.1, 0.5, (u) => { const d = Math.max(out(ends[0], u), out(ends[1], u)); block(s, u - 0.1, u + 0.1, h[0] - 0.2, h[0], d + 0.56, STONE, 'kt', d + 0.1); if (!small) block(s, u - 0.08, u + 0.08, h[0] - 0.32, h[0] - 0.2, d + 0.32, STONE, 'kt', d + 0.1) }, 1.4)
  const top = h[1], rail = (a: number, b: number, blocks: readonly Spot[]) => { balusters(s, a, b, top, 1, 0.36, STONE, blocks, 0.28, 0.14); for (const [u, k] of blocks) { block(s, u - k, u + k, top, top + 1, 0.56, STONE, 'kb'); block(s, u - k - 0.04, u + k + 0.04, top + 0.92, top + 1.04, 0.6, STONE, 'kb'); quad(s, u - k, u + k, top, top + 1, 0.2, STONE) } }
  const gaps = axes.slice(1).map((x, i): Spot => [(x + axes[i]) / 2, 0.55]); rail(ends[0] + HALF, ends[1] - HALF, [[ends[0] + HALF + 0.3, 0.3], ...gaps, [ends[1] - HALF - 0.3, 0.3]])
  rail(0, ends[0] - HALF, [[(ends[0] - HALF) / 2, (ends[0] - HALF) / 2]]); rail(ends[1] + HALF, long, [[(ends[1] + HALF + long) / 2, (long - ends[1] - HALF) / 2]])
  for (const c of ends) posts(s, bow(c, HALF - 0.1, DEEP - 0.1, 0.42), top, 1, STONE, small ? 0.62 : 0.27, 0.13)
  if (!near) courses(s, 0, ends[0] - 1.3, 8.3, 18.4, 2.2, 'r'); else courses(s, ends[1] + 1.3, long, 8.3, 18.4, 2.2, 'l')
}

/** The street: an arch at either end, the shops, the door. */
function street(s: Shape, w: Wing, low: (u: number) => number) {
  const { long, ends, shops, axes } = w, mid = axes[3], top = LEDGE[0] - 0.08, zones: readonly Spot[] = [[0, ends[0] + SIDE], [ends[1] - SIDE, long]]
  zones.forEach(([a, b], i) => {
    const c = ends[i], h = arch(c, 1.42, 0.8, 5.35); rustic(s, a, b, [h], top, low); shopfront(s, h, low(c), w.names[i * 3], i ? -1 : 1)
    both((e) => { const u = c + e * 2; curl(s, u, top, 3.9, 0.72, 0.56, 0.08, STONE); block(s, u - 0.34, u + 0.34, top - 0.22, top + 0.02, 0.9, STONE); carve(s, 'lionhead', u, top - 0.56, 0.74, 0.44); carve(s, 'drop', u, top - 0.95, 0.62, 0.72); if (!small) carve(s, 'hojas', u, 3.66, 0.14, 0.4) }); carve(s, 'cartouche', c, 6.84, 0.34, 0.52)
  })
  shops.forEach(([a, b], i) => {
    const [l, r] = i ? [mid + 2.2, ends[1] - SIDE] : [ends[0] + SIDE, mid - 2.2]; plain(s, l, r, DOWN, 8, [[a, b, DOWN, 6.3]], STONE); range(s, [a, b], low((a + b) / 2), w.names[i + 1]); along(l + 0.1, r - 0.1, 0.56, (u) => curl(s, u, top, 0.5, 0.5, 0.2, 0, STONE)); moulding(s, a - 0.14, b + 0.14, [[0, 6.34], [0.08, 6.36], [0.12, 6.5], [0.06, 6.54], [0, 6.56]], STONE)
  })
  const a = mid - 2.2, b = mid + 2.2, foot = low(mid); if (w.door === 'narrow') narrow(s, a, b, mid, foot, top, low); else grand(s, a, b, mid, top, foot, low)
}
/** Shop windows under lights of their own: three bays between dark posts, a door in the middle one. */
function range(s: Shape, [a, b]: Spot, low: number, name: string) {
  const back = -0.34, n = 3, wide = (b - a) / n; reveal(s, [a, b, DOWN, 6.3], 0, 0.34, STONE)
  for (let i = 0; i <= n; i++) { const u = a + i * wide, k = i % n ? 0.13 : 0.08; block(s, Math.max(u - k, a), Math.min(u + k, b), DOWN, 6.3, -0.06, WOOD, 'ktb', back) }
  s.box(a, 3.36, back, b, 4.3, -0.12, WOOD, 'klrb'); moulding(s, a, b, [[-0.12, 4.1], [-0.02, 4.16], [-0.02, 4.3], [back, 4.32]], WOOD, 0, 0, ''); moulding(s, a, b, [[back, 3.35], [-0.06, 3.36], [-0.06, 3.46], [-0.12, 3.5]], WOOD, 0, 0, ''); s.box(a, 2.62, back, b, 3.36, -0.16, BOARD, 'klrt')
  const size = Math.min(0.3, (wide - 0.6) / strokes(name).wide); write(s, name, a + wide * 1.5, 2.99 - size / 2, -0.15, size, size * 0.17, GOLD, 0.01)
  for (let i = 0; i < n; i++) {
    const [p, q] = [a + i * wide + (i ? 0.13 : 0.08), a + (i + 1) * wide - (i === n - 1 ? 0.08 : 0.13)], c = (p + q) / 2, sill = low + 0.45
    glazed(s, [p, q, 4.3, 6.3], back, own(), small ? 2 : 4, small ? [] : [0.82], 0.07, WOOD); quad(s, p + 0.14, q - 0.14, 3.62, 3.98, -0.115, PANEL); if (i !== 1) gold(s, 'laureola', c, 2.99, -0.15, 0.62)
    const d = i === 1 ? 0.56 : 0; for (const [x, y] of d ? [[p, c - d], [c + d, q]] : [[p, q]]) { s.box(x, DOWN, back, y, sill, -0.14, WOOD, 'kb'); quad(s, x + 0.1, y - 0.1, sill - 0.32, sill - 0.07, -0.135, PANEL); glazed(s, [x, y, sill, 2.62], back, own(), 1, [], 0.06, WOOD) }
    if (d) { glazed(s, [c - d, c + d, low + 0.02, 2.62], back - 0.06, own(), 2, small ? [] : [0.12], 0.07, WOOD); s.box(c - d, DOWN, back - 0.1, c + d, low + 0.03, 0.02, STONE, 'kb') }
  }
}
/** The door on the Gran Vía: narrow, over it a panel with leaves and a small window, at both sides of that the corbels of a balcony. */
function narrow(s: Shape, a: number, b: number, c: number, foot: number, top: number, low: (u: number) => number) {
  const h: Opening = { c, foot: DOWN, from: 2.9, r: 0.84, rise: 0.16 }; rustic(s, a, b, [h], top, low, 0.56, 3.52); glazed(s, [c - 0.84, c + 0.84, foot, 3.06], -0.36, own(), 2, small ? [] : [0.3, 0.78], 0.09, WOOD); s.box(c - 0.84, DOWN, -0.4, c + 0.84, foot + 0.03, 0.12, STONE, 'kb')
  block(s, c - 0.95, c + 0.95, 3.5, 4.86, 0.17, STONE); carve(s, 'flora', c, 4.2, 0.17, 0.52); moulding(s, c - 1.05, c + 1.05, [[0.1, 4.84], [0.26, 4.88], [0.3, 5], [0.1, 5.04]], STONE)
  for (const e of [-1, 1]) block(s, c + e * 0.52, c + e * 0.72, 5.02, 6.02, 0.22, STONE, 'kb'); block(s, c - 0.72, c + 0.72, 6.02, 6.2, 0.22, STONE); block(s, c - 0.52, c + 0.52, 5.02, 6.02, 0.12, STONE); glazed(s, [c - 0.52, c + 0.52, 5.02, 6.02], 0.13, own(), 2, [], 0.05, WOOD)
  if (!small) for (let i = -3; i <= 3; i++) block(s, c + i * 0.27 - 0.11, c + i * 0.27 + 0.11, 6.28, 6.95, 0.26, STONE, 'k')
  both((e) => { curl(s, c + e * 1.62, top, 1.75, 1.02, 0.78, 0.08, STONE); if (!small) for (const d of [-0.24, 0, 0.24]) curl(s, c + e * 1.62 + d, top - 0.04, 1.5, 1.07, 0.12, 0.08, STONE); carve(s, 'hojas', c + e * 1.62, 5.6, 0.3, 0.5) })
}
/** The door on the Calle de Alcalá: an arch with the number of the house, two leaves of iron and glass with gilt flowers, a mask at the foot of each, an oval in the light over them. */
function grand(s: Shape, a: number, b: number, c: number, top: number, foot: number, low: (u: number) => number) {
  const h = arch(c, 1.6, 1.12, 4.35), back = -0.42, beam = 3.72; rustic(s, a, b, [h], top, low); glass(s, { ...h, foot: beam }, back, own()); s.box(c - 1.6, DOWN, -0.5, c + 1.6, foot + 0.03, 0.14, STONE, 'kb')
  s.box(c - 1.6, beam - 0.14, back, c + 1.6, beam + 0.22, back + 0.24, WOOD, 'klr'); for (const y of [beam - 0.1, beam + 0.15]) s.box(c - 1.6, y, back, c + 1.6, y + 0.04, back + 0.27, GOLD, 'klr'); gold(s, 'cartouche', c, beam + 0.08, back + 0.3, 0.3)
  const ring = (rx: number, ry: number): Spot[] => Array.from({ length: fine(28) + 1 }, (_, i): Spot => { const t = Math.PI * (1.5 - (2 * i) / fine(28)); return [c + Math.cos(t) * rx, 4.52 + Math.sin(t) * ry] })
  dragged(s, ring(0.84, 0.5), [[-0.04, back], [-0.04, back + 0.1], [0.04, back + 0.1], [0.04, back]], IRON, false); dragged(s, ring(0.5, 0.28), [[0, back], [0, back + 0.08], [0.06, back + 0.08], [0.06, back]], GOLD, false); s.flat(ring(0.5, 0.28).slice(1).reverse().map(([u, v]) => [u, v, back + 0.05]), BOARD); both((e) => gold(s, 'scrolls', c + e * 1.18, 4.14, back + 0.05, 0.3)); write(s, '39', c, 5.1, back + 0.02, 0.24, 0.035, GOLD, 0.01)
  // Two leaves between narrow lights.
  const bar = (u: number, v0: number, v1: number, t = 0.03) => s.box(u - t, v0, back, u + t, v1, back + 0.09, IRON, 'ktb'); glazed(s, [c - 1.6, c + 1.6, foot + 0.02, beam - 0.14], back, own(), 2, [], 0.09, IRON)
  both((e) => { bar(c + e * 1.06, foot, beam - 0.14, 0.06); bar(c + e * 1.55, foot, beam - 0.14, 0.05); along(0.14, 1, small ? 0.44 : 0.2, (d) => bar(c + e * d, foot + 0.9, beam - 0.14, 0.014)); along(1.14, 1.5, 0.18, (d) => bar(c + e * d, foot + 0.5, beam - 0.14, 0.012)); block(s, c + e * 0.1, c + e * 1, foot + 0.05, foot + 0.72, back + 0.07, IRON, 'kb', back); bronze(s, 'festoon', c + e * 0.55, foot + 0.4, back + 0.07, 0.24); bronze(s, 'lionhead', c + e * 0.55, foot + 0.86, back + 0.07, 0.24); gold(s, 'laureola', c + e * 0.55, foot + 1.9, back + 0.09, 0.5); gold(s, 'laureola', c + e * 0.55, foot + 3.05, back + 0.09, 0.4) })
  both((e) => { curl(s, c + e * 1.98, top, 1.5, 0.52, 0.36, 0.1, STONE); carve(s, 'lionhead', c + e * 1.98, top - 0.3, 0.56, 0.3) }); carve(s, 'escut', c, 6.72, 0.36, 0.7); if (!small) both((e) => carve(s, 'drop', c + e * 0.72, 7.1, 0.12, 0.55))
}

/** The two storeys: seven windows each with a garland or a small balcony, a wide one at either end. */
function upstairs(s: Shape, { long, near, ends, axes }: Wing) {
  const wide = 1.05, first = axes.map((x) => between(x, 0.68, 8.05, FIRST[1])), second = axes.map((x) => between(x, 0.68, ...SECOND)), big = ends.flatMap((c) => [between(c, wide, 8.4, 12.15), between(c, wide, 13.7, 17.15)])
  plain(s, 0, long, 7.95, CORNICE[0], [...first, ...second, ...big], STONE)
  for (const h of first) { const c = (h[0] + h[1]) / 2; casement(s, h, 0.36); both((e) => block(s, c + e * 0.68, c + e * 0.82, 8.05, FIRST[1] + 0.14, 0.05, STONE, 'kb')); lintel(s, c, STRING, 1.26); balcony(s, c, 1) }
  for (const h of second) {
    const c = (h[0] + h[1]) / 2; casement(s, h, 0.36); both((e) => block(s, c + e * 0.68, c + e * 0.84, 13.44, SECOND[1], 0.07, STONE, 'kb'))
    moulding(s, c - 0.95, c + 0.95, [[0, SECOND[1]], [0.08, SECOND[1] + 0.02], [0.08, 17.2], [0.14, 17.25], [0.14, 17.42], [0.06, 17.46], [0.06, 17.7], [0.2, 17.78], [0.27, 17.9], [0.27, 17.98], [0, 18]], STONE)
  }
  // Between them: a great console with a shield that hangs under it, flowers and ribbons below.
  for (const u of axes.slice(1).map((x, i) => (x + axes[i]) / 2)) {
    curl(s, u, CORNICE[0] - 0.02, 1.25, 0.5, 0.36, 0.03, STONE); carve(s, 'cartela', u, 17.5, 0.04, 0.66); if (!small) { carve(s, 'posy', u, 16.72, 0.04, 0.3); both((e) => carve(s, 'drop', u + e * 0.3, 16.5, 0.03, 0.56)) } carve(s, 'drop', u, 16.5, 0.04, 0.78)
  }
  ends.forEach((c, i) => {
    for (const [v0, v1] of [[8.4, 12.15], [13.7, 17.15]]) { casement(s, [c - wide, c + wide, v0, v1], 0.36, 0, 4); both((e) => block(s, c + e * wide, c + e * (wide + 0.17), v0 - 0.3, v1 + 0.17, 0.1, STONE, 'kb')); block(s, c - wide, c + wide, v1, v1 + 0.17, 0.1, STONE, 'klr') }
    const inner = i ? [c - 1.9, c - 1.3] : [c + 1.3, c + 1.9]; courses(s, inner[0], inner[1], 8.3, 18.4); if (i !== near) courses(s, ...(i ? [c + 1.3, long] : [0, c - 1.3]) as Spot, 8.3, 18.4)
    // The balcony in the middle, on a garland between brackets.
    const line = bow(c, 1.72, 0.5); run(s, line, [[-0.48, 13.04], [0.08, 13.06], [0.12, 13.2], [0.28, 13.26], [0.32, 13.42], [0.38, 13.46], [0.38, 13.6], [-0.48, 13.62]], STONE, false); guard(s, bow(c, 1.6, 0.46, 0.18), 13.6, 1.14, [], [], 0.18); gold(s, 'laureola', c, 14.2, 0.68, 1.3)
    carve(s, 'festoon', c, 12.7, 0.1, 0.56); both((e) => { curl(s, c + e * 1.24, 13.06, 0.86, 0.34, 0.26, 0.08, STONE); carve(s, 'drop', c + e * 1.24, 12.3, 0.12, 0.4) })
    // Over the upper window flowers under the cornice, a shield with ribbons at either side.
    carve(s, 'flora', c, 18.02, 0.14, 0.78); both((e) => { carve(s, 'cartela', c + e * 1.62, 17.3, 0.1, 0.62); carve(s, 'drop', c + e * 1.62, 16.5, 0.1, 0.72); curl(s, c + e * 1.62, CORNICE[0], 1, 0.62, 0.3, 0.06, STONE); if (!small) carve(s, 'drop', c + e * 1.62, 11.2, 0.1, 0.72) })
  })
}
