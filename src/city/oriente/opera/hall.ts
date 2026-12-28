/** The rest of the opera: its long walls with a gallery on top, the vault of zinc that runs all round, the tower over the stage, and the front to the Plaza de Isabel II. */
import { dice } from '../../../core/dice'
import { small } from '../../../core/small'
import { paint, type P3, type Shape } from '../../shape'
import type { Thing } from '../../thing'
import { inset } from '../garden'
import { at, ORIGIN } from '../places'
import { write } from '../../strokes'
import { arch, column, CROWN, DARK, DEEP, drawnIn, EAVES, entablature, EVEN, face, FIRST, framed, GABLE, GALLERY, glazed, GRANITE, grille, HULL, ledge, LIVELY, moulding, PALE, pane, plain, reveal, ring, SEAM, SMOOTH, STAGE, strip, TOWER, walls, WHITE, ZINC, type Wall } from './plan'

/** The front to the east by its place among the walls of the hull. */
const EAST = 3
/** How far the gallery stands back, and its glass behind the columns. */
const BACK = 1.15, GLASS = -0.95
const TILES = paint([0.4, 0.4, 0.385], 'plain', { rough: 0.9 }), FLAT = paint([0.42, 0.42, 0.41], 'plain', { rough: 0.95 })

/** A window with its frame. */
function window_(s: Shape, hole: number[], own: number, wide: number, sill = 0.16, rows = [0.66]) { reveal(s, hole, 0, 0.34, DEEP); glazed(s, hole, -0.34, own, 2, rows, 0.045); framed(s, hole, 0, wide, 0.07, PALE, sill) }
const lower = (low: number) => [[low, 0.14], [0.75, 0.14], [0.9, 0.05], [0.92, 0]].map(([v, w]) => [w, v] as const)

/** The foot of a bay: a barred window in granite, a square one over it. */
export function below(s: Shape, u: number, wide: number, foot: number, own: number, top = 8.4) {
  const c = u + wide / 2, a = [c - 0.62, c + 0.62, 1.75, 4.05], b = [c - 0.62, c + 0.62, 5.95, 7.7]
  plain(s, u, u + wide, foot, top, [a, b], GRANITE); window_(s, a, DARK, 0.14); window_(s, b, own, 0.14)
  for (let i = 1; i < 6; i++) { const x = a[0] + (i * 1.24) / 6; s.box(x - 0.013, a[2], -0.06, x + 0.013, a[3], -0.034, BARS, 'tbk') }
}
/** One bay of a long wall: over its foot a tall window with a balcony, a small one under the cornice. */
function bay(s: Shape, u: number, wide: number, foot: number, r: ReturnType<typeof dice>) {
  const c = u + wide / 2, d = [c - 0.68, c + 0.68, 9.75, 13], e = [c - 0.62, c + 0.62, 14.7, 16.3]
  below(s, u, wide, foot, r.next()); plain(s, u, u + wide, 8.4, 17, [d, e], SMOOTH); window_(s, d, r.next(), 0.24, 0, [0.38, 0.72]); window_(s, e, r.next(), 0.2)
  s.box(d[0] - 0.42, 13.42, 0, d[1] + 0.42, 13.62, 0.4, PALE, 'k').box(d[0] - 0.4, 9.12, 0, d[1] + 0.4, 9.32, 0.62, PALE, 'k')
  grille(s, d[0] - 0.36, d[1] + 0.36, 9.32, 10.28, 0.56, 0.13)
}
const BARS = paint([0.02, 0.022, 0.022], 'plain', { rough: 0.5, metal: 0.25 })
/** The base and the bands of the ground floor. */
export function banded(s: Shape, { long, l, r }: Wall, foot: number) { for (const form of [lower(foot), strip(4.85, 5.1, 0.1), strip(8.4, 9.1, 0.3)]) moulding(s, 0, long, form, EVEN, l, r) }
/** Lowest ground before a wall, seen from its floor. */
export const footing = (w: Wall, y: number, ground: (x: number, z: number) => number) => Math.min(...[0, 0.5, 1].map((t) => { const [x, z] = at(w.left[0] + (w.right[0] - w.left[0]) * t, w.left[1] + (w.right[1] - w.left[1]) * t), k = 1.5; return ground(x - Math.sin(w.turn) * k, z + Math.cos(w.turn) * k) })) - y - 0.6

