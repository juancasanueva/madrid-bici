/** The front of San Francisco el Grande: grey granite in a bow, three arches between half columns, three windows between those of the upper row, a gable over the middle, a balustrade with six saints and the arms of the Holy Land; the steps, and the roof of lead over the rooms behind it. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { edged } from '../armeria/walls'
import { dragged } from '../cibeles/masonry'
import { curl, teeth } from '../cortes/plan'
import { lid, slab } from '../espana/mould'
import type { Figure } from '../oriente/figures'
import { balusters, column, DARK as SHUT, framed, glazed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { belt, BELT, bent, carve, CORNICE, face as wall, FLOOR, GREY, jerusalem, LEAD, leaded, level, LIGHT, on, pieces, PLAIN, RAIL, SASH, SHADED, SILL, STAIR, WORN, YELLOW, type Form } from './plan'
import { BOW, face, TOWER, TOWERS } from './places'

/** Along the bow from its middle: the arches with the windows over them, the half columns between them, the ends. */
export const BAYS = [-7.4, 0, 7.4], COLUMNS = [-11.3, -3.9, 3.9, 11.3], END = BOW.r * BOW.half
/** Half as wide as an arch, where its round begins, how thick the wall is; a window: half as wide, its foot, its head. */
export const ARCH = { r: 2.1, spring: 6, deep: 1.3 }, WINDOW = { half: 1.15, foot: 13, head: 17.55 }
/** The steps: how far before the wall they begin, how many, how high and how deep. */
export const STEPS = { start: 1.7, many: 10, high: 0.165, deep: 0.36 }
/** Who stands on the balustrade: where along the bow, how high. */
export const SAINTS: { name: Figure['name']; d: number; v: number }[] = [{ name: 'scribe', d: -14, v: 23.8 }, { name: 'teresa', d: -11.3, v: 23.95 }, { name: 'john', d: -3.95, v: 24.4 }, { name: 'james', d: 3.95, v: 24.4 }, { name: 'cabeza', d: 11.3, v: 23.95 }, { name: 'isidro', d: 14, v: 23.8 }]
/** Where the front ends the side of the house goes straight back: how much a moulding grows there to meet it. */
const CORNER = Math.tan((Math.PI / 2 - BOW.half) / 2)

/** The beam over the lower columns and the cornice over the upper ones, standing out by so much. */
const beam = (by: number): Form => [[0, BELT[0]], [by, BELT[0]], [by, 9.28], [by + 0.05, 9.3], [by + 0.05, 9.62], [by + 0.14, 9.7], [by + 0.17, 9.84], [by + 0.01, 9.88], [by + 0.01, 10.8], [by + 0.09, 10.86], [by + 0.09, 11.08], [by + 0.26, 11.14], [by + 0.28, 11.26], [by + 0.86, 11.3], [by + 0.88, 11.48], [by + 0.98, 11.62], [by + 1.02, BELT[1]], [0, BELT[1] + 0.06]]
const crown = (by: number): Form => [[0, CORNICE[0]], [by, CORNICE[0]], [by, 20.02], [by + 0.04, 20.04], [by + 0.04, 20.28], [by + 0.12, 20.36], [by, 20.4], [by, 20.72], [by + 0.07, 20.76], [by + 0.07, 20.92], [by + 0.22, 20.96], [by + 0.24, 21.04], [by + 0.72, 21.08], [by + 0.74, 21.2], [by + 0.84, 21.32], [by + 0.87, CORNICE[1]], [-0.3, CORNICE[1] + 0.04]]
const FLAT = 0.06, OUT = 0.66, MIDDLE = 4.88, WIDE = 0.98

