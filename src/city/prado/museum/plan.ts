/** The Prado Museum, built from 1785 on: where its fronts run, how high its storeys go, and the pieces all of them are made of. Its corners are those of the street map, checked against the picture from the air; its measures were read from photographs. */
import { small } from '../../../core/small'
import { opened, own } from '../../espana/houses/plan'
import { slab } from '../../espana/mould'
import { lit } from '../../mayor/arcades'
import type { Figure } from '../../oriente/figures'
import { grille, moulding, pane, plain, reveal } from '../../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../../shape'
import { band } from '../../strokes'
import type { Spot } from '../../thing'
import { Carver, dragged, shutters } from '../../cibeles/masonry'
import { by, MUSEUM } from '../places'

/** What all heights are counted from: the pavement before the portico. The same as FOOT in tools/city/marks.py. */
export const FOOT = -6
/** The great floor; the band over its windows from and to; the frieze under the cornice, the edge of the cornice, the edge of the roof over the small storey on top. */
export const FLOOR = 6.95, BAND = 11.65, UPPER = 12.76, FRIEZE = 14.85, EAVES = 17.4, ATTIC = 19.2
/** In the axes of the museum, u along its front from north to south and w out of it: the two blocks with their fronts and backs, the galleries between them, the portico. */
export const SOUTH = { u0: 55.7, u1: 100.3, w0: -43.1, w1: 2.1 }, NORTH = { u0: -101.1, u1: -56.2, w0: -42.7, w1: 2.1 }
export const GALLERY = { front: -9.7, top: -12.6, back: -26 }, PORTICO = { half: 9.1, front: -1.2, wall: -5.8 }
/** The brick wings behind the galleries, the round end between them. */
export const WINGS = { back: -58.8, north: [-58.2, -17.2], south: [16.9, 57.4], high: 15.6 } as const, APSE = { w: -45.8, r: 10 }
/** Which way a wall looks, in quarter turns: to the promenade, the south, the hill, the north. */
export const WEST = 0, SOUTHWARD = 1, EAST = 2, NORTHWARD = 3
/** From here on a wall is built whose left end, as one looks at it, lies at that place in the museum's axes. */
export const on = (s: Shape, u: number, w: number, way = WEST, up = 0) => { const [x, z] = by(u, w); return s.stand(x, FOOT + up, z, MUSEUM.turn - (way * Math.PI) / 2) }

