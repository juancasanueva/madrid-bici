/** The house of the royal company of mines, 1899: a foot of grey stone, brick between corner stones of white, a mansard of slate, a pavilion with a little dome at either end and the great domed tower at the corner. Heights read from photographs and from the laser survey. */
import { small } from '../../../core/small'
import { arch, lit } from '../../mayor/arcades'
import { balusters, entablature, grille, IRON, ledge, moulding, pane, plain, strip, type Wall } from '../../oriente/opera/plan'
import { paint, type P3, type Shape } from '../../shape'
import type { Spot, Thing } from '../../thing'
import { balcony, before, bracket, carving, eye, framed, LEAD, NIGHT, opened, own, quoins, round, rounded, SASH, SHADED, SLATE, street, WHITE } from './plan'

/** The corners of the land register, from left to right as seen from the street: the side towards the Gran Vía, the front on the square, the corner, the front on the Calle de Bailén, and the back. */
export const HULL: Spot[] = [[-820.7, -471.2], [-827.3, -481.6], [-854.5, -460.5], [-857.4, -455], [-860.3, -429.6], [-847.9, -429.3], [-846.3, -448.7], [-843, -454.3]]
/** The pavement at the corner, and up to where each part goes. */
export const FOOT = -10.7, STOREY = 4.55, SECOND = 9.2, EAVES = 13, TOP = 14.15, CROWN = 17.35
export const TOWER = { x: -855.2, z: -457, r: 3.95, turn: 2.083, attic: 20, columns: 24.6, dome: 25.5 }
const BRICK = lit(paint([0.5, 0.155, 0.07], 'brick', { rough: 0.85 })), STONE = lit(paint([0.4, 0.41, 0.41], 'blocks', { rough: 0.8 })), GREY = lit(paint([0.45, 0.455, 0.45], 'stone', { rough: 0.78 })), WOOD = paint([0.17, 0.05, 0.022], 'plain', { rough: 0.4 })

/** A window of the first storey in its white frame, a ledge on curls over it. */
function lower(s: Shape, c: number, seed: number) {
  const hole = [c - 0.62, c + 0.62, STOREY + 0.72, STOREY + 3.55]
  opened(s, hole, 0.32, own(seed, 1), WHITE); framed(s, hole, 0, 0.24, 0.09, WHITE, 0.14)
  s.box(c - 0.98, hole[3] + 0.24, 0, c + 0.98, hole[3] + 0.62, 0.12, WHITE, 'k').box(c - 1.08, hole[3] + 0.62, 0, c + 1.08, hole[3] + 0.76, 0.34, WHITE, 'k')
  if (!small) for (const e of [-1, 1]) bracket(s, c + e * 0.84, hole[3] + 0.62, 0.16, 0.42, 0.26, WHITE)
  s.box(c - 0.16, hole[3] + 0.02, 0, c + 0.16, hole[3] + 0.6, 0.2, WHITE, 'k')
  return hole
}
/** One of the second, behind its balcony of iron. */
function upper(s: Shape, c: number, seed: number, wide = 0.98) {
  const hole = [c - 0.58, c + 0.58, SECOND + 0.18, SECOND + 2.85]
  opened(s, hole, 0.32, own(seed, 2), WHITE); framed(s, hole, 0, 0.22, 0.08, WHITE)
  s.box(c - 0.24, hole[3] + 0.04, 0, c + 0.24, hole[3] + 0.56, 0.18, WHITE, 'k').box(c - 0.9, hole[3] + 0.22, 0, c + 0.9, hole[3] + 0.36, 0.2, WHITE, 'k')
  balcony(s, c, wide, SECOND + 0.12, 0.72, WHITE)
  return hole
}
/** A round arch in the grey foot, a fan of iron in it. */
function vault(s: Shape, u0: number, u1: number, c: number, r: number, seed: number) {
  const from = 1.75
  arch(s, { c, r, from, u0, u1, top: STOREY - 0.35, w0: -0.55, w1: 0 }, STONE, small ? 8 : 14, 'f')
  s.box(c - r, 0, -0.55, c + r, 0.5, -0.04, GREY, 'klrb'); rounded(s, c, 0.5, from, r, -0.5, own(seed, 0), IRON)
  if (small) return
  const at = (a: number, k: number): P3 => [c + Math.cos(a) * r * k, from + Math.sin(a) * r * k, -0.2]
  for (const k of [0.42, 0.98]) s.tube(Array.from({ length: 11 }, (_, i) => at((i / 10) * Math.PI, k)), 0.022, IRON, 4)
  for (let i = 1; i < 10; i++) s.bar(at((i / 10) * Math.PI, 0.42), at((i / 10) * Math.PI, 0.98), 0.02, 0.02, IRON, [0, 0, 1])
  grille(s, c - r, c + r, 0.5, from, -0.2, 0.17)
}

