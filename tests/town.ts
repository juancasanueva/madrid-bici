/** The real city, as much of it as the tests walk about in. */
import { readFileSync } from 'node:fs'
import { Field, Land, type Mesh, type Town } from '../src/city/data'
import { pack } from './files'

export const town: Town = JSON.parse(readFileSync('public/city/town.json', 'utf8'))
export const field = new Field(pack('city/field.bin.gz').of.near as Uint8Array)
export const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array)
export const wall = (x: number, z: number) => field.wall(x, z), road = (x: number, z: number) => field.road(x, z)
export const ground = (): Mesh => { const { at, tag, faces } = pack('city/ground.bin.gz').of; return { pos: at as Float32Array, tag: tag as Float32Array, idx: faces as Uint32Array, info: JSON.parse(readFileSync('public/city/meta.json', 'utf8')).ground } }
