/** Dresses the walls of great houses with bays made in Blender: every front gets a whole number of them, and cornices meet at the corners. */
import * as THREE from 'three/webgpu'
import type { Kind } from '../core/herd'
import { models } from './models'

/** Bays for walls higher than `over`. `high` and `wide` are the measures they were made in, up to the edge of the roof. */
export interface Kit { over: number; bays: string[]; high: number; wide: number; /** For faces too short for a window, and how wide that one is. */ pier?: [string, number]; /** Stands on the street in front, not on the floor of the house. */ ground?: boolean; /** Storeys one over the other instead of one bay from the street to the roof. */ stack?: Stack; /** The front has a middle: an odd number of bays. */ odd?: boolean; /** Goes round a curve in short straight pieces. */ round?: boolean }
/** One storey, or a few made as one: bays that take turns along the front, and what stands at its two ends instead, one bay each or `few`. */
export interface Tier { bays: string[]; high: number; ends?: string; few?: number }
/** From the street up: these once, these again and again as often as they fit, and these once under the sky. */
export interface Stack { foot: Tier[]; body: Tier[]; head: Tier[] }
/** `from`: up to there another part of the house hides the wall. */
export interface Dressed { x0: number; z0: number; x1: number; z1: number; foot: number; top: number; from?: number; kit: Kit }
/** Every model a kit asks for. */
export const wanted = (k: Kit) => [...k.bays, ...(k.pier ? [k.pier[0]] : []), ...(k.stack ? [...k.stack.foot, ...k.stack.body, ...k.stack.head].flatMap((t) => [...t.bays, ...(t.ends ? [t.ends] : [])]) : [])]
/**
 * One piece in its place: its foot, its turn (x' = x cos - z sin) and its size along its own axes. What lies farther out than `edge`
 * moves on by `r` on the right and `l` on the left for every metre it stands out, to meet the piece round the corner.
 */
export interface Piece { shape: THREE.BufferGeometry; x: number; y: number; z: number; turn: number; sx: number; sy: number; sz: number; l: number; r: number; edge: number }

/** Where a corner of its shape comes to be. */
export function place({ x, y, z, turn, sx, sy, sz, l, r, edge }: Piece, a: number, b: number, d: number, to: number[]) {
  const c = Math.cos(turn), s = Math.sin(turn), u = a * sx + (a > edge ? r * d : a < -edge ? -l * d : 0), v = d * sz
  to[0] = x + c * u - s * v; to[1] = y + b * sy; to[2] = z + s * u + c * v
  return to
}

/** One wall as seen from above. */
type Line = Pick<Dressed, 'x0' | 'z0' | 'x1' | 'z1'>
const direction = (f: Line) => { const l = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) || 1; return [(f.x1 - f.x0) / l, (f.z1 - f.z0) / l, l] }

/** How far a corner moves along the wall for every metre it stands out, so that two fronts meet: more than nothing round an outer corner. */
export function mitre(a: Line, b: Line) {
  const [ax, az] = direction(a), [bx, bz] = direction(b), cos = ax * bx + az * bz, outer = az * bx - ax * bz < 0
  return Math.min(Math.tan(Math.acos(Math.min(Math.max(cos, -0.9), 1)) / 2), 1.3) * (outer ? 1 : -1)
}

const meets = (x: number, z: number, u: number, v: number) => Math.hypot(x - u, z - v) < 0.3
const alike = (a: Dressed, b: Dressed) => a !== b && a.kit === b.kit && Math.abs(a.top - b.top) < 0.6 && Math.abs((a.from ?? a.foot) - (b.from ?? b.foot)) < 0.6

