import { floats, json, packed, type Pack } from '../core/load'
import { Field, Land } from './map'

export { EAST, Field, H, KERB, Land, W } from './map'

export interface MeshInfo { points: number; index: number; width: number; groups: [number, number][] }
/** u: goes over another street on the Viaducto de Segovia, see levels.ts. */
export interface Street { u?: 1; n: number; k: string; l: number; o: number; w: number; f: number; p: number; v: number; b: number; i: number[]; c: [number, number][] }
export interface Town {
  names: string[]; streets: Street[]; trees: number[][]; lamps: number[][]; signals: number[][]; benches: number[][]; bins: number[][]
  stops: [number, number, number, string][]; metro: [number, number, number, string][]; docks: [number, number, number, string, number][]
  bollards: number[][]; terraces: number[][]; trade: Record<string, [number, number][]>; walks: [number, number][][]; ponds: [number, number][][]
  /** Ways through houses: from face to face, and how wide. */
  gates: [number, number, number, number, number][]
  /** Ways into the Plaza Mayor under its houses: which side, metres along it, how wide; see mayor/places.ts. */
  arches: [side: number, u: number, wide: number][]
  /** Beds of the Plaza de España and the Plaza de Cibeles, against the clock as seen from above; see tools/city/espana.py and cibeles.py. */
  beds: [kind: 'lawn' | 'shrub' | 'bank' | 'meadow' | 'row' | 'flower' | 'rosemary' | 'silver' | 'lily' | 'rose' | 'begonia', edge: [number, number][]][]
  /** The Real Jardín Botánico, see tools/city/botanico.py: the line of its railing; its hedges, closed or open, how high, and their line; the middles of its basins; the outlines of its ponds; what is planted in its beds. */
  garden: { rim: [number, number][]; box: [closed: number, high: number, line: [number, number][]][]; basins: [number, number][]; ponds: [number, number][][]; beds: Town['beds'] }
  /** The west side of the Retiro, see tools/city/retiro.py: the box of the walk of the statues (the frames of its beds, circles and triangles in them, scrolls, which are open lines), where the statues stand; of the Parterre the borders of flowers with the lawn in each, the other lawns, the pools, the line of its walls. */
  park: { frames: [number, number][][]; shapes: [number, number][][]; scrolls: [number, number][][]; statues: [number, number][]; borders: [outer: [number, number][], lawn: [number, number][]][]; lawns: [number, number][][]; pools: [number, number][][]; outline: [number, number][]; beds: Town['beds'] }
  /** Where the Cuesta de San Vicente dives under that square, see tools/city/espana.py: lines along the rim, the road to their left, each point with its place, the height of the road and of the ground; the lane where it runs unseen under the pavement; how deep the road lies under the park. */
  tunnel: { level: number; walls: Record<'right' | 'left' | 'between' | 'behind' | 'north' | 'mouth' | 'south', [number, number, number, number][]>; lane: [number, number, number, number][] }
}
export interface Mesh { pos: Float32Array; tag: Float32Array; idx: Uint32Array; info: MeshInfo }

/** One row of the blocks table. */
export const BLOCK = { plot: 0, floors: 1, year: 2, use: 3, flags: 4, foot: 5, high: 6, low: 7, up: 8, colour: 9, width: 12 }
/** One row of the walls table. */
export const WALL = { block: 0, x0: 1, z0: 2, x1: 3, z1: 4, from: 5, to: 6, kind: 7, width: 8 }

export interface City { meta: any; land: Land; field: Field; blocks: Float32Array; walls: Float32Array; paint: Float32Array; ground: Mesh; roof: Mesh; town: Town }

/** The walls as one table: in the file their parts lie apart, as each packs best. */
export function wallTable({ of: { block, line, high, kind } }: Pack) {
  const out = new Float32Array(block.length * WALL.width)
  for (let i = 0; i < block.length; i++) {
    const o = i * WALL.width
    out[o] = block[i]
    for (let k = 0; k < 4; k++) out[o + WALL.x0 + k] = line[i * 4 + k]
    out[o + WALL.from] = high[i * 2]; out[o + WALL.to] = high[i * 2 + 1]; out[o + WALL.kind] = kind[i]
  }
  return out
}

export async function loadCity(): Promise<City> {
  const meta = await json<any>('city/meta.json')
  const mesh = async (path: string, info: MeshInfo): Promise<Mesh> => {
    const { at, tag, faces } = (await packed(path)).of
    return { pos: at as Float32Array, tag: tag as Float32Array, idx: faces as Uint32Array, info }
  }
  const [land, field, blocks, walls, paint, ground, roof, town] = await Promise.all([
    packed('city/terrain.bin.gz'), packed('city/field.bin.gz'), floats('city/blocks.bin.gz'), packed('city/walls.bin.gz'), floats('city/paint.bin.gz'),
    mesh('city/ground.bin.gz', meta.ground), mesh('city/roof.bin.gz', meta.roof), json<Town>('city/town.json'),
  ])
  return { meta, land: new Land(land.of.high as Float32Array), field: new Field(field.of.near as Uint8Array), blocks, walls: wallTable(walls), paint, ground, roof, town }
}
