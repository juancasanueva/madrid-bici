/** Santa Teresa y San José, 1928: a church like a castle, two grey towers with battlements about a sand-coloured front, behind it a dome of glazed tiles in the colours of an evening; beside it the convent of the barefoot Carmelites, white over a grey foot, battlements all the way round. */
import { small } from '../../../core/small'
import { arch, lit, ring } from '../../mayor/arcades'
import { DARK, framed, grille, IRON, ledge, LIVELY, moulding, pane, plain, reveal, strip, type Wall } from '../../oriente/opera/plan'
import type { Figure } from '../../oriente/figures'
import { paint, type P3, type Shape } from '../../shape'
import { turned, type Spot, type Thing } from '../../thing'
import { before, bracket, carving, NIGHT, opened, own, round, SASH, street } from './plan'

/** The pavement before the church lies a metre higher than FOOT, the one at the far corner of the convent two metres lower. */
export const FOOT = -12, EAVES = 15.4, WALK = 16.5
/** From left to right as seen from the square: the front of the church, then the convent round its corner to the court behind. */
const A: Spot = [-1021.1, -498.8], B: Spot = [-1036.8, -510.6]
export const CONVENT: Spot[] = [B, [-1035.4, -512.6], [-1061.8, -531.9], [-1074.2, -531.1], [-1084.5, -518.5], [-1075.8, -512.1], [-1068.6, -521.8], [-1066, -522], [-1041.8, -503.9]]
export const CHURCH: Spot[] = [A, B, [-1041.8, -503.9], [-1057.2, -481.9], [-1054, -479.6], [-1061.4, -469.6], [-1049.8, -460.8], [-1042.2, -470.8]], LOW = 11.8
const NAVE: Spot[] = [[-1023.4, -498.1], [-1033.2, -505.4], [-1052.5, -479.7], [-1042.7, -472.4]], RIDGE = 18.7, GUTTER = 15.9
export const DOME = { x: -1042.4, z: -477.4, r: 4.35, drum: 20.4 }
const PLASTER = lit(paint([0.63, 0.61, 0.56], 'plain', { rough: 0.88 })), SAND = lit(paint([0.57, 0.465, 0.305], 'stone', { rough: 0.85 })), BLOCKS = lit(paint([0.61, 0.52, 0.365], 'blocks', { rough: 0.84 })), GREY = lit(paint([0.37, 0.37, 0.36], 'blocks', { rough: 0.82 })), ASH = lit(paint([0.42, 0.42, 0.405], 'stone', { rough: 0.8 })), CLAY = paint([0.33, 0.13, 0.07], 'slate', { rough: 0.85 }), WOOD = paint([0.12, 0.055, 0.03], 'plain', { rough: 0.55 })