/** The gallery over a wall: slender columns before dark glass, plain white at both ends. */
function gallery(s: Shape, wall: Wall, blank: number, gap: number, r: ReturnType<typeof dice>) {
  const { long } = wall, a = blank, b = long - blank, n = Math.max(1, Math.round((b - a) / gap)), head = 24.15
  for (const [p, q] of [[0, a], [b, long]]) plain(s, p, q, GALLERY - 0.8, head, [], WHITE)
  // Behind the columns: a low wall, the glass, the reveals at both ends, floor and ceiling.
  s.flat([[a, GALLERY - 0.8, 0], [b, GALLERY - 0.8, 0], [b, GALLERY + 0.35, 0], [a, GALLERY + 0.35, 0]], WHITE).flat([[a, GALLERY + 0.35, 0], [b, GALLERY + 0.35, 0], [b, GALLERY + 0.35, GLASS], [a, GALLERY + 0.35, GLASS]], WHITE)
  s.flat([[a, GALLERY + 0.35, 0], [a, GALLERY + 0.35, GLASS], [a, head, GLASS], [a, head, 0]], WHITE).flat([[b, GALLERY + 0.35, GLASS], [b, GALLERY + 0.35, 0], [b, head, 0], [b, head, GLASS]], WHITE).flat([[a, head, GLASS], [b, head, GLASS], [b, head, 0], [a, head, 0]], WHITE)
  for (let i = 0; i < n; i++) {
    const u0 = a + ((b - a) * i) / n, u1 = a + ((b - a) * (i + 1)) / n
    pane(s, [u0, u1, GALLERY + 0.35, head], GLASS, r.next() < 0.5 ? DARK : LIVELY)
    s.box(u0 - 0.05, GALLERY + 0.35, GLASS, u0 + 0.05, head, GLASS + 0.1, BARS, 'ktb'); s.box(u0, GALLERY + 1.9, GLASS, u1, GALLERY + 1.96, GLASS + 0.07, BARS, 'klr')
    if (i) s.lathe([[0.29, GALLERY + 0.35], [0.29, GALLERY + 0.47], [0.24, GALLERY + 0.55], [0.23, GALLERY + 2], [0.195, head - 0.24], [0.28, head - 0.12], [0.28, head]], small ? 7 : 10, WHITE, u0, -0.3)
  }
}