function lower(t: Shape) {
  const { r, spring, deep } = ARCH, n = small ? 10 : 20, sides = [-11.3, -3.7, 3.7, 11.3]
  BAYS.forEach((c, i) => {
    cell(t, sides[i], sides[i + 1], -1, BELT[0], 0, arched(c, r, FLOOR, spring), deep, GREY, PLAIN, n); hoop(t, c, spring, r, 0, 0.52, 0.17, PLAIN, false, small ? 14 : 36); hoop(t, c, spring, r + 0.5, 0, 0.14, 0.26, PLAIN, false, small ? 14 : 36)
    for (const e of [-1, 1]) {
      const [a, b] = [c + e * r, c + e * (r + 0.6)].sort((p, q) => p - q), z = 0.08
      t.box(a, FLOOR, 0, b, 5.6, 0.18, PLAIN, 'kb').box(a - z, 5.6, -deep, b + z, 5.74, 0.24, PLAIN, 'k').box(a - z * 1.6, 5.74, -deep, b + z * 1.6, spring - 0.02, 0.32, PLAIN, 'k')
      if (!small) { const f: P3[] = [[c + e * 1.62, 8.6, 0.012], [c + e * 2.76, 7.5, 0.012], [c + e * 2.76, 8.6, 0.012]]; t.flat(e > 0 ? f : f.reverse(), SHADED); dragged(t, [[c + e * 1.62, 8.6], [c + e * 2.76, 7.5], [c + e * 2.76, 8.6], [c + e * 1.62, 8.6]], [[-0.05, 0], [-0.05, 0.05], [0.05, 0.05], [0.05, 0]], PLAIN, false) }
    }
  })
  for (const e of [-1, 1]) { const [a, b] = [e * 11.3, e * END].sort((p, q) => p - q); wall(t, a, b, -1, BELT[0], 0, GREY); const [p, q] = [e * 13.3, e * (END + 0.12)].sort((x, y) => x - y); t.box(p, FLOOR - 1.4, -0.6, q, 8.4, 0.24, GREY, 'kb').box(p - 0.07, 8.4, -0.6, q + 0.07, 8.56, 0.3, PLAIN, 'k').box(p - 0.02, 8.56, -0.6, q + 0.02, 8.72, 0.26, PLAIN, 'k').box(p - 0.14, 8.72, -0.6, q + 0.14, BELT[0], 0.38, PLAIN, 'k') }
  for (const d of COLUMNS) {
    t.box(d - 0.95, FLOOR, 0, d + 0.95, 8.4, 0.2, GREY, 'kb'); for (const [v0, v1, z] of [[8.4, 8.56, 0.06], [8.56, 8.72, 0.02], [8.72, BELT[0], 0.13]]) t.box(d - 0.95 - z, v0, 0, d + 0.95 + z, v1, 0.2 + z, PLAIN, 'k')
    column(t, d, 0.2, FLOOR, BELT[0], 0.55, 'plain', PLAIN, small ? 8 : 14)
  }
  const cuts = [-END, ...COLUMNS.flatMap((d) => [d - WIDE, d + WIDE]), END]
  for (let i = 0; i + 1 < cuts.length; i++) { const by = i % 2 ? OUT : FLAT, [a, b] = [cuts[i], cuts[i + 1]]; belt(t, a, b, beam(by), PLAIN, { l: i ? 0 : CORNER, r: i + 2 < cuts.length ? 0 : CORNER, ends: i % 2 ? 'lr' : '' }); teeth(t, a, b, 10.88, 11.1, by + 0.08, by + 0.2, 0.3, PLAIN) }
}