/** Battlements along a wall: small brackets, a parapet on them, and teeth on that. */
function teeth(s: Shape, wall: Wall, v: number, what: typeof SAND, out = 0.42, wide = 0.74, gap = 0.5, u0 = 0, u1 = wall.long, high = 1.15) {
  const { l, r } = wall, whole = u0 === 0 && u1 === wall.long, n = Math.max(1, Math.round((u1 - u0) / (small ? 1.5 : 0.72))), many = Math.max(1, Math.round((u1 - u0 + gap) / (wide + gap))), step = (u1 - u0 + gap) / many
  moulding(s, u0, u1, [[0, v - 1.15], [0.05, v - 1.1], [0.05, v - 1], [0, v - 0.95]], what, whole ? l : 0, whole ? r : 0, '')
  for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; bracket(s, Math.min(Math.max(u, u0 + 0.1), u1 - 0.1), v - 0.12, 0.2, 0.7, out - 0.04, what) }
  moulding(s, u0, u1, [[0, v - 0.14], [out - 0.05, v - 0.14], [out, v - 0.08], [out, v + 0.62], [out - 0.45, v + 0.62], [out - 0.45, v - 0.1]], what, whole ? l : 0, whole ? r : 0)
  for (let i = 0; i < many; i++) { const a = u0 + i * step, b = a + step - gap; s.box(a, v + 0.62, out - 0.42, b, v + 0.62 + high, out, what, 'b').box(a - 0.05, v + 0.62 + high, out - 0.47, b + 0.05, v + 0.74 + high, out + 0.05, what) }
}
/** A window of the convent under a bowed head, all its frame of sand-coloured stone with ears. */
function cell(s: Shape, c: number, v: number, seed: number, rich: boolean) {
  const hole = [c - 0.6, c + 0.6, v, v + 1.75], top = hole[3]
  opened(s, hole, 0.3, own(seed, 1), SAND, SASH, 3, [0.36, 0.7]); s.flat(Array.from({ length: 9 }, (_, i): P3 => { const a = (i / 8) * Math.PI; return [c + Math.cos(a) * 0.62, top + Math.sin(a) * 0.36, 0.03] }), SAND)
  ring(s, c, 0.6, top, 0.17, 0, 0.13, SAND, small ? 6 : 10, 0.34)
  for (const e of [-1, 1]) { const u = c + e * 0.69; s.box(u - 0.09, v, 0, u + 0.09, top, 0.11, SAND, 'k').box(Math.min(u, u + e * 0.22) - 0.05, top - 0.5, 0, Math.max(u, u + e * 0.22) + 0.05, top - 0.22, 0.13, SAND, 'k') }
  s.box(c - 0.9, v - 0.2, 0, c + 0.9, v, 0.2, SAND, 'k'); for (const e of [-1, 1]) bracket(s, c + e * 0.62, v - 0.2, 0.16, 0.3, 0.14, SAND)
  if (rich) { s.box(c - 0.42, top + 0.52, 0, c + 0.42, top + 1.3, 0.1, SAND, 'k').box(c - 0.78, top + 0.95, 0, c + 0.78, top + 1.12, 0.12, SAND, 'k').box(c - 0.24, top + 0.68, 0.1, c + 0.24, top + 1.14, 0.17, SAND, 'k'); if (!small) for (const e of [-1, 1]) s.tube([[c + e * 0.76, top + 1.04, 0.07], [c + e * 0.95, top + 0.86, 0.09], [c + e * 0.88, top + 0.56, 0.08], [c + e * 0.72, top + 0.62, 0.07]], 0.06, SAND, 5) }
  return hole
}
/** One side of the convent: a grey foot with small windows, three storeys of cells over it. */
function wing(s: Shape, y: number, wall: Wall, axes: number[], from: number, seed: number, plainly = false) {
  const { long, l, r } = wall, holes: number[][] = [], low: number[][] = []
  before(s, wall, y)
  const first = s.corners
  axes.forEach((c, i) => {
    ;[4.75, 8.75, 12.6].forEach((v, k) => { if (plainly) { const h = [c - 0.55, c + 0.55, v, v + 1.8]; opened(s, h, 0.22, own(seed + i, k), PLASTER); holes.push(h) } else holes.push(cell(s, c, v, seed + i * 3 + k, k === 1)) })
    const h = [c - 0.45, c + 0.45, 1.5, 2.75]; low.push(h); reveal(s, h, 0, 0.3, GREY); s.flat([[h[0], h[2], -0.28], [h[1], h[2], -0.28], [h[1], h[3], -0.28], [h[0], h[3], -0.28]], NIGHT); grille(s, h[0], h[1], h[2], h[3], -0.06, 0.15)
  })
  plain(s, from, long, -6.2, 3.6, low, GREY, 0.05); plain(s, from, long, 3.6, WALK, holes, PLASTER)
  moulding(s, from, long, strip(3.55, 3.75, 0.1), ASH, from ? 0 : l, r, '')
  if (!plainly) { moulding(s, from, long, strip(7.75, 7.95, 0.09), SAND, from ? 0 : l, r, ''); moulding(s, from, long, strip(12.05, 12.25, 0.09), SAND, from ? 0 : l, r, '') }
  teeth(s, wall, WALK, SAND, 0.42, 0.74, 0.5, from, long)
  ledge(s, first, y, 0)
}
const spread = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 0.5)) / n)
const PORTAL = 6.7

