/** The Edificio Metrópolis, built from 1907 to 1910 to plans of Jules and Raymond Février, carried out by Luis Esteve: how high its parts go over the pavement before its tower, what it is made of, where its windows and columns stand, the small pieces its tower and its two long fronts share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { dragged } from '../../cibeles/masonry'
import { glass, pierced, type Opening } from '../../jeronimos/gothic'
import { block, both, carve, carved, curl, fine, GILT, glazed, guard, moulding, own, quad, reveal, slab, type Hole } from '../../canalejas/plan'
import { strokes, write } from '../../strokes'

/** White stone that the sun has turned a little to cream, smooth, in its own shade, in the joints; wood like dark red wine, its panels; black slate, zinc; the black board, white letters, gold ones; what lies on the terraces. */
export const STONE = lit(paint([0.69, 0.655, 0.575], 'stone', { rough: 0.76 })), SHADED = lit(paint([0.47, 0.44, 0.375], 'stone', { rough: 0.84, shade: 0.25 })), JOINT = lit(paint([0.33, 0.3, 0.245], 'plain', { rough: 0.9 }))
export const WOOD = paint([0.088, 0.026, 0.018], 'plain', { rough: 0.42 }), PANEL = paint([0.058, 0.017, 0.013], 'plain', { rough: 0.48 }), SHUTTER = lit(paint([0.6, 0.585, 0.54], 'plain', { rough: 0.7 })), LOUVRE = lit(paint([0.42, 0.405, 0.365], 'plain', { rough: 0.75 }))
export const SLATE = paint([0.046, 0.049, 0.056], 'slate', { rough: 0.55 }), ZINC = paint([0.1, 0.105, 0.112], 'plain', { rough: 0.5, metal: 0.25 }), BOARD = paint([0.012, 0.012, 0.014], 'plain', { rough: 0.35 }), WHITE = lit(paint([0.86, 0.85, 0.8], 'plain', { rough: 0.6 })), GOLD = lit(paint([0.72, 0.46, 0.12], 'plain', { rough: 0.34, metal: 0.45 })), TERRACE = paint([0.33, 0.315, 0.285], 'plain', { rough: 0.95 })

/** How far its walls go down. Over the pavement: where the arches in the street spring; the ledge over them, the stone rail on it; the first windows, the ledge over those, the balconies of iron, the windows behind them; the heads of the columns, the beam on them, its teeth, the cornice; the windows of the attic, where the arches over them spring; the cornice of the tower under the dome, the low wall on it. */
export const DOWN = -0.9, SPRING = 5.35, LEDGE = [7.5, 8] as const, RAIL = [8.3, 9.25] as const, FIRST = [8.4, 12.1] as const, STRING = [13.08, 13.44] as const, BOX = [13.72, 14.8] as const, SECOND = [13.9, 16.95] as const, CAPS = [17, 17.98] as const, BEAM = 17.98, TEETH = [18.86, 19.06] as const, CORNICE = [19.5, 20.05] as const, ATTIC = [20.4, 23] as const, SPRUNG = 23.62, DRUM = [27.05, 28] as const, PARAPET = 28.72

export const deg = (a: number, r: number) => (a * Math.PI * r) / 180
/** So far from the axis of the tower: the wall in the street, the stone rail, the columns, the wall behind them, that of the attic, the low wall about the dome. */
export const OUT = { street: 7.2, order: 6.69, wall: 5.8, attic: 5.5, parapet: 5.12 }
/** Where its windows are, the pairs of columns between them, the single column at either end; where it ends, in the street and, far inside the long fronts, above. In degrees from its middle. */
export const AXES = [-90, -45, 0, 45, 90] as const, PAIRS = [-67.5, -22.5, 22.5, 67.5] as const, APART = 5.3, LAST = 107.3, EDGES = [-112.2, 110.8] as const, INTO = [-128, 126.5] as const
/** Names of the shops in the street, all of them invented. */
export const SHOPS = { tower: ['LA PERLA AZUL', 'EL PARAGUAS ROJO', 'CAFÉ DEL ALBA', 'FLORES MARGOT', 'SOMBREROS LUNA'], alcala: ['EL RELOJ DE ARENA', 'CASA VIOLETA', 'LA PLUMA VERDE', 'EL ABANICO'], gracia: ['HILOS Y BOTONES', 'EL FAROLITO', 'TÉ Y CANELA', 'LA CAMPANILLA'] } as const

/** What is made of gold, or cast in dark bronze, among what was carved. */
export const gilded = new WeakSet<object>(), cast = new WeakSet<object>()
const noted = (of: WeakSet<object>) => (s: Shape, name: Parameters<typeof carve>[1], u: number, v: number, w: number, size = 1) => { carve(s, name, u, v, w, size); of.add(carved.list[carved.list.length - 1]) }
export const gold = noted(gilded), bronze = noted(cast)

