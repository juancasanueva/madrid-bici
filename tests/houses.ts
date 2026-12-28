/** What the tests of the ordinary houses share: a piece put into a cell as most houses have them, and a street of such houses. */
import { BLOCK, WALL } from '../src/city/data'
import { CELL, layout } from '../src/city/layout'
import { pieces } from '../src/city/modules'

/** Metres. */
export const CELL_ = { open: 1.2, wide: 2.8, tall: 2.4, high: 3.4, sill: 0.1, depth: 0.26, reach: 0.5 }
/** The triangles of a piece put into that cell: corners in metres, what they are of, and in which cells they are seen. */
export function put(kind: number, level: number, cell = CELL_) {
  const g = pieces()[kind][1][level]!, [x, y, z] = ['position', 'high', 'out'].map((n) => g.attributes[n].array), idx = g.index!.array
  const corner = (i: number) => [(x[i * 3] * cell.open) / 2 + (x[i * 3 + 1] * cell.wide) / 2 + x[i * 3 + 2], y[i * 4] * cell.tall + y[i * 4 + 1] * cell.high + y[i * 4 + 2] * cell.sill + y[i * 4 + 3] - cell.sill, z[i * 4] + z[i * 4 + 1] * cell.depth + z[i * 4 + 2] * cell.reach]
  return Array.from({ length: idx.length / 3 }, (_, t) => { const c = [0, 1, 2].map((k) => idx[t * 3 + k]), code = z[c[0] * 4 + 3]; return { at: c.map(corner), part: code % 100, only: Math.floor(code / 100) } })
}
export type Triangles = ReturnType<typeof put>
/** From where to where they go along an axis. */
export const reach = (list: Triangles, axis: number) => { const all = list.flatMap((t) => t.at.map((p) => p[axis])); return [Math.min(...all), Math.max(...all)] }

/** A row of old houses, 14 m wide each, their storeys 3.4 m over a ground floor of 4.4 m. */
export function street(count = 60, year = 1890, floors = 5, from = 9000) {
  const blocks = new Float32Array(count * BLOCK.width), walls = new Float32Array(count * WALL.width)
  for (let i = 0; i < count; i++) {
    const b = i * BLOCK.width
    blocks[b + BLOCK.plot] = from + i * 3; blocks[b + BLOCK.floors] = floors; blocks[b + BLOCK.year] = year; blocks[b + BLOCK.foot] = 600; blocks[b + BLOCK.low] = 4.4; blocks[b + BLOCK.up] = 3.4; blocks[b + BLOCK.high] = 4.4 + 3.4 * (floors - 1)
    walls.set([i, i * 14, 0, i * 14 + 14, 0, 0, 4.4 + 3.4 * (floors - 1), 0], i * WALL.width)
  }
  const made = layout({ blocks, walls, land: { at: () => 600 }, town: { trade: {}, gates: [], streets: [], names: [] } } as any)
  /** The cells of some kinds on old houses, with their kind. */
  const cells = (...kinds: number[]) => [...made.kinds].flatMap((k, i) => (kinds.includes(k) && made.styles[made.cells[i * CELL + 12]].manner === 'old' ? [{ kind: k, c: made.cells.subarray(i * CELL, (i + 1) * CELL), style: made.styles[made.cells[i * CELL + 12]] }] : []))
  return { made, cells }
}
