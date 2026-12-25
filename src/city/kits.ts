/** Dresses the walls of great houses with bays made in Blender: every front gets a whole number of them, and cornices meet at the corners. */
import * as THREE from 'three/webgpu'
import { geometry } from './models'

/** Bays for walls higher than `over`. `high` and `wide` are the measures they were made in, up to the edge of the roof. */
export interface Kit { over: number; bays: string[]; high: number; wide: number; /** For faces too short for a window, and how wide that one is. */ pier?: [string, number]; /** Stands on the street in front, not on the floor of the house. */ ground?: boolean }
export interface Dressed { x0: number; z0: number; x1: number; z1: number; foot: number; top: number; kit: Kit }
/** One piece in its place: `at` maps a corner of the shape to the world. */
export interface Piece { shape: THREE.BufferGeometry; x: number; z: number; place: (x: number, y: number, z: number, to: number[]) => void; turn: (x: number, y: number, z: number, to: number[]) => void }

const direction = (f: Dressed) => { const l = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) || 1; return [(f.x1 - f.x0) / l, (f.z1 - f.z0) / l, l] }

/** How far a corner moves along the wall for every metre it stands out, so that two fronts meet: more than nothing round an outer corner. */
export function mitre(a: Dressed, b: Dressed) {
  const [ax, az] = direction(a), [bx, bz] = direction(b), cos = ax * bx + az * bz, outer = az * bx - ax * bz < 0
  return Math.min(Math.tan(Math.acos(Math.min(Math.max(cos, -0.9), 1)) / 2), 1.3) * (outer ? 1 : -1)
}

const meets = (x: number, z: number, u: number, v: number) => Math.hypot(x - u, z - v) < 0.3
const alike = (a: Dressed, b: Dressed) => a !== b && a.kit === b.kit && Math.abs(a.top - b.top) < 0.6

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
    const kept = thinned(pts, slack)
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

export function lay(fronts: Dressed[], shapes: Map<string, THREE.BufferGeometry>) {
  const pieces: Piece[] = [], bare: Dressed[] = []
  for (const f of fronts) {
    const [ax, az, long] = direction(f), { kit } = f
    const next = fronts.find((o) => alike(f, o) && meets(o.x0, o.z0, f.x1, f.z1)), last = fronts.find((o) => alike(f, o) && meets(o.x1, o.z1, f.x0, f.z0))
    // Seen from outside the wall's end is on the left.
    const left = next ? mitre(f, next) : 0, right = last ? mitre(last, f) : 0
    let n = Math.max(1, Math.round(long / kit.wide)), names = kit.bays, wide = kit.wide
    if (long / n < kit.wide * 0.6) {
      if (!kit.pier) { if (long < kit.wide * 0.3) { bare.push(f); continue } }
      else { names = [kit.pier[0]]; wide = kit.pier[1]; n = Math.max(1, Math.round(long / wide)) }
    }
    const w = long / n, sx = w / wide, sy = (f.top - f.foot) / kit.high, edge = wide / 2 - 0.02, nx = az, nz = -ax
    for (let i = 0; i < n; i++) {
      const mx = f.x0 + ax * w * (i + 0.5), mz = f.z0 + az * w * (i + 0.5), l = i === n - 1 ? left : 0, r = i === 0 ? right : 0
      pieces.push({
        shape: shapes.get(names[i % names.length])!, x: mx, z: mz,
        place: (x, y, z, to) => {
          const u = x * sx + (x > edge ? r * z : x < -edge ? -l * z : 0)
          to[0] = mx - ax * u + nx * z; to[1] = f.foot + y * sy; to[2] = mz - az * u + nz * z
        },
        turn: (x, y, z, to) => {
          const u = x / sx, v = y / sy, d = Math.hypot(u, v, z) || 1
          to[0] = (-ax * u + nx * z) / d; to[1] = v / d; to[2] = (-az * u + nz * z) / d
        },
      })
    }
  }
  return { pieces, bare }
}

/** A thing standing by itself, turned as in the façades: x' = x cos - z sin. */
export function stand(shape: THREE.BufferGeometry, x: number, y: number, z: number, turn: number, size = 1): Piece {
  const c = Math.cos(turn), s = Math.sin(turn)
  return { shape, x, z, place: (a, b, d, to) => { to[0] = x + (a * c - d * s) * size; to[1] = y + b * size; to[2] = z + (a * s + d * c) * size }, turn: (a, b, d, to) => { to[0] = a * c - d * s; to[1] = b; to[2] = a * s + d * c } }
}

export interface Lump { x: number; z: number; near: THREE.BufferGeometry; far: THREE.BufferGeometry }

/** Pieces close together become one shape, and a second one without what is too fine to be seen from afar. */
export function lumps(pieces: Piece[], cell = 44): Lump[] {
  const bins = new Map<string, Piece[]>()
  for (const p of pieces) {
    const key = `${Math.floor(p.x / cell)},${Math.floor(p.z / cell)}`
    if (!bins.has(key)) bins.set(key, [])
    bins.get(key)!.push(p)
  }
  return [...bins.values()].map((list) => {
    const x = list.reduce((s, p) => s + p.x, 0) / list.length, z = list.reduce((s, p) => s + p.z, 0) / list.length
    const points = list.reduce((s, p) => s + p.shape.attributes.position.count, 0), corners = list.reduce((s, p) => s + p.shape.index!.count, 0)
    const pos = new Float32Array(points * 3), nor = new Float32Array(points * 3), tone = new Float32Array(points * 3), feel = new Float32Array(points * 4), idx = new Uint32Array(corners), rough: number[] = [], v = [0, 0, 0]
    let at = 0, put = 0
    for (const p of list) {
      const g = p.shape.attributes, P = g.position.array, N = g.normal.array, I = p.shape.index!.array, count = g.position.count
      for (let i = 0; i < count; i++) {
        p.place(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], v); pos[(at + i) * 3] = v[0] - x; pos[(at + i) * 3 + 1] = v[1]; pos[(at + i) * 3 + 2] = v[2] - z
        p.turn(N[i * 3], N[i * 3 + 1], N[i * 3 + 2], v); nor.set(v, (at + i) * 3)
      }
      tone.set(g.tone.array, at * 3); feel.set(g.feel.array, at * 4)
      for (let i = 0; i < I.length; i += 3) {
        const a = at + I[i], b = at + I[i + 1], c = at + I[i + 2]
        idx[put++] = a; idx[put++] = b; idx[put++] = c
        if (stout(pos, a, b, c)) rough.push(a, b, c)
      }
      at += count
    }
    const near = geometry(pos, nor, tone, feel, idx), far = new THREE.BufferGeometry()
    for (const name of ['position', 'normal', 'tone', 'feel']) far.setAttribute(name, near.attributes[name])
    far.setIndex(new THREE.BufferAttribute(new Uint32Array(rough), 1))
    near.computeBoundingSphere(); far.boundingSphere = near.boundingSphere
    return { x, z, near, far }
  })
}

/** Whether a triangle is still worth drawing from a hundred metres away. */
function stout(p: Float32Array, a: number, b: number, c: number) {
  a *= 3; b *= 3; c *= 3
  const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]
  const twice = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), long = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz))
  return twice > 0.06 && twice / long > 0.09
}
