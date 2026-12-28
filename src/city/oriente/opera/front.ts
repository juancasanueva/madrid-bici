/** The front of the opera that looks over the garden to the palace: five arches of granite under a terrace, over them two storeys of half columns on a wall that swings back in its middle. */
import { paint, type P3, type Paint, type Shape } from '../../shape'
import { fence, type Spot, type Thing } from '../../thing'
import { at } from '../places'
import { own } from '../../espana/houses/plan'
import { banded, below, footing } from './hall'
import { arch, balusters, bow, CARVED, column, DARK, DEEP, entablature, EVEN, face, FIRST, FRAME, framed, glazed, GRANITE, grille, IRON, ledge, LIVELY, moulding, PALE, pane, plain, reveal, ring, SECOND, SMOOTH, strip, TERRACE, walls, type Wall } from './plan'

/** The corners of the land register, from left to right as seen from the garden: the arches below, and the wall over them. */
const LOW: [Spot, Spot] = [[79.7, -16.1], [81.3, 15.9]], HIGH: [Spot, Spot] = [[85.6, -17.6], [87.1, 17.4]]
/** How far the middle of each swings back. */
const SAG = 1.75
/** Where the columns stand, metres along each: five bays, and a narrow strip at both ends. */
export const BELOW = [2.55, 7.95, 13.32, 18.72, 24.09, 29.49], ABOVE = [3.4, 9.05, 14.7, 20.33, 25.98, 31.63]
const LONG = { low: 32.04, high: 35.03 }
/** The arches: half as wide, and up to where their sides go; the beam over them. */
const ARCH = { r: 1.75, from: 4.72, beam: 7.1, deep: 1.25 }

const lower = walls([[85.6, -17.6], ...bow(...LOW, SAG, [0, ...BELOW, LONG.low]), [87.1, 17.4]])
/** At both sides the wall goes on for two bays, until the wings begin. */
const upper = walls([[97.55, -19.3], [96, -20.2], ...bow(...HIGH, SAG, [0, ...ABOVE, LONG.high]), [97.5, 20.1], [98.4, 18.9]].slice(1, -1) as Spot[])

