/** The door of the Palacio de Santa Cruz, all of granite: three gates between columns, a floor of columns over them with a balcony, over the middle a gable with the arms of the king and an angel on top. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { dragged, pediment } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { own, railing } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { framed, glazed, ledge, plain, reveal } from '../oriente/opera/plan'
import { shaft } from '../prado/museum/plan'
import type { P3, Paint, Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { banner } from '../villa/cloth'
import { BASE, carve, DARK, DEEP, EAVES, GRANITE, INK, on, PALE, SHADED, SMOOTH, STEEL, WOOD } from './plan'

/** Half as wide as all of it; how far its wall stands before the wall of the house. */
export const WIDE = 7.15, OUT = 0.4
/** Its columns to one side: across from the middle, out from the wall; the pair beside the middle stands further out. How high those below go and those above. */
export const COLUMNS: Spot[] = [[2.56, 1.4], [3.36, 0.92], [6.75, 0.92]]
export const LOWER = [1.03, 5.46] as const, FLOOR = 6.55, UPPER = [7.88, 12.43] as const, HEAD = 13.42
/** The gates: the great one, those beside it; the windows over them: from, to, foot, head. */
export const GATES = [[-1.47, 1.47, 0.05, 4.8], [-6.05, -4.19, 0.05, 3.9], [4.19, 6.05, 0.05, 3.9]], WINDOWS = [[-1.08, 1.08, 6.75, 10.9], [-6.03, -4.2, 6.75, 10.45], [4.2, 6.03, 6.75, 10.45]]
/** The gable over the middle: half as wide, its cornice, its point, the block the angel stands on. */
export const GABLE = { half: 3.45, from: HEAD, cornice: [17, 17.65], top: 19.2, angel: 19.84, deep: 1.25 } as const

/** The edge of what lies on the columns, out over each of them; from the left end round to the right one. */
const BEAM: Spot[] = [[-7.12, 0], [-7.12, 1.27], [-2.95, 1.27], [-2.95, 1.75], [2.95, 1.75], [2.95, 1.27], [7.12, 1.27], [7.12, 0]]
/** Over the first floor it leaves the middle to the arms. */
const ARMS = 2.18, RIGHT: Spot[] = [[ARMS, OUT], [ARMS, 1.75], [2.95, 1.75], [2.95, 1.27], [7.12, 1.27], [7.12, 0]], LEFT: Spot[] = RIGHT.map(([u, w]): Spot => [-u, w]).reverse()

