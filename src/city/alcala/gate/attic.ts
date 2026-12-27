/** The storey over the middle of the Puerta de Alcalá: fluted piers and a broken round gable to the east, a pointed gable to the west, the words of the king on both, a round roof of lead between them. */
import { small } from '../../../core/small'
import { dragged, low as shallow } from '../../cibeles/masonry'
import { grown, lid, run, slab } from '../../espana/mould'
import type { P3, Shape } from '../../shape'
import { write } from '../../strokes'
import type { Spot } from '../../thing'
import { across, BRONZE, carve, CORNICE, EAVES, front, GABLE, HEAD, joints, LEAD, LEDGE, LETTERS, outline, PALE, RIDGE, SEAM, SMOOTH, STONE, whole, type Half } from './plan'

/** How far its walls stand from the middle line, and half its width. */
const E = 5, W = 4.75, B = 3.95, HALF = 6.4
/** Fluted piers in the east, flat ones in the west: their middles; half their width. */
const FLUTED = [3.9, 5.65] as const, FLAT = 4.25, THICK = 0.465
/** Half the round roof at its foot, and where its gable is broken open for the arms. */
const ROUND = 6.95, OPEN = 2.9
const arc = (n: number) => shallow(0, CORNICE, ROUND, RIDGE - CORNICE, n)
const BEAMS: { east: Half; west: Half } = { east: [[FLUTED[0] - 0.62, E + 0.06], [FLUTED[1] + 0.62, E + 0.62], [HALF + 0.08, E + 0.06]], west: [[FLAT + 0.62, W + 0.42], [5.55, W + 0.06], [HALF + 0.08, B + 0.06]] }
const FEET: { east: Half; west: Half } = { east: [[FLUTED[0] - 0.72, E + 0.12], [FLUTED[1] + 0.72, E + 0.78], [HALF + 0.12, E + 0.12]], west: [[FLAT - 0.72, W + 0.12], [FLAT + 0.72, W + 0.6], [5.6, W + 0.12], [HALF + 0.12, B + 0.12]] }