interface Bays { from: number; to: number; many: number }
/** Everything along one wall: where its bays are, and where white corner stones run up between them. */
interface Front { wall: number; bays: Bays[]; stones: number[]; pavilions: ('l' | 'r')[] }
const WIDE = 5.5
export const FRONTS: Front[] = [
  { wall: 0, bays: [{ from: 0.9, to: 6.7, many: 2 }], stones: [0.45], pavilions: ['r'] },
  { wall: 1, bays: [{ from: WIDE, to: 26.4, many: 7 }, { from: 27.3, to: 30.6, many: 1 }], stones: [26.85, 31.05], pavilions: ['l'] },
  { wall: 3, bays: [{ from: 2.3, to: 5.6, many: 1 }, { from: 6.5, to: 20, many: 4 }], stones: [1.9, 6.05], pavilions: ['r'] },
  { wall: 4, bays: [{ from: WIDE, to: 11.4, many: 2 }], stones: [11.95], pavilions: ['l'] },
]
const axes = (b: Bays) => Array.from({ length: b.many }, (_, i) => b.from + ((b.to - b.from) * (i + 0.5)) / b.many)

/** The dormer of white stone over a bay. */
function dormer(s: Shape, c: number, seed: number) {
  const w = -0.62, v = TOP + 0.35, hole = [c - 0.44, c + 0.44, v + 0.28, v + 1.72], back = -2.2
  s.box(c - 0.76, v - 0.3, back, hole[0], hole[3], w, WHITE, 'kb').box(hole[1], v - 0.3, back, c + 0.76, hole[3], w, WHITE, 'kb').box(hole[0], v - 0.3, back, hole[1], hole[2], w, WHITE, 'klrb').box(c - 0.76, hole[3], back, c + 0.76, hole[3] + 0.3, w, WHITE, 'kb')
  pane(s, hole, w - 0.2, own(seed, 3)); s.box(c - 0.03, hole[2], w - 0.2, c + 0.03, hole[3], w - 0.14, SASH, 'ktb').box(hole[0], hole[2] + 0.92, w - 0.2, hole[1], hole[2] + 0.97, w - 0.15, SASH, 'klr')
  s.box(c - 0.94, hole[3] + 0.3, back, c + 0.94, hole[3] + 0.42, w + 0.2, WHITE, 'k')
  // A bowed gable, a shell in it, a knob at either side.
  const n = small ? 5 : 9, bow = (i: number, k: number): [number, number] => { const a = (i / n) * Math.PI; return [c + Math.cos(a) * 0.8 * k, hole[3] + 0.42 + Math.sin(a) * 0.46 * k] }
  for (let i = 0; i < n; i++) { const [a, b, p, q] = [bow(i, 1), bow(i + 1, 1), bow(i, 0.8), bow(i + 1, 0.8)]; s.flat([[c, hole[3] + 0.42, w + 0.02], [p[0], p[1], w + 0.02], [q[0], q[1], w + 0.02]], SHADED).flat([[...p, w + 0.14], [...a, w + 0.14], [...b, w + 0.14], [...q, w + 0.14]], WHITE).flat([[...a, w + 0.14], [...a, back], [...b, back], [...b, w + 0.14]], WHITE) }
  carving(s, c, hole[3] + 0.52, w + 0.06, 0.34, WHITE)
  for (const e of [-1, 1]) s.lathe([[0.09, 0.42], [0.05, 0.5], [0.13, 0.66], [0.1, 0.8], [0.02, 0.98]].map(([r, y]) => [r, hole[3] + y] as const), 6, WHITE, c + e * 0.84, w + 0.02)
}

/** The cornice with its curls, and the balustrade on it. */
function eaves(s: Shape, wall: Wall, u0: number, u1: number, curls: number[]) {
  moulding(s, u0, u1, entablature(EAVES, TOP, 0.86), WHITE, u0 ? 0 : wall.l, u1 < wall.long ? 0 : wall.r, '')
  for (const u of curls) bracket(s, u, EAVES + 0.86, 0.24, 1.1, 0.66, WHITE)
}

