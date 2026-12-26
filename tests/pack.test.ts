import { describe, expect, it } from 'vitest'
import { opened } from '../src/core/pack'

/** The same as `packed` in tools/assets/pack.py, for whole numbers up to 32 bits. */
function packed(lists: { name: string; kind: string; many: number; wide: number; whole: number[]; grain?: number; row?: number }[], about: unknown = null) {
  const body: number[] = [], head = lists.map(({ whole, ...l }) => {
    const planes: number[] = []
    for (let c = 0; c < l.wide; c++) {
      const v = whole.filter((_, i) => i % l.wide === c), at = (j: number, i: number) => (i < 0 || j < 0 ? 0 : v[j * l.row! + i])
      const code = v.map((x, n) => {
        const j = Math.floor(n / (l.row ?? 1)), i = n % (l.row ?? 1), step = (l.row ? x - at(j, i - 1) - at(j - 1, i) + at(j - 1, i - 1) : x - (v[n - 1] ?? 0)) | 0
        return ((step << 1) ^ (step >> 31)) >>> 0
      }), deep = Math.max(1, Math.ceil(Math.log2(Math.max(...code, 1) + 1) / 8))
      planes.push(deep)
      for (let k = 0; k < deep; k++) for (const x of code) body.push((x >>> (8 * k)) & 255)
    }
    return { ...l, planes }
  })
  const text = new TextEncoder().encode(JSON.stringify({ lists: head, about })), out = new Uint8Array(8 + text.length + body.length)
  out.set(new TextEncoder().encode('PACK'))
  new DataView(out.buffer).setUint32(4, text.length, true)
  out.set(text, 8)
  out.set(body, 8 + text.length)
  return out.buffer
}

describe('packed numbers', () => {
  it('come back whole, each list in its own kind', () => {
    const { of, about } = opened(packed([
      { name: 'faces', kind: 'u32', many: 4, wide: 1, whole: [0, 70000, 3, 4] },
      { name: 'normal', kind: 'i8', many: 2, wide: 3, whole: [-127, 0, 127, 127, -1, 5] },
      { name: 'tone', kind: 'u8', many: 3, wide: 1, whole: [255, 0, 255] },
    ], { hello: 1 }))
    expect(of.faces).toEqual(new Uint32Array([0, 70000, 3, 4]))
    expect(of.normal).toEqual(new Int8Array([-127, 0, 127, 127, -1, 5]))
    expect(of.tone).toEqual(new Uint8Array([255, 0, 255]))
    expect(about).toEqual({ hello: 1 })
  })
  it('take their grain into account', () => {
    const { of } = opened(packed([{ name: 'at', kind: 'f32', many: 2, wide: 2, whole: [-1536, 3, 512, -1], grain: 1 / 512 }]))
    expect(of.at).toEqual(new Float32Array([-3, 3 / 512, 1, -1 / 512]))
  })
  it('keep every bit where no grain is named', () => {
    const values = new Float32Array([0.1, -1e-7, 3e8, -0.30000001192092896]), { of } = opened(packed([{ name: 'v', kind: 'f32', many: 4, wide: 1, whole: [...new Int32Array(values.buffer)] }]))
    expect(of.v).toEqual(values)
  })
  it('read maps by their rows', () => {
    const whole = [5, 6, 7, 8, 9, 200, 1, 0, 3, 3, 3, 255], { of } = opened(packed([{ name: 'map', kind: 'u8', many: 12, wide: 1, whole, row: 4 }]))
    expect(of.map).toEqual(new Uint8Array(whole))
  })
  it('read maps with two numbers at each place', () => {
    const whole = [5, 60, 7, 80, 9, 200, 1, 0], { of } = opened(packed([{ name: 'map', kind: 'u8', many: 4, wide: 2, whole, row: 2 }]))
    expect(of.map).toEqual(new Uint8Array(whole))
  })
  it('refuse what is not a pack, and one that was cut off', () => {
    expect(() => opened(new Uint8Array(20).buffer)).toThrow('not a pack')
    const whole = packed([{ name: 'a', kind: 'u8', many: 3, wide: 1, whole: [1, 2, 3] }])
    expect(() => opened(whole.slice(0, -1))).toThrow('cut off')
  })
})