/** The records draw every recess and split walls where storeys change behind them; here a front runs on over steps of half a metre. */
export function straightened(fronts: Dressed[], slack = 0.6): Dressed[] {
  const left = new Set(fronts), out: Dressed[] = []
  const after = (f: Dressed) => [...left].find((o) => alike(f, o) && meets(o.x0, o.z0, f.x1, f.z1)), before = (f: Dressed) => [...left].find((o) => alike(f, o) && meets(o.x1, o.z1, f.x0, f.z0))
  while (left.size) {
    const seed = left.values().next().value!, chain = [seed]
    left.delete(seed)
    for (let f = after(seed); f; f = after(f)) { left.delete(f); chain.push(f) }
    for (let f = before(seed); f; f = before(f)) { left.delete(f); chain.unshift(f) }
    let pts = [...chain.map((f) => [f.x0, f.z0]), [chain[chain.length - 1].x1, chain[chain.length - 1].z1]]
    // A ring begins at its corner farthest from the middle, which surely is one.
    if (pts.length > 3 && meets(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1])) {
      const ring = pts.slice(0, -1), mx = ring.reduce((s, p) => s + p[0], 0) / ring.length, mz = ring.reduce((s, p) => s + p[1], 0) / ring.length
      const far = ring.reduce((b, p, i) => (Math.hypot(p[0] - mx, p[1] - mz) > Math.hypot(ring[b][0] - mx, ring[b][1] - mz) ? i : b), 0)
      pts = [...ring.slice(far), ...ring.slice(0, far + 1)]
    }
    const kept = thinned(pts, seed.kit.round ? 0.02 : slack)
    for (let i = 1; i < kept.length; i++) out.push({ ...seed, x0: kept[i - 1][0], z0: kept[i - 1][1], x1: kept[i][0], z1: kept[i][1] })
  }
  return out
}

/** Douglas and Peucker's line: only the points that stand out by more than the slack. */
function thinned(p: number[][], slack: number): number[][] {
  const a = p[0], b = p[p.length - 1], long = Math.hypot(b[0] - a[0], b[1] - a[1])
  let far = 0, best = slack
  for (let i = 1; i < p.length - 1; i++) {
    const t = long ? Math.min(Math.max(((p[i][0] - a[0]) * (b[0] - a[0]) + (p[i][1] - a[1]) * (b[1] - a[1])) / (long * long), 0), 1) : 0
    const d = Math.hypot(p[i][0] - a[0] - (b[0] - a[0]) * t, p[i][1] - a[1] - (b[1] - a[1]) * t)
    if (d > best) { best = d; far = i }
  }
  return far ? [...thinned(p.slice(0, far + 1), slack).slice(0, -1), ...thinned(p.slice(far), slack)] : [a, b]
}

/** How many bays belong to the ends: there is always something between them. */
const few = (t: Tier, n: number) => Math.min(t.few ?? 1, Math.floor((n - 1) / 2))

/** The tiers of a wall from its foot to its top: [tier, from, to] in metres above the foot. */
export function tiers({ foot, body, head }: Stack, high: number): [Tier, number, number][] {
  const sum = (list: Tier[]) => list.reduce((s, t) => s + t.high, 0), room = high - sum(foot) - sum(head), n = body.length ? Math.max(0, Math.round(room / sum(body))) : 0
  const list = [...foot, ...Array.from({ length: n }, () => body).flat(), ...head]
  // Only the floors give way, or everything where there is none.
  const k = n ? room / (n * sum(body)) : high / sum(list), out: [Tier, number, number][] = []
  let y = 0
  list.forEach((t, i) => { const h = t.high * (!n || (i >= foot.length && i < list.length - head.length) ? k : 1); out.push([t, y, y + h]); y += h })
  return out
}

