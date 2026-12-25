/** The walls of the houses along the street, as the rest of the city works with them. */
import { BLOCK, WALL } from './data'

export interface Front { x0: number; z0: number; x1: number; z1: number; block: number }

/** Street walls in one line, joined where the records split them. */
export function fronts(walls: Float32Array): Front[] {
  const out: (Front & { to: number })[] = []
  for (let i = 0; i < walls.length; i += WALL.width) {
    if (walls[i + WALL.kind] !== 0) continue
    const [block, x0, z0, x1, z1, , to] = walls.subarray(i, i + 7)
    const last = out[out.length - 1]
    if (last && last.block === block && last.to === to && Math.hypot(last.x1 - x0, last.z1 - z0) < 0.05) {
      const a = Math.atan2(last.z1 - last.z0, last.x1 - last.x0), b = Math.atan2(z1 - z0, x1 - x0)
      if (Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.03) {
        last.x1 = x1; last.z1 = z1
        continue
      }
    }
    out.push({ block, x0, z0, x1, z1, to })
  }
  return out
}

/** The records leave out bits of wall between two parts of a house, and one would see the sky through it. Metres, from where walls count as meeting to where a gap is meant. */
const SLIT = { from: 0.12, to: 1.25 }
/** Plain walls, in the form of the records, that close such slits from the ground up to the roof of the lower part. */
export function slits(walls: Float32Array, blocks: Float32Array): Float32Array {
  const out: number[] = [], done = new Set<string>(), starts = new Map<number, number[]>(), ends = new Map<number, number[]>()
  const spot = (x: number, z: number) => Math.floor(x / SLIT.to) * 65536 + Math.floor(z / SLIT.to)
  const add = (to: typeof starts, x: number, z: number, i: number) => { const k = spot(x, z), list = to.get(k); if (list) list.push(i); else to.set(k, [i]) }
  for (let i = 0; i < walls.length; i += WALL.width) {
    if (walls[i + WALL.from] > 0.5) continue
    add(starts, walls[i + WALL.x0], walls[i + WALL.z0], i); add(ends, walls[i + WALL.x1], walls[i + WALL.z1], i)
  }
  const foot = (i: number) => blocks[walls[i] * BLOCK.width + BLOCK.foot], top = (i: number) => foot(i) + walls[i + WALL.to]
  /** The wall whose start or end lies nearest to a spot, but for the wall the spot belongs to. */
  const nearest = (from: typeof starts, at: number, x: number, z: number, own: number) => {
    let best = -1, far: number = SLIT.to
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of from.get(spot(x + a * SLIT.to, z + b * SLIT.to)) ?? []) {
      const d = i === own ? far : Math.hypot(walls[i + at] - x, walls[i + at + 1] - z)
      if (d < far) { far = d; best = i }
    }
    return far < SLIT.from ? -1 : best
  }
  const close = (i: number, a: number, b: number) => {
    const line = [walls[a + WALL.x1], walls[a + WALL.z1], walls[b + WALL.x0], walls[b + WALL.z0]], key = line.map((v) => v.toFixed(1)).join(), high = Math.min(top(a), top(b)) - foot(i)
    if (done.has(key) || high < 1) return
    done.add(key); out.push(walls[i], ...line, 0, high, 1)
  }
  for (let i = 0; i < walls.length; i += WALL.width) {
    if (walls[i + WALL.from] > 0.5 || walls[i + WALL.kind] !== 0) continue
    const after = nearest(starts, WALL.x0, walls[i + WALL.x1], walls[i + WALL.z1], i), before = nearest(ends, WALL.x1, walls[i + WALL.x0], walls[i + WALL.z0], i)
    if (after >= 0) close(i, i, after)
    if (before >= 0) close(i, before, i)
  }
  return new Float32Array(out)
}