/** A great window under a flat hood. */
function window_(t: Shape, c: number, w: number) {
  const { half, foot, head } = WINDOW, hole = [c - half, c + half, foot, head]
  reveal(t, hole, w, 0.4, PLAIN); glazed(t, hole, w - 0.4, SHUT, 2, [0.68], 0.075, SASH); framed(t, hole, w, 0.34, 0.16, PLAIN); framed(t, [c - half - 0.34, c + half + 0.34, foot, head + 0.34], w, 0.1, 0.22, PLAIN)
  for (const e of [-1, 1]) { const [a, b] = [c + e * (half + 0.46), c + e * (half + 0.86)].sort((p, q) => p - q); t.box(a, foot - 0.1, w, b, 17.3, w + 0.09, PLAIN, 'kb').box(a - 0.04, 17.3, w, b + 0.04, 17.44, w + 0.15, PLAIN, 'k'); curl(t, (a + b) / 2, 18.32, 0.8, 0.42, 0.24, w, PLAIN) }
  const h = half + 0.98; edged(t, c - h, c + h, w, [[0, 18], [0.1, 18.02], [0.1, 18.26], [0.2, 18.32], [0.22, 18.4], [0.56, 18.46], [0.58, 18.62], [0.68, 18.76], [0.7, 18.84], [0, 18.96]], PLAIN)
  t.box(c - h + 0.1, BELT[1] + 0.05, w, c + h - 0.1, foot - 0.14, w + 0.16, PLAIN, 'kb').box(c - h, foot - 0.14, w, c + h, foot, w + 0.27, PLAIN, 'k')
}
function upper(t: Shape) {
  const { half, foot, head } = WINDOW, ahead = 0.24
  plain(t, -2.95, 2.95, BELT[1], CORNICE[0], [[-half, half, foot, head]], GREY, ahead); window_(t, 0, ahead)
  for (const c of [-7.4, 7.4]) { plain(t, c - 2.95, c + 2.95, BELT[1], CORNICE[0], [[c - half, c + half, foot, head]], GREY); window_(t, c, 0) }
  for (const e of [-1, 1]) {
    const [a, b] = [e * 11.3, e * END].sort((p, q) => p - q); wall(t, a, b, BELT[1], CORNICE[0], 0, GREY)
    const u = e * 14, z = 0.52; t.box(u - z - 0.1, BELT[1], -0.6, u + z + 0.1, SILL, 0.3, PLAIN, 'kb').box(u - z, SILL, -0.6, u + z, 18.9, 0.2, GREY, 'kb').box(u - z - 0.06, SILL, -0.6, u + z + 0.06, SILL + 0.3, 0.27, PLAIN, 'kb').box(u - z, 18.9, -0.6, u + z, CORNICE[0], 0.12, PLAIN, 'k'); carve(t, 'ionic', u, 18.74, -0.24, 0.92)
  }
  for (const d of COLUMNS) {
    // The foot under a column, the strips beside it, its shaft, and a head with a garland.
    t.box(d - 0.86, BELT[1], 0, d + 0.86, SILL - 0.22, 0.86, PLAIN, 'kb').box(d - 0.95, SILL - 0.22, 0, d + 0.95, SILL, 0.96, PLAIN, 'k').box(d - 0.95, SILL, 0, d + 0.95, CORNICE[0], 0.2, GREY, 'kbt').box(d - 0.99, SILL, 0, d + 0.99, SILL + 0.34, 0.26, PLAIN, 'kb')
    const r = 0.49, w = 0.24, v = SILL, top = 18.62, HALF = [0.5, 1] as const
    t.box(d - r * 1.38, v, w - r, d + r * 1.38, v + r * 0.34, w + r * 1.38, PLAIN, 'kb').lathe([[r * 1.34, v + r * 0.34], [r * 1.38, v + r * 0.5], [r * 1.3, v + r * 0.64], [r * 1.12, v + r * 0.72], [r * 1.2, v + r * 0.86], [r, v + r]], small ? 8 : 14, PLAIN, d, w, 1, HALF)
    t.lathe([[r, v + r], [r, 14.9], [r * 0.95, 16.9], [r * 0.86, top]], small ? 8 : 14, PLAIN, d, w, 1, HALF); carve(t, 'ionic', d, top, w, 1.02)
  }
  // The cornice stands out over the outer columns, and all along the middle.
  const cuts: [number, number, number][] = [[-END, -11.3 - WIDE, FLAT], [-11.3 - WIDE, -11.3 + WIDE, OUT], [-11.3 + WIDE, -MIDDLE, FLAT], [-MIDDLE, MIDDLE, OUT], [MIDDLE, 11.3 - WIDE, FLAT], [11.3 - WIDE, 11.3 + WIDE, OUT], [11.3 + WIDE, END, FLAT]]
  cuts.forEach(([a, b, by], i) => { belt(t, a, b, crown(by), PLAIN, { l: i ? 0 : CORNER, r: i < 6 ? 0 : CORNER, ends: by === OUT ? 'lr' : '' }); teeth(t, a, b, 20.78, 20.94, by + 0.06, by + 0.17, 0.26, PLAIN) })
}

