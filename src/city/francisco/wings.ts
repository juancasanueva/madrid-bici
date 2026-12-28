/** What stands round the great dome of San Francisco el Grande: the two wings beside the front with their framed windows, the ring of chapels under roofs of lead, the bare brick to the south where a house once leaned on it, the choir behind. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { edged } from '../armeria/walls'
import { pediment } from '../cibeles/masonry'
import { along, curl, quad } from '../cortes/plan'
import { before, own } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { framed, glazed, plain, reveal } from '../oriente/opera/plan'
import type { Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { ASHLAR, BASE, BRICK, DARK, EAVES, leaded, LIGHT, on, OUTLINE, PLASTER, SASH, TRIM, WALLS, WORN, YELLOW, type Form } from './plan'
import { ROUND } from './places'

/** Which walls are which: the wings to the north and the south of the front, the choir, those of bare brick with the long one among them. */
const NORTHERN = 0, SOUTHERN = 23, CHOIR = [12, 13, 14], BARE = [18, 19, 20, 21, 22], LONG = 19
/** How deep all goes into the ground; the choir's eaves, and those of the block between it and the dome. */
const DEEP = -5.6, HIGH = 25.4, BLOCK = 33
/** The windows of a wing, from below: half as wide, foot and head, and what is over them. */
const ROWS = [[0.48, 1.95, 3.05, ''], [0.56, 4.95, 7, 'round'], [0.52, 9.35, 11.2, 'flat'], [0.5, 13.55, 14.85, 'flat']] as const
/** The three rows of windows across a wing, as parts of it. */
const ACROSS = [0.2, 0.505, 0.81]

const eaves = (v: number): Form => [[0, v - 0.62], [0.06, v - 0.6], [0.06, v - 0.4], [0.14, v - 0.34], [0.3, v - 0.2], [0.34, v - 0.06], [0.42, v], [0.42, v + 0.06], [-0.1, v + 0.1]]
function windowed(s: Shape, long: number, seed: number) {
  const holes = ACROSS.flatMap((p) => ROWS.map(([half, foot, head]) => [long * p - half, long * p + half, foot, head]))
  plain(s, 0, long, DEEP, EAVES, holes, ASHLAR); s.box(0, -1.6, 0, long, 0.95, 0.12, WORN, 'kblr')
  holes.forEach((hole, i) => {
    const [a, b, foot, head] = hole, c = (a + b) / 2, half = (b - a) / 2, over = ROWS[i % 4][3], f = 0.2
    reveal(s, hole, 0, 0.32, TRIM); glazed(s, hole, -0.32, own(seed, i), 2, [0.5], 0.055, SASH); framed(s, hole, 0, f, 0.07, TRIM)
    s.box(a - f - 0.16, foot - 0.2, 0, b + f + 0.16, foot, 0.24, TRIM, 'k'); if (!i || i % 4) { s.box(a - f - 0.06, foot - 0.34, 0, b + f + 0.06, foot - 0.2, 0.12, TRIM, 'k'); for (const e of [-1, 1]) curl(s, c + e * (half + 0.04), foot - 0.34, 0.24, 0.16, 0.15, 0, TRIM) }
    if (over) s.box(a - f, head + f, 0, b + f, head + f + 0.22, 0.05, TRIM, 'kb')
    if (over === 'flat') edged(s, a - f - 0.16, b + f + 0.16, 0, [[0.05, head + f + 0.2], [0.12, head + f + 0.24], [0.26, head + f + 0.32], [0.28, head + f + 0.42], [0, head + f + 0.48]], TRIM); else if (over) pediment(s, c, head + f + 0.2, half + f + 0.2, 0.62, 0.3, TRIM, true)
  })
}
/** Bare brick, and on it what is left of blind arches in two rows. */
function bare(s: Shape, long: number, arches: number) {
  quad(s, 0, long, DEEP, EAVES, 0, BRICK)
  const n = small ? 6 : 12, step = (long - 1) / Math.max(arches, 1), worn = (k: number): Paint => ({ ...PLASTER, tone: PLASTER.tone.map((v) => v * k) })
  // Where floors and walls were torn off: a rough course, the ends of beams, patches of plaster that still hold.
  slab(s, Array.from({ length: Math.ceil(long / 0.3) + 1 }, (_, i): Spot => [Math.min(i * 0.3, long), 8.4 + Math.sin(i * 0.37) * 0.14 + Math.sin(i * 1.13) * 0.08 + own(911, i) * 0.16]).concat([[long, 7.85], [0, 7.95]]), 0, 0.045, worn(0.72), false, 'k')
  if (!small) { along(0.6, long - 0.6, 1.7, (u, i) => { const v = 7.4 + own(912, i) * 0.12; s.box(u - 0.13, v, 0, u + 0.13, v + 0.26, 0.012, DARK, 'k') }); for (let i = 0, m = Math.round(long * 0.9); i < m; i++) { const u = 0.8 + own(913, i) * (long - 1.6), v = 1 + own(914, i) * 14.6, q = 0.35 + own(915, i) * 0.75; slab(s, Array.from({ length: 26 }, (_, k): Spot => { const a = (k / 26) * Math.PI * 2, d = q * (0.62 + 0.22 * Math.sin(a * 2 + i) + 0.16 * Math.sin(a * 5 + i * 2.3) + own(i, k) * 0.2); return [Math.min(Math.max(u + Math.cos(a) * d * 1.5, 0.05), long - 0.05), Math.min(v + Math.sin(a) * d, 16)] }), 0, 0.022 + own(916, i) * 0.012, worn(0.5 + own(917, i) * 0.34), false, 'k') } }
  for (let i = 0; i < arches; i++) for (const [row, foot0, spring] of [[0, 1.4, 5.6], [1, 9.4, 13.2]]) {
    const c = 0.5 + (i + 0.5) * step, r = step * 0.4, foot = foot0 + own(918 + row, i) * 1.3; hoop(s, c, spring, r, 0, 0.3, 0.07, worn(0.62), false, n * 2); if (own(919 + row, i) < (row ? 0.15 : 0.5)) continue
    const line: Spot[] = [[c - r, foot], [c + r, foot], ...Array.from({ length: n + 1 }, (_, k): Spot => { const a = (k / n) * Math.PI; return [c + Math.cos(a) * r, spring + Math.sin(a) * r] })]
    slab(s, line, 0, 0.05, worn(0.8 + own(920 + row, i) * 0.3), false, 'k')
  }
}