export function lay(fronts: Dressed[], shapes: Map<string, THREE.BufferGeometry>) {
  const pieces: Piece[] = [], bare: Dressed[] = []
  for (const f of fronts) {
    const [ax, az, long] = direction(f), { kit } = f, hidden = (f.from ?? f.foot) - f.foot
    // One model by itself stands for this wall.
    if (!wanted(kit).length) continue
    const next = fronts.find((o) => alike(f, o) && meets(o.x0, o.z0, f.x1, f.z1)), last = fronts.find((o) => alike(f, o) && meets(o.x1, o.z1, f.x0, f.z0))
    // Seen from outside the wall's end is on the left.
    const left = next ? mitre(f, next) : 0, right = last ? mitre(last, f) : 0
    let n = Math.max(1, Math.round(long / kit.wide)), wide = kit.wide
    if (kit.odd && n % 2 === 0) n += long / kit.wide > n ? 1 : -1
    let rows: [Tier, number, number][] = kit.stack ? tiers(kit.stack, f.top - f.foot).filter(([, , to]) => to > hidden + 0.4) : [[{ bays: kit.bays, high: kit.high }, 0, f.top - f.foot]]
    if (long / n < kit.wide * 0.6) {
      if (!kit.pier) { if (long < kit.wide * 0.3) { bare.push(f); continue } }
      else { wide = kit.pier[1]; n = Math.max(1, Math.round(long / wide)); rows = [[{ bays: [kit.pier[0]], high: kit.stack ? 1 : kit.high }, kit.stack ? hidden : 0, f.top - f.foot]] }
    }
    const w = long / n, sx = w / wide, edge = wide / 2 - 0.02, turn = Math.atan2(-az, -ax)
    for (const [tier, from, to_] of rows) for (let i = 0; i < n; i++) {
      pieces.push({
        shape: shapes.get(tier.ends && (i < few(tier, n) || i >= n - few(tier, n)) ? tier.ends : tier.bays[i % tier.bays.length])!,
        x: f.x0 + ax * w * (i + 0.5), y: f.foot + from, z: f.z0 + az * w * (i + 0.5), turn, sx, sy: (to_ - from) / tier.high, sz: 1, l: i === n - 1 ? left : 0, r: i === 0 ? right : 0, edge,
      })
    }
  }
  return { pieces, bare }
}

/** A thing standing by itself. */
export const stand = (shape: THREE.BufferGeometry, x: number, y: number, z: number, turn: number, size = 1): Piece => ({ shape, x, y, z, turn, sx: size, sy: size, sz: size, l: 0, r: 0, edge: 1e6 })

/** The same models with their window panes marked. */
export async function shaded(path: string, tint: (material: string) => number) {
  const out = await models(path, tint)
  for (const shape of out.values()) glazed(shape)
  return out
}

/** The mark of a window pane in `feel`: its corners carry their place in the window and a number of their own instead of a colour. */
export const GLASS = 6

/** Gives every pane of a shape its place in the window, 0 to 1 across and up, and a number that tells it from the others. */
export function glazed(shape: THREE.BufferGeometry) {
  const { position: P, tone, feel } = shape.attributes, I = shape.index!.array, up = Array.from({ length: P.count }, (_, i) => i)
  const top = (i: number): number => (up[i] === i ? i : (up[i] = top(up[i])))
  for (let i = 0; i < I.length; i += 3) if (feel.getW(I[i]) === GLASS) { const a = top(I[i]); up[top(I[i + 1])] = a; up[top(I[i + 2])] = a }
  const panes = new Map<number, number[]>()
  for (let i = 0; i < P.count; i++) if (feel.getW(i) === GLASS) { const a = top(i); if (!panes.has(a)) panes.set(a, []); panes.get(a)!.push(i) }
  let n = 0
  for (const list of panes.values()) {
    const span = (at: (i: number) => number) => { const v = list.map(at), lo = Math.min(...v), hi = Math.max(...v); return [lo, hi - lo] }
    const [x, wide] = span((i) => P.getX(i)), [z, deep] = span((i) => P.getZ(i)), [y, high] = span((i) => P.getY(i)), own = (++n * 0.618034) % 1
    for (const i of list) tone.setXYZ(i, wide > deep ? (P.getX(i) - x) / wide : (P.getZ(i) - z) / (deep || 1), (P.getY(i) - y) / (high || 1), own)
  }
  return shape
}

/** Groups of four numbers in the record of a piece: place and turn; size, and the number that tells its panes from those of others; left, right and edge; the ball round it. */
const STRIDE = 4
/** Farther than anything in the city. */
const EVER = 1e5

