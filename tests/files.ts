/** Files of the game as the tests read them. */
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { opened, type Pack } from '../src/core/pack'

export const unpacked = (path: string): ArrayBuffer => { const b = gunzipSync(readFileSync(`public/${path}`)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
export const pack = (path: string): Pack => opened(unpacked(path))