function front(s: Shape, y: number, { wall: k, bays, stones, pavilions }: Front, all: Wall[]) {
  const wall = all[k], { long } = wall, list = bays.flatMap(axes), ends = pavilions.map((p): [number, number] => (p === 'l' ? [0, WIDE] : [long - WIDE, long])), middles = ends.map(([a, b]) => (a + b) / 2)
  before(s, wall, y)
  // The foot: an arch in every bay, the wall between them goes on.
  const centres = [...list, ...middles].sort((a, b) => a - b), cuts = [0, ...centres.slice(1).map((c, i) => (c + centres[i]) / 2), long]
  centres.forEach((c, i) => vault(s, cuts[i], cuts[i + 1], c, middles.includes(c) ? 1.25 : 0.86, k * 40 + i))
  moulding(s, 0, long, [[0.1, -1.6], [0.1, 0.42], [0.02, 0.5]], GREY, wall.l, wall.r, ''); moulding(s, 0, long, [[0, STOREY - 0.36], [0.1, STOREY - 0.34], [0.12, STOREY - 0.1], [0.3, STOREY], [0.34, STOREY + 0.14], [0, STOREY + 0.16]], WHITE, wall.l, wall.r, '')
  const high = s.corners, holes: number[][] = []
  list.forEach((c, i) => { holes.push(lower(s, c, k * 40 + i), upper(s, c, k * 40 + i)) })
  // A balcony of stone runs along the first storey, on curls.
  for (const b of bays) if (b.many > 1) {
    const [u0, u1] = [b.from + 0.35, b.to - 0.35]
    s.box(u0, STOREY + 0.02, 0, u1, STOREY + 0.2, 0.78, WHITE, 'k'); balusters(s, u0, u1, STOREY + 0.2, 0.58, 0.92, WHITE, small ? 0.8 : 0.3, 5)
    for (const u of [u0, ...axes(b).slice(1).map((c, i) => (c + axes(b)[i]) / 2), u1]) { s.box(u - 0.2, STOREY + 0.2, 0.36, u + 0.2, STOREY + 1.18, 0.82, WHITE, 'b'); bracket(s, u, STOREY + 0.02, 0.3, 0.72, 0.66, WHITE) }
  }
  for (const u of stones) { quoins(s, u, STOREY + 0.16, EAVES, 0.98, 0.1, WHITE) }
  for (const [a, b] of ends) {
    const c = (a + b) / 2
    quoins(s, a, STOREY + 0.16, EAVES, 0.92, 0.16, WHITE, -1); quoins(s, b, STOREY + 0.16, EAVES, 0.92, 0.16, WHITE, 1)
    mirador(s, c, k * 40 + 30); holes.push([c - 1.2, c + 1.2, STOREY + 0.3, STOREY + 4.4], upper(s, c, k * 40 + 31, 1.2))
  }
  plain(s, 0, long, STOREY, EAVES + 0.05, holes, BRICK)
  // Bands of white in the brick, where the storeys meet.
  moulding(s, 0, long, strip(SECOND - 0.34, SECOND - 0.12, 0.07), WHITE, wall.l, wall.r, '')
  eaves(s, wall, 0, long, [...list.flatMap((c) => [c - 0.72, c + 0.72]), ...ends.flatMap(([a, b]) => [a + 0.4, a + 1.5, b - 1.5, b - 0.4])])
  ledge(s, high, y, STOREY)
  const [from, to] = [pavilions.includes('l') ? WIDE : 0, pavilions.includes('r') ? long - WIDE : long]
  balusters(s, from, to, TOP + 0.02, 0.42, 0.86, WHITE, small ? 0.8 : 0.32, 5)
  for (const c of [...list.map((c) => c - 1.45), ...list.slice(-1).map((c) => c + 1.45)]) if (c > from + 0.2 && c < to - 0.2) s.box(c - 0.2, TOP, 0.2, c + 0.2, TOP + 0.98, 0.64, WHITE, 'b')
  list.forEach((c, i) => dormer(s, c, k * 40 + i))
}
/** The bay of glass on the first storey of a pavilion, white stone about it. */
function mirador(s: Shape, c: number, seed: number) {
  const v = STOREY + 0.2, out = 0.95, half = 1.45, side = 1.95, form: P3[] = [[c - side, 0, 0], [c - half, 0, out], [c + half, 0, out], [c + side, 0, 0]], on = (p: P3, h: number, k = 0): P3 => [p[0] + (p[0] - c) * k * 0.4, h, p[2] + (p[2] ? k * 0.5 : 0)]
  for (const u of [c - 1.35, c + 1.35]) bracket(s, u, v - 0.12, 0.42, 0.95, 0.85, WHITE)
  const belt = (v0: number, v1: number, k: number, what = WHITE) => { for (let i = 0; i < 3; i++) s.flat([on(form[i], v0, k), on(form[i + 1], v0, k), on(form[i + 1], v1, k), on(form[i], v1, k)], what); s.flat(form.map((p) => on(p, v1, k)).reverse(), what, true); s.flat(form.map((p) => on(p, v0, k)), what, true) }
  belt(v - 0.14, v, 0.16); belt(v, v + 0.78, 0); belt(v + 0.78, v + 0.88, 0.1); belt(v + 3.25, v + 3.75, 0.02); belt(v + 3.75, v + 3.92, 0.24)
  // Glass on three sides between slim posts.
  for (let i = 0; i < 3; i++) {
    const [a, b] = [form[i], form[i + 1]], many = i === 1 ? 3 : 1
    for (let j = 0; j < many; j++) { const at = (t: number, h: number): P3 => [a[0] + (b[0] - a[0]) * t, h, a[2] + (b[2] - a[2]) * t - 0.08]; const q = [at(j / many, v + 0.88), at((j + 1) / many, v + 0.88), at((j + 1) / many, v + 3.25), at(j / many, v + 3.25)], n: P3 = [(a[2] - b[2]), 0, b[0] - a[0]], l = Math.hypot(n[0], n[2]), kn = q.map((p, m) => s.corner(p, [n[0] / l, 0, n[2] / l], { tone: [m === 1 || m === 2 ? 1 : 0, m > 1 ? 1 : 0, own(seed + j + i * 3, 5)], feel: [0.07, 0, 0, 6] })); s.idx.push(kn[0], kn[1], kn[2], kn[0], kn[2], kn[3]) }
    for (let j = 0; j <= many; j++) { const t = j / many, u = a[0] + (b[0] - a[0]) * t, w = a[2] + (b[2] - a[2]) * t, r = j % many ? 0.05 : 0.11; s.box(u - r, v + 0.88, w - r, u + r, v + 3.25, w + r * 0.6, j % many ? SASH : WHITE, 'tb') }
    s.bar([a[0], v + 2.5, a[2] - 0.03], [b[0], v + 2.5, b[2] - 0.03], 0.06, 0.06, SASH)
  }
  carving(s, c, v + 3.45, out + 0.05, 0.5, WHITE)
  // Its roof is the balcony of the storey above.
  const rail = v + 3.92
  balusters(s, c - half, c + half, rail, out - 0.12, 0.78, WHITE, small ? 0.7 : 0.28, 5); for (const e of [-1, 1]) s.box(c + e * half - 0.16, rail, out - 0.32, c + e * half + 0.16, rail + 0.9, out + 0.06, WHITE, 'b').box(c + e * half - 0.1, rail, 0, c + e * half + 0.1, rail + 0.78, out - 0.3, WHITE, 'kb')
}