/** Behind the arcade the ground floor goes on along both sides, then a short wall back to that of the wings. */
const FLANKS = [walls([[97.55, -19.3], [96, -20.2], HIGH[0]]), walls([HIGH[1], [97.5, 20.1], [98.4, 18.9]])]
function flanks(s: Shape, y: number, ground: (x: number, z: number) => number) {
  FLANKS.flat().forEach((wall, i) => {
    const { long, l, r } = wall, foot = footing(wall, y, ground)
    face(s, wall, y); banded(s, wall, foot)
    if (long > 3) for (const k of [0, 1]) below(s, (long * k) / 2, long / 2, foot, own(1850 + i, k), TERRACE)
    else { plain(s, 0, long, foot, TERRACE, [], GRANITE); plain(s, 0, long, TERRACE, 17, [], SMOOTH); moulding(s, 0, long, entablature(16.95, FIRST, 0.78), PALE, l, r) }
  })
}
/** One arch with its gate: the pane of milky glass in the round, dark panes below, bars of iron before them, open or shut. */
function gate(s: Shape, wall: Wall, k: number, foot: number) {
  const { long } = wall, c = long / 2, { r, from, beam, deep } = ARCH
  arch(s, { c, r, from, u0: 0, u1: long, top: beam, w0: -deep, w1: 0 }, GRANITE, 16, 'f')
  s.flat([[0, foot, 0], [c - r, foot, 0], [c - r, 0, 0], [0, 0, 0]], GRANITE).flat([[c + r, foot, 0], [long, foot, 0], [long, 0, 0], [c + r, 0, 0]], GRANITE)
  ring(s, c, r + 0.02, from, 0.36, 0, 0.09, EVEN, 16)
  for (const e of [-1, 1]) { const [a, b] = [c + e * r, c + e * (r + 0.55)].sort((x, y) => x - y); s.box(a - 0.05, from - 0.3, -deep, b + 0.05, from, 0.13, EVEN, 'k') }
  const w = -deep + 0.12, half = (t: number, by = 0): P3 => [c + Math.cos(t) * (r - by), from + Math.sin(t) * (r - by), w]
  // The round over the doors.
  if (k === 2) for (let i = 1; i < 6; i++) s.bar([c, from + 0.05, w + 0.03], half((i / 6) * Math.PI), 0.05, 0.05, FRAME, [0, 0, 1])
  else for (const v of [0.62, 1.2]) s.box(c - Math.sqrt(r * r - v * v), from + v - 0.012, w, c + Math.sqrt(r * r - v * v), from + v + 0.012, w + 0.02, IRON, 'klr')
  const n = 14, hub = s.corner([c, from, w], [0, 0, 1], { tone: [0.5, 0, k === 2 ? DARK : LIVELY], feel: [0.07, 0, 0, 6] }), round = Array.from({ length: n + 1 }, (_, i) => { const p = half((i / n) * Math.PI); return s.corner(p, [0, 0, 1], { tone: [0.5 + (p[0] - c) / r / 2.4, (p[1] - from) / r / 2, k === 2 ? DARK : LIVELY], feel: [0.07, 0, 0, 6] }) })
  for (let i = 0; i < n; i++) s.idx.push(hub, round[i], round[i + 1])
  if (k !== 2) for (let i = 0; i < n; i++) s.flat([[c, from + 0.04, w + 0.012], half((i / n) * Math.PI, 0.05), half(((i + 1) / n) * Math.PI, 0.05)].map(([u, v]): P3 => [u, v, w + 0.012]), MILK)
  s.box(c - r, from - 0.16, w, c + r, from + 0.04, w + 0.12, FRAME, 'klr')
  // Doors: panes in a grid of iron.
  const top = from - 0.16
  for (let i = 0; i < 4; i++) pane(s, [c - r + (i * r) / 2, c - r + ((i + 1) * r) / 2, 0, top], w, i % 3 ? LIVELY : DARK)
  for (let i = 0; i <= 8; i++) { const u = c - r + (i * r) / 4; s.box(u - (i % 2 ? 0.02 : 0.045), 0, w, u + (i % 2 ? 0.02 : 0.045), top, w + 0.06, FRAME, 'ktb') }
  for (const v of [0.5, 1.5, 2.45, 3.25, 3.9]) s.box(c - r, v - 0.022, w, c + r, v + 0.022, w + 0.05, FRAME, 'klr')
  // The gate before them: shut in the middle and at both ends, folded back in the two others.
  const open = k === 1 || k === 3, g = -0.55
  if (!open) {
    const arc = (u: number) => (k === 2 ? 0.55 * (1 - ((u - c) / r) ** 2) : 0), bars = 22, tall = 3.72
    for (let i = 0; i <= bars; i++) { const u = c - r + 0.03 + ((2 * r - 0.06) * i) / bars, thick = i % 11 ? 0.013 : 0.035; s.box(u - thick, 0.05, g - 0.013, u + thick, tall + arc(u), g + 0.013, IRON, 'tb') }
    for (const v of [0.12, 0.62, 1.95]) s.box(c - r, v - 0.03, g - 0.02, c + r, v + 0.03, g + 0.02, IRON, 'lr')
    for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map((q) => c - r + (q * r) / 4); for (const v of [tall - 0.35, tall]) s.bar([a, v + arc(a), g], [b, v + arc(b), g], 0.05, 0.04, IRON) }
    // Scrolls between the two lowest bars.
    for (let i = 0; i < 11; i++) { const u = c - r + ((i + 0.5) * 2 * r) / 11; s.tube(Array.from({ length: 9 }, (_, j): P3 => { const a = (j / 8) * Math.PI * 2; return [u + Math.cos(a) * 0.12, 0.37 + Math.sin(a) * 0.2, g + 0.015] }), 0.014, IRON, 4) }
  } else for (const e of [-1, 1]) {
    const u = c + e * (r - 0.06)
    for (let i = 0; i < 8; i++) s.box(u - 0.013, 0.05, g + 0.02 + i * 0.15, u + 0.013, 3.75, g + 0.046 + i * 0.15, IRON, 'tb')
    for (const v of [0.12, 0.62, 1.95, 3.4, 3.75]) s.box(u - 0.02, v - 0.03, g, u + 0.02, v + 0.03, g + 1.1, IRON, '')
  }
}
const MILK = paint([0.3, 0.34, 0.32], 'plain', { rough: 0.25 }), FLOOR = paint([0.3, 0.095, 0.06], 'plain', { rough: 0.9 }), LEAD = paint([0.42, 0.42, 0.4], 'stone', { rough: 0.85 })