/** The gable over the middle with a round shield in it. */
function gable(t: Shape) {
  const half = MIDDLE + 0.78, v = CORNICE[1] - 0.12, rise = 2.1, n = small ? 5 : 9, line = Array.from({ length: n * 2 + 1 }, (_, i): Spot => { const x = i / n - 1; return [x * half, v + rise * (1 - Math.abs(x))] }), z = OUT - 0.1
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; t.flat([[a[0], v, z], [b[0], v, z], [b[0], b[1] + 0.1, z], [a[0], a[1] + 0.1, z]], GREY) }
  dragged(t, line, [[-0.1, z], [-0.1, z + 0.12], [0, z + 0.2], [0.04, z + 0.72], [0.2, z + 0.76], [0.32, z + 0.94], [0.42, z + 0.98], [0.46, -0.9]], PLAIN, false)
  if (!small) for (let i = 0; i < 32; i++) { const x = (i + 0.5) / 16 - 1, u = x * (half - 0.5), y = v + rise * (1 - Math.abs(x) * 0.91) - 0.2; if (Math.abs(x) > 0.05) t.box(u - 0.08, y - 0.1, z, u + 0.08, y + 0.08, z + 0.13, PLAIN, 'kt') }
  hoop(t, 0, 22.18, 0.42, z, 0.1, 0.13, PLAIN); jerusalem(t, 0, 22.18, z, 0.34, PLAIN, 0.12); if (!small) for (const e of [-1, 1]) t.tube([[e * 0.55, 22.1, z + 0.02], [e * 1, 21.86, z + 0.06], [e * 1.6, 21.72, z + 0.03]], [0.09, 0.08, 0.02], PLAIN, 5)
  // The block that bears the arms.
  t.box(-1.1, 22.6, -0.9, 1.1, 24.02, 0.66, PLAIN, 'b').box(-1.24, 24.02, -1, 1.24, 24.24, 0.8, PLAIN); carve(t, 'royal', 0, 24.24, -0.12, 0.9)
}
/** Turned posts between square ones, on a low wall; spans: from, to along the bow or along a side. */
const railing = (t: Shape, spans: Spot[], blocks: number[], half = 0.42) => {
  for (const [a, b] of spans) { for (const [p, q] of pieces(a, b)) t.box(p, CORNICE[1], -0.5, q, 21.92, 0.02, PLAIN, 'lrb'); balusters(t, a, b, 21.92, -0.24, RAIL - 21.92, PLAIN, small ? 0.6 : 0.36, small ? 4 : 6) }
  for (const u of blocks) t.box(u - half, CORNICE[1], -0.62, u + half, RAIL - 0.16, 0.12, PLAIN, 'b').box(u - half - 0.07, RAIL - 0.16, -0.7, u + half + 0.07, RAIL + 0.06, 0.2, PLAIN)
}
function crowned(t: Shape) {
  gable(t); railing(t, [[4.6, 5.88], [6.72, 8.78], [9.62, 10.72], [11.88, 13.45]].flatMap(([a, b]): Spot[] => [[a, b], [-b, -a]]), [-9.2, -6.3, 6.3, 9.2])
  for (const { name, d, v } of SAINTS) { const h = 0.52; t.box(d - h, CORNICE[1], -0.8, d + h, v - 0.2, 0.22, PLAIN, 'b').box(d - h - 0.09, v - 0.2, -0.9, d + h + 0.09, v, 0.31, PLAIN); carve(t, name, d, v + 0.02, -0.29, 1.24) }
}

/** The steps follow the front; to the south the street rises and swallows the lowest. */
function stairs(t: Shape) {
  const { start, many, high, deep } = STEPS, half = END - 0.2; level(t, -half, half, FLOOR, -1.4, start, STAIR)
  for (let i = 0; i < many; i++) { const v = FLOOR - i * high, w = start + i * deep, last = i + 1 === many; wall(t, -half, half, v - high - (last ? 1 : 0), v, w, STAIR); if (!last) level(t, -half, half, v - high, w, w + deep, STAIR) }
  const side: Spot[] = [[-0.2, -1.4], [start + many * deep + 0.1, -1.4], ...Array.from({ length: many }, (_, k): Spot[] => { const i = many - 1 - k, w = start + i * deep + 0.12; return [[w, FLOOR - (i + 1) * high + 0.17], [w, FLOOR - i * high + 0.17]] }).flat(), [-0.2, FLOOR + 0.17]]
  for (const e of [-1, 1]) slab(t, side, e > 0 ? half : -half - 0.42, e > 0 ? half + 0.42 : -half, PLAIN, true)
}