/** All pieces for a herd: every shape once, fine up to the distance given with its list and without its small parts beyond, and a record for every place. */
export function stock(lists: [Piece[], number][]) {
  const all = lists.flatMap(([pieces]) => pieces), kinds: Kind[] = [], known = new Map<THREE.BufferGeometry, number>()
  const records = new Float32Array(all.length * STRIDE * 4), of = new Uint32Array(all.length), v = [0, 0, 0]
  for (const [pieces, near] of lists) for (const shape of new Set(pieces.map((p) => p.shape))) {
    const own = pieces.filter((p) => p.shape === shape), far = coarse(shape, Math.max(...own.map((p) => p.sx)), Math.max(...own.map((p) => p.sy)))
    known.set(shape, kinds.length)
    kinds.push({ name: `bay-${kinds.length}`, shapes: [shape, far], until: [near, EVER], shadow: far ? 1 : 0 })
    if (!shape.boundingBox) shape.computeBoundingBox()
  }
  all.forEach((p, i) => {
    const { min, max } = p.shape.boundingBox!, low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]
    for (const a of [min.x, max.x]) for (const b of [min.y, max.y]) for (const d of [min.z, max.z]) place(p, a, b, d, v).forEach((n, k) => { low[k] = Math.min(low[k], n); high[k] = Math.max(high[k], n) })
    of[i] = known.get(p.shape)!
    records.set([p.x, p.y, p.z, p.turn, p.sx, p.sy, p.sz, Math.abs(Math.sin(p.x * 12.99 + p.y * 37.7 + p.z * 78.23) * 4375.5) % 1, p.l, p.r, p.edge, 0,
      ...low.map((n, k) => (n + high[k]) / 2), Math.hypot(...low.map((n, k) => high[k] - n)) / 2], i * STRIDE * 4)
  })
  return { kinds, records, of, stride: STRIDE }
}

/** The same corners without the triangles that are too fine to be seen from afar; nothing if none is left. */
function coarse(shape: THREE.BufferGeometry, sx: number, sy: number) {
  const p = shape.attributes.position.array as Float32Array, I = shape.index!.array, rough: number[] = []
  for (let i = 0; i < I.length; i += 3) if (stout(p, I[i], I[i + 1], I[i + 2], sx, sy)) rough.push(I[i], I[i + 1], I[i + 2])
  if (!rough.length) return null
  const far = new THREE.BufferGeometry()
  for (const name of Object.keys(shape.attributes)) far.setAttribute(name, shape.attributes[name])
  far.setIndex(new THREE.BufferAttribute(new Uint32Array(rough), 1))
  return far
}

/** Whether a triangle is still worth drawing from a hundred metres away. */
function stout(p: Float32Array, a: number, b: number, c: number, sx: number, sy: number) {
  a *= 3; b *= 3; c *= 3
  const ux = (p[b] - p[a]) * sx, uy = (p[b + 1] - p[a + 1]) * sy, uz = p[b + 2] - p[a + 2], vx = (p[c] - p[a]) * sx, vy = (p[c + 1] - p[a + 1]) * sy, vz = p[c + 2] - p[a + 2]
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, twice = Math.sqrt(nx * nx + ny * ny + nz * nz)
  if (twice <= 0.06) return false
  const wx = vx - ux, wy = vy - uy, wz = vz - uz, long = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, wx * wx + wy * wy + wz * wz))
  return twice / long > 0.09
}