/** The plate with the words. */
function plate(s: Shape, west: boolean) {
  const [half, v0, v1] = [2.14, 16.2, 18.02], ink = west ? BRONZE : LETTERS
  s.box(-half - 0.09, v0 - 0.09, 0, half + 0.09, v1 + 0.09, 0.06, SMOOTH, 'k').box(-half, v0, 0, half, v1, 0.1, PALE, 'k')
  for (const [text, v] of [['REGE CAROLO III', 17.46], ['ANNO', 16.92], ['MDCCLXXVIII', 16.38]] as const) write(s, text, 0, v, 0.1, 0.38, 0.072, ink, 0.012, false, 0.3)
  if (west) for (const e of [-1, 1]) { s.box(e * 2.02 - 0.32, v0 - 0.62, 0, e * 2.02 + 0.32, v0 - 0.09, 0.09, SMOOTH, 'k'); if (!small) for (let i = 0; i < 4; i++) s.box(e * 2.02 - 0.27 + i * 0.15, v0 - 0.74, 0, e * 2.02 - 0.18 + i * 0.15, v0 - 0.62, 0.08, SMOOTH, 'k') }
  else { carve(s, 'swag', 0, 15.72, 0.06); for (const e of [-1, 1]) carve(s, 'drop', e * 2.72, 17.95, 0.02) }
}
/** A flat pier with three flutes, their lower part filled, a dot over each. */
function fluted(s: Shape, u: number, out: number) {
  const k = THICK, foot = LEDGE + 0.55, top = HEAD - 0.32, n = 3, flute = 0.15, fin = (k * 2 - n * flute) / (n + 1)
  s.box(u - k - 0.14, LEDGE, 0, u + k + 0.14, LEDGE + 0.2, out + 0.14, SMOOTH, 'kb').box(u - k - 0.08, LEDGE + 0.2, 0, u + k + 0.08, LEDGE + 0.4, out + 0.08, SMOOTH, 'kb').box(u - k - 0.02, LEDGE + 0.4, 0, u + k + 0.02, foot, out + 0.03, SMOOTH, 'kb')
  s.box(u - k, foot, 0, u + k, top, out - 0.07, SMOOTH, 'ktb').box(u - k, foot, out - 0.07, u + k, foot + 0.12, out, SMOOTH, 'kb').box(u - k, top - 0.42, out - 0.07, u + k, top, out, SMOOTH, 'kt')
  for (let i = 0; i <= n; i++) { const a = u - k + i * (fin + flute); s.box(a, foot + 0.12, out - 0.07, a + fin, top - 0.42, out, SMOOTH, 'ktb') }
  for (let i = 0; i < n; i++) { const c = u - k + fin + flute / 2 + i * (fin + flute); s.box(c - 0.055, foot + 0.12, out - 0.07, c + 0.055, foot + 0.92, out - 0.012, PALE, 'kb'); if (!small) s.flat(Array.from({ length: 8 }, (_, j): P3 => { const a = (j / 8) * Math.PI * 2; return [c + Math.cos(a) * 0.06, top - 0.21 + Math.sin(a) * 0.06, out + 0.012] }), PALE) }
  s.box(u - k - 0.05, top, 0, u + k + 0.05, top + 0.09, out + 0.05, SMOOTH, 'k').box(u - k, top + 0.09, 0, u + k, top + 0.18, out, SMOOTH, 'ktb').box(u - k - 0.12, top + 0.18, 0, u + k + 0.12, HEAD + 0.01, out + 0.12, SMOOTH, 'k')
}
/** A flat pier in the west: a white field, over it three tongues with drops. */
function flat(s: Shape, u: number, out: number) {
  const k = THICK
  s.box(u - k - 0.12, LEDGE, 0, u + k + 0.12, LEDGE + 0.42, out + 0.12, SMOOTH, 'kb').box(u - k, LEDGE + 0.42, 0, u + k, HEAD, out, SMOOTH, 'ktb').box(u - k + 0.09, LEDGE + 0.72, out, u + k - 0.09, 17.72, out + 0.035, PALE, 'k').box(u - k - 0.07, 17.86, 0, u + k + 0.07, 17.98, out + 0.08, SMOOTH, 'k')
  for (const e of [-1, 0, 1]) { s.box(u + e * 0.27 - 0.085, 18.12, out, u + e * 0.27 + 0.085, HEAD - 0.14, out + 0.1, PALE, 'kt'); if (!small) s.lathe([[0.001, 17.98], [0.075, 18.03], [0.075, 18.09], [0.03, 18.14]], 6, PALE, u + e * 0.27, out + 0.04) }
  s.box(u - k - 0.1, HEAD - 0.14, 0, u + k + 0.1, HEAD + 0.01, out + 0.12, SMOOTH, 'k')
}
/** Great scrolls that lean against its sides, seen from both fronts. */
function scrolls(s: Shape, w: number) {
  for (const e of [-1, 1]) {
    const line: Spot[] = [[HALF - 0.05, 18.1], [6.5, 17.3], [6.62, 16.7], [6.86, 16.25], [7.2, 16.02], [7.5, 15.72], [7.52, 15.3], [7.3, 15.02], [6.95, 14.96], [6.7, 15.05], [6.62, EAVES + 0.1], [HALF - 0.05, EAVES + 0.1]], shape = line.map(([u, v]): Spot => [e * u, v])
    slab(s, e > 0 ? shape.reverse() : shape, w - 0.5, w + 0.5, SMOOTH)
    if (small) continue
    for (const d of [-0.5, 0.5]) s.tube([[6.5, 17.4], [6.68, 16.62], [7.12, 16.1], [7.42, 15.72], [7.4, 15.32], [7.08, 15.1], [6.82, 15.32], [6.86, 15.6], [7.08, 15.66], [7.16, 15.48]].map(([u, v]): P3 => [e * u, v, w + d]), 0.045, SMOOTH, 4)
  }
}

/** The round roof: sheets of lead, their seams across it; to the west it ends in a round gable of its own. */
function roof(s: Shape) {
  const n = small ? 8 : 20, line = arc(n), [w0, w1] = [-B + 0.1, E - 0.2], r = (ROUND ** 2 + (RIDGE - CORNICE) ** 2) / (2 * (RIDGE - CORNICE)), hub = RIDGE - r, out = ([u, v]: Spot): P3 => [u / r, (v - hub) / r, 0]
  for (let i = 0; i < n; i++) { const [a, b] = [line[i], line[i + 1]], k = ([[a, w1], [b, w1], [b, w0], [a, w0]] as const).map(([p, w]) => s.corner([p[0], p[1], w], out(p), LEAD)); s.idx.push(k[0], k[1], k[2], k[0], k[2], k[3]) }
  if (!small) for (let w = w0 + 0.5; w < w1; w += 0.72) s.tube(line.map(([u, v]): P3 => [u, v + 0.02, w]), 0.035, SEAM, 4)
}