/** Between church and cells: the door of the convent, over it a window under a pointed arch, and a tall one between blind arches. */
function portal(s: Shape) {
  const c = 3.3, door = [c - 1.15, c + 1.15, 0.9, 3.5], tall = [c - 0.42, c + 0.42, 9.2, 14], spring = 5.2
  reveal(s, door, 0.05, 0.5, ASH); s.flat([[door[0], door[2], -0.4], [door[1], door[2], -0.4], [door[1], door[3], -0.4], [door[0], door[3], -0.4]], NIGHT); grille(s, door[0], door[1], door[2], door[3], -0.2, 0.18); framed(s, door, 0.05, 0.3, 0.14, ASH)
  plain(s, 0, PORTAL, -2, 4.1, [door], GREY, 0.05); plain(s, 0, PORTAL, 4.1, WALK, [tall, [c - 1.05, c + 1.05, 4.5, 7]], PLASTER); moulding(s, 0, PORTAL, strip(4, 4.25, 0.12), ASH)
  // The pointed window with its leaves of stone.
  const n = small ? 5 : 9, half = (e: number, k: number): P3[] => Array.from({ length: n + 1 }, (_, i): P3 => { const t = i / n, a = t * 1.05; return [c + e * (1.05 * k - (1 - Math.cos(a)) * 2.1), spring + Math.sin(a) * 1.85 * k, 0.08] })
  const arcs = [-1, 1].map((e) => half(e, 1)); s.flat([[c - 1.05, 4.5, -0.25], [c + 1.05, 4.5, -0.25], [c + 1.05, 7, -0.25], [c - 1.05, 7, -0.25]], NIGHT)
  for (const [i, e] of [-1, 1].entries()) { for (let k = 0; k < n; k++) { const [p, q] = [arcs[i][k], arcs[i][k + 1]], edge = c + e * 1.1; s.flat(e > 0 ? [[p[0], p[1], 0.02], [edge, p[1], 0.02], [edge, q[1], 0.02], [q[0], q[1], 0.02]] : [[edge, p[1], 0.02], [p[0], p[1], 0.02], [q[0], q[1], 0.02], [edge, q[1], 0.02]], SAND) } s.tube([[c + e * 1.05, 4.5, 0.08], ...arcs[i]], 0.13, SAND, 6); if (!small) for (let k = 1; k <= n; k += 2) carving(s, arcs[i][k][0] + e * 0.32, arcs[i][k][1] + 0.1, 0.06, 0.32, SAND) }
  s.box(c - 1.3, 4.3, 0, c + 1.3, 4.52, 0.22, SAND, 'k').box(c - 0.03, 4.5, -0.22, c + 0.03, 6.9, -0.16, SASH, 'ktb').box(c - 1.05, 5.5, -0.22, c + 1.05, 5.56, -0.16, SASH, 'klr'); carving(s, c, 7.35, 0.1, 0.6, SAND)
  opened(s, tall, 0.35, DARK, SAND, SASH, 2, [0.2, 0.42, 0.48, 0.74]); framed(s, tall, 0, 0.2, 0.12, SAND, 0.2); s.box(tall[0], 11.35, -0.3, tall[1], 11.95, 0.02, SAND, 'klr'); carving(s, c, 11.6, 0.05, 0.3, SAND)
  for (const e of [-1, 1]) { const m = c + e * 1.65; for (const d of [-0.42, 0.42]) s.box(m + d - 0.07, 9.4, 0, m + d + 0.07, 14, 0.1, SAND, 'k'); ring(s, m, 0.35, 14, 0.14, 0, 0.1, SAND, small ? 6 : 10, 0.75); bracket(s, m - 0.42, 9.4, 0.18, 0.5, 0.14, SAND); bracket(s, m + 0.42, 9.4, 0.18, 0.5, 0.14, SAND) }
  ring(s, c, 0.42, 14, 0.2, 0, 0.14, SAND, small ? 6 : 10, 0.8); s.flat(Array.from({ length: 9 }, (_, i): P3 => { const a = (i / 8) * Math.PI; return [c + Math.cos(a) * 0.44, 14 + Math.sin(a) * 0.8, 0.03] }), NIGHT)
}

