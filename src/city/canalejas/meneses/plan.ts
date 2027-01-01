/** The Edificio Meneses, built from 1914 to 1915 to plans of José María Mendoza Ussía and José de Aragón for the widow of a financier of that name: how high its parts go over the pavement, what it is made of, what comes back on its two fronts and its corner. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { glazed } from '../../oriente/opera/plan'
import { paint, type Shape } from '../../shape'
import { arc, slab } from '../../espana/mould'
import { CORNER, BEND } from '../places'
import { along, block, both, coin, fine, forge, LEAD, own, shelf, tendril } from '../plan'

/** Stone painted the colour of cream, smooth, in its own shade, in the grooves between blocks; dark granite in the street; iron painted dark grey; the brown of its volutes and garlands; slate. */
export const WHITE = lit(paint([0.655, 0.608, 0.497], 'stone', { rough: 0.74 })), SHADED = lit(paint([0.43, 0.395, 0.315], 'stone', { rough: 0.84, shade: 0.25 })), GROOVE = lit(paint([0.3, 0.27, 0.21], 'plain', { rough: 0.9 }))
export const GREY = lit(paint([0.18, 0.173, 0.159], 'stone', { rough: 0.72 })), SEAM = lit(paint([0.095, 0.094, 0.09], 'plain', { rough: 0.9 })), CAST = paint([0.082, 0.084, 0.083], 'plain', { rough: 0.48, metal: 0.35 }), RUST = lit(paint([0.095, 0.045, 0.032], 'plain', { rough: 0.62 })), SLATE = paint([0.06, 0.063, 0.07], 'slate', { rough: 0.62 })

/** The heads of the piers in the street; the frieze and the ledge over them; the balustrade on it; the tall columns; the beam under the arched windows; the ledge over them; the attic; the beam, the cornice, the parapet. */
export const CAPS = [6.5, 7.05] as const, SLAB = [7.55, 8.15] as const, RAIL = 9.2, NECK = 18, LINTEL = [15.25, 15.7] as const, SPRING = 17.1, LEDGE = [18.35, 18.75] as const, ATTIC = [19, 21] as const, BEAM = [21.3, 21.55] as const, CORNICE = [21.98, 22.4] as const, PARAPET = 23.9
/** Half as wide as the windows between the columns; how far the two of the attic stand from the middle of a bay, half as wide. */
export const HALF = 0.84, PAIR = 0.52, LIGHT = 0.36
/** A front: where it begins and ends (a little way inside the round corner), its columns, its windows, the pier of blocks beside the corner; in the street its piers and what is between them. */
export interface Row { a: number; b: number; columns: readonly number[]; axes: readonly number[]; pier: readonly [number, number]; piers: readonly (readonly [number, number])[] }
const move = (d: number, list: number[]) => list.map((u) => u - d), pairs = (d: number, list: [number, number][]) => list.map(([a, b]) => [a - d, b - d] as const)
export const SQUARE: Row = { a: -BEND, b: BEND + 0.32, columns: move(BEND, [0.45, 3.15, 5.85]), axes: move(BEND, [1.8, 4.5, 7.2]), pier: [8.35 - BEND, BEND + 0.02], piers: pairs(BEND, [[0, 0.62], [2.5, 3.5], [5.35, 6.2], [8.15, 9.17]]) }
export const STREET: Row = { a: -0.85, b: 6.52, columns: [2.9, 5.75], axes: [1.55, 4.3], pier: [-0.5, 0.42], piers: [[-0.85, 0.5], [2.4, 3.3], [5.25, 6.52]] }
/** The corner: where its round wall ends, and so far on that its ledges run out in those of the fronts; how far to either side its columns stand, in degrees; half of its window. */
export const ROUND = [-2.69, 3.25] as const, ON = [-3.25, 4.2] as const, LEAN = 33.5, TALL = 1.2, FAR = -0.2
export const deg = (a: number) => (a * Math.PI * CORNER.r) / 180
/** How far the columns of the temple stand from its middle. */
export const RING = 2.45
/** The names over its shops; nobody has such a shop on the square. */
export const SHOPS = ['PAPEL DE SEDA', 'EL CATALEJO', 'GUANTES Y CINTAS', 'LA BRÚJULA', 'EL DEDAL', 'FLOR DE AZAHAR'] as const