/** Over the cornice a pavilion goes on: a storey of brick, a white one with shields, a cushion of slate with a spike. */
function pavilion(s: Shape, y: number, corner: Spot, a: Wall, b: Wall) {
  // Its four corners: along both walls, and the one inside.
  const p: Spot = [a.right[0] - Math.cos(a.turn) * WIDE, a.right[1] - Math.sin(a.turn) * WIDE], q: Spot = [b.left[0] + Math.cos(b.turn) * WIDE, b.left[1] + Math.sin(b.turn) * WIDE], four = street([p, corner, q, [p[0] + q[0] - corner[0], p[1] + q[1] - corner[1]]], true), roof = 17.7, crown = 19.55
  four.forEach((wall, i) => {
    before(s, wall, y)
    const from = s.corners, c = wall.long / 2, hole = [c - 0.56, c + 0.56, TOP + 0.3, TOP + 2.45]
    opened(s, hole, 0.3, own(i, 9), WHITE); framed(s, hole, 0, 0.22, 0.09, WHITE); plain(s, 0, wall.long, TOP - 0.3, roof, [hole], BRICK)
    if (i < 2) balcony(s, c, 0.95, TOP + 0.3, 0.6, WHITE, 0.95)
    quoins(s, 0, TOP, roof, 1.0, 0.12, WHITE, -1); quoins(s, wall.long, TOP, roof, 1.0, 0.12, WHITE, 1)
    s.box(c - 0.95, hole[3] + 0.3, 0, c + 0.95, hole[3] + 0.44, 0.34, WHITE, 'k'); carving(s, c, hole[3] + 0.86, 0.06, 0.62, WHITE)
    moulding(s, 0, wall.long, entablature(roof - 0.1, roof + 0.42, 0.42), WHITE, wall.l, wall.r, '')
    // The white storey leans in, a round light in its middle under a curved gable.
    moulding(s, 0, wall.long, [[0.05, roof + 0.4], [0.05, roof + 0.72], [-0.06, roof + 0.78], [-0.42, crown - 0.24], [-0.3, crown - 0.2], [-0.26, crown], [-0.6, crown + 0.02]], WHITE, wall.l, wall.r, '')
    s.box(c - 1.05, roof + 0.4, -0.5, c + 1.05, crown - 0.1, 0.04, WHITE, 'kb'); eye(s, c, roof + 1.12, 0.05, 0.27, 0.16, 0.09, WHITE, NIGHT, 0.86); carving(s, c, crown - 0.06, 0.02, 0.5, WHITE)
    for (const u of [0.28, wall.long - 0.28]) s.lathe([[0.2, roof + 0.42], [0.2, roof + 0.7], [0.1, roof + 0.78], [0.26, roof + 1.12], [0.2, roof + 1.36], [0.06, roof + 1.5], [0.08, roof + 1.6], [0, roof + 1.74]], 7, WHITE, u, -0.28)
    ledge(s, from, y, TOP)
  })
  const [mx, mz] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  s.stand(mx, y, mz, b.turn)
  cushion(s, 2.18, crown, 2.15, SLATE)
  s.lathe([[0.62, crown + 2.06], [0.5, crown + 2.2], [0.2, crown + 2.3], [0.12, crown + 2.5], [0.2, crown + 2.62], [0.06, crown + 2.8], [0.03, crown + 3.4], [0.012, crown + 5]], 8, LEAD)
}
/** A roof over a square with soft corners that swells before it closes. */
function cushion(s: Shape, half: number, v: number, high: number, what: typeof SLATE) {
  const n = small ? 20 : 40, form: [number, number][] = [[1, 0], [1.03, 0.14], [1.02, 0.32], [0.93, 0.55], [0.76, 0.76], [0.52, 0.92], [0.24, 1], [0.1, 1.01]]
  s.skin(form.map(([k, h]) => Array.from({ length: n }, (_, i): P3 => { const a = -(i / n) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), r = half * k / (Math.abs(c) ** 4 + Math.abs(d) ** 4) ** 0.25; return [c * r, v + h * high, d * r] })), what)
}

