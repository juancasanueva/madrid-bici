/** The walls of the houses along the street, as the rest of the city works with them. */
import { WALL } from './data'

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
