/** The Casa de Allende, built from 1916 to 1920 to plans of Leonardo Rucabado: how high its parts go over the pavement, what it is made of, the pieces that come back on all its fronts. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { framed } from '../../oriente/opera/plan'
import { paint, type Paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { facet } from '../../wound'
import { TOWER } from '../places'
import { block, both, carve, coin, curl, fine, glazed, ionic, moulding, own, quad, run, shells, slab, teeth, type Hole } from '../plan'

/** Yellow-white limestone, smooth, in blocks, in its own shade; red brick with pale joints, the two tones of what is set on end over an opening; grey painted wood; the dark wood of the gallery; slate and white painted zinc. */
export const STONE = lit(paint([0.56, 0.51, 0.41], 'stone', { rough: 0.8 })), EVEN = lit(paint([0.535, 0.487, 0.39], 'blocks', { rough: 0.84 })), SHADED = lit(paint([0.38, 0.342, 0.267], 'stone', { rough: 0.88, shade: 0.3 })), BRICK = lit(paint([0.245, 0.13, 0.1], 'brick', { rough: 0.88 })), EDGE = lit(paint([0.27, 0.142, 0.108], 'plain', { rough: 0.88 })), DEEP = lit(paint([0.19, 0.1, 0.08], 'plain', { rough: 0.9 }))
export const SASH = lit(paint([0.365, 0.37, 0.34], 'plain', { rough: 0.55 })), WHITE = lit(paint([0.63, 0.625, 0.59], 'plain', { rough: 0.6 })), TIMBER = lit(paint([0.064, 0.036, 0.024], 'plain', { rough: 0.72 })), DARKER = lit(paint([0.04, 0.022, 0.015], 'plain', { rough: 0.8 })), LIMED = lit(paint([0.47, 0.44, 0.37], 'plain', { rough: 0.9 }))
export const SLATE = paint([0.082, 0.088, 0.098], 'slate', { rough: 0.66 }), ZINC = lit(paint([0.55, 0.565, 0.575], 'plain', { rough: 0.55, metal: 0.1 })), ROOFING = paint([0.33, 0.17, 0.11], 'tile', { rough: 0.85 })
/** Glazed tiles about the round windows of the tower. */
export const AZURE = paint([0.055, 0.115, 0.3], 'plain', { rough: 0.2 }), SKY = paint([0.16, 0.3, 0.4], 'plain', { rough: 0.2 }), TEAL = paint([0.035, 0.15, 0.115], 'plain', { rough: 0.2 }), OCHRE = paint([0.5, 0.25, 0.055], 'plain', { rough: 0.22 }), ENAMEL = paint([0.68, 0.68, 0.64], 'plain', { rough: 0.2 })

/** The granite foot; the heads of the shops; the low storey over them; the capitals and the frieze over that; the long balcony, its rail; the tall columns; the second balcony; the third storey, its ledge. */
export const PLINTH = 1.35, HEAD = 3.95, LOWER = [4.75, 6.5] as const, CAPS = [6.85, 7.08] as const, SLAB = [7.75, 8.05] as const, RAIL = 1.06, FOOTED = 9.1, NECK = 15.05, SECOND = [15.6, 15.9] as const, THIRD = [16.1, 18.2] as const, TOP = [18.95, 19.3] as const
/** The tower: its brick storey, the string under the round windows, where their arches spring, the tiles, the brackets, the cornice. */
export const DRUM = [20, 21.8] as const, STRING = [25.05, 25.3] as const, SPRING = 27.5, ARCH = 0.76, TILED = 29.45, CORNICE = [30.55, 31.2] as const
/** How far both balconies stand out. */
export const OUT = 0.88
/** So many degrees round the tower, along its wall; the axes of its windows, how far its wall is seen from the street. */
export const deg = (a: number) => (a * Math.PI * TOWER.r) / 180, AXIS = 1.63, WING = deg(66)
/** On the Carrera de San Jerónimo: the bay at the far end with its two columns, the axes of the windows in the brick, where that begins, the wooden gallery. */
export const FAR = { c: 2.55, columns: [0.5, 4.6], to: 5.35 }, AXES = [7, 10.4, 13.8], GALLERY = { from: 6, to: 14.9, floor: 18.62, rail: 19.72, head: 21.85, out: 1.05 }
/** The narrow front on the square: the middle of its window, of the door, where its cornice lies. */
export const BAY = { c: 2.2, door: 2.2, eaves: 22.15, top: 24.4 }
/** The names over its shops; nobody has such a shop on the square. */
export const SHOPS = ['LA CAMPANA', 'EL BARQUILLO', 'SOMBREROS PARDO', 'LA MADROÑA', 'EL CARACOL', 'PLUMAS Y LACRE'] as const

