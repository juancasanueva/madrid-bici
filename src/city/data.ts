import { floats, json, words, bytes } from '../core/load'

export const W = 2400
export const H = 1500
export const KERB = 0.13

export interface MeshInfo { points: number; index: number; width: number; groups: [number, number][] }
export interface Street { n: number; k: string; l: number; o: number; w: number; f: number; p: number; v: number; b: number; i: number[]; c: [number, number][] }
export interface Town {
  names: string[]; streets: Street[]; trees: number[][]; lamps: number[][]; signals: number[][]; benches: number[][]; bins: number[][]
  stops: [number, number, number, string][]; metro: [number, number, number, string][]; docks: [number, number, number, string, number][]
  bollards: number[][]; terraces: number[][]; trade: Record<string, [number, number][]>; walks: [number, number][][]; ponds: [number, number][][]
  /** Ways through houses: from face to face, and how wide. */
  gates: [number, number, number, number, number][]
}
export interface Mesh { pos: Float32Array; tag: Float32Array; idx: Uint32Array; info: MeshInfo }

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

/** One row of the blocks table. */
export const BLOCK = { plot: 0, floors: 1, year: 2, use: 3, flags: 4, foot: 5, high: 6, low: 7, up: 8, colour: 9, width: 12 }
/** One row of the walls table. */
export const WALL = { block: 0, x0: 1, z0: 2, x1: 3, z1: 4, from: 5, to: 6, kind: 7, width: 8 }

export interface City { meta: any; land: Land; field: Field; blocks: Float32Array; walls: Float32Array; paint: Float32Array; ground: Mesh; roof: Mesh; town: Town }

export async function loadCity(): Promise<City> {
  const meta = await json<any>('city/meta.json')
  const mesh = async (name: string): Promise<Mesh> => {
    const [pos, tag, idx] = await Promise.all([floats(`city/${name}.pos.bin.gz`), floats(`city/${name}.tag.bin.gz`), words(`city/${name}.idx.bin.gz`)])
    return { pos, tag, idx, info: meta[name] }
  }
  const [land, field, blocks, walls, paint, ground, roof, town] = await Promise.all([
    floats('city/terrain.bin.gz'), bytes('city/field.bin.gz'), floats('city/blocks.bin.gz'), floats('city/walls.bin.gz'), floats('city/paint.bin.gz'),
    mesh('ground'), mesh('roof'), json<Town>('city/town.json'),
  ])
  return { meta, land: new Land(land), field: new Field(new Uint8Array(field)), blocks, walls, paint, ground, roof, town }
}