/** Where the towers stand along the front, and what is between them. */
const MID = 9.75, SIDE = 6.95, REACH = 2.55
/** A tower of eight sides, grey, blind tracery under its battlements. */
function tower(s: Shape, y: number, wall: Wall, u: number) {
  const [x, z] = turned({ x: wall.left[0], z: wall.left[1], turn: wall.turn }, u, -1.05)
  round(x, z, REACH, 8, wall.turn).forEach((side, i) => {
    before(s, side, y)
    const { long, l, r } = side, c = long / 2, way = Math.min(i, 8 - i), slit = way === 0 || way === 2 ? [c - 0.36, c + 0.36, 10.4, 13.9] : null, from = s.corners
    plain(s, 0, long, -1.5, 19.3, slit ? [slit] : [], GREY)
    if (slit) { opened(s, slit, 0.3, DARK, ASH, WOOD, 1, [0.5]); framed(s, slit, 0, 0.1, 0.05, ASH) }
    moulding(s, 0, long, [[0.2, -1.5], [0.2, 1.9], [0.06, 2.1], [0, 2.12]], ASH, l, r, ''); moulding(s, 0, long, strip(9.2, 9.42, 0.1), ASH, l, r, ''); moulding(s, 0, long, strip(15, 15.2, 0.1), ASH, l, r, '')
    // Blind arches: two slim ones over a field of squares.
    for (const e of [-1, 1]) { const m = c + e * 0.3; for (const d of [-0.24, 0.24]) s.box(m + d - 0.04, 15.6, 0, m + d + 0.04, 17.1, 0.07, ASH, 'k'); ring(s, m, 0.2, 17.1, 0.08, 0, 0.07, ASH, 6, 0.5); s.box(m - 0.2, 14.15, 0, m + 0.2, 14.75, 0.06, ASH, 'k') }
    if (way === 1) { const h = [c - 0.32, c + 0.32, 3.9, 6]; s.flat([[h[0], h[2], 0.02], [h[1], h[2], 0.02], [h[1], h[3], 0.02], [c, h[3] + 0.8, 0.02], [h[0], h[3], 0.02]], NIGHT); for (const e of [-1, 1]) s.tube([[c + e * 0.36, h[2], 0.05], [c + e * 0.36, h[3], 0.05], [c, h[3] + 0.9, 0.05]], 0.07, ASH, 5); s.box(h[0] - 0.12, h[2] - 0.2, 0, h[1] + 0.12, h[2], 0.2, ASH, 'k') }
    teeth(s, side, 18.7, ASH, 0.34, 0.72, 0.42, 0, long, 0.95); ledge(s, from, y, 1)
  })
  s.stand(x, y, z, wall.turn); s.lathe([[REACH * 1.05, 19], [0, 19.1]], 8, ASH)
}
/** A slim spire of stone with buds on its edges. */
function pinnacle(s: Shape, u: number, w: number, v: number, high: number, r: number) {
  s.box(u - r, v, w - r, u + r, v + high * 0.45, w + r, SAND, 'b').box(u - r * 1.3, v + high * 0.45, w - r * 1.3, u + r * 1.3, v + high * 0.5, w + r * 1.3, SAND)
  s.lathe([[r * 1.25, v + high * 0.5], [r * 0.62, v + high * 0.75], [r * 0.18, v + high * 0.95], [r * 0.42, v + high * 0.97], [0.001, v + high]], 4, SAND, u, w)
  if (!small) for (const k of [0.58, 0.68, 0.78, 0.87]) for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, d = r * 1.35 * (1 - (k - 0.5) * 1.75); s.lathe([[0.001, -r * 0.3], [r * 0.26, 0], [0.001, r * 0.36]].map(([q, h]) => [q, v + high * k + h] as const), 4, SAND, u + Math.sin(a) * d, w + Math.cos(a) * d) }
}

