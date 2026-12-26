/** Things on the map by the squares they lie in, so that what is near a place is found without asking all of them. */
export class Cells<T> {
  private readonly of = new Map<number, T[]>()

  /** size: metres of a square; shift: 0.5 where the squares lie around whole numbers and not between them. */
  constructor(private readonly size: number, private readonly shift = 0) {}

  private at(v: number) { return Math.floor(v / this.size + this.shift) + 32768 }

  add(x: number, z: number, thing: T) {
    const k = this.at(x) * 65536 + this.at(z), list = this.of.get(k)
    if (list) list.push(thing)
    else this.of.set(k, [thing])
  }
  /** Whether one of those in the square of a place and the eight around it will do. */
  some(x: number, z: number, test: (thing: T) => boolean): boolean {
    const i = this.at(x), j = this.at(z)
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) {
      const list = this.of.get(a * 65536 + b)
      if (list) for (let n = 0; n < list.length; n++) if (test(list[n])) return true
    }
    return false
  }
  each(x: number, z: number, visit: (thing: T) => void) { this.some(x, z, (thing) => { visit(thing); return false }) }
}