/** The parapet of the terrace: blocks over the columns, iron between them. */
const REST = 1.12
/** The arches and what rests on them. */
function arcade(s: Shape, y: number) {
  const foot = -0.5, many = lower.length
  lower.forEach((wall, i) => {
    face(s, wall, y)
    const { long, l, r } = wall, side = i === 0 || i === many - 1, end = i === 1 || i === many - 2
    if (side || end) {
      plain(s, 0, long, foot, ARCH.beam, side ? [[long / 2 - 0.85, long / 2 + 0.85, 0.9, 4.2]] : [], GRANITE)
      if (side) { const hole = [long / 2 - 0.85, long / 2 + 0.85, 0.9, 4.2]; reveal(s, hole, 0, 0.5, EVEN); glazed(s, hole, -0.5, LIVELY, 2, [0.36, 0.7]); framed(s, hole, 0, 0.26, 0.07, EVEN, 0.2) }
      else board(s, i === 1 ? long * 0.4 : long * 0.6)
    } else gate(s, wall, i - 2, foot)
    if (!(i >= 2 && i < many - 2)) moulding(s, 0, long, [[0.1, foot], [0.1, 0.32], [0.05, 0.42], [0, 0.44]], EVEN, l, r)
    moulding(s, 0, long, entablature(ARCH.beam, TERRACE, 0.72), EVEN, l, r)
    // Before the terrace: solid at the ends, a railing between the blocks over the columns.
    const v = TERRACE
    if (side || end) { s.box(0, v, -0.62, long, v + REST - 0.14, -0.12, EVEN, 'b').box(0, v + REST - 0.14, -0.7, long, v + REST, -0.04, EVEN); if (end) s.box(i === 1 ? 0 : long - 0.8, v, -0.75, i === 1 ? 0.8 : long, v + REST + 0.22, 0.02, EVEN, 'b') } else grille(s, 0.55, long - 0.55, v + 0.05, v + 1.05, -0.32, 0.135)
  })
  // The columns stand where two bays meet.
  for (let k = 0; k < BELOW.length; k++) {
    const wall = lower[k + 2]
    face(s, wall, y)
    s.box(-0.72, -0.4, -0.2, 0.72, 0.42, 0.72, EVEN, 'kb').box(-0.62, 0.42, -0.2, 0.62, 0.52, 0.62, EVEN, 'kb')
    column(s, 0, 0.02, 0.52, ARCH.beam, 0.45, 'plain', EVEN, 11)
    moulding(s, -0.62, 0.62, entablature(ARCH.beam, TERRACE, 0.72, 0.12), EVEN)
    s.box(-0.56, TERRACE, -0.78, 0.56, TERRACE + REST - 0.12, 0.1, EVEN, 'b').box(-0.63, TERRACE + REST - 0.12, -0.85, 0.63, TERRACE + REST + 0.05, 0.17, EVEN)
  }
  // The floor of the terrace, up to the wall behind.
  s.stand(0, y, 0)
  const front = lower.map((w) => w.left).slice(1).concat([lower[many - 1].left]), back = upper.slice(1, -1).map((w) => w.left).concat([upper[upper.length - 1].left])
  for (let i = 0; i + 1 < back.length; i++) { const [a, b, c, d] = [front[i], front[i + 1], back[i + 1], back[i]].map((p): P3 => { const [x, z] = at(...p); return [x, TERRACE + 0.03, z] }); s.flat([a, b, c, d], FLOOR) }
}