/** The tower at the corner: eight sides, glass between white stone below, a carved field, a ring of columns, a dome of slate. */
function tower(s: Shape, y: number) {
  const { x, z, r, turn, attic, columns, dome } = TOWER, sides = round(x, z, r, 8, turn)
  sides.forEach((wall, i) => {
    before(s, wall, y)
    const { long, l, r: right } = wall, c = long / 2, way = Math.min(i, 8 - i), seen = way < 4
    if (seen) {
      // The foot, a door of wood in the first side.
      if (i === 0) door(s, long); else if (way === 1) vault(s, 0, long, c, 0.86, 200 + i); else plain(s, 0, long, 0, STOREY - 0.35, [], STONE)
      moulding(s, 0, long, [[0.1, -1.6], [0.1, 0.42], [0.02, 0.5]], GREY, l, right, '')
      moulding(s, 0, long, [[0, STOREY - 0.36], [0.12, STOREY - 0.34], [0.14, STOREY - 0.1], [0.42, STOREY], [0.46, STOREY + 0.18], [0, STOREY + 0.2]], WHITE, l, right, '')
      const from = s.corners
      for (const [k, v] of [STOREY + 0.2, SECOND].entries()) {
        const top = k ? EAVES - 0.35 : SECOND - 0.4, hole = [0.5, long - 0.5, v + (k ? 0.12 : 0.85), top]
        // The two sides that run into the wings are blind.
        plain(s, 0, long, v, top + 0.4, way < 2 ? [hole] : [], WHITE); if (way < 2) { opened(s, hole, 0.22, own(i, 50 + k), WHITE, SASH, 3, [0.68]); framed(s, hole, 0, 0.1, 0.05, WHITE) }
        if (k) { if (way < 2) grille(s, hole[0], hole[1], v + 0.12, v + 1.15, 0.06, 0.12); moulding(s, 0, long, strip(v - 0.34, v, 0.16), WHITE, l, right, '') } else balusters(s, 0.3, long - 0.3, v, 0.24, 0.82, WHITE, small ? 0.7 : 0.28, 5)
      }
      // Slim columns on the edges.
      for (const u of [0, long]) s.lathe([[0.2, STOREY + 0.2], [0.17, STOREY + 0.5], [0.15, SECOND - 0.7], [0.21, SECOND - 0.4]], 8, WHITE, u, 0.02).lathe([[0.19, SECOND], [0.15, SECOND + 0.3], [0.14, EAVES - 0.6], [0.2, EAVES - 0.1]], 8, WHITE, u, 0.02)
      moulding(s, 0, long, entablature(EAVES, TOP, 0.86), WHITE, l, right, ''); for (const u of [0.35, c, long - 0.35]) bracket(s, u, EAVES + 0.86, 0.22, 0.9, 0.64, WHITE)
      ledge(s, from, y, STOREY)
    }
    // Over the roofs: white where it looks to the streets, brick between white corners behind.
    const from = s.corners, rich = way < 3, foot = TOP - 0.3
    if (rich) {
      const three = way % 2 ? [[c - 0.5, c + 0.5, TOP + 0.8, TOP + 2.5]] : [[c - 1.22, c - 0.62, TOP + 0.7, TOP + 2.35], [c - 0.42, c + 0.42, TOP + 0.7, TOP + 2.35], [c + 0.62, c + 1.22, TOP + 0.7, TOP + 2.35]]
      plain(s, 0, long, foot, attic, three, WHITE); three.forEach((h, j) => { opened(s, h, 0.26, own(i * 5 + j, 60), WHITE, SASH, 1); framed(s, h, 0, 0.08, 0.05, WHITE) })
      if (way % 2 === 0) relief(s, c, TOP + 2.55); else eye(s, c, TOP + 4, 0.02, 0.42, 0.18, 0.09, WHITE, SHADED)
      balusters(s, 0.25, long - 0.25, TOP + 0.02, 0.4, 0.78, WHITE, small ? 0.7 : 0.3, 5)
      if (!small) for (let v = TOP + 0.4; v < attic - 0.3; v += 0.62) for (const u of [0.13, long - 0.13]) s.box(u - 0.13, v, 0, u + 0.13, v + 0.55, 0.05, WHITE, 'k')
    } else { plain(s, 0, long, foot, attic, [], BRICK); quoins(s, 0, foot, attic, 0.7, 0.08, WHITE, -1, 0.16); quoins(s, long, foot, attic, 0.7, 0.08, WHITE, 1, 0.16) }
    moulding(s, 0, long, entablature(attic - 0.1, attic + 0.5, 0.4), WHITE, l, right, '')
    // The ring of columns before dark glass.
    const v0 = attic + 0.5, v1 = columns - 0.55
    s.flat([[0, v0, -0.5], [long, v0, -0.5], [long, v1, -0.5], [0, v1, -0.5]], NIGHT).flat([[0, v0, 0.05], [long, v0, 0.05], [long, v0, -0.5], [0, v0, -0.5]], WHITE).box(0, v0, -0.12, long, v0 + 0.62, 0.04, WHITE, 'klrb')
    for (let j = 0; j <= 4; j++) { const u = (long * j) / 4, wide = j % 4 ? 0.12 : 0.24; if (j % 4) s.lathe([[wide * 1.35, v0 + 0.62], [wide * 1.35, v0 + 0.72], [wide, v0 + 0.8], [wide * 0.86, v1 - 0.32], [wide * 1.3, v1 - 0.12], [wide * 1.4, v1]], 7, WHITE, u, -0.06); else s.box(u - (j ? wide : 0), v0, -0.5, u + (j ? 0 : wide), v1, 0.03, WHITE, 'tb') }
    moulding(s, 0, long, entablature(v1, dome, 0.62), WHITE, l, right, '')
    if (!small) for (let j = 0; j < 4; j++) eye(s, (long * (j + 0.5)) / 4, v1 + 0.44, 0.06, 0.09, 0.07, 0.06, WHITE, SHADED)
    ledge(s, from, y, TOP)
    // A light in the dome over every second side, in a frame of scrolls.
    if (way % 2 === 0) { s.box(c - 0.72, dome, -0.9, c + 0.72, dome + 0.62, 0.02, WHITE, 'kb'); eye(s, c, dome + 1.15, 0.03, 0.4, 0.24, 0.12, WHITE, NIGHT); carving(s, c, dome + 1.85, 0, 0.45, WHITE) }
  })
  s.stand(x, y, z, turn)
  const n = 32, ribs = 8
  s.lathe([[r + 0.05, dome - 0.02], [r - 0.12, dome + 0.24], [r - 0.2, dome + 0.3]], n, LEAD)
  const form: [number, number][] = [[r - 0.2, 0.3], [r - 0.12, 1.2], [r - 0.2, 2.1], [r - 0.55, 3.1], [r - 1.15, 4.05], [r - 1.95, 4.85], [r - 2.85, 5.4], [0.75, 5.55]]
  s.lathe(form.map(([a, h]) => [a, dome + h] as const), n, SLATE)
  for (let i = 0; i < ribs; i++) { const a = ((i + 0.5) / ribs) * Math.PI * 2; s.tube(form.map(([k, h]): P3 => [Math.sin(a) * (k + 0.02), dome + h, Math.cos(a) * (k + 0.02)]), 0.07, LEAD, 5) }
  // The spire of iron: bulbs over one another, a spike.
  const t = dome + 5.5
  s.lathe([[0.95, t], [0.98, t + 0.16], [0.6, t + 0.26], [0.42, t + 0.55], [0.55, t + 0.72], [0.3, t + 0.9], [0.24, t + 1.35], [0.46, t + 1.62], [0.4, t + 1.86], [0.16, t + 2.05], [0.13, t + 2.45], [0.28, t + 2.66], [0.1, t + 2.88], [0.06, t + 3.4], [0.02, t + 5.6]], 10, IRON)
  if (!small) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, on = (k: number, h: number): P3 => [Math.sin(a) * k, t + h, Math.cos(a) * k]; s.tube([on(0.9, 0.16), on(0.98, 0.45), on(0.7, 0.62), on(0.42, 0.5)], 0.03, IRON, 4).tube([on(0.26, 1), on(0.62, 1.15), on(0.6, 1.42), on(0.4, 1.4)], 0.025, IRON, 4) }
}
/** Two people at rest on an arch, torches in their hands, a shield between them. */
function relief(s: Shape, c: number, v: number) {
  s.box(c - 1.45, v + 0.02, 0, c + 1.45, v + 0.14, 0.2, WHITE, 'k').box(c - 1.4, v + 2.35, 0, c + 1.4, v + 2.5, 0.24, WHITE, 'k'); carving(s, c, v + 2.55, 0.12, 0.5, WHITE)
  if (small) return
  s.tube(Array.from({ length: 9 }, (_, i): P3 => { const a = (i / 8) * Math.PI; return [c + Math.cos(a) * 0.52, v + 0.1 + Math.sin(a) * 0.52, 0.08] }), 0.08, WHITE, 5)
  for (const e of [-1, 1]) {
    const p = (a: number, b: number, o: number): P3 => [c + e * a, v + b, o]
    s.tube([p(0.72, 1.42, 0.12), p(0.8, 1.1, 0.16), p(0.88, 0.78, 0.15)], [0.12, 0.18, 0.16], WHITE, 7).tube([p(0.86, 0.72, 0.16), p(0.5, 0.8, 0.24), p(0.66, 0.34, 0.14)], [0.15, 0.12, 0.07], WHITE, 6).tube([p(0.92, 0.7, 0.13), p(1.25, 0.5, 0.18), p(1.42, 0.24, 0.1)], [0.14, 0.11, 0.05], WHITE, 6)
    s.tube([p(0.82, 1.34, 0.14), p(1.08, 1.5, 0.16), p(1.3, 1.86, 0.12)], [0.075, 0.06, 0.045], WHITE, 5).tube([p(1.3, 1.6, 0.1), p(1.32, 2.2, 0.1)], [0.035, 0.09], WHITE, 5).tube([p(0.66, 1.3, 0.16), p(0.46, 1.06, 0.22), p(0.3, 1.2, 0.18)], [0.07, 0.055, 0.045], WHITE, 5)
    s.lathe([[0.001, -0.15], [0.1, -0.1], [0.125, 0], [0.1, 0.1], [0.001, 0.15]].map(([k, h]) => [k, v + 1.66 + h] as const), 8, WHITE, c + e * 0.7, 0.17)
  }
}
/** The door: two leaves of dark wood under a round light, a ring of white stone with roses, a shell that carries the balcony. */
function door(s: Shape, long: number) {
  const c = long / 2, r = 1.05, from = 2.35
  arch(s, { c, r, from, u0: 0, u1: long, top: STOREY - 0.35, w0: -0.6, w1: 0 }, STONE, small ? 8 : 16, 'f')
  s.box(c - r, 0, -0.55, c + r, from, -0.42, WOOD, 'klrb').box(c - r, from - 0.1, -0.5, c + r, from + 0.08, -0.32, WOOD, 'klr').box(c - 0.05, 0, -0.45, c + 0.05, from, -0.36, WOOD, 'ktb')
  rounded(s, c, from, from + 0.001, r, -0.46, 0.7, WOOD, 6)
  for (const e of [-1, 1]) { const m = c + e * 0.52; s.box(m - 0.27, 1.02, -0.42, m + 0.27, 1.95, -0.4, NIGHT, 'k').box(m - 0.36, 0.25, -0.42, m + 0.36, 0.86, -0.36, WOOD, 'k'); framed(s, [m - 0.27, m + 0.27, 1.02, 1.95], -0.42, 0.08, 0.06, WOOD) }
  const ringed = (k: number, w: number, thick: number) => { s.tube([[c + r + k, 0.5, w], ...Array.from({ length: 13 }, (_, i): P3 => { const a = (i / 12) * Math.PI; return [c + Math.cos(a) * (r + k), from + Math.sin(a) * (r + k), w] }), [c - r - k, 0.5, w]], thick, WHITE, 6) }
  ringed(0.09, 0.02, 0.09); ringed(0.3, 0.03, 0.07)
  // Roses between the two rolls.
  if (!small) for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; eye(s, c + Math.cos(a) * (r + 0.2), from + Math.sin(a) * (r + 0.2), 0.01, 0.035, 0.05, 0.06, WHITE, SHADED) }
  for (const e of [-1, 1]) bracket(s, c + e * 1.42, STOREY - 0.1, 0.3, 0.9, 0.55, WHITE)
}

