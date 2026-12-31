/** Rows of numbers that come one by one, many of them. In an ordinary list they are copied again and again while it grows: half a million façade cells left 300 MB behind them, more than a phone has to spare. */
export class Rows {
  /** The row that came last, as it was given. */
  last: number[] = []
  length = 0
  private readonly parts: Float32Array[] = []

  /** wide: numbers in a row; each: rows that are stored in one piece. */
  constructor(private readonly wide: number, private readonly each = 16384) {}

  push(...row: number[]) {
    const at = this.length++ % this.each
    if (!at) this.parts.push(new Float32Array(this.each * this.wide))
    // One by one: to hand a short list to `set` costs more.
    const part = this.parts[this.parts.length - 1], n = row.length; for (let i = 0, k = at * this.wide; i < n; i++) part[k + i] = row[i]
    this.last = row
  }
  /** All of them, one after the other. They are let go here. */
  all() {
    const { wide, each, parts } = this, out = new Float32Array(this.length * wide)
    parts.splice(0).forEach((p, i) => out.set(p.subarray(0, out.length - i * each * wide), i * each * wide))
    this.length = 0
    return out
  }
}