/** A smooth column, half in the wall, on a round foot; with the head of this house if told: rolls of brown metal that hang over a white bell, with tassels under them. */
export function pole(s: Shape, u: number, w: number, v0: number, v1: number, r: number, head = true, free = false) {
  const top = head ? v1 - r * 2.35 : v1, n = fine(free ? 20 : 16), seen = free ? [0, 1] as const : [0.4, 1.1] as const
  block(s, u - r * 1.35, u + r * 1.35, v0, v0 + 0.1, w + r * 1.35, WHITE, 'kb'); s.lathe([[r * 1.32, v0 + 0.1], [r * 1.36, v0 + 0.17], [r * 1.26, v0 + 0.24], [r * 1.1, v0 + 0.28], [r * 1.14, v0 + 0.33], [r * 1.02, v0 + 0.38]], n, WHITE, u, w, 1, seen).lathe([[r, v0 + 0.38], [r, v0 + (top - v0) * 0.4], [r * 0.95, v0 + (top - v0) * 0.72], [r * 0.87, top]], n, WHITE, u, w, 1, seen)
  if (!head) { s.lathe([[r * 0.87, top - 0.22], [r * 1.02, top - 0.17], [r * 0.9, top - 0.1], [r * 1.1, top]], n, WHITE, u, w, 1, seen); return }
  s.lathe([[r * 0.87, top], [r * 1.06, top + 0.04], [r * 1.06, top + 0.09], [r * 0.9, top + 0.12], [r * 0.9, top + r * 0.8], [r * 1.1, top + r], [r * 1.1, top + r * 1.25], [r * 0.95, top + r * 1.35], [r * 1.1, v1 - r * 0.3]], n, WHITE, u, w, 1, seen)
  const R = r * 0.62, c = top + r * 1.3, out = w + r * 1.12; both((e) => {
    const m = u + e * r * 1.38; slab(s, arc(R, 0, Math.PI, fine(14)).slice(0, -1).map(([x, y]): [number, number] => [m + x, c + y]).reverse(), w - r * 0.3, out, RUST); tendril(s, m, c, out + 0.012, R * 0.8, e > 0 ? Math.PI * 0.6 : Math.PI * 0.4, e * 1.4, GROOVE, 0.018)
    forge(s, 'drop', u + e * r * 0.92, top - 0.02, w + r * 0.42, r * 0.9)
  })
  block(s, u - r * 1.4, u + r * 1.4, v1 - r * 0.45, v1 - r * 0.22, out, RUST, 'kt'); block(s, u - r * 1.55, u + r * 1.55, v1 - r * 0.22, v1, out + 0.06, WHITE)
}

/** One storey of iron and glass: a wide pane between two narrow ones with bars before them; over them a band of roses and little posts; `rail`: a railing before its lower part. */
export function ironwork(s: Shape, c: number, half: number, v0: number, v1: number, w: number, { rail = 0, head = 0.5, shield = false } = {}) {
  const k = half * 0.5, top = v1 - head, m = (half + k) / 2, rose = Math.min(head * 0.34, (half - k) * 0.4); glazed(s, [c - half, c + half, v0, v1], w, own(), 1, [], 0.05, CAST)
  for (const [a, b, o] of [[v1 - 0.09, v1, 0.13], [top, top + 0.07, 0.11], ...(rail ? [[v0, v0 + 0.07, 0.11], [v0 + rail - 0.05, v0 + rail, 0.13]] : [])]) block(s, c - half, c + half, a, b, w + o, CAST, 'klr', w)
  both((e) => {
    block(s, c + e * k - 0.035, c + e * k + 0.035, v0, v1, w + 0.1, CAST, 'ktb', w); tendril(s, c + e * m, (top + v1) / 2, w + 0.08, rose, e > 0 ? 0 : Math.PI, e * 1.5, CAST, 0.03); tendril(s, c + e * m, (top + v1) / 2, w + 0.085, rose * 0.55, e > 0 ? Math.PI : 0, e * 1, CAST, 0.035)
    if (!small) for (const d of [-0.06, 0, 0.06]) block(s, c + e * m + d - 0.011, c + e * m + d + 0.011, v0 + rail, top, w + 0.075, CAST, 'ktb', w + 0.05); block(s, c + e * m - 0.1, c + e * m + 0.1, top - 0.34, top - 0.1, w + 0.1, CAST, 'k', w); block(s, c + e * m - 0.1, c + e * m + 0.1, v0 + rail + 0.05, v0 + rail + 0.2, w + 0.09, CAST, 'k', w)
    if (rail) { tendril(s, c + e * m, v0 + rail * 0.58, w + 0.1, (half - k) * 0.36, Math.PI / 2, e * 1.5, CAST, 0.028); block(s, c + e * m - 0.14, c + e * m + 0.14, v0 + 0.07, v0 + 0.16, w + 0.1, CAST, 'k', w) }
  })
  along(c - k, c + k, 0.11, (u) => block(s, u - 0.014, u + 0.014, top + 0.07, v1 - 0.09, w + 0.09, CAST, 'ktb', w + 0.05)); if (rail) { along(c - k, c + k, 0.12, (u) => block(s, u - 0.012, u + 0.012, v0 + 0.07, v0 + rail - 0.05, w + 0.1, CAST, 'ktb', w + 0.07)); for (const e of [-0.5, 0.5]) coin(s, c + e * k, v0 + rail * 0.55, w + 0.105, 0.075, CAST, 8) }
  if (shield) forge(s, 'cartouche', c, top + 0.05, w + 0.13, half * 0.4)
}
/** The sheet of lead on a ledge that comes out so far from w. */
export const lead = (s: Shape, a: number, b: number, v: number, w: number, out: number, from = w) => s.flat([[a, v + 0.006, from], [a, v - 0.013, w + out - 0.006], [b, v - 0.013, w + out - 0.006], [b, v + 0.006, from]], LEAD)
/** The iron beam between two storeys. */
export const belt = (s: Shape, c: number, half: number, v0: number, v1: number, w: number) => shelf(s, c - half, c + half, [v0, v1], 0.2, CAST, '', w)