/** The middle of the front to the east: five arches, half columns on blocks over them, tall windows and what is played, all under the long gallery. */
function east(s: Shape, wall: Wall, foot: number) {
  const { long } = wall, wide = 5.12, from = long / 2 - wide * 2.5, beam = 7.35, floor = foot + 0.6
  for (const [a, b] of [[0, from], [long - from, long]]) {
    const c = (a + b) / 2
    plain(s, a, b, foot, 8.4, [[c - 0.75, c + 0.75, floor + 1.5, 5.1]], GRANITE); reveal(s, [c - 0.75, c + 0.75, floor + 1.5, 5.1], 0, 0.5, DEEP); s.flat([[c - 0.75, floor + 1.5, -0.5], [c + 0.75, floor + 1.5, -0.5], [c + 0.75, 5.1, -0.5], [c - 0.75, 5.1, -0.5]], DEEP)
    framed(s, [c - 0.75, c + 0.75, floor + 1.5, 5.1], 0, 0.2, 0.06, EVEN, 0.2)
    plain(s, a, b, 8.4, 17, [], SMOOTH)
    // A long banner over the whole pavilion.
    const [p, q, low, top] = [c - 1.75, c + 1.75, 9.5, 17.6]
    s.box(p, low, 0.86, q, top, 0.9, BANNER, '')
    for (const [i, letter] of [...'ÓPERA'].entries()) write(s, letter, c, top - 1.95 - i * 1.42, 0.91, 1.05, 0.17, CREAM)
  }
  for (let k = 0; k < 5; k++) {
    const u = from + k * wide, c = u + wide / 2, r = 1.36, spring = 4.35
    s.flat([[u, 0, 0], [u, foot, 0], [c - r, foot, 0], [c - r, 0, 0]], GRANITE).flat([[c + r, 0, 0], [c + r, foot, 0], [u + wide, foot, 0], [u + wide, 0, 0]], GRANITE)
    arch(s, { c, r, from: spring, u0: u, u1: u + wide, top: beam, w0: -1.1, w1: 0 }, GRANITE, 14, 'f')
    ring(s, c, r + 0.02, spring, 0.3, 0, 0.08, EVEN, 14)
    for (const e of [-1, 1]) { const [a, b] = [c + e * r, c + e * (r + 0.42)].sort((x, y) => x - y); s.box(a - 0.04, spring - 0.26, -1.1, b + 0.04, spring, 0.12, EVEN, 'k').box(a, foot, -1.1, b, 0, 0, GRANITE, 'kfb') }
    for (let i = 0; i < 2; i++) pane(s, [c - r + i * r, c - r + (i + 1) * r, floor, spring + r], -1, LIVELY)
    for (let i = 0; i <= 4; i++) { const x = c - r + (i * r) / 2; s.box(x - 0.035, floor, -1, x + 0.035, spring + r, -0.94, BARS, 'ktb') }
    for (const v of [floor + 2.6, spring]) s.box(c - r, v - 0.05, -1, c + r, v + 0.05, -0.93, BARS, 'klr')
    const door = [c - 0.8, c + 0.8, 9.6, 13.1], high = [c - 0.62, c + 0.62, 14.75, 16.2]
    plain(s, u, u + wide, 8.4, 17, [door, high], SMOOTH)
    window_(s, door, LIVELY, 0.24, 0, [0.4, 0.75]); window_(s, high, DARK, 0.18)
    s.box(door[0] - 0.4, 13.5, 0, door[1] + 0.4, 13.74, 0.42, PALE, 'k'); grille(s, c - 1.5, c + 1.5, 9.15, 10.15, 0.5, 0.14)
    if (k > 0 && k < 4) { const { tone, name } = PLAYED[k - 1]; s.box(c - 1.2, 9.95, 0.86, c + 1.2, 14.7, 0.9, tone, ''); write(s, name, c, 10.55, 0.91, 0.42, 0.075, CREAM); playbill(s, k, c, 12.7, 0.905) }
  }
  moulding(s, from - 0.7, long - from + 0.7, entablature(beam, 9.1, 0.42, 0.3), EVEN); moulding(s, from - 0.7, long - from + 0.7, entablature(16.9, FIRST + 0.1, 0.75, 0.42), PALE)
  for (let k = 0; k <= 5; k++) {
    const u = from + k * wide
    s.box(u - 0.6, foot, -0.1, u + 0.6, floor + 0.4, 0.55, EVEN, 'kb'); column(s, u, 0, floor + 0.4, beam, 0.4, 'plain', EVEN, 9)
    s.box(u - 0.62, 9.1, -0.1, u + 0.62, 10.1, 0.68, PALE, 'kb').box(u - 0.68, 10.1, -0.1, u + 0.68, 10.24, 0.74, PALE, 'kb'); column(s, u, 0.02, 10.24, 16.9, 0.45, 'rolled', PALE, 10)
  }
}
const BANNER = paint([0.33, 0.02, 0.055], 'plain', { rough: 0.8 }), CREAM = paint([0.76, 0.72, 0.64], 'plain', { rough: 0.8 }), INK = paint([0.05, 0.05, 0.06], 'plain', { rough: 0.8 }), BLAZE = paint([0.72, 0.3, 0.06], 'plain', { rough: 0.8 })
/** Three operas old enough to belong to everybody. */
export const PLAYED = [{ name: 'CARMEN', tone: paint([0.42, 0.035, 0.03], 'plain', { rough: 0.8 }) }, { name: 'AIDA', tone: paint([0.05, 0.19, 0.24], 'plain', { rough: 0.8 }) }, { name: 'TOSCA', tone: paint([0.2, 0.05, 0.19], 'plain', { rough: 0.8 }) }]
/** A fan, a pyramid under the sun, a dagger. */
function playbill(s: Shape, k: number, c: number, v: number, w: number) {
  const disc = (u: number, y: number, r: number, from: number, to: number, n: number, what = CREAM) => s.flat([[u, y, w], ...Array.from({ length: n + 1 }, (_, i): P3 => { const a = from + ((to - from) * i) / n; return [u + Math.cos(a) * r, y + Math.sin(a) * r, w] })], what)
  if (k === 1) for (let i = 0; i < 9; i++) disc(c, v - 0.7, 1.05, (0.1 + i * 0.09) * Math.PI, (0.17 + i * 0.09) * Math.PI, 2, i % 2 ? CREAM : INK)
  if (k === 2) { disc(c + 0.35, v + 0.5, 0.42, 0, Math.PI * 2, 18, BLAZE); s.flat([[c - 1, v - 0.8, w + 0.006], [c + 0.1, v - 0.8, w + 0.006], [c - 0.25, v + 0.55, w + 0.006]], CREAM).flat([[c + 0.1, v - 0.8, w + 0.006], [c + 0.75, v - 0.8, w + 0.006], [c - 0.25, v + 0.55, w + 0.006]], INK) }
  if (k === 3) { s.flat([[c, v - 1.05, w], [c + 0.13, v + 0.25, w], [c - 0.13, v + 0.25, w]], CREAM).flat([[c - 0.42, v + 0.25, w], [c + 0.42, v + 0.25, w], [c + 0.42, v + 0.36, w], [c - 0.42, v + 0.36, w]], BLAZE).flat([[c - 0.075, v + 0.36, w], [c + 0.075, v + 0.36, w], [c + 0.075, v + 0.85, w], [c - 0.075, v + 0.85, w]], INK); disc(c, v + 0.95, 0.13, 0, Math.PI * 2, 10, BLAZE) }
}

