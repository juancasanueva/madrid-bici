/** The map: its size, how high the land lies and how far it is to the next kerb or wall. Used by the workers too, so nothing else is needed here. */
export const W = 3000
export const H = 1800
export const KERB = 0.13
/** So far to the east its ground goes on beyond the edge, about the great pond of the Retiro: seen, never ridden on. */
export const EAST = 1700

/** Height of the land by bilinear lookup, five metres a cell. */
export class Land {
  constructor(readonly grid: Float32Array) {}
  readonly cols = W / 5 + 1
  readonly rows = H / 5 + 1
  at(x: number, z: number) {
    const u = Math.min(Math.max((x + W / 2) / 5, 0), this.cols - 1.001)
    const v = Math.min(Math.max((z + H / 2) / 5, 0), this.rows - 1.001)
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, g = this.grid, n = j * this.cols + i
    return (g[n] * (1 - a) + g[n + 1] * a) * (1 - b) + (g[n + this.cols] * (1 - a) + g[n + this.cols + 1] * a) * b
  }
}

/** Distances in metres: to the kerb (positive on the carriageway) and to the nearest wall (0 at the wall, up to 16). */
export class Field {
  constructor(readonly data: Uint8Array) {}
  private look(x: number, z: number, c: number) {
    const u = Math.min(Math.max(x + W / 2 - 0.5, 0), W - 1.001), v = Math.min(Math.max(z + H / 2 - 0.5, 0), H - 1.001)
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, d = this.data, n = (j * W + i) * 2 + c
    return (d[n] * (1 - a) + d[n + 2] * a) * (1 - b) + (d[n + W * 2] * (1 - a) + d[n + W * 2 + 2] * a) * b
  }
  road(x: number, z: number) { return (this.look(x, z, 0) - 128) / 8 }
  wall(x: number, z: number) { return (this.look(x, z, 1) - 128) / 8 }
}
