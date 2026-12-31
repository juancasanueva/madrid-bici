/** The bays of the Navy headquarters, storey by storey, as they stand between its pavilions on all three streets: great pointed arches on the granite, windows in threes, the tall windows of the main floor with a lantern on every sill, round lights under the cornice, and over it a gallery of paired arches with merlons. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { coin, quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { slab } from '../espana/mould'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { ATTIC, block, both, bowed, CARVED, CORNICE, corbel, EAVES, fine, hood, lantern, LEDGE, MARBLE, OUT, over, pointed, rope, ROW, sash, SHADED, shelf, shield, SMOOTH, SPRING, STONE, STRING } from './plan'

/** The great arch: half as wide and how high its bows go, in three steps back to the window; the foot of that. */
export const ARCH = [[1.72, 2.45], [1.42, 2.05], [1.1, 1.5]] as const, SILL = 7.85
/** One great arch in its stretch of the wall, k times as wide as those of the bays. */
export function great(s: Shape, u0: number, u1: number, c: number, seed: number, { k = 1, top = ROW, hooded = 2.13 } = {}) {
  const [a, b, g] = ARCH.map(([h, r]) => [h * k, r * k] as const), n = fine(12), foot = LEDGE[1] - 0.03, crown = SPRING + a[1]
  cell(s, u0, u1, foot, top, 0, pointed(c, a[0], foot, SPRING, a[1]), 0.5, STONE, SMOOTH, n); cell(s, c - a[0], c + a[0], foot, crown + 0.02, -0.5, pointed(c, b[0], foot, SPRING - 0.15, b[1]), 0.3, SMOOTH, SMOOTH, n); cell(s, c - b[0], c + b[0], foot, SPRING - 0.1 + b[1], -0.8, pointed(c, g[0], SILL, SPRING - 0.25, g[1]), 0.3, SMOOTH, SMOOTH, n)
  // A ledge inside, rolls on the edges of the two steps.
  if (!small) for (const [h, r, w, from] of [[a[0], a[1], -0.02, SPRING], [b[0], b[1], -0.52, SPRING - 0.15]]) { const line = over(h, r, 0, h, 5).map(([x, y]): Spot => [c + x, from + y]); rope(s, [[c - h, foot], ...line, [c + h, foot]], w, 0.055, SMOOTH) }
  const t = SPRING - 0.25, m = g[0] * 0.44; sash(s, [c - g[0] - 0.05, c + g[0] + 0.05, SILL - 0.05, t + g[1] + 0.05], -1.1, seed, [c - g[0] + 0.03, c - m, c + m, c + g[0] - 0.03], [SILL + 0.05, t + 0.02], [c], [1, 2, 3, 4, 6, 7].map((i) => SILL + (i * (t - SILL)) / 5))
  if (!hooded) return
  const line = over(a[0], a[1], 0.5, hooded, fine(8)).map(([x, y]): Spot => [c + x, SPRING + y]); hood(s, line, 0, 0.22, 0.17)
  if (!small) for (let i = 0; i + 1 < line.length; i++) for (const q of [0.25, 0.75]) { const u = line[i][0] + (line[i + 1][0] - line[i][0]) * q, v = line[i][1] + (line[i + 1][1] - line[i][1]) * q; s.box(u - 0.05, v - 0.13, 0, u + 0.05, v - 0.02, 0.09, CARVED, 'ktlr') }
}
/** The stout pier between two of them, half out of the wall with eight sides. */
export function pier(s: Shape, u: number, k = 1) { s.lathe([[0.56, LEDGE[1]], [0.56, 7.1], [0.5, 7.22], [0.46, 7.4], [0.43, 9.68], [0.5, 9.78], [0.5, 9.9], [0.6, 10], [0.6, 10.14], [0.52, SPRING], [0, SPRING + 0.02]].map(([r, v]) => [r * k, v] as const), 8, SMOOTH, u, -0.02, 0.86, [0.5, 1]) }