/** All walls of the hull, and the gallery that stands back over them. */
function hull(s: Shape, y: number, ground: (x: number, z: number) => number) {
  const sides = drawnIn(0), over = drawnIn(BACK), r = dice(1818)
  sides.forEach((wall, i) => {
    // Behind the first side stands the front to the garden.
    if (i === 0) return
    const foot = footing(wall, y, ground), short = i === 1 || i === 5
    face(s, wall, y)
    // The two long walls begin where the front ends.
    const skip = short ? 9.4 : 0, from = i === 1 ? skip : 0, to = wall.long - (i === 5 ? skip : 0)
    if (i === EAST) east(s, wall, foot)
    else { const n = Math.round((to - from) / 4.5); for (let k = 0; k < n; k++) bay(s, from + ((to - from) * k) / n, (to - from) / n, foot, r) }
    banded(s, wall, foot); moulding(s, 0, wall.long, entablature(17, FIRST, 0.8), PALE, wall.l, wall.r)
    // What the cornice carries, up to the gallery.
    moulding(s, 0, wall.long, [[0.05, FIRST], [0.05, GALLERY - 0.1], [0.12, GALLERY - 0.08], [0.12, GALLERY + 0.02], [-1.2, GALLERY + 0.04]], WHITE, wall.l, wall.r)
    const up = over[i], first = s.corners
    face(s, up, y)
    gallery(s, up, i === EAST ? 6.2 : short ? 9.5 : 4.2, i === EAST ? 1.95 : 2.25, r)
    moulding(s, 0, up.long, entablature(24.1, EAVES, 0.62), WHITE, up.l, up.r)
    ledge(s, first, y, GALLERY)
  })
}

