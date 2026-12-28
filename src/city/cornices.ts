/**
 * How an ordinary old house ends at the top: rafters of dark wood, a plain cornice or one on brackets, over them the edge
 * of the tiles, and in the tiles of some houses dormers. In what runs along the front sill and depth of the cell are its
 * mitres, as with the great houses (see great.ts).
 */
import { block, face, flat, run, unit, type Spot } from './carve'
import { B, c, f, h, L, o, ONLY, P, type Piece, R, T, window, type X, type Y, z, type Z } from './piece'

/** The roofs of tiled houses as `tools/city/build.py` lays them: metres before the wall and over it where they begin, how steep they rise. */
export const ROOF = { out: 0.35, up: 0.35, slope: 1.05 / 2.95 }
/** How high the tiles lie so far before the wall. */
export const tilesAt = (out: number) => ROOF.up - (out - ROOF.out) * ROOF.slope
/** How far the edge of the tiles stands out over each kind of eaves. */
export const EDGE_OF = { wood: 1, plain: 0.64, brackets: 0.84 }

/** Rafters with slanting ends under boards, a white wall between them. */
export function rafters(p: Piece, fine: boolean) {
  const foot = tilesAt(0) - 0.07, d = 0.92, tip = tilesAt(d) - 0.06
  run(p, fine ? [[0, -0.3], [0.055, -0.28], [0.055, -0.14], [0.025, -0.11], [0.025, foot]] : [[0, -0.3], [0.04, -0.2], [0.025, foot]], P.trim, { open: true })
  run(p, [[0.025, foot], [d, tip]], P.door, { open: true })
  const n = fine ? 8 : 5, wide = fine ? 0.05 : 0.06, low = 0.13, over = 0.7
  for (let i = 0; i < n; i++) {
    const x = -1 + (2 * i + 1) / n, l = c(x, -wide), r = c(x, wide), y = (at: number, under = 0): Y => f(0, foot + ((tip - foot) * at) / d - under)
    face(p, [[l, y(0, low), z(0)], [r, y(0, low), z(0)], [r, y(over, low), z(over)], [l, y(over, low), z(over)]], P.door, [0, -1, 0.3])
    face(p, [[l, y(over, low), z(over)], [r, y(over, low), z(over)], [r, y(d - 0.03), z(d - 0.03)], [l, y(d - 0.03), z(d - 0.03)]], P.door, [0, -0.4, 1])
    for (const [e, s] of [[l, -1], [r, 1]] as const) face(p, [[e, y(0, low), z(0)], [e, y(over, low), z(over)], [e, y(d - 0.03), z(d - 0.03)], [e, y(0), z(0)]], P.door, [s, 0, 0])
  }
}

/** A cornice of plaster, drawn in one line. */
export const mould = (p: Piece, fine: boolean) => run(p, fine ? [[0, -0.52], [0.05, -0.51], [0.05, -0.43], [0.02, -0.41], [0.02, -0.21], [0.09, -0.17], [0.17, -0.08], [0.33, -0.04], [0.33, 0.05], [0.39, 0.07], [0.47, 0.16], [0.47, 0.21], [0, 0.25]] : [[0, -0.52], [0.04, -0.43], [0.02, -0.21], [0.33, -0.04], [0.47, 0.18], [0, 0.25]], P.trim)

/** The same, deeper, on a row of brackets. */
export function brackets(p: Piece, fine: boolean) {
  run(p, fine ? [[0, -0.62], [0.06, -0.61], [0.06, -0.51], [0.1, -0.47], [0.1, -0.39], [0.04, -0.37], [0.04, -0.13], [0.54, -0.13], [0.54, -0.05], [0.6, -0.03], [0.67, 0.07], [0.67, 0.13], [0, 0.2]] : [[0, -0.62], [0.1, -0.42], [0.04, -0.37], [0.04, -0.13], [0.57, -0.1], [0.67, 0.1], [0, 0.2]], P.trim)
  const n = fine ? 6 : 4
  for (let i = 0; i < n; i++) {
    const l = c(-1 + (2 * i + 1) / n, -0.09), r = c(-1 + (2 * i + 1) / n, 0.09)
    if (!fine) { block(p, flat(), l, r, f(0, -0.33), f(0, -0.13), 0.04, 0.42, P.trim, 'fb'); continue }
    const spots = (e: X): Spot[] => [[e, f(0, -0.36), z(0.04)], [e, f(0, -0.3), z(0.24)], [e, f(0, -0.2), z(0.45)], [e, f(0, -0.13), z(0.47)], [e, f(0, -0.13), z(0.04)]]
    const a = spots(l), b = spots(r)
    for (let k = 0; k < 3; k++) face(p, [a[k], b[k], b[k + 1], a[k + 1]], P.trim, [0, -1, 1])
    for (const [q, s] of [[a, -1], [b, 1]] as const) { face(p, [q[0], q[1], q[2], q[4]], P.trim, [s, 0, 0]); face(p, [q[2], q[3], q[4], q[4]], P.trim, [s, 0, 0]) }
  }
}
/** From afar: the shade under it, and its edge. */
export const eavesFar = (p: Piece, d: number, y0: number, y1: number, under: number) => { run(p, [[0.02, y0], [d, y1]], under, { open: true }); if (under !== P.door) run(p, [[d, y1], [d, y1 + 0.2], [0, y1 + 0.28]], P.trim, { open: true }) }

