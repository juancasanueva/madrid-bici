/** Building in code: boxes, bars, tubes and things turned on a lathe, each put where the thing stands. */
import { sides, strands } from '../core/small'
import { geometry } from './models'
import { band } from './strokes'

export type P3 = readonly [number, number, number]
/** Rough, metal, light of its own (less than none is shade), and what it is made of, as the landmarks know it. */
export type Feel = readonly [number, number, number, number]
export interface Paint { tone: readonly number[]; feel: Feel }

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const unit = (a: P3): P3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

/** Lists of plain numbers would be copied again and again as they grow, at eight bytes each: a phone has no room for what that leaves behind. */
export class Shape {
  private many = 0; private at = new Float32Array(192); private out = new Float32Array(192); private hue = new Float32Array(192); private felt = new Float32Array(256)
  idx: number[] = []
  /** What there is so far. To be asked for again once more corners have come. */
  get pos() { return this.at.subarray(0, this.many * 3) }
  get nor() { return this.out.subarray(0, this.many * 3) }
  get tone() { return this.hue.subarray(0, this.many * 3) }
  get feel() { return this.felt.subarray(0, this.many * 4) }
  private x = 0; private y = 0; private z = 0; private c = 1; private s = 0

  /** What follows is built from here: u to the right, up, and out to the front; turn as in the façades. */
  stand(x: number, y: number, z: number, turn = 0) { this.x = x; this.y = y; this.z = z; this.c = Math.cos(turn); this.s = Math.sin(turn); return this }
  /** Which way the front looks of what is built now. */
  get turn() { return Math.atan2(this.s, this.c) }
  place([u, v, w]: P3): P3 { return [this.x + u * this.c - w * this.s, this.y + v, this.z + u * this.s + w * this.c] }