export function attic(s: Shape, y: number) {
  whole(s, y)
  const body = outline([[HALF, E]], [[5.5, W], [HALF, B]]), feet = outline(FEET.east, FEET.west), beams = outline(BEAMS.east, BEAMS.west)
  run(s, feet, [[0.1, EAVES + 0.05], [0.1, EAVES + 0.24], [0, EAVES + 0.3], [0, LEDGE - 0.12], [0.06, LEDGE - 0.08], [0.06, LEDGE], [-0.75, LEDGE + 0.01]], SMOOTH)
  run(s, body, [[0, LEDGE - 0.1], [0, HEAD + 0.1]], STONE)
  run(s, beams, [[-0.5, HEAD], [0, HEAD], [0.03, HEAD + 0.18], [0.08, HEAD + 0.21], [0.02, HEAD + 0.25], [0.02, HEAD + 0.38], [0.1, HEAD + 0.44], [0.16, HEAD + 0.5], [0.42, HEAD + 0.52], [0.44, HEAD + 0.62], [0.54, HEAD + 0.72], [0.55, CORNICE]], SMOOTH)
  run(s, beams, [[0.57, CORNICE - 0.02], [0.57, CORNICE + 0.015], [-0.4, CORNICE + 0.05]], LEAD); lid(s, grown(body, -0.1), CORNICE + 0.04, LEAD)
  scrolls(s, E - 0.35); scrolls(s, -B + 0.55); roof(s)
  // The sides: a field between two flat piers.
  for (const to of [1, -1] as const) { across(s, y, to * HALF, to); for (const w of [E - 1.9, -B + 1.7]) s.box(-to * w - 0.45, LEDGE, 0, -to * w + 0.45, HEAD + 0.02, 0.14, SMOOTH, 'ktb'); joints(s, [[[-1.6, 15.9], [1.2, 15.9], [1.2, 18.4], [-1.6, 18.4], [-1.6, 15.9]]], 0.004, 0.08) }

  front(s, y, E); plate(s, false); for (const e of [-1, 1]) for (const [u, out] of [[FLUTED[0], 0.52], [FLUTED[1], 0.44]]) fluted(s, e * u, out)
  // The round gable: its field, then over the piers on either side a piece of the cornice, cut off upright towards the middle.
  const n = small ? 10 : 24, line = arc(n), field: Spot[] = [[ROUND - 0.4, CORNICE + 0.03], ...line.slice(1, -1).map(([u, v]): Spot => [u, v - 0.1]).reverse(), [-ROUND + 0.4, CORNICE + 0.03]]
  slab(s, field, -0.4, 0.06, STONE); dragged(s, line, [[-0.2, 0], [-0.2, 0.1], [0, 0.14], [0.03, 0], [0.03, -0.3]], SMOOTH)
  for (const e of [-1, 1]) {
    const m = small ? 4 : 10, r = (ROUND ** 2 + (RIDGE - CORNICE) ** 2) / (2 * (RIDGE - CORNICE)), hub = RIDGE - r, a0 = Math.asin(OPEN / r), a1 = Math.asin((ROUND + 0.12) / r), part = Array.from({ length: m + 1 }, (_, i): Spot => { const a = a0 + ((a1 - a0) * i) / m; return [e * Math.sin(a) * r, hub + Math.cos(a) * r] })
    const way = e > 0 ? part : [...part].reverse(), under = way.map(([u, v]): Spot => [u, v - 0.55]).filter(([, v]) => v > CORNICE + 0.05), first: Spot = [e * (OPEN + 0.12), CORNICE + 0.03], last: Spot = [e * (ROUND - 0.65), CORNICE + 0.03]
    slab(s, [...(e > 0 ? [first, last] : [last, first]), ...under.reverse()], 0, 0.62, STONE)
    dragged(s, way, [[-0.6, 0], [-0.6, 0.68], [-0.44, 0.72], [-0.38, 0.82], [-0.35, 1.02], [-0.18, 1.06], [-0.06, 1.18], [0.02, 1.2]], SMOOTH); dragged(s, way, [[0.02, 1.22], [0.05, 1.2], [0.06, -0.3]], LEAD)
  }
  carve(s, 'majesty', 0, CORNICE + 0.05, 0.1)

  front(s, y, W, true); plate(s, true); for (const e of [-1, 1]) flat(s, e * FLAT, 0.34)
  const wide = FLAT + 0.62 + 0.55, half = wide - 0.75, slope: Spot[] = [[-wide, CORNICE], [0, GABLE], [wide, CORNICE]]
  slab(s, [[-half, CORNICE + 0.02], [half, CORNICE + 0.02], [0, GABLE - 0.55]], -0.2, 0.18, STONE)
  dragged(s, slope, [[-0.5, 0], [-0.5, 0.44], [-0.36, 0.48], [-0.3, 0.8], [-0.14, 0.84], [-0.02, 0.96]], SMOOTH); dragged(s, slope, [[-0.02, 0.98], [0.03, 0.97], [0.05, -0.9]], LEAD)
  for (const e of [-1, 1]) carve(s, e < 0 ? 'panoply_c' : 'panoply_d', e * 2.55, CORNICE + 0.95, 0.35)
  // The end of the round roof behind it.
  front(s, y, B, true); slab(s, field, -0.3, 0.02, STONE); dragged(s, line, [[-0.42, 0], [-0.42, 0.2], [-0.28, 0.26], [-0.22, 0.42], [-0.04, 0.5], [0.03, 0.5], [0.04, -0.2]], SMOOTH)
}
