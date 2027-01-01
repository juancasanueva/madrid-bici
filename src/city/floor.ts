import { EAST, H, W, type Land, type Mesh } from './data'

const CELL = 8, COLS = W / CELL, ROWS = Math.ceil(H / CELL)

/** Height of the streets as they are drawn, for all that stands, rolls or is painted on them. */
export class Floor {
  /** What the last place looked up is made of (see tools/city/build.py), -1 where there is only bare land. */
  tag = -1
  private readonly starts = new Uint32Array(COLS * ROWS + 1)
  private readonly list: Uint32Array

  constructor(private readonly mesh: Mesh, private readonly land: Land) {
    const { pos, idx } = mesh
    const each = (visit: (cell: number, triangle: number) => void) => {
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3
        const x0 = Math.min(pos[a], pos[b], pos[c]), x1 = Math.max(pos[a], pos[b], pos[c]), z0 = Math.min(pos[a + 2], pos[b + 2], pos[c + 2]), z1 = Math.max(pos[a + 2], pos[b + 2], pos[c + 2])
        for (let j = row(z0); j <= row(z1); j++) for (let i = col(x0); i <= col(x1); i++) visit(j * COLS + i, t)
      }
    }
    each((cell) => { this.starts[cell + 1]++ })
    for (let i = 0; i < COLS * ROWS; i++) this.starts[i + 1] += this.starts[i]
    this.list = new Uint32Array(this.starts[COLS * ROWS])
    const next = this.starts.slice()
    each((cell, t) => { this.list[next[cell]++] = t })
  }

  at(x: number, z: number) {
    const { pos, idx, tag } = this.mesh
    let best = -Infinity
    this.tag = -1
    if (x >= -W / 2 && x <= EAST && Math.abs(z) <= H / 2) {
      const cell = row(z) * COLS + col(x)
      for (let k = this.starts[cell]; k < this.starts[cell + 1]; k++) {
        const t = this.list[k], a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3
        const ux = pos[b] - pos[a], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vz = pos[c + 2] - pos[a + 2], px = x - pos[a], pz = z - pos[a + 2]
        const area = ux * vz - uz * vx
        if (Math.abs(area) < 1e-6) continue
        const u = (px * vz - pz * vx) / area, v = (ux * pz - uz * px) / area
        if (u < -1e-3 || v < -1e-3 || u + v > 1.001) continue
        const y = pos[a + 1] + u * (pos[b + 1] - pos[a + 1]) + v * (pos[c + 1] - pos[a + 1])
        if (y > best) { best = y; this.tag = tag[idx[t]] }
      }
    }
    return this.tag < 0 ? this.land.at(x, z) : best
  }
}
const col = (x: number) => Math.min(Math.max(Math.floor((x + W / 2) / CELL), 0), COLS - 1)
const row = (z: number) => Math.min(Math.max(Math.floor((z + H / 2) / CELL), 0), ROWS - 1)