/** A block with foot and cap that a column stands on. */
function block(s: Shape, u: number, w: number, half: number, v0: number, v1: number) {
  s.box(u - half, v0, OUT, u + half, v1, w + half, SMOOTH, 'ktb').box(u - half - 0.06, v0, OUT, u + half + 0.06, v0 + 0.2, w + half + 0.06, SMOOTH, 'kb').box(u - half - 0.07, v1 - 0.14, OUT, u + half + 0.07, v1, w + half + 0.07, SMOOTH, 'k')
}
/** A plain column with a ring under its head. */
function column(s: Shape, u: number, w: number, v0: number, v1: number, r: number) {
  const n = small ? 9 : 18, h = r * 1.15; shaft(s, u, w, v0, v1 - h, r, n, SMOOTH, SMOOTH); s.lathe([[r * 0.855, v1 - h], [r * 0.96, v1 - h + 0.03], [r * 0.96, v1 - h + 0.08], [r * 0.86, v1 - h + 0.11], [r * 0.86, v1 - h * 0.55], [r * 1.16, v1 - h * 0.3]], n, SMOOTH, u, w).box(u - r * 1.26, v1 - h * 0.3, w - r * 1.26, u + r * 1.26, v1, w + r * 1.26, SMOOTH, 't')
}
/** What lies on the columns from v0 to v1, round an edge on the plan: a beam in two steps, a frieze with blocks that bear the cornice. */
function beam(s: Shape, line: Spot[], v0: number, v1: number) {
  const h = v1 - v0, at = (k: number) => v0 + h * k, out = 0.46
  run(s, line, [[0, v0], [0.02, v0], [0.02, at(0.13)], [0.05, at(0.15)], [0.05, at(0.27)], [0.09, at(0.3)], [0.01, at(0.33)], [0.01, at(0.66)], [0.09, at(0.7)], [0.1, at(0.77)], [out * 0.86, at(0.8)], [out * 0.88, at(0.93)], [out, at(0.97)], [out, v1], [-0.4, v1 + 0.03]], SMOOTH, false)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (b[0] - a[0] < 0.5) continue
    const n = Math.max(1, Math.round(l / 0.92)); for (let k = 0; k < n; k++) { const u = a[0] + ((k + 0.5) * l) / n, w = a[1]; s.box(u - 0.14, at(0.46), w, u + 0.14, at(0.79), w + out * 0.72, SMOOTH, 'k'); if (!small) s.box(u - 0.11, at(0.36), w, u + 0.11, at(0.46), w + out * 0.4, SMOOTH, 'kt') }
  }
}
/** Two leaves of iron bars, painted grey, knots on every second bar; over them bars before a pane, where they end lower than the opening. */
function gate(s: Shape, [a, b, c, d]: number[], w: number, top = d) {
  const m = (a + b) / 2, cross = [0.02, 0.17, 0.33, 0.62, 0.78, 0.98]
  for (const [x, y] of [[a, m], [m, b]]) {
    for (const u of [x + 0.045, y - 0.045]) s.box(u - 0.045, c, w - 0.03, u + 0.045, top, w + 0.03, STEEL, 'kb')
    for (const q of small ? [0.02, 0.5, 0.98] : cross) { const v = c + (top - c) * q; s.box(x + 0.09, v - 0.03, w - 0.02, y - 0.09, v + 0.03, w + 0.025, STEEL, 'klr') }
    along(x + 0.09, y - 0.09, 0.115, (u, i) => { s.box(u - 0.014, c, w - 0.012, u + 0.014, top, w + 0.016, STEEL, 'ktb'); if (!small) for (const q of [0.25, 0.7]) { const v = c + (top - c) * q + (i % 2) * 0.07; s.box(u - 0.03, v - 0.03, w - 0.02, u + 0.03, v + 0.03, w + 0.03, STEEL, 'k') } })
    if (!small) s.box(x + 0.09, c, w - 0.01, y - 0.09, c + (top - c) * 0.17, w + 0.008, STEEL, 'klrb')
  }
  if (top < d) { s.box(a, top, w - 0.05, b, top + 0.1, w + 0.05, STEEL, 'klr'); glazed(s, [a, b, top + 0.1, d], w - 0.06, 0.83, 1, [], 0.05, STEEL) }
}
/** Scrolls of pale stone about a tablet with an inscription. */
const TABLETS = [['REYNANDO LA MAGESTAD', 'CATOLICA DE PHELIPE IIII', 'SE CONSTRUYO ESTE EDIFICIO', 'AÑO DE MDCXXXVI'], ['REYNANDO LA MAGESTAD', 'CATOLICA DE ALFONSO XIII', 'SE TRASLADO AQVI EL', 'MINISTERIO DE ESTADO']]
function tablet(s: Shape, c: number, v: number, lines: string[]) {
  const w = OUT + 0.02, rx = 0.98, ry = 0.44, n = small ? 10 : 26, edge = Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * rx, v + Math.sin(a) * ry] }); slab(s, edge, w - 0.02, w + 0.1, PALE, false, 'k')
  if (small) return
  const p = (x: number, y: number, o: number): P3 => [c + x, v + y, w + o]
  for (const e of [-1, 1]) {
    s.tube([p(e * 0.1, 0.5, 0.1), p(e * 0.5, 0.58, 0.14), p(e * 0.95, 0.5, 0.15), p(e * 1.22, 0.24, 0.13), p(e * 1.1, 0.02, 0.12), p(e * 0.98, 0.16, 0.1)], [0.05, 0.075, 0.1, 0.09, 0.07, 0.04], PALE, 6)
    s.tube([p(e * 1.24, 0.1, 0.1), p(e * 1.3, -0.16, 0.12), p(e * 1.02, -0.42, 0.13), p(e * 0.6, -0.5, 0.13), p(e * 0.2, -0.62, 0.11), p(e * 0.06, -0.5, 0.1)], [0.05, 0.085, 0.09, 0.08, 0.06, 0.03], PALE, 6)
    s.tube([p(e * 1.3, -0.1, 0.06), p(e * 1.36, -0.42, 0.08), p(e * 1.24, -0.6, 0.05)], [0.05, 0.04, 0.015], PALE, 5)
  }
  s.lathe([[0.02, v - 0.76], [0.13, v - 0.66], [0.1, v - 0.5]], 8, PALE, c, w + 0.06, 0.7); s.lathe([[0.1, v + 0.44], [0.14, v + 0.55], [0.04, v + 0.66]], 8, PALE, c, w + 0.08, 0.7)
  lines.forEach((text, i) => write(s, text, c, v + 0.215 - i * 0.14, w + 0.1, 0.082, 0.013, INK, 0.004))
}