function front(s: Shape, y: number, wall: Wall) {
  before(s, wall, y)
  const from = s.corners, a = 5, b = 14.5, w = 0.1, floor = 1, cut = [a, 8.12, 11.38, b], arches: [number, number, number][] = [[SIDE - 0.3, 0.92, 4.2], [MID, 1.36, 4.5], [2 * MID - SIDE + 0.3, 0.92, 4.2]]
  // Steps, and the porch: three arches behind grilles, wood and lamps within.
  for (let i = 0; i < 4; i++) s.box(a - 0.2, -1, w, b + 0.2, floor - i * 0.17, w + 0.5 + i * 0.36, ASH, 'kb')
  arches.forEach(([c, r, spring], i) => {
    arch(s, { c, r, from: spring, u0: cut[i], u1: cut[i + 1], top: 7.6, w0: -0.55, w1: w }, SAND, small ? 8 : 14, 'f'); ring(s, c, r, spring, 0.2, w, 0.12, SAND, small ? 8 : 14); ring(s, c, r + 0.42, spring + 0.3, 0.2, w, 0.3, SAND, small ? 8 : 14, r + 0.3)
    grille(s, c - r, c + r, floor, spring + 0.2, -0.3, 0.14); grille(s, c - r, c + r, spring + 0.2, spring + r * 0.6, -0.3, 0.2)
    s.box(c - r * 0.8, floor, -2, c + r * 0.8, i === 1 ? 5.1 : 3.4, -1.86, WOOD, 'kb')
    pane(s, [cut[i], cut[i + 1], floor, 7.4], -2, LIVELY)
    for (const e of [-1, 1]) for (const d of [0.12, 0.34]) s.lathe([[0.15, floor], [0.15, floor + 0.3], [0.1, floor + 0.42], [0.095, spring - 0.35], [0.17, spring - 0.05], [0.17, spring + 0.04]], 7, SAND, c + e * (r + d), w + 0.06)
  })
  s.flat([[a, floor + 0.01, w], [b, floor + 0.01, w], [b, floor + 0.01, -2], [a, floor + 0.01, -2]], ASH).flat([[a, 7.35, -2], [b, 7.35, -2], [b, 7.35, 0], [a, 7.35, 0]], SAND)
  // The wall over it, two slim windows and the saint between them.
  const slim = [MID - 2.4, MID + 2.4].map((c) => [c - 0.44, c + 0.44, 10.2, 14.3]), gallery = [a + 0.9, b - 0.9, 16.4, 18.25]
  plain(s, a, b, 7.6, 18.9, [...slim, gallery], BLOCKS, w)
  slim.forEach((h, i) => { reveal(s, h, w, 0.4, SAND); s.box(h[0], h[2], -0.3, h[1], h[3], -0.26, NIGHT, 'klrtb'); pane(s, h, -0.25, DARK); framed(s, h, w, 0.16, 0.08, SAND); s.box(h[0] - 0.24, 9.75, w, h[1] + 0.24, 10.1, w + 0.26, SAND, 'k'); carving(s, (h[0] + h[1]) / 2, 9.62, w + 0.06, 0.34, SAND); s.box((h[0] + h[1]) / 2 - 0.025, h[2], -0.24, (h[0] + h[1]) / 2 + 0.025, h[3], -0.2, WOOD, 'ktb') })
  s.lathe([[0.1, 9.4], [0.24, 9.75], [0.2, 9.95], [0.44, 10.35], [0.5, 10.6], [0.5, 10.72], [0, 10.73]], 10, SAND, MID, w + 0.2); carving(s, MID, 10.2, w + 0.42, 0.4, SAND)
  for (const e of [-1, 1]) pinnacle(s, MID + e * 0.62, w + 0.16, 10.8, 3, 0.09)
  s.lathe([[0.55, 13.35], [0.6, 13.5], [0.42, 13.7], [0.3, 14.3], [0.12, 14.9], [0.18, 15], [0.001, 15.25]], 6, SAND, MID, w + 0.2)
  // The gallery under a flat arch.
  reveal(s, gallery, w, 1.4, SAND); s.flat([[gallery[0], gallery[2], -1.3], [gallery[1], gallery[2], -1.3], [gallery[1], gallery[3], -1.3], [gallery[0], gallery[3], -1.3]], NIGHT)
  const bow = (t: number, up: number): P3 => [a + 0.55 + (b - a - 1.1) * t, 17.55 + Math.sin(Math.PI * t) * 1 + up, w + 0.14], n = small ? 8 : 16
  s.tube(Array.from({ length: n + 1 }, (_, i) => bow(i / n, 0)), 0.17, SAND, 6)
  for (let i = 0; i < n; i++) { const [p, q] = [bow(i / n, 0), bow((i + 1) / n, 0)]; s.flat([[p[0], Math.min(p[1], 18.3), w + 0.06], [q[0], Math.min(q[1], 18.3), w + 0.06], [q[0], 18.3, w + 0.06], [p[0], 18.3, w + 0.06]], SAND) }
  s.box(a, 15.55, w, b, 15.8, w + 0.26, SAND, 'k').box(gallery[0], 16.4, w - 0.25, gallery[1], 17.05, w - 0.05, SAND, 'b')
  for (let i = 0; i < 9; i++) { const u = a + 0.75 + ((b - a - 1.5) * i) / 8; if (i % 2 === 0) pinnacle(s, u, w + 0.16, 15.1, 2.7, 0.11); bracket(s, u, 15.55, 0.16, 0.42, 0.2, SAND) }
  // Battlements that climb to the middle, a cross on them.
  const steps: [number, number, number][] = [[a, a + 1.9, 19.3], [a + 1.9, a + 3.3, 19.9], [a + 3.3, b - 3.3, 20.6], [b - 3.3, b - 1.9, 19.9], [b - 1.9, b, 19.3]]
  for (const [p, q, v] of steps) { s.box(p, 18.8, w - 0.6, q, v, w + 0.24, SAND, 'b'); const many = Math.max(1, Math.round((q - p) / 1.05)); for (let i = 0; i < many; i++) { const m = p + ((q - p) * (i + 0.5)) / many; s.box(m - 0.3, v, w - 0.4, m + 0.3, v + 0.8, w + 0.24, SAND, 'b') } }
  s.box(a, 18.7, w, b, 18.95, w + 0.34, SAND, 'k')
  for (const u of [a + 0.15, b - 0.15]) pinnacle(s, u, w - 0.1, 18.6, 6.2, 0.36)
  s.lathe([[0.3, 21.4], [0.2, 21.7], [0.08, 21.9]], 8, SAND, MID, w - 0.1); s.box(MID - 0.05, 21.8, w - 0.14, MID + 0.05, 23.6, w - 0.06, IRON).box(MID - 0.62, 22.75, w - 0.14, MID + 0.62, 22.85, w - 0.06, IRON)
  if (!small) for (const [p, q] of [[0, 1], [1, 0], [-1, 0]] as const) s.lathe([[0.001, -0.16], [0.13, 0], [0.001, 0.16]].map(([r, h]) => [r, 22.8 + q * 0.8 + h] as const), 6, IRON, MID + p * 0.62, w - 0.1)
  ledge(s, from, y, floor)
}