/** A narrow light with a round head: its wall, the glass deep in it. */
export function slot(s: Shape, u0: number, u1: number, v0: number, v1: number, c: number, half: number, foot: number, top: number, seed: number, w = 0, deep = 0.42) {
  cell(s, u0, u1, v0, v1, w, arched(c, half, foot, top - half), deep, STONE, SMOOTH, small ? 4 : 6); sash(s, [c - half - 0.03, c + half + 0.03, foot, top + 0.02], w - deep, seed, small ? [] : [c - half + 0.03, c + half - 0.03], [foot + 0.04, foot + (top - foot) * 0.62])
}
/** Two or three such lights over one ledge on knobs; the string from which their heads spring. */
export function lights(s: Shape, u0: number, u1: number, places: number[], seed: number, half = 0.31) {
  const foot = 14, top = 16.35, cuts = [u0, ...places.slice(1).map((p, i) => (p + places[i]) / 2), u1]
  places.forEach((c, i) => slot(s, cuts[i], cuts[i + 1], ROW, STRING[0], c, half, foot, top, own(seed, i)))
  const [a, b] = [places[0] - half, places[places.length - 1] + half]; block(s, a - 0.28, b + 0.28, foot - 0.22, foot, 0.24); block(s, a - 0.2, b + 0.2, foot - 0.32, foot - 0.22, 0.12)
  if (small) return
  for (const c of places) block(s, c - 0.08, c + 0.08, foot - 0.2, foot + 0.06, 0.32, CARVED); const v = top - half; for (const [x, y] of [[u0, a], ...places.slice(1).map((p, i): Spot => [places[i] + half, p - half]), [b, u1]]) block(s, x, y, v - 0.1, v, 0.05, SMOOTH)
}
/** One on its own, on a drop of leaves. */
export function lone(s: Shape, u0: number, u1: number, c: number, seed: number, half = 0.34, from = ROW) { slot(s, u0, u1, from, STRING[0], c, half, 14, 16.35, seed); block(s, c - half - 0.24, c + half + 0.24, 13.82, 14, 0.3); corbel(s, c, 13.82, 0.34, 0.8, 0.24) }

/** The tall windows of the main floor: half as wide, from where to where, how far their heads bow up. */
export const MAIN = { half: 1, foot: 17.68, from: 21.45, rise: 0.25 }
/** One of them: a sill that bows out under a lantern, a rope over its head, a panel with a shield between two pillars that end in drops. */
export function main(s: Shape, u0: number, u1: number, c: number, seed: number, { sill = true, half = MAIN.half, pillars = 1.52, light = true } = {}) {
  const { foot, from, rise } = MAIN, low = sill ? foot : STRING[1], deep = 0.42, top = from + rise, m = half * 0.5
  cell(s, u0, u1, STRING[1] - 0.02, ATTIC, 0, bowed(c, half, low, from, rise), deep, STONE, SMOOTH, fine(8))
  sash(s, [c - half - 0.03, c + half + 0.03, low, top + 0.02], -deep, seed, [c - half + 0.04, c - m, c + m, c + half - 0.04], [low + 0.05, low + (top - low) * 0.68], [c], [0.2, 0.44, 0.84].map((t) => low + (top - low) * t))
  if (sill) {
    shelf(s, [[c - 1.36, 0], [c - 1.36, 0.36], [c - 0.52, 0.36], [c - 0.3, 0.56], [c + 0.3, 0.56], [c + 0.52, 0.36], [c + 1.36, 0.36], [c + 1.36, 0]], [[-0.1, foot - 0.27], [-0.08, foot - 0.13], [0, foot - 0.1], [0, foot]], SMOOTH)
    s.lathe([[0.08, foot - 0.62], [0.2, foot - 0.58], [0.34, foot - 0.46], [0.36, foot - 0.4], [0.46, foot - 0.27]], small ? 6 : 10, CARVED, c, 0.02, 1, [0.5, 1]); both((e) => { block(s, c + e * 1.06 - 0.1, c + e * 1.06 + 0.1, foot - 0.44, foot - 0.26, 0.2, CARVED, 'kt'); block(s, c + e * 1.06 - 0.065, c + e * 1.06 + 0.065, foot - 0.66, foot - 0.44, 0.12, CARVED, 'kt') }); if (light) lantern(s, c, foot, 0.28, 0.98)
  }
  // The rope over its head and the shell in the middle of it.
  const n = fine(8), bow = (by: number, wide: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const x = (i / n) * 2 - 1; return [c + x * wide, from + by + rise * (1 - x * x)] })
  hood(s, bow(0, half), 0, 0.13, 0.07); rope(s, bow(0.2, half + 0.06), 0.06, 0.075); s.lathe([[0, top + 0.07], [0.16, top + 0.2], [0.1, top + 0.34], [0, top + 0.38]], small ? 4 : 8, SMOOTH, c, 0.06, 0.8, [0.5, 1])
  // The panel, in steps, pale marble in it.
  const steps = (by: number): Spot[] => [[-half - 0.1 + by, 22.02 + by], [half + 0.1 - by, 22.02 + by], [half + 0.1 - by, 23.04 - by], [0.6 - by, 23.04 - by], [0.6 - by, 23.44 - by], [-0.6 + by, 23.44 - by], [-0.6 + by, 23.04 - by], [-half - 0.1 + by, 23.04 - by]].map(([x, y]): Spot => [c + x, y])
  if (!small) slab(s, steps(0), 0, 0.05, SMOOTH, false, 'k'); slab(s, steps(0.14), 0, 0.055, MARBLE, false, 'k'); shield(s, c, 22.84, 0.05, 0.78); if (!small) both((e) => block(s, c + e * 0.62, c + e * 0.76, 22.4, 22.6, 0.14, CARVED))
  if (pillars) both((e) => pillar(s, c + e * pillars, 20.9, 23.62))
  block(s, c - 1.12, c + 1.12, ATTIC - 0.06, ATTIC + 0.14, 0.26); block(s, c - 1, c + 1, ATTIC - 0.16, ATTIC - 0.06, 0.14, CARVED); if (!small) both((e) => block(s, c + e * 0.82 - 0.06, c + e * 0.82 + 0.06, ATTIC - 0.26, ATTIC - 0.02, 0.22, CARVED))
}
/** A pillar half out of the wall that begins in a drop of leaves and ends in a bud. */
export function pillar(s: Shape, u: number, v0: number, v1: number, r = 0.17) {
  s.lathe([[0, v0 - 0.72], [r * 0.5, v0 - 0.66], [r * 1.15, v0 - 0.46], [r * 0.8, v0 - 0.3], [r * 1.35, v0 - 0.22], [r * 1.3, v0 - 0.06], [r, v0], [r * 0.96, v1 - 0.12], [r * 1.36, v1 - 0.06], [r * 1.36, v1 + 0.06], [r * 0.9, v1 + 0.14], [r * 0.66, v1 + 0.34], [0, v1 + 0.44]].filter((_, i) => !small || ![1, 4, 8, 10].includes(i)).map(([a, b]) => [a, b] as const), small ? 6 : 8, SMOOTH, u, 0.02, 1, [0.5, 1])
}
/** The round light under the cornice. */
export function attic(s: Shape, u0: number, u1: number, c: number, seed: number, r = 0.82) {
  const foot = ATTIC + 0.14, from = 25.94 - r; cell(s, u0, u1, ATTIC - 0.01, CORNICE[0], 0, arched(c, r, foot, from), 0.4, STONE, SMOOTH, fine(10)); sash(s, [c - r - 0.03, c + r + 0.03, foot, from + r + 0.02], -0.4, seed, [c - r + 0.03, c - r * 0.36, c + r * 0.36, c + r - 0.03], [foot + 0.04, from + 0.04]); hoop(s, c, from, r + 0.02, 0, 0.2, 0.08, SMOOTH, false, fine(16)); both((e) => block(s, c + e * (r + 0.02), c + e * (r + 0.22), foot, from, 0.08))
}