const GOLD = paint([0.62, 0.44, 0.14], 'plain', { rough: 0.35, metal: 0.25 }), BLUE = paint([0.2, 0.38, 0.55], 'plain', { rough: 0.4 }), PAPER = paint([0.72, 0.74, 0.7], 'plain', { rough: 0.5 })
/** What is played this month, in a gilt frame. */
function board(s: Shape, u: number) {
  const a = u - 0.52, b = u + 0.52
  s.box(a, 0.5, 0, b, 3.7, 0.16, GOLD, 'k').box(a - 0.08, 3.7, 0, b + 0.08, 3.84, 0.22, GOLD, 'k').box(a + 0.08, 0.6, 0.16, b - 0.08, 3.6, 0.175, PAPER, 'k')
  for (let i = 0; i < 7; i++) s.box(a + 0.14, 3.02 - i * 0.34, 0.175, a + 0.14 + 0.72 * [1, 0.7, 0.9, 0.6, 1, 0.8, 0.65][i], 3.2 - i * 0.34, 0.182, BLUE, 'k')
}

/** Two children with a garland round a shield, carved over an arch: seen from thirty metres below. */
function carving(s: Shape, c: number, v: number, w: number, r: number) {
  const n = 10, top = v + r + 0.75, half = r + 0.28
  // The field round the arch.
  for (let i = 0; i < n; i++) { const p = [i, i + 1].map((k) => { const a = (k / n) * Math.PI; return [c + Math.cos(a) * (r + 0.16), v + Math.sin(a) * (r + 0.16)] }), out = p.map(([u]) => Math.min(Math.max(u, c - half), c + half)); s.flat([[p[0][0], p[0][1], w], [out[0], top, w], [out[1], top, w], [p[1][0], p[1][1], w]], SAND) }
  for (const e of [-1, 1]) {
    const on = (u: number, y: number, o: number): P3 => [c + e * u, v + r + y, w + o]
    s.flat(e > 0 ? [[c + r + 0.16, v, w], [c + half, v, w], [c + half, top, w], [c + r + 0.16, top, w]] : [[c - half, v, w], [c - r - 0.16, v, w], [c - r - 0.16, top, w], [c - half, top, w]], SAND)
    // A child leaning on the arch: body, legs, an arm, the head; a wing behind it.
    s.tube([on(0.62, 0.42, 0.1), on(0.86, 0.2, 0.13), on(1.08, -0.06, 0.12)], [0.13, 0.17, 0.14], CARVED, 6).tube([on(1.08, -0.06, 0.12), on(1.32, -0.2, 0.12), on(1.42, -0.55, 0.08)], [0.12, 0.09, 0.05], CARVED, 5).tube([on(1.02, -0.02, 0.1), on(1.3, 0.04, 0.12), on(1.56, -0.18, 0.08)], [0.11, 0.085, 0.045], CARVED, 5)
    s.tube([on(0.66, 0.42, 0.16), on(0.46, 0.26, 0.2), on(0.34, 0.38, 0.17)], [0.07, 0.055, 0.045], CARVED, 5).lathe([[0.001, -0.125], [0.09, -0.08], [0.12, 0], [0.09, 0.09], [0.001, 0.125]].map(([a, b]) => [a, v + r + 0.6 + b] as const), 8, CARVED, c + e * 0.6, w + 0.14)
    s.flat([on(0.86, 0.36, 0.05), on(1.5, 0.62, 0.09), on(1.3, 0.24, 0.05)].sort((a, b) => (a[0] - b[0]) * e), CARVED, true).tube([on(1.45, 0.52, 0.06), on(1.66, 0.3, 0.09), on(1.6, 0.02, 0.09), on(1.68, -0.5, 0.05)], [0.05, 0.09, 0.08, 0.03], CARVED, 5)
  }
  // The shield, with a crown of leaves.
  s.lathe([[0.001, 0.17], [0.2, 0.15], [0.27, 0.05], [0.3, 0]].map(([a, b]) => [a, b] as const).reverse().map(([a, b]) => [a, v + r + 0.34 + b] as const), 10, CARVED, c, w + 0.05, 0.3).box(c - 0.22, v + r + 0.12, w, c + 0.22, v + r + 0.5, w + 0.13, CARVED, 'k').tube([[c - 0.36, v + r + 0.6, w + 0.08], [c, v + r + 0.72, w + 0.12], [c + 0.36, v + r + 0.6, w + 0.08]], [0.05, 0.08, 0.05], CARVED, 6)
}
const SAND: Paint = { ...CARVED, tone: CARVED.tone.map((t) => t * 0.86) }

