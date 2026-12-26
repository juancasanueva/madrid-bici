/** Openings in the pavement, for what leads down from it. */
import type { Mesh } from './data'

/** Four corners on the map, in their order round it. */
export type Hole = [number, number][]

/** The ground without what lies in the holes; what stays keeps its squares, its heights and its kind. */
export function pierced(mesh: Mesh, holes: Hole[]): Mesh {
  if (!holes.length) return mesh
  const { pos, tag, idx, info } = mesh, more: number[] = [], kinds: number[] = [], pieces: ArrayLike<number>[] = [], groups: [number, number][] = []
  const all = holes.map((ring) => {
    const area = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
    return { ring: area > 0 ? ring : ring.slice().reverse(), x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
  })
  type P = [number, number, number]
  const first = pos.length / 3
  const add = (p: P, kind: number) => { more.push(...p); kinds.push(kind); return first + kinds.length - 1 }
  /** Parts of a polygon outside a hole, side by side. */
  const outside = (poly: P[], ring: Hole): P[][] => {
    const kept: P[][] = []
    let rest = poly
    for (let i = 0; i < ring.length && rest.length > 2; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], side = ([x, , z]: P) => (bx - ax) * (z - az) - (bz - az) * (x - ax)
      const out: P[] = [], inside: P[] = []
      rest.forEach((p, k) => {
        const q = rest[(k + 1) % rest.length], a = side(p), b = side(q)
        if (a <= 0) out.push(p)
        if (a >= 0) inside.push(p)
        if (a * b < 0) { const t = a / (a - b), m: P = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; out.push(m); inside.push(m) }
      })
      if (out.length > 2 && out.some((p) => side(p) < 0)) kept.push(out)
      rest = inside.some((p) => side(p) > 0) ? inside : []
    }
    return kept
  }
  // Nearly every triangle is far from all holes: squares of CELL metres count the holes up to them, and four of them tell how many lie round a triangle.
  const CELL = 8, west = Math.min(...all.map((h) => h.x0)), north = Math.min(...all.map((h) => h.z0)), wide = Math.ceil((Math.max(...all.map((h) => h.x1)) - west) / CELL) + 1, high = Math.ceil((Math.max(...all.map((h) => h.z1)) - north) / CELL) + 1
  const sum = new Uint32Array((wide + 1) * (high + 1)), column = (x: number) => Math.min(Math.max(Math.floor((x - west) / CELL), -1), wide - 1), row = (z: number) => Math.min(Math.max(Math.floor((z - north) / CELL), -1), high - 1)
  for (const h of all) for (let v = row(h.z0); v <= row(h.z1); v++) for (let u = column(h.x0); u <= column(h.x1); u++) sum[(v + 1) * (wide + 1) + u + 1]++
  for (let v = 1; v <= high; v++) for (let u = 1; u <= wide; u++) sum[v * (wide + 1) + u] += sum[v * (wide + 1) + u - 1] + sum[(v - 1) * (wide + 1) + u] - sum[(v - 1) * (wide + 1) + u - 1]
  let length = 0
  const keep = (piece: ArrayLike<number>) => { if (piece.length) { pieces.push(piece); length += piece.length } }
  for (const [start, count] of info.groups) {
    const from = length
    let run = start
    for (let t = start; t < start + count; t += 3) {
      const a = idx[t], i = a * 3, j = idx[t + 1] * 3, k = idx[t + 2] * 3
      const x0 = Math.min(pos[i], pos[j], pos[k]), x1 = Math.max(pos[i], pos[j], pos[k]), z0 = Math.min(pos[i + 2], pos[j + 2], pos[k + 2]), z1 = Math.max(pos[i + 2], pos[j + 2], pos[k + 2])
      const u0 = Math.max(column(x0), 0), u1 = column(x1) + 1, v0 = Math.max(row(z0), 0) * (wide + 1), v1 = (row(z1) + 1) * (wide + 1)
      if (sum[v1 + u1] - sum[v0 + u1] - sum[v1 + u0] + sum[v0 + u0] === 0) continue
      const near = all.filter((h) => x1 > h.x0 && x0 < h.x1 && z1 > h.z0 && z0 < h.z1)
      if (!near.length) continue
      keep(idx.subarray(run, t))
      run = t + 3
      const cut: number[] = []
      let parts: P[][] = [[i, j, k].map((n) => [pos[n], pos[n + 1], pos[n + 2]] as P)]
      for (const h of near) parts = parts.flatMap((p) => outside(p, h.ring))
      for (const p of parts) { const n = p.map((q) => add(q, tag[a])); for (let m = 1; m + 1 < n.length; m++) cut.push(n[0], n[m], n[m + 1]) }
      keep(cut)
    }
    keep(idx.subarray(run, start + count))
    groups.push([from, length - from])
  }
  const at = new Float32Array(pos.length + more.length), of = new Float32Array(tag.length + kinds.length)
  const out = new Uint32Array(length)
  let to = 0
  for (const piece of pieces) { out.set(piece, to); to += piece.length }
  at.set(pos); at.set(more, pos.length); of.set(tag); of.set(kinds, tag.length)
  return { pos: at, tag: of, idx: out, info: { ...info, points: of.length, index: length, groups } }
}