/** Where the shells lie in the brick, staggered: not on windows, frames and medallions. */
const scattered = (u0: number, u1: number, v0: number, v1: number, du: number, dv: number, out: readonly Hole[]): Spot[] => { const list: Spot[] = []; for (let j = 0, v = v0; v <= v1; j++, v += dv) for (let u = u0 + (j % 2 ? du / 2 : 0); u <= u1; u += du) if (!out.some(([a, b, c, d]) => u > a - 0.17 && u < b + 0.17 && v > c - 0.17 && v < d + 0.17)) list.push([u, v]); return list }
const SIDE = scattered(5.62, 16.6, 9.45, 15.3, 0.56, 0.62, [...AXES.flatMap((c): Hole[] => [[c - 0.95, c + 0.95, 8, 11.6], [c - 1.02, c + 1.02, 11.1, 15.25]]), [8.55, 12.25, 8, 13.8], [8.95, 11.85, 13.6, 16.3]])
const AROUND = scattered(-deg(64), deg(64), 19.95, 24.9, 0.62, 0.6, [[-1.25, 1.25, 19, 23.9], ...[-1, 1].flatMap((e): Hole[] => [[e * AXIS - 0.95, e * AXIS + 0.95, 19, 22.9], [e * 2.62 - 0.3, e * 2.62 + 0.3, 19, 21.1]]), ...[-72, -36, 0, 36, 72].map((a): Hole => [deg(a) - 0.52, deg(a) + 0.52, 23.9, 25.1]), ...[-54, -18, 18, 54].map((a): Hole => [deg(a) - 0.4, deg(a) + 0.4, 23.2, 25.1])])
export const shellsOf = (where: 'side' | 'drum') => (where === 'side' ? SIDE : AROUND)

/** A ledge that comes forward in steps, as it lies on all fronts: its lower and upper edge, how far out. */
export const ledge = (s: Shape, u0: number, u1: number, [v0, v1]: readonly [number, number], out: number, what: Paint = STONE, ends = 'lr', w = 0) => { const h = v1 - v0; moulding(s, u0, u1, [[w, v0 - 0.02], [w + out * 0.45, v0], [w + out * 0.5, v0 + h * 0.25], [w + out * 0.86, v0 + h * 0.34], [w + out * 0.88, v0 + h * 0.62], [w + out, v0 + h * 0.76], [w + out, v1 - 0.02], [w, v1]], what, 0, 0, ends) }
/** The same along a line on the plan. */
export const rim = (s: Shape, line: Spot[], [v0, v1]: readonly [number, number], out: number, what: Paint = STONE, closed = false) => { const h = v1 - v0; run(s, line, [[-0.05, v0 - 0.02], [out * 0.45, v0], [out * 0.5, v0 + h * 0.25], [out * 0.86, v0 + h * 0.34], [out, v0 + h * 0.76], [out, v1 - 0.02], [-0.05, v1]], what, closed) }

/** A tall column on a pedestal with the mask of a lion, the beam over it comes forward with it. */
export function order(s: Shape, u: number) {
  pedestal(s, u, 0.42, SLAB[1], FOOTED, OUT + 0.02); carve(s, 'lionhead', u, (SLAB[1] + FOOTED) / 2, OUT + 0.02, 0.36)
  ionic(s, u, 0.44, FOOTED, NECK, 0.34, STONE); block(s, u - 0.44, u + 0.44, NECK, SECOND[0], OUT - 0.02, STONE); block(s, u - 0.49, u + 0.49, NECK + 0.2, NECK + 0.28, OUT + 0.03, STONE)
  if (!small) for (const d of [-0.16, 0, 0.16]) block(s, u + d - 0.05, u + d + 0.05, NECK + 0.32, SECOND[0] - 0.04, OUT + 0.02, SHADED)
}
export function pedestal(s: Shape, u: number, half: number, v0: number, v1: number, out: number, what: Paint = STONE) { block(s, u - half - 0.05, u + half + 0.05, v0, v0 + 0.16, out + 0.05, what); block(s, u - half, u + half, v0 + 0.16, v1 - 0.14, out, what, 'ktb'); block(s, u - half - 0.06, u + half + 0.06, v1 - 0.14, v1, out + 0.06, what) }
/** The frieze under the long balcony: three upright grooves and a flower by turns. */
export function frieze(s: Shape, u0: number, u1: number, [v0, v1]: readonly [number, number], w = 0.1, gap = 0.86) {
  quad(s, u0, u1, v0, v1, w, STONE); const n = Math.max(1, Math.round((u1 - u0) / gap)), d = (u1 - u0) / n, m = (v0 + v1) / 2
  for (let i = 0; i <= n; i++) { const u = u0 + i * d; if (i < n) { coin(s, u + d / 2, m, w + 0.04, 0.17, STONE, fine(12)); if (!small) coin(s, u + d / 2, m, w + 0.07, 0.08, SHADED, 8) } if (i && i < n) { block(s, u - 0.15, u + 0.15, v0, v1, w + 0.06, STONE, 'kb'); if (!small) for (const x of [-0.07, 0.03]) block(s, u + x, u + x + 0.04, v0 + 0.08, v1 - 0.06, w + 0.064, SHADED) } }
}
/** Garlands in a low band over windows. */
export const garlands = (s: Shape, u0: number, u1: number, v: number, w: number, size = 1.25) => { const n = Math.max(1, Math.round((u1 - u0) / (0.4 * size))); for (let i = 0; i < n; i++) carve(s, 'frieze', u0 + ((i + 0.5) * (u1 - u0)) / n, v, w, (u1 - u0) / n / 0.4) }