/** A round window, its ring `wide`. */
function oculus(s: Shape, c: number, v: number, w: number, r: number, wide: number) {
  const n = 18, on = (i: number, k: number, o: number): P3 => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * k, v + Math.sin(a) * k, w + o] }
  for (let i = 0; i < n; i++) s.flat([on(i, r, 0.09), on(i, r + wide, 0.09), on(i + 1, r + wide, 0.09), on(i + 1, r, 0.09)], PALE).flat([on(i, r + wide, 0.09), on(i, r + wide, 0), on(i + 1, r + wide, 0), on(i + 1, r + wide, 0.09)], PALE).flat([on(i, r, 0.02), on(i, r, 0.09), on(i + 1, r, 0.09), on(i + 1, r, 0.02)], PALE)
  s.flat(Array.from({ length: n }, (_, i) => on(i, r, 0.022)), NIGHT)
}
const NIGHT = paint([0.045, 0.05, 0.052], 'plain', { rough: 0.1, metal: 0.25 })

/** The storey with the doors to the terrace. `middle`: how wide the bay is between its columns' axes. */
function first(s: Shape, wall: Wall, rich: boolean) {
  const { long, l, r } = wall, c = long / 2, v = TERRACE, door = rich ? [c - 0.86, c + 0.86, v, v + 3.2] : [c - 0.55, c + 0.55, v + 1, v + 3.4], beam = 16.95
  if (long < 3.6) plain(s, 0, long, v, beam, [], SMOOTH)
  else {
    plain(s, 0, long, v, beam, [door], SMOOTH)
    reveal(s, door, 0, 0.4, DEEP); glazed(s, door, -0.4, rich ? LIVELY : DARK, 2, [0.3, 0.74]); framed(s, door, 0, 0.24, 0.08, PALE)
    if (rich) {
      const spring = v + 4.05, half = 1.52
      // A flat field round the door up to the ledge under the arch.
      for (const e of [-1, 1]) { const [a, b] = [c + e * 1.34, c + e * 1.44].sort((x, y) => x - y); s.box(a, v, 0, b, spring - 0.2, 0.05, PALE, 'kb') }
      s.box(c - 1.95, spring - 0.2, 0, c + 1.95, spring, 0.14, PALE, 'k')
      ring(s, c, half, spring, 0.17, 0, 0.1, PALE, 14)
      carving(s, c, spring, 0.02, half)
      oculus(s, c, v + 6.95, 0, 0.42, 0.2)
    } else framed(s, [c - 0.8, c + 0.8, v + 4.5, v + 6.6], 0, 0.1, 0.05, PALE)
  }
  moulding(s, 0, long, strip(v, v + 0.5, 0.12), PALE, l, r)
  moulding(s, 0, long, entablature(beam, FIRST, 0.78), PALE, l, r)
}
/** The storey with the great windows, up to the balustrade. */
function second(s: Shape, wall: Wall, rich: boolean) {
  const { long, l, r } = wall, c = long / 2, v = FIRST, hole = rich ? [c - 1.12, c + 1.12, v + 1.5, v + 5.85] : [c - 0.6, c + 0.6, v + 1.5, v + 5.2], beam = 25.75
  if (long < 3.6) plain(s, 0, long, v, beam, [], SMOOTH)
  else {
    plain(s, 0, long, v, beam, [hole], SMOOTH)
    reveal(s, hole, 0, 0.45, DEEP); glazed(s, hole, -0.45, DARK, rich ? 1 : 2, rich ? [0.2, 0.4, 0.6, 0.8] : [0.5], 0.035); framed(s, hole, 0, 0.42, 0.06, PALE); framed(s, [hole[0] - 0.42, hole[1] + 0.42, hole[2], hole[3] + 0.42], 0, 0.09, 0.11, PALE)
  }
  // The band under the windows, and the cornice with its brackets.
  moulding(s, 0, long, [[0.02, v], [0.16, v + 0.02], [0.16, v + 0.24], [0.08, v + 0.3], [0.08, v + 1.12], [0.2, v + 1.2], [0.2, v + 1.36], [0, v + 1.42]], PALE, l, r)
  moulding(s, 0, long, entablature(beam, SECOND, 1.02), PALE, l, r)
  brackets(s, 0, long, beam)
  for (const p of [[0.4, Math.min(1.9, long * 0.3)], [Math.max(long - 1.9, long * 0.7), long - 0.4]]) if (long > 3.6) framed(s, [p[0] + 0.1, p[1] - 0.1, v + 0.45, v + 0.95], 0.08, 0.05, 0.03, PALE)
  // The balustrade: stone posts over the columns, turned ones between them.
  balusters(s, 0.42, long - 0.42, SECOND + 0.02, 0.4, 1.05, PALE)
}
function brackets(s: Shape, u0: number, u1: number, beam: number, w = 0) {
  const n = Math.max(1, Math.round((u1 - u0) / 0.72)), h = SECOND - beam
  for (let i = 0; i < n; i++) { const u = u0 + ((u1 - u0) * (i + 0.5)) / n; s.box(u - 0.12, beam + h * 0.66, w + 0.1, u + 0.12, beam + h * 0.78, w + 0.74, PALE, 'kt') }
}