/** Round tiles in a cell; the shader paints as many. */
export const TILES = 12
/** The lowest row of the tiles; reach says how far it stands out, the height of the opening how high its edge lies. */
export function tiles(p: Piece, level: number) {
  const inner = z(ROOF.out - 0.05), back = f(0, tilesAt(ROOF.out - 0.05) + 0.004), outer = z(0, 0, 1), edge = (m = 0): Y => [1, 0, 0, m], mitred = Array(4).fill(ONLY.mitre)
  face(p, [[c(-1), back, inner], [c(1), back, inner], [c(1), edge(), outer], [c(-1), edge(), outer]], P.tile, [0, 1, 0], mitred)
  if (level < 2) face(p, [[c(-1), f(0, tilesAt(ROOF.out - 0.05) - 0.03), inner], [c(1), f(0, tilesAt(ROOF.out - 0.05) - 0.03), inner], [c(1), edge(-0.03), outer], [c(-1), edge(-0.03), outer]], P.tile, [0, -1, 0], mitred)
  if (level) { face(p, [[c(-1), edge(-0.03), outer], [c(1), edge(-0.03), outer], [c(1), edge(0.045), outer], [c(-1), edge(0.045), outer]], P.tile, [0, 0, 1], mitred); return }
  const long = 0.3, half = 1 / TILES, before = z(0.015, 0, 1), behind = z(-long, 0, 1)
  for (let i = 0; i < TILES; i++) {
    const x = -1 + (2 * i + 1) / TILES, arch: [number, number][] = [[-0.66, 0], [-0.36, 0.062], [0.36, 0.062], [0.66, 0]], at = (k: number, back_: boolean): Spot => [c(x + arch[k][0] * half), edge(arch[k][1] + (back_ ? long * ROOF.slope : 0)), back_ ? behind : before]
    const ways = [[-1, 0.5, 0.2], [-0.4, 1, 0.3], [0.4, 1, 0.3], [1, 0.5, 0.2]].map(unit)
    for (let k = 0; k < 3; k++) face(p, [at(k, false), at(k + 1, false), at(k + 1, true), at(k, true)], P.tile, [ways[k], ways[k + 1], ways[k + 1], ways[k]])
    face(p, [at(0, false), at(1, false), at(2, false), at(3, false)], P.tile, [0, 0, 1])
    // Between two of them hangs the one that carries the water.
    const next = x + 2 * half
    face(p, [[c(x + 0.5 * half), edge(0.004), before], [c(next - 0.5 * half), edge(0.004), before], [c(next - 0.76 * half), edge(-0.05), before], [c(x + 0.76 * half), edge(-0.05), before]], P.tile, [0, 0, 1])
  }
}

/** Metres from the wall back to the end of a dormer. */
export const DORMER = { back: 2.8 }
/** A small house in the tiles with a window. The cell's depth is where the glass lies, a hand behind its front. */
export function dormer(p: Piece, level: number) {
  const fine = level < 1, side = 0.24, front = z(0.2, -1), end = z(-DORMER.back), l = o(-1, -side), r = o(1, side), foot = h(0, -0.68), top = h(1, 0.12), ridge = (m = 0): Y => h(1, 0.5 + m), wall = (a: X, b: X, y0: Y, y1: Y) => p.quad([a, y0, front], [b, y0, front], [b, y1, front], [a, y1, front], [0, 0, 1], P.trim)
  if (level > 1) { wall(l, r, foot, top); p.quad([L, B, z(0.21, -1)], [R, B, z(0.21, -1)], [R, T, z(0.21, -1)], [L, T, z(0.21, -1)], [0, 0, 1], P.glass) }
  else { wall(l, L, foot, top); wall(R, r, foot, top); wall(L, R, foot, B); wall(L, R, T, top) }
  face(p, [[l, top, front], [r, top, front], [o(0), ridge(), front], [o(0), ridge(), front]], P.trim, [0, 0, 1])
  const deep = z(0, -1)
  if (level < 2) p.quad([L, B, front], [L, B, deep], [L, T, deep], [L, T, front], [1, 0, 0], P.trim).quad([R, B, deep], [R, B, front], [R, T, front], [R, T, deep], [-1, 0, 0], P.trim)
  if (fine) { p.quad([L, T, deep], [R, T, deep], [R, T, front], [L, T, front], [0, -1, 0], P.trim); p.box(o(-1, -0.08), o(1, 0.08), h(0, -0.06), B, front, z(0.28, -1), P.trim, 'ftb') }
  if (level < 2) window(p, fine, fine ? [0.5] : [])
  for (const [x, s] of [[l, -1], [r, 1]] as const) {
    face(p, [[x, foot, end], [x, foot, front], [x, top, front], [x, top, end]], P.trim, [s, 0, 0])
    // Tiles from the ridge down, a little over the walls and before the front.
    const low = h(1, 0.08), out = o(s, s * (side + 0.13)), over: Z = z(0.32, -1), roof: Spot[] = [[o(0), ridge(0.05), over], [out, low, over], [out, low, end], [o(0), ridge(0.05), end]]
    face(p, roof, P.tile, [s * 0.5, 1, 0])
    if (fine) { face(p, roof, P.door, [-s * 0.5, -1, 0]); face(p, [[o(0), ridge(0.05), over], [out, low, over], [out, h(1, 0.02), over], [o(0), ridge(-0.01), over]], P.door, [0, 0, 1]) }
  }
  if (level > 1) return
  face(p, [[l, foot, end], [r, foot, end], [r, top, end], [l, top, end]], P.trim, [0, 0, -1])
  face(p, [[l, top, end], [r, top, end], [o(0), ridge(), end], [o(0), ridge(), end]], P.trim, [0, 0, -1])
}