/** A roof from the edge between two places up to the wall behind it, seams all along it. */
function lean(s: Shape, a: Spot, b: Spot, c: Spot, d: Spot, low: number, high: number) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (small ? 2.2 : 0.75))), mix = (p: Spot, q: Spot, t: number): Spot => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
  leaded(s, (x, t) => { const [u, w] = mix(mix(a, b, x), mix(d, c, x), t); return [u, low + (high - low) * t, w] }, Array.from({ length: n + 1 }, (_, i) => i / n), small ? 1 : 3, (i) => (i ? [0.05, 0.05] : undefined))
}
/** A block with a cornice and a flat roof of lead over a low slope. */
function block(s: Shape, line: Spot[], foot: number, top: number, what: Paint) {
  run(s, line, [[0, foot], [0, top - 0.6]], what); run(s, line, [[0, top - 1.3], [0.1, top - 1.26], [0.1, top - 0.9], [0.2, top - 0.8], [0.5, top - 0.6], [0.56, top - 0.3], [0.66, top - 0.1], [0.66, top], [0.3, top + 0.06]], LIGHT)
  const m: Spot = [(line[0][0] + line[2][0]) / 2, (line[0][1] + line[2][1]) / 2]; line.forEach((a, i) => { const b = line[(i + 1) % 4], out = (p: Spot): Spot => [m[0] + (p[0] - m[0]) * 1.03, m[1] + (p[1] - m[1]) * 1.03], up = (p: Spot): Spot => [m[0] + (p[0] - m[0]) * 0.12, m[1] + (p[1] - m[1]) * 0.12]; lean(s, out(a), out(b), up(b), up(a), top + 0.05, top + 1.5) })
}

export function wings(s: Shape) {
  WALLS.slice(0, OUTLINE.length - 1).forEach((wall, i) => {
    const { long, l, r } = wall, choir = CHOIR.includes(i), top = choir ? HIGH : EAVES; before(s, wall, BASE)
    if (i === NORTHERN || i === SOUTHERN) windowed(s, long, 710 + i); else if (BARE.includes(i)) bare(s, long, i === LONG ? 7 : i === 20 ? 3 : 0)
    else {
      quad(s, 0, long, DEEP - 1, top, 0, choir ? YELLOW : ASHLAR); if (long < 4) return edged(s, 0, long, 0, eaves(top), LIGHT, l, r, '')
      for (const [v0, v1] of choir ? [[8, 10.4], [17.5, 21]] : [[4.6, 6.6], [10.4, 12.2]]) along(1, long - 1, 5.2, (c, k) => { const hole = [c - 0.55, c + 0.55, v0, v1]; framed(s, hole, 0, 0.2, 0.08, TRIM, 0.18); glazed(s, hole, 0.012, own(730 + i, k + v0), 2, [0.5], 0.05, SASH) }, 1)
    }
    edged(s, 0, long, 0, eaves(top), BARE.includes(i) ? BRICK : TRIM, l, r, '')
  })
  on(s, 0, 0)
  // The roofs lean on the drum, those of the wings on the side of the front, too.
  OUTLINE.slice(0, -1).forEach((a, i) => { if (CHOIR.includes(i)) return; const b = OUTLINE[i + 1], up = ([u, w]: Spot): Spot => { const k = (ROUND - 0.3) / Math.hypot(u, w); return [u * k, w * k] }, out = ([u, w]: Spot): Spot => { const k = 1 + 0.42 / Math.hypot(u, w); return [u * k, w * k] }; lean(s, out(a), out(b), up(b), up(a), EAVES + 0.06, 20) })
  const [p, q] = [OUTLINE[13], OUTLINE[14]], t = (w: number, a: Spot, b: Spot): Spot => [a[0] + ((b[0] - a[0]) * (w - a[1])) / (b[1] - a[1]), w], from = OUTLINE[12], to = OUTLINE[15]
  block(s, [t(-8, from, p), t(-27, from, p), t(-27, to, q), t(-8, to, q)], 16, BLOCK, YELLOW)
  const [c, d] = [t(-26.8, from, p), t(-26.8, to, q)], mid: Spot = [(p[0] + q[0]) / 2, -28]; lean(s, c, p, mid, mid, HIGH + 0.06, HIGH + 2); lean(s, p, q, mid, mid, HIGH + 0.06, HIGH + 2); lean(s, q, d, mid, mid, HIGH + 0.06, HIGH + 2)
}