export function portal(s: Shape) {
  on(s, 0, 0)
  const openings = [...GATES, ...WINDOWS]
  plain(s, -WIDE, WIDE, DEEP, HEAD + 0.05, openings, GRANITE, OUT); for (const e of [-1, 1]) { const u = e * WIDE, p: P3[] = [[u, DEEP, OUT], [u, DEEP, 0], [u, HEAD, 0], [u, HEAD, OUT]]; s.flat(e > 0 ? p : p.reverse(), GRANITE) }
  // The three gates. The one to the right stands open: its leaves lie against the sides, a door of wood and glass behind.
  for (const [i, hole] of GATES.entries()) {
    const [a, b, c, d] = hole; reveal(s, hole, OUT, i === 2 ? 1.15 : 0.5, SMOOTH); framed(s, hole, OUT, i ? 0.4 : 0.62, 0.1, SMOOTH); if (!small) framed(s, [a - 0.16, b + 0.16, c, d + 0.16], OUT + 0.1, i ? 0.2 : 0.4, 0.05, SMOOTH)
    if (i < 2) { gate(s, hole, OUT - 0.3, i ? d : 3.73); quad(s, a, b, c, i ? d : 3.73, OUT - 0.5, DARK) } else { glazed(s, hole, OUT - 1.15, 0.31, 4, [0.28, 0.5, 0.74], 0.09, WOOD); for (const [u, e] of [[a, 1], [b, -1]]) { s.box(Math.min(u, u + e * 0.05), c, OUT - 1.05, Math.max(u, u + e * 0.05), d, OUT - 1, STEEL, 'b'); along(0.1, 0.9, 0.115, (w) => s.box(u + e * 0.02, c, OUT - w - 0.014, u + e * 0.05, d, OUT - w + 0.014, STEEL, 'tb')); for (const q of [0.02, 0.33, 0.62, 0.98]) s.box(Math.min(u, u + e * 0.05), c + (d - c) * q - 0.03, OUT - 1, Math.max(u, u + e * 0.05), c + (d - c) * q + 0.03, OUT - 0.06, STEEL) } }
  }
  s.box(-0.34, 4.8, OUT, 0.34, LOWER[1], OUT + 0.24, SMOOTH, 'kt'); carve(s, 'mask', 0, 5.12, OUT + 0.22, 0.72)
  TABLETS.forEach((lines, i) => tablet(s, (i ? 1 : -1) * 5.12, 4.92, lines))
  for (const e of [-1, 1]) for (const [u, w] of COLUMNS) { block(s, e * u, w, 0.44, -0.35, LOWER[0]); column(s, e * u, w, LOWER[0], LOWER[1], 0.35); s.box(e * u - 0.36, LOWER[0], OUT, e * u + 0.36, LOWER[1], OUT + 0.09, SMOOTH, 'ktb') }
  beam(s, BEAM, LOWER[1], FLOOR); lid(s, BEAM, LOWER[1], SHADED, true); lid(s, BEAM, FLOOR + 0.01, SMOOTH)
  write(s, 'MINISTERIO DE ASUNTOS EXTERIORES Y DE COOPERACION', 0, LOWER[1] + 0.045, 1.8, 0.2, 0.034, INK, 0.012)
  // The first floor: lamps on the blocks of its columns throw a cold light up the wall.
  const from = s.corners
  for (const [i, hole] of WINDOWS.entries()) {
    const [a, b, c, d] = hole, m = (a + b) / 2, half = (b - a) / 2; reveal(s, hole, OUT, 0.42, SMOOTH); glazed(s, hole, OUT - 0.42, own(i, 41), 2, [0.24, 0.8], 0.075, WOOD); s.box(a, c, OUT - 0.42, b, c + 0.85, OUT - 0.36, WOOD, 'kb')
    framed(s, hole, OUT, i ? 0.42 : 0.5, 0.09, SMOOTH); if (!small) framed(s, [a - 0.15, b + 0.15, c, d + 0.15], OUT + 0.09, i ? 0.22 : 0.3, 0.05, SMOOTH)
    if (i) { s.box(m - half - 0.42, d + 0.42, OUT, m + half + 0.42, 11.28, OUT + 0.06, SMOOTH, 'k'); pediment(s, m, 11.28, half + 0.5, 0.92, 0.42, SMOOTH) }
    else { s.box(-half - 0.56, 11.42, OUT, half + 0.56, 11.66, OUT + 0.08, SMOOTH, 'k').box(-half - 0.92, 11.66, OUT, half + 0.92, 11.82, OUT + 0.3, SMOOTH, 'k').box(-half - 1, 11.82, OUT, half + 1, 12, OUT + 0.38, SMOOTH, 'k'); slab(s, [[-0.2, 10.88], [0.2, 10.88], [0.3, 11.67], [-0.3, 11.67]], OUT, OUT + 0.24, SMOOTH, false, 'k') }
  }
  for (const e of [-1, 1]) {
    for (const [u, w] of COLUMNS) { block(s, e * u, w, 0.42, FLOOR, UPPER[0]); column(s, e * u, w, UPPER[0], UPPER[1], 0.31); s.box(e * u - 0.32, UPPER[0], OUT, e * u + 0.32, UPPER[1], OUT + 0.09, SMOOTH, 'ktb') }
    const line = e > 0 ? RIGHT : LEFT; beam(s, line, UPPER[1], HEAD); lid(s, [...line, ...(e > 0 ? [[ARMS, 0]] : [[-ARMS, 0]]) as Spot[]], UPPER[1], SHADED, true); lid(s, [...line, ...(e > 0 ? [[ARMS, 0]] : [[-ARMS, 0]]) as Spot[]], HEAD + 0.02, SMOOTH)
    railing(s, e > 0 ? [[3.85, 1.2], [6.28, 1.2]] : [[-6.28, 1.2], [-3.85, 1.2]], FLOOR, 1.05, 0.125)
  }
  railing(s, [[-2.1, 1.68], [2.1, 1.68]], FLOOR, 1.05, 0.125)
  gable(s); ledge(s, from, BASE, FLOOR + 0.3, true)
  banner(s, [-0.62, FLOOR + 0.5, 1.62], [-0.5, FLOOR + 4.1, 2.3], 'spain', 3, 2.5); banner(s, [0.62, FLOOR + 0.5, 1.62], [0.74, FLOOR + 4.1, 2.3], 'europe', 5, 2.5)
}