/** The frame of an opening, and a window of wood in it: two leaves under a pane across. */
export function casement(s: Shape, h: Hole, deep = 0.3, w = 0, cols = 2) {
  reveal(s, h, w, deep, STONE); glazed(s, h, w - deep, own(), cols, small ? [] : [0.74], 0.07, WOOD)
}
/** White shutters folded back against the wall at both sides of a window. */
export function shutters(s: Shape, [a, b, c, d]: Hole, w = 0, wide = 0.3) {
  for (const [p, q] of [[a - wide - 0.03, a - 0.03], [b + 0.03, b + wide + 0.03]]) { block(s, p, q, c, d, w + 0.06, SHUTTER, 'k', w); if (!small) for (let n = Math.round((d - c) / 0.3), i = 0; i < n; i++) { const v = c + 0.08 + ((d - c - 0.1) * i) / n; quad(s, p + 0.05, q - 0.05, v, v + 0.1, w + 0.064, LOUVRE) } }
}
/** Over a window: two brackets, a garland between them, a ledge on it. */
export function lintel(s: Shape, c: number, v: readonly [number, number], half = 1.1, w = 0) {
  const [a, b] = v; quad(s, c - half + 0.1, c + half - 0.1, a - 0.86, a, w + 0.05, STONE); both((e) => { curl(s, c + e * (half - 0.16), a, 0.72, 0.3, 0.2, w, STONE); if (!small) carve(s, 'drop', c + e * (half - 0.16), a - 0.5, w + 0.1, 0.24) }); carve(s, 'festoon', c, a - 0.36, w + 0.04, (half - 0.3) / 1.62)
  moulding(s, c - half - 0.14, c + half + 0.14, [[w, a - 0.02], [w + 0.2, a], [w + 0.22, a + 0.1], [w + 0.4, a + 0.15], [w + 0.46, b - 0.06], [w + 0.46, b - 0.02], [w, b]], STONE)
}
/** A small balcony of iron before a window, a wreath of gold with wings on it. */
export function balcony(s: Shape, c: number, half: number, out = 0.52, w = 0, [v0, v1]: readonly [number, number] = BOX) {
  s.box(c - half - 0.06, v0, w, c + half + 0.06, v0 + 0.14, w + out + 0.06, STONE, 'k'); both((e) => curl(s, c + e * (half - 0.12), v0, 0.34, out * 0.8, 0.16, w, STONE))
  guard(s, [[c - half, w], [c - half, w + out], [c + half, w + out], [c + half, w]], v0 + 0.14, v1 - v0 - 0.14, [], [], 0.17); gold(s, 'laureola', c, (v0 + v1) / 2 + 0.1, w + out + 0.03, 1.15); if (small) return
  both((e) => { for (let i = 0; i < 4; i++) { const x = c + e * (0.33 + i * 0.07), y = (v0 + v1) / 2 - 0.02 + i * 0.09; s.flat(e > 0 ? [[x, y - 0.14, w + out + 0.04], [x + 0.07, y + 0.02, w + out + 0.04], [x + 0.03, y + 0.16, w + out + 0.04]] : [[x, y - 0.14, w + out + 0.04], [x - 0.03, y + 0.16, w + out + 0.04], [x - 0.07, y + 0.02, w + out + 0.04]], GILT) } })
}
/** An arch in the street: half as wide as it is, its rise. */
export const arch = (c: number, r = 1.47, rise = 0.75, from = SPRING): Opening => ({ c, foot: DOWN, from, r, rise })
/** How far from its middle such an arch reaches at a height, with so much round it. */
const reach = ({ from, r, rise }: Opening, v: number, more: number) => (v <= from ? r : v >= from + rise + more ? 0 : (r + more) * Math.sqrt(Math.max(0, 1 - ((v - from) / (rise + more)) ** 2)))
/** The edge of the courses beside such an arch between two heights: down its side, then round its ring of wedges. */
function beside(h: Opening, v0: number, v1: number): Spot[] {
  const more = 0.36, top = h.from + h.rise + more, a = Math.max(v0, h.from + 1e-3), b = Math.min(v1, top), n = small ? 1 : 3, line: Spot[] = v0 <= h.from ? [[h.r, v0], [h.r, Math.min(v1, h.from)]] : []
  if (b > a) for (let i = 0; i <= n; i++) { const v = a + ((b - a) * i) / n; line.push([reach(h, v, more), v]) }
  if (v1 > top) { if (v0 < top) line.push([0, top]); else line.push([0, v0]); line.push([0, v1]) }
  return line
}
/** The wall in the street: arches in it, courses of blocks with deep joints between them, a ring of wedges round every arch with a fluted stone at its top; `key`: how high that goes, if not up to the ledge. */
export function rustic(s: Shape, a: number, b: number, arches: Opening[], top: number, low: (u: number) => number, high = 0.56, key = top) {
  const out = 0.1, foot = Math.min(...[a, b].map(low)); pierced(s, a, b, DOWN, top, arches, JOINT, 0.45, STONE)
  for (let k = 0; k <= arches.length; k++) {
    const [l, r] = [arches[k - 1], arches[k]], n = Math.max(1, Math.round((top - foot - 0.72) / high / (small ? 2 : 1))), d = (top - foot - 0.72) / n
    block(s, l ? l.c + l.r : a, r ? r.c - r.r : b, DOWN, foot + 0.7, out + 0.06, STONE, 'kb')
    for (let i = 0; i < n; i++) {
      const v0 = foot + 0.72 + i * d, v1 = v0 + d - 0.045, left: Spot[] = l ? beside(l, v0, v1).map(([x, v]) => [l.c + x, v]) : [[a, v0], [a, v1]], right: Spot[] = r ? beside(r, v0, v1).map(([x, v]) => [r.c - x, v]) : [[b, v0], [b, v1]]
      slab(s, [...right, ...left.reverse()], 0, out, STONE, false, 'k')
    }
  }
  for (const h of arches) {
    const n = small ? 7 : 11, at = (i: number, more: number): Spot => { const t = Math.PI * (1 - i / n); return [h.c + Math.cos(t) * (h.r + more), h.from + Math.sin(t) * (h.rise + more)] }
    for (let i = 0; i < n; i++) { if (i === (n - 1) / 2) continue; const g = 0.035; slab(s, [at(i + g, 0), at(i + 1 - g, 0), at(i + 1 - g, 0.42), at(i + g, 0.42)].reverse(), 0, out + 0.05, STONE, false, 'k') }
    const m = h.from + h.rise, [x, y] = key < top ? [0.15, 0.2] : [0.24, 0.34]; slab(s, [[h.c - x, m - 0.04], [h.c + x, m - 0.04], [h.c + y, key], [h.c - y, key]], 0, out + 0.26, STONE, false, 'k'); if (!small && key === top) for (const t of [-0.16, 0, 0.16]) slab(s, [[h.c + t - 0.045, m + 0.1], [h.c + t + 0.045, m + 0.1], [h.c + t * 1.3 + 0.055, top - 0.2], [h.c + t * 1.3 - 0.055, top - 0.2]], out + 0.24, out + 0.3, STONE, false, 'k')
  }
}
/** What stands in an arch: above a window of five lights under the bow, a panelled band with the name of the shop, below it panes and a door. */
export function shopfront(s: Shape, h: Opening, low: number, name: string, door = 0) {
  const back = -0.42, [a, b] = [h.c - h.r, h.c + h.r], head = { ...h, foot: 4.3 }, band = [3.3, 4.3] as const, sill = low + 0.5, wide = 1.05
  glass(s, head, back, own()); dragged(s, [[a, 4.3], ...Array.from({ length: fine(14) + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / fine(14)); return [h.c + Math.cos(t) * h.r, h.from + Math.sin(t) * h.rise] }), [b, 4.3]], [[-0.1, back], [-0.1, back + 0.1], [0, back + 0.1]], WOOD, false)
  for (const u of [-0.88, -0.36, 0.36, 0.88]) block(s, h.c + u - 0.04, h.c + u + 0.04, 4.3, h.from + h.rise * Math.sqrt(1 - (u / h.r) ** 2) - 0.02, back + 0.09, WOOD, 'ktb', back)
  // The band, with a ledge above and below, its panels, the name in gold.
  s.box(a, band[0], back, b, band[1], back + 0.3, WOOD, 'kb'); moulding(s, a, b, [[back + 0.3, band[1] - 0.16], [back + 0.38, band[1] - 0.12], [back + 0.38, band[1]], [back, band[1] + 0.01]], WOOD, 0, 0, ''); moulding(s, a, b, [[back, band[0] - 0.01], [back + 0.34, band[0]], [back + 0.34, band[0] + 0.1], [back + 0.3, band[0] + 0.14]], WOOD, 0, 0, '')
  quad(s, a + 0.16, b - 0.16, band[0] + 0.24, band[1] - 0.26, back + 0.305, PANEL); const size = Math.min(0.26, (b - a - 0.55) / strokes(name).wide); write(s, name, h.c, band[0] + 0.49 - size / 2, back + 0.31, size, size * 0.17, GOLD, 0.008)
  const d = h.c + door * (h.r - wide / 2 - 0.08)
  for (const [p, q] of [[a, d - wide / 2], [d + wide / 2, b]]) if (q - p <= 0.15) s.box(p, DOWN, back - 0.02, q, band[0], back + 0.08, WOOD, 'kb'); else { s.box(p, DOWN, back - 0.02, q, sill, back + 0.16, WOOD, 'kb'); quad(s, p + 0.1, q - 0.1, sill - 0.34, sill - 0.08, back + 0.165, PANEL); glazed(s, [p, q, sill, band[0]], back, own(), 1, small ? [] : [0.8], 0.07, WOOD) }
  glazed(s, [d - wide / 2, d + wide / 2, low + 0.02, band[0]], back - 0.12, own(), 2, small ? [] : [0.14, 0.8], 0.07, WOOD); s.box(d - wide / 2, DOWN, back - 0.14, d + wide / 2, low + 0.03, 0.06, STONE, 'kb'); reveal(s, [d - wide / 2, d + wide / 2, low, band[0]], back, 0.12, WOOD)
}