/** Both storeys, at the corners the columns too. */
function body(s: Shape, y: number) {
  const parts = upper.flatMap((wall, i) => (i === 0 || i === upper.length - 1 ? halves(wall).map((w) => ({ wall: w, rich: false })) : [{ wall, rich: i > 1 && i < upper.length - 2 }]))
  for (const [storey, v] of [[first, TERRACE], [second, FIRST]] as const) {
    const from = s.corners
    for (const { wall, rich } of parts) { face(s, wall, y); storey(s, wall, rich) }
    const low = storey === first
    parts.forEach(({ wall }, i) => {
      face(s, wall, y)
      // Where two walls meet, one column; round the corner of the house one on each side.
      const corner = wall.l > 0.3, foot = low ? v + 0.5 : v + 1.42, beam = low ? 16.95 : 25.75, r = low ? 0.42 : 0.38
      for (const u of [corner || i === 0 ? 0.5 : 0, ...(wall.r > 0.3 || i === parts.length - 1 ? [wall.long - 0.5] : [])]) {
        if (low) s.box(u - 0.62, v, -0.1, u + 0.62, foot, 0.66, PALE, 'kb')
        else s.box(u - 0.6, v, -0.1, u + 0.6, foot, 0.62, PALE, 'kb').box(u - 0.66, foot - 0.14, -0.1, u + 0.66, foot, 0.68, PALE, 'k')
        column(s, u, 0.02, foot, beam, r, low ? 'plain' : 'leaves', PALE, 10)
        moulding(s, u - 0.56, u + 0.56, entablature(beam, low ? FIRST : SECOND, low ? 0.78 : 1.02, 0.5), PALE)
        if (!low) { brackets(s, u - 0.5, u + 0.5, beam, 0.42); s.box(u - 0.42, SECOND, 0.02, u + 0.42, SECOND + 1.5, 0.86, PALE, 'b').box(u - 0.48, SECOND + 1.5, -0.04, u + 0.48, SECOND + 1.64, 0.92, PALE) }
      }
    })
    ledge(s, from, y, v)
  }
  // Round the back, down to the roofs of the wings; and the flat roof behind the balustrade.
  const [a, z] = [upper[0], upper[upper.length - 1]], back = walls([z.right, [z.right[0] - 1.2, 8]]).concat(walls([[a.left[0] - 0.4, -8], a.left]))
  for (const wall of back) { face(s, wall, y); plain(s, 0, wall.long, FIRST - 0.4, SECOND, [], SMOOTH); moulding(s, 0, wall.long, strip(SECOND - 0.7, SECOND + 1, 0.3), PALE) }
  s.stand(0, y, 0)
  const flat = (p: Spot): P3 => { const [x, w] = at(...p); return [x, SECOND + 0.02, w] }, line = upper.slice(1, -1).map((w) => w.left).concat([z.left])
  for (let i = 0; i + 1 < line.length; i++) s.flat([line[i], line[i + 1], [97, line[i + 1][1]], [97, line[i][1]]].map((p) => flat(p as Spot)), LEAD, true)
}
/** The side of the front in two bays. */
function halves(w: Wall): Wall[] {
  const m: Spot = [(w.left[0] + w.right[0]) / 2, (w.left[1] + w.right[1]) / 2]
  return [{ ...w, right: m, long: w.long / 2, r: 0 }, { ...w, left: m, long: w.long / 2, l: 0 }]
}