/** Behind the corner the side goes back to the tower: granite, then a yellow wall under the same cornice and balustrade. */
function flank(s: Shape, e: 1 | -1) {
  const [u, w] = face(e * END), long = w - TOWERS[0][1] - TOWER - 0.1; on(s, u, w, (e * Math.PI) / 2)
  const way = (a: number, b: number): Spot => (e > 0 ? [a, b] : [-b, -a]), meet = e > 0 ? { l: CORNER } : { r: CORNER }
  wall(s, ...way(0, 1.5), 12, CORNICE[0], 0.02, GREY); wall(s, ...way(1.5, long), 12, CORNICE[0], 0, YELLOW)
  belt(s, ...way(0, 1.4), beam(FLAT), PLAIN, { ...meet, ends: '' }); belt(s, ...way(0, long), crown(FLAT), PLAIN, { ...meet, ends: '' }); teeth(s, ...way(0, long), 20.78, 20.94, FLAT + 0.06, FLAT + 0.17, 0.26, PLAIN)
  railing(s, [[1.1, 3.2], [4, 6.2], [7, 9.2]].map(([a, b]) => way(a, b)), [3.6, 6.6, 9.6].map((q) => q * e), 0.38)
}
/** The rooms behind the front lie under half an oval of lead that leans on the wall between the towers. */
function vault(s: Shape) {
  const m = (TOWERS[0][0] + TOWERS[1][0]) / 2, back = TOWERS[0][1] + TOWER, [low, high, wide, deep] = [21.7, 29.8, 11.9, 12.7], n = small ? 16 : 36
  on(s, 0, 0); lid(s, [...pieces(-END, END).flatMap(([a, b], i): Spot[] => (i ? [face(b, -0.3)] : [face(a, -0.3), face(b, -0.3)])), [14.4, back - 0.4], [-13.2, back - 0.4]], CORNICE[1] + 0.02, LEAD)
  on(s, m, back)
  leaded(s, (a, t) => { const q = (t * Math.PI) / 2, k = Math.max(Math.cos(q), 0) ** 0.78; return [Math.sin(a) * wide * k, low + Math.sin(q) ** 0.86 * (high - low), Math.cos(a) * deep * k] }, Array.from({ length: n + 1 }, (_, i) => (i / n - 0.5) * Math.PI), small ? 6 : 10, (i) => (i % 6 ? (small ? undefined : [0.05, 0.04]) : [0.2, 0.09]))
  // The wall between the towers, its ledge and the balustrade on it.
  const [a, b] = [TOWERS[0][0] + TOWER - m - 0.2, TOWERS[1][0] - TOWER - m + 0.2]; wall(s, a, b, 20, 31.6, 0, YELLOW, 20)
  edged(s, a, b, 0, [[0, 29.5], [0.07, 29.54], [0.07, 29.78], [0.16, 29.86], [0, 29.92]], WORN, 0, 0, ''); edged(s, a, b, 0, [[0, 31.3], [0.1, 31.36], [0.1, 31.6], [0.42, 31.8], [0.48, 32.1], [-0.8, 32.18]], WORN, 0, 0, '')
  const n5 = 5, step = (b - a) / n5; for (let i = 0; i < n5; i++) { balusters(s, a + i * step + 0.4, a + (i + 1) * step - 0.4, 32.16, -0.2, 1.78, WORN, small ? 0.6 : 0.38, small ? 4 : 6); if (i) s.box(a + i * step - 0.4, 32.1, -0.55, a + i * step + 0.4, 34, 0.1, WORN, 'b') }
  level(s, a, b, 32.12, -5, 0, LIGHT, false, 20)
}

export function front(s: Shape) {
  bent(s, BOW, (t) => { lower(t); upper(t); crowned(t); stairs(t) })
  flank(s, 1); flank(s, -1); vault(s)
}