/** The vault that rises from the gallery's cornice to the flat roof, its sheets of zinc folded over each other in seams. */
function vault(s: Shape, y: number) {
  const steps = 7, from = BACK + 0.35, deep = 8.6, on = (i: number): [number, number] => { const a = (i / steps) * Math.PI * 0.5; return [from + deep * (1 - Math.cos(a)), EAVES + (CROWN - EAVES) * Math.sin(a)] }
  const rings = Array.from({ length: steps + 1 }, (_, i) => { const [by, v] = on(i); return inset(HULL, by).map(([u, w]): P3 => { const [x, z] = at(u, w); return [x, v, z] }) })
  s.stand(0, y, 0)
  const n = HULL.length
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n, turn = walls(HULL, true)[j].turn, out = [-Math.sin(turn), Math.cos(turn)]
    // Smooth along its bend.
    const row = rings.map((ring, i) => { const a = (i / steps) * Math.PI * 0.5, up = Math.sin(a) * 1.3, by = Math.cos(a), l = Math.hypot(up, by), m: P3 = [(out[0] * by) / l, up / l, (out[1] * by) / l]; return [s.corner(ring[j], m, ZINC), s.corner(ring[k], m, ZINC)] })
    for (let i = 0; i < steps; i++) s.idx.push(row[i][0], row[i][1], row[i + 1][1], row[i][0], row[i + 1][1], row[i + 1][0])
    if (small) continue
    const [a, b] = [rings[0][j], rings[0][k]], long = Math.hypot(b[0] - a[0], b[2] - a[2]), many = Math.round(long / 1.15), way = [(b[0] - a[0]) / long, (b[2] - a[2]) / long]
    for (let q = 1; q < many; q++) {
      const d = (long * q) / many, line: P3[] = []
      for (const ring of rings) { const [p, r] = [ring[j], ring[k]], t0 = (p[0] - a[0]) * way[0] + (p[2] - a[2]) * way[1], t1 = (r[0] - a[0]) * way[0] + (r[2] - a[2]) * way[1]; if (d < t0 || d > t1) break; const t = (d - t0) / (t1 - t0); line.push([p[0] + (r[0] - p[0]) * t, p[1], p[2] + (r[2] - p[2]) * t]) }
      // On both sides of a sheet's edge, a hand high.
      for (let i = 0; i + 1 < line.length; i++) { const [p, r] = [line[i], line[i + 1]], up = 0.07, o = 0.05, lift = ([x, v, z]: P3): P3 => [x + out[0] * o, v + up, z + out[1] * o]; s.flat([p, r, lift(r), lift(p)], SEAM, true) }
    }
  }
  s.flat([...rings[steps]].reverse(), FLAT, true)
}