const cloth = (tone: number[]) => paint(tone, 'cloth', { rough: 0.8 }), RED = cloth([0.52, 0.02, 0.025]), YELLOW = cloth([0.8, 0.45, 0.02]), CRIMSON = cloth([0.3, 0.012, 0.05]), POLE = paint([0.6, 0.6, 0.58], 'plain', { rough: 0.35, metal: 0.25 })
/** Three flags on the terrace, hanging in the calm: the city's, the country's, the region's. */
export const POLES = [-3.1, 0, 3.1]
function flags(s: Shape, y: number) {
  const wall = lower[4]
  face(s, wall, y)
  const c = wall.long / 2
  POLES.forEach((d, i) => {
    const u = c + d, top = TERRACE + (i === 1 ? 6.6 : 5.4), w = -1.15, wide = i === 1 ? 2.1 : 1.6, tall = i === 1 ? 3.3 : 2.9
    s.tube([[u, TERRACE, w], [u, top, w]], [0.05, 0.035], POLE, 7).lathe([[0.001, top], [0.07, top + 0.05], [0.07, top + 0.1], [0.001, top + 0.16]], 7, GOLD, u, w)
    const stripes: [number, Paint][] = i === 1 ? [[0.25, RED], [0.5, YELLOW], [0.25, RED]] : [[1, i ? RED : CRIMSON]]
    let from = 0
    // Held at the pole, the rest falls down beside it in folds.
    for (const [share, what] of stripes) {
      s.sheet(Array.from({ length: 11 }, (_, j) => Array.from({ length: 5 }, (_, k): P3 => { const t = j / 10, q = from + (share * k) / 4, drop = q * wide * 0.8, out = q * (0.32 + 0.3 * t); return [u + 0.04 + out * (1 + 0.12 * Math.sin(q * 19 + t * 3)), top - 0.12 - t * (tall * 0.55) - drop * (1 - 0.35 * t), w + 0.1 * Math.sin(q * 15 + t * 2.5 + i) * (0.3 + t)] })), what)
      from += share
    }
  })
}

/** What stands before the wall and stops wheels: the feet of the columns. */
const feet = lower.slice(2, -1).map((w) => w.left)
export const operaFront: Thing = {
  name: 'opera front', holes: [], lamps: [], room: [],
  posts: feet.flatMap(([u, w]) => { const [x, z] = at(u - 0.3, w); return fence([[x, z]], 0.75) }),
  build(s, ground) { const y = ground(...at(78, 0)); arcade(s, y); flanks(s, y, ground); body(s, y); flags(s, y); s.stand(0, 0, 0) },
}