/** The colours of the dome from its foot upwards: how far up each reaches. */
const EVENING: [number, number[]][] = [[0.05, [0.5, 0.44, 0.3]], [0.13, [0.085, 0.05, 0.16]], [0.2, [0.2, 0.09, 0.17]], [0.27, [0.3, 0.12, 0.12]], [0.35, [0.45, 0.2, 0.09]], [0.44, [0.56, 0.3, 0.1]], [0.53, [0.63, 0.42, 0.17]], [0.61, [0.68, 0.53, 0.3]], [0.68, [0.7, 0.63, 0.48]], [0.75, [0.66, 0.62, 0.55]], [0.81, [0.16, 0.09, 0.22]], [0.87, [0.56, 0.36, 0.12]], [0.93, [0.64, 0.5, 0.24]], [1, [0.42, 0.24, 0.1]]]
function dome(s: Shape, y: number, turn: number) {
  const { x, z, r, drum } = DOME
  round(x, z, r + 0.15, 8, turn).forEach((side, i) => {
    before(s, side, y)
    const c = side.long / 2, h = [c - 0.45, c + 0.45, GUTTER + 1.5, drum - 1]
    plain(s, 0, side.long, GUTTER - 1.5, drum, [h], BLOCKS); opened(s, h, 0.3, own(i, 80), SAND, SASH, 2); framed(s, h, 0, 0.18, 0.1, SAND); ring(s, c, 0.45, h[3], 0.18, 0, 0.1, SAND, 8, 0.5)
    moulding(s, 0, side.long, [[0, drum - 0.5], [0.2, drum - 0.4], [0.3, drum - 0.15], [0.45, drum], [0.45, drum + 0.12], [-0.3, drum + 0.16]], SAND, side.l, side.r, ''); pinnacle(s, 0, 0.05, drum - 0.4, 2, 0.17)
  })
  s.stand(x, y, z, turn)
  const high = 6.9, on = (t: number): [number, number] => { const a = t * 1.42 - 0.12; return [Math.cos(a) * r * (1 + 0.02 * Math.sin(t * 3)), drum + 0.35 + (Math.sin(a) + 0.12) * high * 0.9] }
  let t0 = 0
  for (const [t1, tone] of EVENING) { const what = paint(tone, 'plain', { rough: 0.16 }), n = Math.max(1, Math.round((t1 - t0) * (small ? 14 : 30))); s.lathe(Array.from({ length: n + 1 }, (_, i) => on(t0 + ((t1 - t0) * i) / n)), 40, what); t0 = t1 }
  // A crown of stone.
  const [k, v] = on(1)
  s.lathe([[k + 0.05, v - 0.06], [k + 0.08, v + 0.1], [k * 0.8, v + 0.2], [k * 0.72, v + 0.75], [k * 0.95, v + 0.95], [k * 0.6, v + 1.2], [0.3, v + 1.9], [0.12, v + 2.4], [0.2, v + 2.55], [0.001, v + 2.8]], 12, SAND)
  if (!small) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; pinnacle(s, Math.sin(a) * k * 0.95, Math.cos(a) * k * 0.95, v + 0.1, 1.3, 0.09) }
}