/** Parts of great houses drawn by hand in tools/city/marks.py: the numbers build.py gives them, in the order of PARTS there. */
export const PART = { espanaWing: 40, espanaSide: 41, espana: 42, espanaTop: 43, torre: 44, torreTop: 45, torreWing: 46, capitol: 47, capitolProw: 48, capitolTop: 49, telefonica: 50, bellas: 51, bellasStep: 52, bellasTower: 53, cibWing: 54, cibAttic: 55, cibModel: 56, cerLow: 57, cerTop: 58, bibWing: 59, bibPavilion: 60, bibMiddle: 61, mayor: 62, panaderia: 63, opera: 64 }
const one = (bay: string, high: number, ends?: string, few?: number): Tier => ({ bays: [bay], high, ends, few })
const spain = (few: number, head: Tier, brick = 'esp_brick'): Kit[] => [{ over: 0, bays: [], high: 0, wide: 3.55, odd: true, pier: ['esp_white', 3.55], stack: { foot: [one('esp_shop', 8.4), { bays: ['esp_noble_a', 'esp_noble_b'], high: 6.2 }], body: [one(brick, 3.75, 'esp_white', few)], head: [head] } }]
const storeys = (wide: number, foot: Tier[], body: Tier[], head: Tier[], more: Partial<Kit> = {}): Kit[] => [{ over: 0, bays: [], high: 0, wide, stack: { foot, body, head }, ...more }]
/** No bays: one model stands for all its walls. */
const WHOLE: Kit[] = [{ over: 0, bays: [], high: 0, wide: 1 }]
/** Their fronts. */
export const GREAT: Record<number, Kit[]> = {
  [PART.espanaWing]: spain(2, one('esp_wing', 8)), [PART.espanaSide]: spain(1, one('esp_wing', 8), 'esp_white'), [PART.espana]: spain(4, one('esp_head', 8.6)),
  [PART.espanaTop]: storeys(3.55, [], [one('esp_tower', 3.75, 'esp_white')], [one('esp_crest', 8.2)], { odd: true }),
  [PART.torre]: storeys(3.5, [one('tor_base', 7.4)], [one('tor_floor', 3.6, 'tor_balcony')], [one('tor_head', 6)]), [PART.torreTop]: storeys(3.5, [], [one('tor_floor', 3.6)], [one('tor_top', 3.2)]), [PART.torreWing]: storeys(3.5, [one('tor_base', 7.4)], [one('tor_floor', 3.6)], [one('tor_top', 3.2)]),
  [PART.capitol]: storeys(3.6, [one('cap_shop', 6.6)], [one('cap_floor', 3.55)], [one('cap_head', 4)]),
  [PART.capitolProw]: storeys(2.4, [one('cap_base', 6.6)], [one('cap_ribbon', 3.55)], [one('cap_crown', 4.6)], { round: true }), [PART.capitolTop]: storeys(2.4, [], [one('cap_ribbon_b', 3.55)], [one('cap_crown', 4.6)], { round: true }),
  [PART.telefonica]: storeys(3.4, [one('tel_base', 9.4)], [one('tel_floor', 3.68)], [one('tel_head', 6.4)]),
  [PART.cibWing]: [{ over: 0, bays: ['cib_bay'], pier: ['cib_pier', 1.8], high: 20.8, wide: 4.5 }], [PART.cibAttic]: storeys(4.5, [], [one('cib_attic', 8.5)], []), [PART.cibModel]: WHOLE,
  // By their numbers in HOUSE: Banco de España, Metrópolis, Casa de Correos.
  2: storeys(4.6, [one('ban_low', 13.8)], [], [one('ban_high', 6.7)], { over: 19 }), 5: [{ over: 25, bays: [], high: 0, wide: 1 }, { over: 20, bays: ['met_bay'], high: 23.1, wide: 4.2 }], 7: [{ over: 10, bays: ['cor_a', 'cor_b'], high: 19.4, wide: 4.6 }],
  [PART.bellas]: storeys(4.8, [one('bel_low', 25)], [], []), [PART.bellasStep]: storeys(4.8, [one('bel_low', 25)], [one('bel_step', 8.3)], []), [PART.bellasTower]: WHOLE,
  [PART.cerLow]: storeys(4, [one('cer_low', 19.6)], [], []), [PART.cerTop]: storeys(4, [one('cer_low', 22)], [], [one('cer_high', 6)]),
  [PART.bibWing]: [{ over: 0, bays: ['bib_bay'], high: 16.8, wide: 4.4 }], [PART.bibPavilion]: [{ over: 0, bays: ['bib_bay'], high: 16.8, wide: 4.4 }], [PART.bibMiddle]: WHOLE, [PART.opera]: WHOLE,
}