/** The tower over the stage: panels under a cornice, a gable to the garden and one to the city, with an arched window in it. */
function stage(s: Shape, y: number) {
  const { u0, u1, w0, w1 } = TOWER, c = (w1 - w0) / 2, foot = EAVES, high = GABLE - STAGE, band = 38.35
  const sides = walls([[u0, w0], [u0, w1], [u1, w1], [u1, w0]], true)
  sides.forEach((wall, i) => {
    const front = i % 2 === 0, { long, l, r } = wall
    face(s, wall, y)
    const first = s.corners, half = 1.75, sill = 34.4, spring = 40.4
    if (front) {
      plain(s, 0, long, foot, STAGE, [[c - half, c + half, sill, STAGE]], WHITE)
      // The gable, its window cut out of its foot.
      const slope = (u: number) => STAGE + high * (1 - Math.abs(u - c) / c), on = (t: number): [number, number] => [c + Math.cos(t) * half, spring + Math.sin(t) * half], n = 12
      for (const e of [-1, 1]) { const p: P3[] = [[e < 0 ? 0 : long, STAGE, 0], [c + e * half, STAGE, 0], [c + e * half, slope(c + e * half), 0]]; s.flat(e < 0 ? p : p.reverse(), WHITE) }
      for (let k = 0; k < n; k++) { const [a, b] = [on((k / n) * Math.PI), on(((k + 1) / n) * Math.PI)]; s.flat([[a[0], a[1], 0], [a[0], slope(a[0]), 0], [b[0], slope(b[0]), 0], [b[0], b[1], 0]], WHITE) }
      ring(s, c, half, spring, 0.32, 0, 0.12, PALE, n)
      for (const e of [-1, 1]) { const [a, b] = [c + e * half, c + e * (half + 0.32)].sort((p, q) => p - q); s.box(a, sill, 0, b, spring, 0.12, PALE, 'kb') }
      s.flat([[c - half, sill, -0.35], [c + half, sill, -0.35], [c + half, spring, -0.35], ...Array.from({ length: n + 1 }, (_, k): P3 => { const [u, v] = on((k / n) * Math.PI); return [u, v, -0.35] }), [c - half, spring, -0.35]], PANE)
      for (let k = 0; k <= 8; k++) { const u = c - half + (k * half) / 4, top = spring + Math.sqrt(Math.max(half * half - (u - c) ** 2, 0)); s.box(u - 0.035, sill, -0.35, u + 0.035, top, -0.28, BARS, 'ktb') }
      for (let v = sill; v < spring + half; v += 0.62) { const x = v > spring ? Math.sqrt(half * half - (v - spring) ** 2) : half; s.box(c - x, v - 0.03, -0.35, c + x, v + 0.03, -0.29, BARS, 'klr') }
      ledge(s, first, y, 34, true)
      // The slanting cornices.
      for (const e of [-1, 1]) { const a: P3 = [e < 0 ? -0.9 : long + 0.9, STAGE - 0.2, 0.42], b: P3 = [c, GABLE + 0.22, 0.42]; s.bar(e < 0 ? a : b, e < 0 ? b : a, 1.1, 0.62, PALE).bar(e < 0 ? [a[0] - 0.2, a[1] + 0.42, 0.55] : [b[0], b[1] + 0.42, 0.55], e < 0 ? [b[0], b[1] + 0.42, 0.55] : [a[0] + 0.2, a[1] + 0.42, 0.55], 1.3, 0.26, PALE) }
    } else plain(s, 0, long, foot, STAGE, [], WHITE)
    const open: [number, number][] = front ? [[0, c - half - 0.5], [c + half + 0.5, long]] : [[0, long]]
    for (const [a, b] of open) {
      moulding(s, a, b, strip(band, band + 0.3, 0.16), PALE, a === 0 ? l : 0, b === long ? r : 0)
      const n = Math.round((b - a) / 4.2)
      for (let k = 0; k < n; k++) { const p = a + ((b - a) * (k + 0.16)) / n, q = a + ((b - a) * (k + 0.84)) / n; framed(s, [p, q, 34.6, 37.6], 0, 0.1, 0.05, PALE); s.box(p, 34.5, 0, q, 34.6, 0.05, PALE, 'k') }
      moulding(s, a, b, entablature(STAGE - 1.1, STAGE, 0.6), PALE, a === 0 ? l : 0, b === long ? r : 0)
    }
  })
  // The two slopes, the low lantern along the ridge, the mast.
  const [x, z] = at(u0, (w0 + w1) / 2)
  s.stand(x, y, z, ORIGIN.turn)
  const deep = u1 - u0
  for (const e of [-1, 1]) { const q: P3[] = [[-0.8, STAGE + 0.25, e * (c + 0.8)], [deep + 0.8, STAGE + 0.25, e * (c + 0.8)], [deep + 0.8, GABLE + 0.6, 0], [-0.8, GABLE + 0.6, 0]]; s.flat(q, TILES, true) }
  s.box(3.2, GABLE - 1.2, -4.4, deep - 6.8, GABLE + 0.75, 4.4, ZINC, 'b').tube([[0.6, GABLE, 0], [0.6, GABLE + 4.6, 0]], [0.06, 0.025], BARS, 5)
}
const PANE = paint([0.03, 0.034, 0.038], 'plain', { rough: 0.12, metal: 0.25 })

const bare = { holes: [], lamps: [], room: [], posts: [] }
/** Long walls and the front to the city; and, seen from far over the roofs, the vault and the tower. */
export const operaHall: Thing = { name: 'opera hall', ...bare, build(s, ground) { hull(s, ground(...at(78, 0)), ground); s.stand(0, 0, 0) } }
export const operaRoof: Thing = { name: 'opera roof', ...bare, build(s, ground) { const y = ground(...at(78, 0)); vault(s, y); stage(s, y); s.stand(0, 0, 0) } }