/** The gallery over the cornice: arched lights, a row of small teeth, a band with rounds of marble and carving between them. */
export function gallery(s: Shape, u0: number, u1: number, places: number[], seed: number, { half = 0.4, rounds = places, r = 0.42 } = {}) {
  const w = OUT, foot = 29.45, top = 30.95, cuts = [u0, ...places.slice(1).map((p, i) => (p + places[i]) / 2), u1]
  places.forEach((c, i) => { slot(s, cuts[i], cuts[i + 1], CORNICE[1] - 0.05, 31.4, c, half, foot, top, own(seed, i), w, 0.36); if (!small) { both((e) => { block(s, c + e * (half + 0.1), c + e * (half + 0.24), foot, 31.3, w + 0.05, SMOOTH, 'k', w) }) } })
  if (!places.length) quad(s, u0, u1, CORNICE[1] - 0.05, 31.4, w, STONE)
  block(s, u0, u1, 31.4, 31.54, w + 0.1, SMOOTH, 'klr', w); quad(s, u0, u1, 31.54, EAVES[0], w, STONE); if (!small) { for (let u = u0 + 0.12; u < u1 - 0.1; u += 0.3) s.box(u, 31.54, w, u + 0.16, 31.72, w + 0.12, SMOOTH, 'kt'); block(s, u0, u1, 31.72, 31.82, w + 0.09, SMOOTH, 'klr', w); block(s, u0, u1, 33.24, 33.36, w + 0.06, SMOOTH, 'klr', w) }
  for (const c of rounds) { coin(s, c, 32.55, w + 0.03, r, MARBLE, fine(14)); hoop(s, c, 32.55, r, w, 0.11, 0.09, SMOOTH, true, fine(14)) }
  if (small) return
  // Two scrolls of leaves between every two of them.
  const ends = [u0 + 0.2, ...rounds, u1 - 0.2]; for (let i = 0; i + 1 < ends.length; i++) { const [a, b] = [ends[i] + (i ? r + 0.12 : 0), ends[i + 1] - (i + 2 < ends.length ? r + 0.12 : 0)], m = (a + b) / 2, k = Math.min((b - a) / 2, 0.34); if (k < 0.1) continue; both((e) => { block(s, m - k, m + k, 32.55 + e * 0.33 - 0.05, 32.55 + e * 0.33 + 0.05, w + 0.09, CARVED, 'k', w); coin(s, m, 32.55 + e * 0.13, w + 0.05, k * 0.5, CARVED, 6) }) }
}
/** A flat pillar of the gallery, grooved, with a small head. */
export function strip(s: Shape, u: number, half = 0.36) {
  const w = OUT; block(s, u - half, u + half, CORNICE[1] - 0.05, EAVES[0] - 0.1, w + 0.2, SMOOTH, 'kb', w); block(s, u - half - 0.06, u + half + 0.06, CORNICE[1] - 0.05, 29.15, w + 0.26, SMOOTH, 'kb', w); block(s, u - half - 0.05, u + half + 0.05, 33.1, 33.32, w + 0.28, SMOOTH, 'k', w)
  if (!small) both((e) => quad(s, u + e * half * 0.42 - 0.035, u + e * half * 0.42 + 0.035, 29.4, 32.9, w + 0.202, SHADED))
}
/** Merlons in steps along the edge of the roof: a tall one over every pillar, small ones between. */
export function merlons(s: Shape, u0: number, u1: number, tall: number[], w = OUT - 0.05) {
  const v = EAVES[1]; for (const u of tall) { block(s, u - 0.34, u + 0.34, v, v + 0.62, w + 0.2, SMOOTH, 'b', w - 0.3); block(s, u - 0.22, u + 0.22, v + 0.62, v + 0.82, w + 0.12, SMOOTH, 'b', w - 0.22) }
  block(s, u0, u1, v, v + 0.24, w + 0.02, SMOOTH, 'blr', w - 0.22)
  for (let u = u0 + 0.5; u < u1 - 0.3; u += small ? 1.45 : 0.725) if (!tall.some((q) => Math.abs(q - u) < 0.6)) { block(s, u - 0.2, u + 0.2, v + 0.24, v + 0.44, w + 0.06, SMOOTH, 'b', w - 0.26); if (!small) block(s, u - 0.11, u + 0.11, v + 0.44, v + 0.56, w + 0.02, SMOOTH, 'b', w - 0.2) }
}