/** The long roof of the nave: clay tiles from the ridge down to both walls. */
function nave(s: Shape, y: number) {
  const sides = street(NAVE, true)
  sides.forEach((wall, i) => {
    before(s, wall, y)
    const holes: number[][] = []
    if (i % 2) for (const c of spread(1.5, wall.long - 1.5, 6)) { const h = [c - 0.4, c + 0.4, LOW + 1.2, GUTTER - 1.1]; holes.push(h); opened(s, h, 0.3, own(i * 9, c), SAND, SASH, 1); framed(s, h, 0, 0.12, 0.06, SAND) }
    plain(s, 0, wall.long, LOW - 0.6, GUTTER, holes, PLASTER); if (i % 2) for (const c of spread(1.5, wall.long - 1.5, 7)) pinnacle(s, c + 2.2, 0.1, GUTTER - 0.6, 2.6, 0.2)
    else s.flat([[0, GUTTER, 0], [wall.long, GUTTER, 0], [wall.long / 2, RIDGE, 0]], PLASTER)
    moulding(s, 0, wall.long, strip(GUTTER - 0.3, GUTTER, 0.2), SAND, wall.l, wall.r, '')
  })
  s.stand(0, y, 0)
  const mid = (a: Spot, b: Spot): P3 => [(a[0] + b[0]) / 2, RIDGE, (a[1] + b[1]) / 2], [a, b, c, d] = NAVE, low = ([x, z]: Spot): P3 => [x, GUTTER - 0.02, z], [e, f] = [mid(a, b), mid(c, d)]
  s.flat([low(b), low(c), f, e], CLAY).flat([low(d), low(a), e, f], CLAY)
}