/** A bay of grey painted wood before two storeys, three sides of panes, scrolls in the bands between them. */
export function oriel(s: Shape, c: number, half: number, out = 0.4, cut = 0.36) {
  const line: Spot[] = [[c - half, 0.02], [c - half + cut, out], [c + half - cut, out], [c + half, 0.02]], v0 = SLAB[1], bands = [[10.85, 11.32], [13.78, 14.3]] as const, rows = [[v0 + 0.5, 10.75], [12.02, 13.7]] as const
  line.slice(0, 3).forEach((p, i) => facet(s, p, line[i + 1], (l) => {
    for (const [a, b] of [[v0, rows[0][0]], [rows[0][1], rows[1][0]], [rows[1][1], 14.72]] as const) quad(s, 0, l, a, b, 0, SASH)
    rows.forEach(([a, b], j) => { const h: Hole = [0.05, l - 0.05, a, b]; glazed(s, h, -0.03, own(), i === 1 ? 2 : 1, small ? [] : j ? [0.68] : [0.24, 0.74], 0.045, SASH); quad(s, 0, 0.05, a, b, 0, SASH); quad(s, l - 0.05, l, a, b, 0, SASH) })
    if (small) return; const many = i === 1 ? Math.max(1, Math.round(l / 0.55)) : 1
    for (const [a, b] of bands) for (let k = 0; k < many; k++) { const u = ((k + 0.5) * l) / many; carve(s, 'frieze', u, (a + b) / 2, 0, Math.min(l / many / 0.44, 1.35)) }
    for (const [a, b] of [[v0 + 0.1, v0 + 0.42], [11.72, 11.96]]) block(s, 0.07, l - 0.07, a, b, 0.025, SASH)
  }))
  for (const [v, w] of [[v0 + 0.46, 0.04], [10.78, 0.05], [11.58, 0.13], [13.74, 0.05], [14.6, 0.16]]) run(s, line, [[-0.02, v - 0.1], [w * 0.5, v - 0.07], [w, v - 0.01], [w, v + 0.03], [-0.02, v + 0.06]], SASH, false)
  for (const [u, w] of line) s.lathe([[0.055, v0 + 0.5], [0.035, v0 + 0.72], [0.05, 9.7], [0.035, 9.8], [0.035, 10.6], [0.06, 10.76]], fine(6), SASH, u, w).lathe([[0.05, 12.02], [0.032, 12.2], [0.032, 13.5], [0.055, 13.72]], fine(6), SASH, u, w)
  slab(s, [...line].map(([u, w]): Spot => [u, w]), 14.66, 14.7, SASH, false, 'fk')
}
/** A flat frame of stone about a window in the brick, its corners stepped out at the head and down its sides; a little crown with a shell on it. */
export function eared(s: Shape, c: number, half: number, v0: number, v1: number, crown = true) {
  framed(s, [c - half, c + half, v0, v1], 0, 0.24, 0.11, STONE); both((e) => { block(s, c + e * (half + 0.24), c + e * (half + 0.42), v1 - 0.42, v1 + 0.24, 0.11, STONE); block(s, c + e * (half + 0.24), c + e * (half + 0.38), v0, v0 + 0.55, 0.11, STONE); if (!small) block(s, c + e * (half + 0.02), c + e * (half + 0.09), v0, v1 + 0.08, 0.15, STONE, 'kb') })
  block(s, c - half - 0.52, c + half + 0.52, v1 + 0.24, v1 + 0.36, 0.2, STONE); if (!crown) return
  coin(s, c, v1 + 0.5, 0.1, 0.34, STONE, fine(14)); both((e) => curl(s, c + e * 0.42, v1 + 0.62, 0.34, 0.14, 0.14, 0, STONE)); shells(s, [[c, v1 + 0.52]], 0.2, STONE)
}
/** Brackets in pairs under a cornice, small blocks between. */
export function brackets(s: Shape, list: readonly number[], v: number, high: number, out: number, wide: number) { for (const u of list) { curl(s, u, v, high, out, wide, 0, STONE); block(s, u - wide / 2 - 0.04, u + wide / 2 + 0.04, v - 0.07, v, out + 0.05, STONE) } }
export { teeth }