/** The hall behind, low, of darker brick, with tall round windows. */
const HALL: Spot[] = [[-847.9, -429.3], [-809.4, -452.8], [-820.7, -471.2]], LOW = 8.5
function hall(s: Shape, y: number) {
  for (const [k, wall] of street(HALL).entries()) {
    before(s, wall, y)
    const many = Math.round(wall.long / 4.2), holes: number[][] = []
    for (let i = 0; i < many; i++) { const c = (wall.long * (i + 0.5)) / many, h = [c - 0.85, c + 0.85, 3.9, 7]; holes.push(h); opened(s, h, 0.3, own(k * 20 + i, 70), SHADED, IRON, 3, [0.4, 0.8]); framed(s, h, 0, 0.16, 0.05, BRICK) }
    plain(s, 0, wall.long, -1.4, LOW, holes, DULL); moulding(s, 0, wall.long, strip(LOW - 0.5, LOW + 0.5, 0.3), GREY, wall.l, wall.r, ''); moulding(s, 0, wall.long, strip(2.9, 3.2, 0.12), GREY, wall.l, wall.r, '')
  }
}
const DULL = lit(paint([0.36, 0.125, 0.075], 'brick', { rough: 0.88 }))

export const asturiana: Thing = {
  name: 'Asturiana de Minas', holes: [], lamps: [], room: [],
  posts: [{ x: TOWER.x, z: TOWER.z, r: 4.4 }],
  build(s) {
    const all = street(HULL, true), y = FOOT
    for (const f of FRONTS) front(s, y, f, all)
    // The back: brick with plain windows, a plain cornice.
    for (const k of [5, 6, 7]) {
      const wall = all[k], many = Math.max(1, Math.round(wall.long / 3.6)), holes: number[][] = []
      before(s, wall, y)
      if (wall.long > 4) for (let i = 0; i < many; i++) { const c = (wall.long * (i + 0.5)) / many, h = [c - 0.55, c + 0.55, SECOND + 0.5, SECOND + 2.6]; holes.push(h); opened(s, h, 0.26, own(k * 40 + i, 4), WHITE); framed(s, h, 0, 0.18, 0.06, WHITE, 0.1) }
      plain(s, 0, wall.long, LOW - 0.6, EAVES + 0.05, holes, BRICK); moulding(s, 0, wall.long, entablature(EAVES, TOP, 0.5), WHITE, wall.l, wall.r, '')
    }
    // The mansard, all the way round, and lead along its edge.
    all.forEach((wall) => { before(s, wall, y); moulding(s, 0, wall.long, [[-0.62, TOP - 0.05], [-0.78, TOP + 0.6], [-1.7, CROWN - 0.12]], SLATE, wall.l, wall.r, ''); moulding(s, 0, wall.long, [[-1.7, CROWN - 0.14], [-1.56, CROWN - 0.1], [-1.56, CROWN + 0.06], [-2.1, CROWN + 0.08]], LEAD, wall.l, wall.r, '') })
    pavilion(s, y, HULL[1], all[0], all[1]); pavilion(s, y, HULL[4], all[3], all[4])
    tower(s, y); hall(s, y)
    s.stand(0, 0, 0)
  },
}
