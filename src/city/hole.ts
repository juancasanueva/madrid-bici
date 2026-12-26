/** Openings in the pavement, for what leads down from it. */
import type { Mesh } from './data'

/** Four corners on the map, in their order round it. */
export type Hole = [number, number][]

/** The ground without what lies in the holes; what stays keeps its squares, its heights and its kind. */
export function pierced(mesh: Mesh, holes: Hole[]): Mesh {
  if (!holes.length) return mesh
  const { pos, tag, idx, info } = mesh, more: number[] = [], kinds: number[] = [], out: number[] = [], groups: [number, number][] = []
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
  for (const [start, count] of info.groups) {
    const from = out.length
    for (let t = start; t < start + count; t += 3) {
      const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]], [i, j, k] = [a * 3, b * 3, c * 3]
      const x0 = Math.min(pos[i], pos[j], pos[k]), x1 = Math.max(pos[i], pos[j], pos[k]), z0 = Math.min(pos[i + 2], pos[j + 2], pos[k + 2]), z1 = Math.max(pos[i + 2], pos[j + 2], pos[k + 2])
      const near = all.filter((h) => x1 > h.x0 && x0 < h.x1 && z1 > h.z0 && z0 < h.z1)
      if (!near.length) { out.push(a, b, c); continue }
      let parts: P[][] = [[i, j, k].map((n) => [pos[n], pos[n + 1], pos[n + 2]] as P)]
      for (const h of near) parts = parts.flatMap((p) => outside(p, h.ring))
      for (const p of parts) { const n = p.map((q) => add(q, tag[a])); for (let m = 1; m + 1 < n.length; m++) out.push(n[0], n[m], n[m + 1]) }
    }
    groups.push([from, out.length - from])
  }
  const at = new Float32Array(pos.length + more.length), of = new Float32Array(tag.length + kinds.length)
  at.set(pos); at.set(more, pos.length); of.set(tag); of.set(kinds, tag.length)
  return { pos: at, tag: of, idx: new Uint32Array(out), info: { ...info, points: of.length, index: out.length, groups } }
}