export const STONE = lit(paint([0.365, 0.365, 0.355], 'blocks', { rough: 0.8 })), SMOOTH = lit(paint([0.4, 0.398, 0.382], 'stone', { rough: 0.78 })), SHADED = lit(paint([0.34, 0.338, 0.324], 'stone', { rough: 0.8, shade: 0.34 })), PALE = lit(paint([0.6, 0.555, 0.48], 'stone', { rough: 0.74 }))
export const BRICK = lit(paint([0.36, 0.135, 0.082], 'brick', { rough: 0.85 })), TABLET = lit(paint([0.33, 0.25, 0.19], 'stone', { rough: 0.9 })), JOINT = lit(paint([0.19, 0.188, 0.18], 'stone', { rough: 0.85, shade: 0.35 }))
export const ZINC = paint([0.27, 0.295, 0.32], 'plain', { rough: 0.5, metal: 0.25 }), SEAM = paint([0.2, 0.22, 0.24], 'plain', { rough: 0.5, metal: 0.25 }), LEAD = paint([0.24, 0.25, 0.26], 'plain', { rough: 0.6, metal: 0.15 }), PANES = paint([0.36, 0.46, 0.42], 'plain', { rough: 0.28, metal: 0.1 })
export const IRON = paint([0.045, 0.049, 0.053], 'plain', { rough: 0.5, metal: 0.35 }), BLACK = paint([0.012, 0.013, 0.015], 'plain', { rough: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 }), SASH = paint([0.4, 0.42, 0.41], 'plain', { rough: 0.55 }), WOOD = paint([0.17, 0.062, 0.022], 'plain', { rough: 0.45 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export type Form = readonly (readonly [number, number])[]

/** So many things side by side along a wall, `gap` metres from each to the next or a little less. */
export const along = (u0: number, u1: number, gap: number, put: (u: number, i: number) => void, thin = 2) => { const n = Math.max(1, Math.round((u1 - u0) / (small ? gap * thin : gap))); for (let i = 0; i < n; i++) put(u0 + ((i + 0.5) * (u1 - u0)) / n, i) }

const LEDGE: Form = [[0, FRIEZE], [0.1, FRIEZE], [0.1, FRIEZE + 0.28], [0.16, FRIEZE + 0.33], [0.21, FRIEZE + 0.5], [0.06, FRIEZE + 0.55], [0.06, 16.55], [0.15, 16.6], [0.24, 16.76], [1.1, 16.82], [1.12, 17.02], [1.2, 17.08], [1.36, 17.28], [1.38, EAVES], [0, EAVES + 0.06]]
const SCROLL: Spot[] = small ? [[0.05, 15.44], [0.3, 15.5], [0.42, 16.5], [0.05, 16.5]] : [[0.05, 15.42], [0.2, 15.42], [0.33, 15.52], [0.37, 15.68], [0.33, 15.9], [0.3, 16.14], [0.42, 16.5], [0.05, 16.5]]
/** The great cornice that goes round the whole house: consoles with grooves before a frieze, square blocks on them, the ledge on top. */
export function cornice(s: Shape, u0: number, u1: number, l = 0, r = 0, ends = '') {
  moulding(s, u0, u1, LEDGE, SMOOTH, l, r, ends)
  along(u0 + 0.1, u1 - 0.1, 0.9, (u) => {
    slab(s, SCROLL, u - 0.18, u + 0.18, SMOOTH, true); s.box(u - 0.23, 16.5, 0.05, u + 0.23, 16.83, 0.98, SMOOTH, 'kt')
    if (!small) for (const d of [-0.075, 0.075]) for (let i = 2; i < 6; i++) { const [[w0, v0], [w1, v1]] = [SCROLL[i], SCROLL[i + 1]]; s.flat([[u + d - 0.022, v0, w0 + 0.006], [u + d + 0.022, v0, w0 + 0.006], [u + d + 0.022, v1, w1 + 0.006], [u + d - 0.022, v1, w1 + 0.006]], JOINT) }
  }, 1.6)
}
/** Small blocks in a row under a ledge. */
export const teeth = (s: Shape, u0: number, u1: number, v0: number, v1: number, w0: number, w1: number, gap = 0.24, what = SMOOTH) => { if (!small) along(u0, u1, gap, (u) => s.box(u - gap * 0.31, v0, w0, u + gap * 0.31, v1, w1, what, 'kt')) }

/** Bars of iron before an opening, some crossways. */
export function barred(s: Shape, [a, b, c, d]: number[], w: number, gap = 0.15, cross: number[] = [0.03, 0.33, 0.66, 0.97]) {
  along(a, b, gap, (u) => s.box(u - 0.013, c, w - 0.013, u + 0.013, d, w + 0.013, IRON, 'ktb')); for (const q of small ? [0.5] : cross) { const v = c + (d - c) * q; s.box(a, v - 0.02, w - 0.02, b, v + 0.02, w + 0.022, IRON, 'klr') }
}
/** A railing of cast iron: bars between two rails, a row of rings above and of lozenges below. */
export function cast(s: Shape, u0: number, u1: number, v: number, w: number, high = 0.95) {
  if (small) return grille(s, u0, u1, v, v + high, w, 0.2)
  for (const [y, t] of [[0.05, 0.03], [0.24, 0.018], [high - 0.15, 0.018], [high, 0.035]]) s.box(u0, v + y - t / 2, w - 0.022, u1, v + y + t / 2, w + 0.022, IRON, 'lr')
  for (const u of [u0, u1]) s.box(u - 0.025, v, w - 0.025, u + 0.025, v + high + 0.05, w + 0.025, IRON, 'b')
  const n = Math.max(2, Math.round((u1 - u0) / 0.15)), step = (u1 - u0) / n, y = v + high - 0.075
  for (let i = 0; i < n; i++) {
    const c = u0 + step * (i + 0.5); if (i) s.box(c - step / 2 - 0.009, v + 0.24, w - 0.009, c - step / 2 + 0.009, v + high - 0.15, w + 0.009, IRON, 'ktb')
    s.tube(Array.from({ length: 7 }, (_, k): P3 => { const a = (k / 6) * Math.PI * 2; return [c + Math.cos(a) * 0.05, y + Math.sin(a) * 0.055, w] }), 0.009, IRON, 3); for (const e of [-1, 1]) s.bar([c - e * step * 0.5, v + 0.06, w], [c + e * step * 0.5, v + 0.23, w], 0.014, 0.014, IRON, [0, 0, 1])
  }
}

/** One of the great windows: a frame of stone with a strip and a small console on either side, a cornice on them, a slab with an iron railing before it. shut: its shutters are closed. */
export function noble(s: Shape, c: number, seed: number, shut = false, balcony = true) {
  const hole = [c - 0.78, c + 0.78, FLOOR, 11.15], deep = 0.3
  if (shut) { reveal(s, hole, 0, deep, SMOOTH); shutters(s, [hole[0], hole[1], FLOOR, 9.85], -deep + 0.04); shutters(s, [hole[0], hole[1], 9.95, hole[3]], -deep + 0.04); s.box(hole[0], 9.83, -deep, hole[1], 9.97, -deep + 0.1, SASH, 'klr').box(hole[0], FLOOR, -deep, hole[1], hole[3], -deep + 0.005, DARK, 'klrtb') }
  else { opened(s, hole, deep, seed, SMOOTH, SASH, 2, [0.69]); if (!small) for (const e of [-1, 1]) s.box(c + e * 0.78 - 0.03, FLOOR + 0.04, -0.02, c + e * 0.78 + 0.03, 9.8, 0.36, SASH, 'k') }
  dragged(s, [[c - 0.78, FLOOR], [c - 0.78, 11.15], [c + 0.78, 11.15], [c + 0.78, FLOOR]], small ? [[0, 0], [0, 0.1], [0.3, 0.12], [0.3, 0]] : [[0, 0], [0, 0.07], [0.12, 0.075], [0.13, 0.1], [0.24, 0.105], [0.26, 0.15], [0.31, 0.15], [0.32, 0]], SMOOTH, false)
  for (const e of [-1, 1]) { const u = c + e * 1.3; s.box(u - 0.16, FLOOR, 0, u + 0.16, 11.62, 0.12, SMOOTH, 'ktb').box(u - 0.2, 11.62, 0, u + 0.2, 12, 0.34, SMOOTH, 'k'); if (!small) s.box(u - 0.15, 11.42, 0, u + 0.15, 11.62, 0.22, SMOOTH, 'k') }
  s.box(c - 1.48, 11.47, 0, c + 1.48, 12, 0.09, SMOOTH, 'k'); moulding(s, c - 1.56, c + 1.56, [[0, 12], [0.32, 12], [0.34, 12.12], [0.44, 12.16], [0.46, 12.3], [0.54, 12.4], [0.54, 12.46], [0, 12.54]], SMOOTH, 0.5, 0.5, 'lr')
  if (!balcony) return
  s.box(c - 1.78, FLOOR - 0.62, 0, c + 1.78, FLOOR - 0.3, 0.6, SMOOTH, 'k').box(c - 1.92, FLOOR - 0.3, 0, c + 1.92, FLOOR - 0.02, 0.78, SMOOTH, 'k')
  cast(s, c - 1.5, c + 1.5, FLOOR, 0.66); for (const e of [-1, 1]) s.box(c + e * 1.5 - 0.02, FLOOR + 0.9, 0, c + e * 1.5 + 0.02, FLOOR + 0.95, 0.66, IRON, 'k').box(c + e * 1.5 - 0.02, FLOOR + 0.04, 0, c + e * 1.5 + 0.02, FLOOR + 0.08, 0.66, IRON, 'k')
}
/** A barred window below: tall ones on a sill with two blocks, or, where the ground lies high, wide low ones. */
export const TALL = [-0.7, 0.7, 1.95, 4.7], WIDE = [-1, 1, 4, 5.1]
export function lower(s: Shape, c: number, seed: number, tall: boolean) {
  const [a, b, v0, v1] = tall ? TALL : WIDE, hole = [c + a, c + b, v0, v1], half = b + 0.32
  reveal(s, hole, 0, 0.32, SMOOTH); pane(s, hole, -0.32, seed); barred(s, hole, -0.1, 0.14, tall ? undefined : [0.05, 0.95]); if (!small) s.box(c - 0.04, v0, -0.32, c + 0.04, v1, -0.26, SASH, 'ktb')
  dragged(s, [[c + a, v0], [c + a, v1], [c + b, v1], [c + b, v0]], [[0, 0], [0, 0.08], [0.17, 0.085], [0.18, 0.12], [0.32, 0.12], [0.32, 0]], SMOOTH, false)
  if (!tall) return void s.box(c - half, v0 - 0.28, 0, c + half, v0, 0.12, SMOOTH, 'k')
  moulding(s, c - half - 0.06, c + half + 0.06, [[0, v1 + 0.3], [0.16, v1 + 0.34], [0.2, v1 + 0.44], [0.3, v1 + 0.48], [0.32, v1 + 0.62], [0, v1 + 0.66]], SMOOTH, 0.5, 0.5, 'lr'); s.box(c - half - 0.08, v0 - 0.2, 0, c + half + 0.08, v0, 0.26, SMOOTH, 'k'); for (const e of [-1, 1]) s.box(c + e * (half - 0.2) - 0.2, v0 - 0.58, 0, c + e * (half - 0.2) + 0.2, v0 - 0.2, 0.2, SMOOTH, 'k')
}

/** A side of one of the two blocks: how long, how what stands out grows at its ends, where its windows are, where the ground lies at its lowest, whether those below are tall ones; seed: a number of its own; pipes: where rain comes down. */
export interface Side { long: number; l: number; r: number; windows: number[]; ground: number; tall: boolean; seed: number; pipes?: number[] }
/** Brick between corners and bands of granite: the foot, the barred windows, the great ones on their string course, tablets over them, the cornice, the small storey on top. */
export function side(s: Shape, { long, l, r, windows, ground, tall, seed, pipes = [] }: Side) {
  const foot = tall ? -0.75 : ground + 1.35, holes = windows.flatMap((c) => { const [a, b, v0, v1] = tall ? TALL : WIDE; return [[c - 0.78, c + 0.78, FLOOR, 11.15], [c + a, c + b, v0, v1]] })
  plain(s, 0, long, ground - 1.6, FRIEZE + 0.05, holes, BRICK)
  moulding(s, 0, long, [[0.24, ground - 1.6], [0.24, foot - 0.16], [0.14, foot], [0, foot + 0.02]], STONE, l, r, ''); moulding(s, 0, long, [[0, foot], [0.07, foot], [0.07, foot + (tall ? 0.95 : 0.3)], [0, foot + (tall ? 0.97 : 0.32)]], SMOOTH, l, r, '')
  moulding(s, 0, long, [[0, 5.42], [0.07, 5.43], [0.07, 6.02], [0.17, 6.07], [0.21, 6.26], [0.36, 6.33], [0.38, 6.56], [0.48, 6.64], [0.48, 6.78], [0.2, 6.85], [0.2, 6.93], [0.08, FLOOR], [0.08, 7.42], [0, 7.44]], SMOOTH, l, r, '')
  moulding(s, 0, long, [[0, BAND], [0.07, BAND], [0.07, 12], [0.15, 12.05], [0.19, 12.2], [0.07, 12.24], [0.07, 12.52], [0.16, 12.57], [0.21, UPPER - 0.04], [0, UPPER]], SMOOTH, l, r, '')
  // Corners of granite, their stones by turns longer and shorter.
  for (const [at, m] of [[0, l], [long, r]] as const) if (m > 0) for (const [v0, v1] of [[foot, 5.42], [7.42, BAND], [UPPER, FRIEZE]]) { const e = at ? -1 : 1, from = at - e * 0.07 * m, to = at + e * 1.78; s.box(Math.min(from, to), v0, 0, Math.max(from, to), v1, 0.07, STONE, 'ktb') }
  windows.forEach((c, i) => {
    noble(s, c, own(seed, i), Math.sin(seed * 3.7 + i * 5.1) > (tall ? 0.45 : -0.6)); lower(s, c, own(seed + 3, i), tall)
    s.box(c - 1.42, 13.14, 0, c + 1.42, 14.42, 0.05, BRICK, 'k').box(c - 1.3, 13.26, 0.05, c + 1.3, 14.3, 0.075, TABLET, 'k')
    if (tall && ground < -1.4) grating(s, c, Math.max(ground + 0.12, -2.2))
  })
  for (const u of pipes) s.box(u - 0.07, ground - 0.5, 0.06, u + 0.07, FRIEZE + 0.3, 0.2, IRON, 'ktb')
  cornice(s, 0, long, l, r); attic(s, long, l, r, windows, seed + 5)
}
/** A barred hole in the foot, over the ground. */
export function grating(s: Shape, c: number, v: number, half = 0.62, high = 1) {
  s.box(c - half, v, 0.2, c + half, v + high, 0.247, DARK, 'klrtb'); barred(s, [c - half, c + half, v, v + high], 0.27, 0.17, [0.5])
}
/** How far the small storey on top stands back from the wall. */
export const BACK = 0.9
/** The small storey over the great cornice, and the edge of the roof with its thin rail. */
export function attic(s: Shape, long: number, l: number, r: number, windows: number[], seed: number, back = BACK) {
  const w = -back, a = back * l, b = long - back * r, holes = windows.map((c) => [c - 0.72, c + 0.72, 17.78, 18.62])
  moulding(s, 0, long, [[0, EAVES + 0.06], [w, EAVES + 0.1]], LEAD, l, r, ''); plain(s, a, b, EAVES + 0.05, ATTIC, holes, BRICK, w)
  holes.forEach((h, i) => { reveal(s, h, w, 0.22, SMOOTH); pane(s, h, w - 0.22, own(seed, i)); if (!small) for (const q of [0.25, 0.5, 0.75]) { const u = h[0] + 1.44 * q; s.box(u - 0.03, h[2], w - 0.22, u + 0.03, h[3], w - 0.16, SASH, 'ktb') } for (const e of [0, 1]) s.box(e ? h[1] : h[0] - 0.36, EAVES + 0.1, w, e ? h[1] + 0.36 : h[0], 18.76, w + 0.07, SMOOTH, 'ktb'); s.box(h[0], h[2] - 0.16, w, h[1], h[2], w + 0.09, SMOOTH, 'k') })
  for (const [at, m, e] of [[a, l, 1], [b, r, -1]] as const) if (m > 0) s.box(Math.min(at - e * 0.07, at + e * 1.3), EAVES, w, Math.max(at - e * 0.07, at + e * 1.3), 18.76, w + 0.07, SMOOTH, 'ktb')
  const eaves: Form = [[w, 18.62], [w + 0.07, 18.63], [w + 0.07, 18.8], [w + 0.16, 18.86], [w + 0.5, 18.95], [w + 0.52, 19.06], [w + 0.62, 19.16], [w + 0.62, 19.24], [w - 0.3, 19.34]]
  moulding(s, 0, long, eaves, SMOOTH, l, r, '')
  if (!small) { const e = w + 0.35, u0 = -e * l, u1 = long + e * r; for (const v of [19.75, 20.2]) s.box(u0, v, e - 0.015, u1, v + 0.03, e + 0.015, IRON, 'lr'); along(u0, u1, 2.2, (u) => s.box(u - 0.015, 19.24, e - 0.015, u + 0.015, 20.2, e + 0.015, IRON, 'tb')) }
}

/** A round column that stands free: foot, a shaft that swells a little, its neck. grooves: so many flutes. */
export function shaft(s: Shape, u: number, w: number, v0: number, v1: number, r: number, n: number, foot = PALE, what = SMOOTH, grooves = 0) {
  const base = v0 + r * 0.95
  s.box(u - r * 1.4, v0, w - r * 1.4, u + r * 1.4, v0 + r * 0.32, w + r * 1.4, foot, 'b')
  s.lathe(small ? [[r * 1.38, v0 + r * 0.32], [r * 1.3, v0 + r * 0.6], [r, base]] : [[r * 1.34, v0 + r * 0.32], [r * 1.4, v0 + r * 0.44], [r * 1.34, v0 + r * 0.58], [r * 1.14, v0 + r * 0.64], [r * 1.12, v0 + r * 0.72], [r * 1.22, v0 + r * 0.8], [r * 1.18, v0 + r * 0.88], [r * 1.02, base]], n, foot, u, w)
  const line: [number, number][] = [[r, base], [r, base + (v1 - base) * 0.34], [r * 0.95, base + (v1 - base) * 0.68], [r * 0.855, v1]]
  if (!grooves || small) return s.lathe(line, n, what, u, w)
  // Flutes: every one a hollow between two sharp edges.
  for (let i = 0; i < grooves; i++) for (let k = 0; k + 1 < line.length; k++) {
    const at = (t: number, q: number, [d, v]: [number, number]): P3 => { const a = ((i + t) / grooves) * Math.PI * 2; return [u + Math.sin(a) * d * q, v, w + Math.cos(a) * d * q] }, [a, b] = [line[k], line[k + 1]]
    for (const [t0, q0, t1, q1] of [[0, 1, 0.18, 1], [0.18, 1, 0.4, 0.93], [0.4, 0.93, 0.78, 0.93], [0.78, 0.93, 1, 1]]) s.flat([at(t0, q0, a), at(t1, q1, a), at(t1, q1, b), at(t0, q0, b)], what)
  }
  return s
}

/** The letters over the doors, cast in dark metal: strokes with their thickness, thin and thick ones as in Roman capitals. */
const arc = (x: number, y: number, rx: number, ry: number, from: number, to: number, n = small ? 6 : 14): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry] })
const B = 0.13, T = 0.065
/** One high: how wide, and its strokes with how thick each is; serifs are strokes as well. */
const CAPITALS: Record<string, [number, [Spot[], number][]]> = {
  M: [0.98, [[[[0.12, 0], [0.16, 1]], T], [[[0.15, 1], [0.48, 0.02]], B], [[[0.48, 0.02], [0.82, 1]], T], [[[0.82, 1], [0.87, 0]], B], [[[0, 0.03], [0.24, 0.03]], T], [[[0.74, 0.03], [1, 0.03]], T]]],
  U: [0.82, [[[[0.17, 1], [0.17, 0.32], ...arc(0.42, 0.32, 0.25, 0.3, 0.5, 0.76)], B], [[...arc(0.42, 0.32, 0.25, 0.3, 0.74, 1), [0.67, 1]], T], [[[0, 0.97], [0.34, 0.97]], T], [[[0.52, 0.97], [0.82, 0.97]], T]]],
  S: [0.56, [[[...arc(0.29, 0.745, 0.21, 0.215, 0.07, 0.72), ...arc(0.27, 0.255, 0.23, 0.225, 0.22, -0.43)], 0.105]]],
  E: [0.62, [[[[0.17, 0], [0.17, 1]], B], [[[0, 0.97], [0.57, 0.97], [0.57, 0.8]], T], [[[0.17, 0.52], [0.48, 0.52]], T], [[[0, 0.03], [0.6, 0.03], [0.6, 0.22]], T]]],
  O: [0.92, [[arc(0.46, 0.5, 0.4, 0.46, 0.125, 0.375), 0.085], [arc(0.46, 0.5, 0.4, 0.46, 0.365, 0.635), B], [arc(0.46, 0.5, 0.4, 0.46, 0.625, 0.875), 0.085], [arc(0.46, 0.5, 0.4, 0.46, -0.135, 0.135), B]]],
  D: [0.84, [[[[0.17, 0], [0.17, 1]], B], [[[0, 0.97], [0.36, 0.97], ...arc(0.36, 0.5, 0.4, 0.47, 0.25, 0.12, 5)], T], [arc(0.36, 0.5, 0.4, 0.47, 0.14, -0.14), B], [[...arc(0.36, 0.5, 0.4, 0.47, -0.12, -0.25, 5), [0, 0.03]], T]]],
  L: [0.58, [[[[0.17, 0], [0.17, 1]], B], [[[0, 0.97], [0.34, 0.97]], T], [[[0, 0.03], [0.56, 0.03], [0.56, 0.24]], T]]],
  P: [0.64, [[[[0.17, 0], [0.17, 1]], B], [[[0, 0.97], [0.33, 0.97]], T], [arc(0.33, 0.73, 0.26, 0.24, 0.26, -0.26), 0.1], [[[0.33, 0.49], [0.17, 0.49]], T], [[[0, 0.03], [0.34, 0.03]], T]]],
  R: [0.78, [[[[0.17, 0], [0.17, 1]], B], [[[0, 0.97], [0.33, 0.97]], T], [arc(0.33, 0.74, 0.25, 0.23, 0.26, -0.26), 0.1], [[[0.33, 0.51], [0.17, 0.51]], T], [[[0.33, 0.5], [0.72, 0.02]], B], [[[0, 0.03], [0.34, 0.03]], T], [[[0.64, 0.03], [0.82, 0.03]], T]]],
  A: [0.82, [[[[0.09, 0], [0.4, 1]], T], [[[0.39, 1], [0.74, 0]], B], [[[0.2, 0.34], [0.6, 0.34]], T], [[[0, 0.03], [0.22, 0.03]], T], [[[0.58, 0.03], [0.88, 0.03]], T]]],
}
export function lettered(s: Shape, text: string, c: number, v: number, w: number, high: number, out = 0.09, gap = 0.17) {
  const wide = [...text].reduce((x, a) => x + (a === ' ' ? 0.5 : CAPITALS[a][0] + gap), -gap); let x = -wide / 2
  for (const a of text) {
    if (a === ' ') { x += 0.5; continue }
    for (const [line, thick] of CAPITALS[a][1]) {
      const pairs = band(line.map(([p, q]) => [c + (x + p) * high, v + q * high]), thick * high)
      pairs.forEach(([l1, r1], i) => { if (!i) return; const [l0, r0] = pairs[i - 1]; s.flat([[...r0, w + out], [...r1, w + out], [...l1, w + out], [...l0, w + out]], BLACK); if (!small) s.flat([[...l0, w], [...l0, w + out], [...l1, w + out], [...l1, w]], BLACK).flat([[...r0, w + out], [...r0, w], [...r1, w], [...r1, w + out]], BLACK) })
      if (!small) for (const [[l0, r0], e] of [[pairs[0], 0], [pairs[pairs.length - 1], 1]] as const) s.flat(e ? [[...r0, w + out], [...r0, w], [...l0, w], [...l0, w + out]] : [[...l0, w + out], [...l0, w], [...r0, w], [...r0, w + out]], BLACK)
    }
    x += CAPITALS[a][0] + gap
  }
  return wide * high
}
export { opened, own, plain, reveal, moulding, slab, dragged, pane }
export type { Paint }