/** The gable: an arch with the arms, pairs of flat pillars that go round its corners, a pediment; two bows of stone lead down from it to the cornice. */
function gable(s: Shape) {
  const { half, from, cornice: [c0, c1], top, angel, deep } = GABLE, w = OUT + 0.16, r = 2.06, spring = 14.88, back = w - deep, n = small ? 8 : 18
  cell(s, -half, half, from - 0.02, c0, w, arched(0, r, from - 0.02, spring), 0.34, SMOOTH, SHADED, n); s.flat([[r, from - 0.02, w - 0.34], ...Array.from({ length: n + 1 }, (_, i): P3 => { const a = (i / n) * Math.PI; return [Math.cos(a) * r, spring + Math.sin(a) * r, w - 0.34] }), [-r, from - 0.02, w - 0.34]], SMOOTH); hoop(s, 0, spring, r, w, 0.24, 0.07, SMOOTH, false)
  s.box(-half, EAVES[0], back, half, c0, w, SMOOTH, 'ftb')
  for (const e of [-1, 1]) {
    // Pillars to the front, and round the corner.
    for (const [a, b, o] of [[2.36, 2.78, 0.09], [2.78, half + 0.1, 0.2]]) { const [x, y] = e > 0 ? [a, b] : [-b, -a]; s.box(x, from, w, y, c0, w + o, SMOOTH, 'ktb').box(x - 0.04, from, w, y + 0.04, from + 0.3, w + o + 0.05, SMOOTH, 'kb').box(x - 0.04, c0 - 0.62, w, y + 0.04, c0 - 0.5, w + o + 0.05, SMOOTH, 'k') }
    const x = e * half; s.box(Math.min(x, x + e * 0.1), from, back, Math.max(x, x + e * 0.1), c0, back + 0.55, SMOOTH, 'b')
    // The bow beside it.
    const curve = Array.from({ length: (small ? 6 : 14) + 1 }, (_, i): Spot => { const t = i / (small ? 6 : 14), a = (Math.PI / 2) * t; return [half + 0.12 + 3.55 * (1 - Math.cos(a)), 16.05 - 2.2 * Math.sin(a)] }), shape: Spot[] = [[half, from], [half + 3.95, from], [half + 3.95, 13.72], ...curve.slice().reverse(), [half, 16.05]]
    slab(s, e > 0 ? shape : shape.map(([u, v]): Spot => [-u, v]).reverse(), w - 0.62, w - 0.12, SMOOTH); const edge = curve.map(([u, v]): Spot => [e * u, v]); dragged(s, e > 0 ? edge : edge.reverse(), [[0, w - 0.66], [0.1, w - 0.66], [0.1, w - 0.06], [0, w - 0.06], [-0.08, w - 0.12]], SMOOTH)
  }
  // Beam and cornice, broken over the pillars, and the pediment.
  const round: Spot[] = [[-half - 0.1, back], [-half - 0.1, w + 0.2], [-2.78, w + 0.2], [-2.78, w + 0.06], [2.78, w + 0.06], [2.78, w + 0.2], [half + 0.1, w + 0.2], [half + 0.1, back]]
  run(s, round, [[0, c0 - 0.02], [0.05, c0], [0.05, c0 + 0.22], [0.02, c0 + 0.25], [0.02, c0 + 0.34], [0.12, c0 + 0.4], [0.3, c0 + 0.46], [0.32, c1 - 0.06], [0.38, c1], [-0.1, c1 + 0.02]], SMOOTH, false); lid(s, round, c1, SMOOTH)
  const x = half + 0.48, y = c1, f = w + 0.58; slab(s, [[-half - 0.1, y], [half + 0.1, y], [0, top - 0.3]], back, w + 0.12, SMOOTH)
  dragged(s, [[-x, y], [0, top - 0.12], [x, y]], [[-0.06, back - 0.1], [-0.06, back], [0, w + 0.2], [0.06, w + 0.3], [0.08, f - 0.08], [0.2, f], [0.28, f], [0.28, back - 0.1]], SMOOTH)
  slab(s, [[-1.5, y + 0.12], [1.5, y + 0.12], [0, y + 0.78]], w + 0.12, w + 0.2, SMOOTH, false, 'k')
  s.box(-0.62, top - 0.35, w - 0.75, 0.62, angel - 0.14, w + 0.35, SMOOTH, 'b').box(-0.7, angel - 0.14, w - 0.83, 0.7, angel, w + 0.43, SMOOTH); carve(s, 'angel', 0, angel, w - 0.2, 1.3)
  carve(s, 'fleece', 0, 12.72, w - 0.3, 1)
  // The mast behind the angel.
  s.lathe([[0.07, top - 1.6], [0.045, MAST.v], [0.09, MAST.v + 0.02], [0.09, MAST.v + 0.14], [0, MAST.v + 0.2]], 6, STEEL, 0, MAST.w)
}
export const MAST = { v: 27.6, w: -1.1 } as const
export type { Paint }