export const teresa: Thing = {
  name: 'Santa Teresa', holes: [], lamps: [], room: [],
  posts: [2.9, 16.6].map((u) => { const [wall] = street([A, B]), [x, z] = turned({ x: wall.left[0], z: wall.left[1], turn: wall.turn }, u, -1.05); return { x, z, r: 3 } }),
  build(s) {
    const y = FOOT, church = street(CHURCH, true), convent = street(CONVENT)
    front(s, y, church[0]); before(s, church[0], y); plain(s, 0, church[0].long, 7.4, LOW + 0.2, [], GREY, -1.2)
    tower(s, y, church[0], 2.9); tower(s, y, church[0], 16.6)
    // The flanks and the back of the church, low and plain.
    for (const k of [2, 3, 4, 5, 6, 7]) { const wall = church[k]; before(s, wall, y); const holes = wall.long > 9 ? spread(1, wall.long - 1, Math.round(wall.long / 5)).map((c, i) => { const h = [c - 0.45, c + 0.45, 6.6, 9.4]; opened(s, h, 0.25, own(k * 7 + i, 90), SAND, SASH, 1); return h }) : []; plain(s, 0, wall.long, -3.5, LOW + 0.2, holes, PLASTER); moulding(s, 0, wall.long, strip(LOW - 0.1, LOW + 0.4, 0.22), SAND, wall.l, wall.r, '') }
    // The low wing on the court.
    for (const wall of street([[-1045.5, -506.7], [-1061.6, -485.1], [-1057.1, -481.9]])) { before(s, wall, y); const list = spread(0.5, wall.long - 0.5, Math.round(wall.long / 3.4)), holes = list.flatMap((c, i) => [4.6, 8.4].map((v) => { const h = [c - 0.5, c + 0.5, v, v + 1.7]; opened(s, h, 0.2, own(i, v + 91), PLASTER); return h })); plain(s, 0, wall.long, -3.5, 13, holes, PLASTER); moulding(s, 0, wall.long, strip(12.7, 13.2, 0.2), SAND, wall.l, wall.r, '') }
    nave(s, y); dome(s, y, church[0].turn)
    const [step, long, corner, west, ...court] = convent
    before(s, step, y); plain(s, 0, step.long, -2, WALK, [], PLASTER); teeth(s, step, WALK, SAND, 0.42, 0.7, 0.4)
    before(s, long, y); const from = s.corners; portal(s); teeth(s, long, WALK, SAND, 0.42, 0.74, 0.5, 0, PORTAL); ledge(s, from, y, 0)
    wing(s, y, long, spread(PORTAL + 0.4, long.long - 0.6, 8), PORTAL, 100); wing(s, y, corner, spread(0.7, corner.long - 0.7, 3), 0, 200); wing(s, y, west, spread(0.7, west.long - 0.7, 4), 0, 300)
    court.forEach((wall, i) => wing(s, y, wall, wall.long > 6 ? spread(0.8, wall.long - 0.8, Math.round(wall.long / 3.4)) : [], 0, 400 + i * 50, true))
    s.stand(0, 0, 0)
  },
  figures() {
    const [wall] = street([A, B]), [x, z] = turned({ x: wall.left[0], z: wall.left[1], turn: wall.turn }, MID, 0.32)
    return [{ name: 'dulcinea', x, y: FOOT + 10.72, z, turn: wall.turn, size: 1.35, of: 'sandstone' }] satisfies Figure[]
  },
}