/** The storeys over the arches, between u0 and u1 in so many bays. */
export function storeys(s: Shape, u0: number, u1: number, many: number, seed: number) {
  const pitch = (u1 - u0) / many
  for (let i = 0; i < many; i++) { const a = u0 + i * pitch, b = a + pitch, c = (a + b) / 2, k = seed + i * 7; lights(s, a, b, [c - 1.08, c, c + 1.08], k); main(s, a, b, c, own(k, 4)); attic(s, a, b, c, own(k, 5)); gallery(s, a, b, [c - 0.78, c + 0.78], k + 3) }
  for (let i = 0; i <= many; i++) { const u = u0 + i * pitch, edge = i === 0 || i === many; if (!edge) { corbel(s, u, CORNICE[0] + 0.05, 0.42, 1.6, 0.62); strip(s, u) } if (!small && !edge) { block(s, u - 0.2, u + 0.2, STRING[0] - 0.42, STRING[1] - 0.05, 0.3, CARVED); corbel(s, u, STRING[0] - 0.4, 0.16, 0.34, 0.24) } }
  merlons(s, u0, u1, Array.from({ length: many - 1 }, (_, i) => u0 + (i + 1) * pitch)); block(s, u0, u1, CORNICE[0] - 0.24, CORNICE[0] - 0.02, 0.05, SMOOTH, 'klr')
}
/** A row of great arches with piers between them. */
export function arcade(s: Shape, u0: number, u1: number, many: number, seed: number) { const pitch = (u1 - u0) / many; for (let i = 0; i < many; i++) great(s, u0 + i * pitch, u0 + (i + 1) * pitch, u0 + (i + 0.5) * pitch, own(seed, i)); for (let i = 1; i < many; i++) pier(s, u0 + i * pitch) }