  /** Millions of them are made while the city loads: this makes no lists on its way. */
  corner(p: P3, n: P3, { tone, feel }: Paint) {
    const k = this.many++, i = k * 3, { c, s } = this
    if (i + 3 > this.at.length) { const more = (old: Float32Array) => { const wide = new Float32Array(old.length * 2); wide.set(old); return wide }; this.at = more(this.at); this.out = more(this.out); this.hue = more(this.hue); this.felt = more(this.felt) }
    const { at, out, hue, felt } = this, j = k * 4
    at[i] = this.x + p[0] * c - p[2] * s; at[i + 1] = this.y + p[1]; at[i + 2] = this.z + p[0] * s + p[2] * c
    out[i] = n[0] * c - n[2] * s; out[i + 1] = n[1]; out[i + 2] = n[0] * s + n[2] * c
    hue[i] = tone[0]; hue[i + 1] = tone[1]; hue[i + 2] = tone[2]
    felt[j] = feel[0]; felt[j + 1] = feel[1]; felt[j + 2] = feel[2]; felt[j + 3] = feel[3]
    return k
  }
  /** Corners against the clock as seen from its front; both: seen from behind, too. */
  flat(points: P3[], { tone, feel }: Paint, both = false) {
    const n = unit(cross(sub(points[1], points[0]), sub(points[points.length - 1], points[0])))
    // One face for both sides: two in one place would fight over which of them is seen.
    const paint: Paint = { tone, feel: both ? [feel[0], feel[1], feel[2], feel[3] + THIN] : feel }, k = points.map((p) => this.corner(p, n, paint))
    for (let i = 1; i + 1 < k.length; i++) this.idx.push(k[0], k[i], k[i + 1])
    return this
  }
  /** skip: faces nobody sees: f front, k back, l left, r right, t top, b bottom. */
  box(u0: number, v0: number, w0: number, u1: number, v1: number, w1: number, paint: Paint, skip = '') {
    if (!skip.includes('f')) this.flat([[u0, v0, w1], [u1, v0, w1], [u1, v1, w1], [u0, v1, w1]], paint)
    if (!skip.includes('k')) this.flat([[u1, v0, w0], [u0, v0, w0], [u0, v1, w0], [u1, v1, w0]], paint)
    if (!skip.includes('r')) this.flat([[u1, v0, w1], [u1, v0, w0], [u1, v1, w0], [u1, v1, w1]], paint)
    if (!skip.includes('l')) this.flat([[u0, v0, w0], [u0, v0, w1], [u0, v1, w1], [u0, v1, w0]], paint)
    if (!skip.includes('t')) this.flat([[u0, v1, w1], [u1, v1, w1], [u1, v1, w0], [u0, v1, w0]], paint)
    if (!skip.includes('b')) this.flat([[u0, v0, w0], [u1, v0, w0], [u1, v0, w1], [u0, v0, w1]], paint)
    return this
  }
  /** A beam from a to b; high along `up`, wide across it. */
  bar(a: P3, b: P3, wide: number, high: number, paint: Paint, up: P3 = [0, 1, 0], ends = false) {
    const on = unit(sub(b, a)), side0 = cross(on, up), side = unit(Math.hypot(...side0) < 1e-4 ? cross(on, [1, 0, 0.01]) : side0), top = cross(side, on)
    const at = (p: P3, i: number, j: number): P3 => [0, 1, 2].map((k) => p[k] + side[k] * i * wide * 0.5 + top[k] * j * high * 0.5) as unknown as P3
    for (const [i0, j0, i1, j1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) this.flat([at(a, i0, j0), at(a, i1, j1), at(b, i1, j1), at(b, i0, j0)], paint)
    if (ends) this.flat([at(a, -1, -1), at(a, 1, -1), at(a, 1, 1), at(a, -1, 1)], paint).flat([at(b, 1, -1), at(b, -1, -1), at(b, -1, 1), at(b, 1, 1)], paint)
    return this
  }
  /** A round tube along points, as thick all along or so thick at each. */
  tube(points: P3[], thick: number | number[], paint: Paint, round = 6): this {
    // At a sharp corner one tube ends and the next one begins.
    for (let i = 1; i + 1 < points.length; i++) {
      const u = unit(sub(points[i], points[i - 1])), v = unit(sub(points[i + 1], points[i]))
      if (u[0] * v[0] + u[1] * v[1] + u[2] * v[2] < 0.6) { const own = (a: number, b?: number) => (typeof thick === 'number' ? thick : thick.slice(a, b)); return this.tube(points.slice(0, i + 1), own(0, i + 1), paint, round).tube(points.slice(i), own(i), paint, round) }
    }
    const n = strands(round)
    let side: P3 = [0, 0, 0]
    const rings = points.map((p, i) => {
      const a = points[Math.max(i - 1, 0)], b = points[Math.min(i + 1, points.length - 1)], on = unit(sub(b, a)), d = side[0] * on[0] + side[1] * on[1] + side[2] * on[2]
      // The next ring turns with the last one, or the tube would be wrung where it stands upright.
      side = i ? unit([side[0] - on[0] * d, side[1] - on[1] * d, side[2] - on[2] * d]) : unit(Math.abs(on[1]) > 0.98 ? cross(on, [1, 0, 0]) : cross(on, [0, 1, 0]))
      const top = cross(side, on), across = side, r = typeof thick === 'number' ? thick : thick[i]
      return Array.from({ length: n }, (_, k) => {
        const t = (k / n) * Math.PI * 2, out = [0, 1, 2].map((j) => across[j] * Math.cos(t) + top[j] * Math.sin(t)) as unknown as P3
        return this.corner([p[0] + out[0] * r, p[1] + out[1] * r, p[2] + out[2] * r], out, paint)
      })
    })
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n, [a, b, c, d] = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]]; this.idx.push(a, c, b, a, d, c) }
    return this
  }
  /** Turned on a lathe: [metres from the axis, height] from below upwards; stretched to an oval by `deep`; `part` of the round: from 0.5 on it looks to the front. */
  lathe(line: readonly (readonly [number, number])[], round: number, paint: Paint, u = 0, w = 0, deep = 1, [from, to]: readonly [number, number] = [0, 1]) {
    const n = sides(round), turned = Array.from({ length: n + 1 }, (_, k) => { const t = (from + (k / n) * (to - from)) * Math.PI * 2; return [Math.cos(t), Math.sin(t)] as const })
    for (let i = 0; i + 1 < line.length; i++) {
      const [r0, y0] = line[i], [r1, y1] = line[i + 1], l = Math.hypot(r1 - r0, y1 - y0)
      if (l < 1e-6) continue
      const row = [line[i], line[i + 1]].map(([r, y]) => turned.map(([c, s]) => this.corner([u + c * r, y, w - s * r * deep], unit([(c * (y1 - y0)) / l, (r0 - r1) / l, (-s * (y1 - y0)) / l / deep]), paint)))
      for (let k = 0; k < n; k++) {
        if (r0 > 1e-6) this.idx.push(row[0][k], row[0][k + 1], row[1][k + 1])
        if (r1 > 1e-6) this.idx.push(row[0][k], row[1][k + 1], row[1][k])
      }
    }
    return this
  }
  /** A thin sheet over a grid of places, with an upper and a lower face; `points[j][i]` runs to the right with i and towards the eye above it with j. */
  sheet(points: P3[][], paint: Paint) {
    const rows = points.length, cols = points[0].length, at = (j: number, i: number) => points[Math.min(Math.max(j, 0), rows - 1)][Math.min(Math.max(i, 0), cols - 1)]
    for (const side of [1, -1]) {
      const k = points.map((row, j) => row.map((p, i) => { const n = unit(cross(sub(at(j + 1, i), at(j - 1, i)), sub(at(j, i + 1), at(j, i - 1)))), h = side * 0.014; return this.corner([p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h], [n[0] * side, n[1] * side, n[2] * side], paint) }))
      for (let j = 0; j + 1 < rows; j++) for (let i = 0; i + 1 < cols; i++) { const [a, b, c, d] = [k[j][i], k[j][i + 1], k[j + 1][i + 1], k[j + 1][i]]; this.idx.push(...(side > 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d])) }
    }
    return this
  }
  /** A skin over rings of as many places each, from below upwards, against the clock as seen from above; closed at the top. */
  skin(rings: P3[][], paint: Paint) {
    const n = rings[0].length, at = (j: number, i: number) => rings[Math.min(Math.max(j, 0), rings.length - 1)][(i + n) % n]
    const k = rings.map((ring, j) => ring.map((p, i) => this.corner(p, unit(cross(sub(at(j, i + 1), at(j, i - 1)), sub(at(j + 1, i), at(j - 1, i)))), paint)))
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) { const h = (i + 1) % n; this.idx.push(k[j][i], k[j][h], k[j + 1][h], k[j][i], k[j + 1][h], k[j + 1][i]) }
    return this
  }
  /** Drawn along a line on the ground, corners cut to fit: `form` goes round the section, metres to the left of the line and up; low: how high the ground lies at each point. */
  drawn(line: [number, number][], low: number[], form: (readonly [number, number])[], paint: Paint) {
    const across = band(line, 1).map(([a, b]) => [a[0] - b[0], a[1] - b[1]]), at = (i: number, [off, up]: readonly [number, number]): P3 => [line[i][0] + across[i][0] * off, low[i] + up, line[i][1] + across[i][1] * off]
    for (let k = 0; k + 1 < form.length; k++) for (let i = 0; i + 1 < line.length; i++) this.flat([at(i, form[k]), at(i, form[k + 1]), at(i + 1, form[k + 1]), at(i + 1, form[k])], paint)
    return this
  }
  get corners() { return this.many }
  /** A copy of what there is: the shape can be filled anew. */
  build() { return geometry(this.pos.slice(), this.nor.slice(), this.tone.slice(), this.feel.slice(), this.idx) }
  /** Starts afresh in the room it has already taken. */
  clear() { this.many = 0; this.idx = []; return this.stand(0, 0, 0) }
}

/** What the shader of the landmarks knows by number, see landmarks.ts; of what is turning, rough says when in the round it lights up. */
export const STUFF = { plain: 0, blocks: 1, slate: 2, water: 3, brick: 4, stone: 5, glass: 6, tile: 8, cloth: 9, lamp: 10, turning: 11, mosaic: 12, setts: 13, flint: 14, vault: 15, rubble: 16, flints: 17, rust: 18, lace: 19, steel: 20 } as const
/** Added where a thing stands free in a square: no lamps at its foot shine up at it, as they do at the great houses. */
export const FREE = 32
/** Added where lamps stand on a ledge high up a wall: instead of how rough it is, `feel` then tells how high over that ledge a place lies, less than nothing where they shine cold and white. */
export const LEDGE = 64
/** Added to a face that is seen from both sides: it always looks to whoever looks at it. */
export const THIN = 128
/** glow: light of its own; shade: 0 to 1, how much is kept from it by what stands around. */
export const paint = (tone: readonly number[], of: keyof typeof STUFF = 'plain', { rough = 0.7, metal = 0, glow = 0, shade = 0 } = {}): Paint => ({ tone, feel: [rough, metal, glow || -shade, STUFF[of] + FREE] })
