import * as THREE from 'three/webgpu'
import { describe, expect, it, vi } from 'vitest'
import { forget, handOver, send, sparing, stow, tight, unburden } from '../src/core/lean'

describe('what is handed to the graphics card', () => {
  const made = () => { const writeTexture = vi.fn(), queue = { writeTexture }; sparing({ backend: { device: { queue } } } as any); return { queue: queue as any, writeTexture } }
  const stack = Uint8Array.from({ length: 2 * 2 * 4 * 3 }, (_, i) => i)
  it('is one layer of a stack, not all of them', () => {
    const { queue, writeTexture } = made()
    queue.writeTexture({ origin: { z: 1 } }, stack, { offset: 16, bytesPerRow: 8 }, { width: 2, height: 2, depthOrArrayLayers: 1 })
    const [to, data, how, size] = writeTexture.mock.calls[0]
    expect([...data]).toEqual([...stack.subarray(16, 32)])
    expect([to, how, size]).toEqual([{ origin: { z: 1 } }, { offset: 0, bytesPerRow: 8 }, { width: 2, height: 2, depthOrArrayLayers: 1 }])
  })
  it('is found where it lies in a longer row of numbers, whatever their kind', () => {
    const { queue, writeTexture } = made(), long = Uint16Array.from({ length: 24 }, (_, i) => i)
    queue.writeTexture({}, long.subarray(8), { offset: 16, bytesPerRow: 16 }, { width: 2, height: 1 })
    const data = writeTexture.mock.calls[0][1] as Uint8Array
    expect([...new Uint16Array(data.slice().buffer)]).toEqual([16, 17, 18, 19, 20, 21, 22, 23])
  })
  it('stays as it is when all of it is meant, or its last row is short', () => {
    const { queue, writeTexture } = made()
    queue.writeTexture({}, stack, { offset: 0, bytesPerRow: 8 }, { width: 2, height: 2, depthOrArrayLayers: 3 })
    const short = new Uint8Array(12)
    queue.writeTexture({}, short, { bytesPerRow: 8 }, { width: 1, height: 2 })
    expect(writeTexture.mock.calls.map((c) => c[1])).toEqual([stack, short])
    expect(writeTexture.mock.calls[0][1]).toBe(stack)
  })
  it('is left alone where there is no such graphics card', () => expect(() => sparing({ backend: {} } as any)).not.toThrow())
})

describe('a picture', () => {
  it('is let go once it is there, and still tells its size', () => {
    const close = vi.fn(), then = vi.fn(), t = handOver(new THREE.Texture({ width: 6, height: 4, close } as any), then), { version } = t
    expect(close).not.toHaveBeenCalled()
    t.onUpdate!(t)
    expect([close.mock.calls.length, then.mock.calls.length, (t.image as any).width, (t.image as any).height, t.version]).toEqual([1, 1, 6, 4, version])
  })
  it('of numbers lets go of the numbers', () => {
    const t = handOver(new THREE.DataArrayTexture(new Uint8Array(32), 2, 2, 2))
    t.onUpdate!(t)
    expect([t.image.data, t.image.width, t.image.height, t.image.depth]).toEqual([null, 2, 2, 2])
  })
  it('can be followed by another one', () => {
    const first = vi.fn(), second = vi.fn(), t = handOver(new THREE.Texture({ width: 1, height: 1, close: first } as any))
    t.onUpdate!(t)
    t.image = { width: 1, height: 1, close: second } as any
    t.onUpdate!(t)
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([1, 1])
  })
})

/** A graphics card that takes everything, and remembers what it had to take when. */
const card = () => {
  const took: [object, number, number][] = [], pictures: object[] = []
  sparing({ backend: { device: { queue: { writeTexture() {} } } }, _attributes: { update: (a: THREE.BufferAttribute, as: number) => took.push([a, as, a.array.length]) }, initTexture: (t: THREE.Texture) => { pictures.push(t); t.onUpdate?.(t) } } as any)
  return { took, pictures }
}

describe('shapes', () => {
  it('go to the graphics card at once and are let go, but not those that move', () => {
    const { took } = card(), scene = new THREE.Scene(), g = new THREE.PlaneGeometry(2, 2), same = new THREE.BufferGeometry()
    const moving = new THREE.InstancedBufferAttribute(new Float32Array(8), 4), often = new THREE.BufferAttribute(new Float32Array(8), 2).setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('moving', moving); g.setAttribute('often', often)
    same.setAttribute('position', g.attributes.position); same.setIndex(g.index)
    scene.add(new THREE.Mesh(g), new THREE.Mesh(same))
    unburden(scene)
    const { position, normal, uv } = g.attributes
    // As a list of corners, 1, or of triangles, 2; what two shapes share goes once.
    expect(took).toEqual([[position, 1, 12], [normal, 1, 12], [uv, 1, 8], [g.index, 2, 6]])
    expect([position.array.length, position.count, position.array.constructor, g.index!.array.constructor, g.index!.count]).toEqual([0, 4, Float32Array, Uint16Array, 6])
    expect(g.boundingSphere!.radius).toBeCloseTo(Math.SQRT2); expect(same.boundingSphere!.radius).toBeCloseTo(Math.SQRT2)
    expect([moving.array.length, often.array.length]).toEqual([8, 8])
    unburden(scene)
    expect(took.length).toBe(4)
  })
})

describe('lists for the shaders', () => {
  it('are let go as soon as they are there', () => {
    const { took } = card(), list = new THREE.StorageBufferAttribute(new Float32Array(16), 4)
    stow(list); stow(list)
    expect(took).toEqual([[list, 3, 16]]); expect([list.array.length, list.count]).toEqual([0, 4])
  })
})

describe('a picture that has come', () => {
  it('goes to the graphics card at once', () => {
    const { pictures } = card(), close = vi.fn(), t = send(new THREE.Texture({ width: 6, height: 4, close } as any))
    expect(pictures).toEqual([t]); expect(t.version).toBe(1); expect(close).toHaveBeenCalledTimes(1)
  })
})

describe('a shape for a small city', () => {
  const made = () => {
    const g = new THREE.BufferGeometry(), put = (name: string, wide: number, ...list: number[]) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), wide))
    put('position', 3, 1.5, 2.5, 3.5, 4, 5, 6); put('normal', 3, 0, 1, 0, 0.6, 0, -0.8); put('tone', 3, 0.02, 0.5, 0.875, 1, 0, 0.25); put('feel', 4, 0.8, 0, -0.5, 26, 0.5, 1, 3, 5)
    return g
  }
  it('takes a good third less and says the same', () => {
    const g = tight(made()), { position, normal, tone, feel } = g.attributes, bytes = [position, normal, tone, feel].reduce((s, a) => s + a.array.byteLength / a.count, 0)
    expect(bytes).toBe(32)
    expect([...position.array]).toEqual([1.5, 2.5, 3.5, 4, 5, 6])
    expect([normal.getX(1), normal.getY(1), normal.getZ(1)].map((v) => Math.round(v * 100) / 100)).toEqual([0.6, 0, -0.8])
    expect(tone.getX(0)).toBeCloseTo(0.02, 4)
    expect([tone.getY(0), tone.getZ(0), tone.getX(1)]).toEqual([0.5, 0.875, 1])
    // The last number is a code: it has to come out whole.
    expect([feel.getW(0), feel.getW(1), feel.getZ(0), feel.getZ(1)]).toEqual([26, 5, -0.5, 3])
  })
  it('counts its corners in two bytes where that is enough', () => {
    const g = tight(made().setIndex(new THREE.BufferAttribute(new Uint32Array([0, 1, 0]), 1))), many = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 65536), 3)).setIndex(new THREE.BufferAttribute(new Uint32Array([0, 1, 65535]), 1))
    expect(g.index!.array).toEqual(new Uint16Array([0, 1, 0])); expect(tight(many).index!.array).toBeInstanceOf(Uint32Array)
  })
  it('goes on sharing its numbers with the one for far away', () => {
    const near = made(), far = new THREE.BufferGeometry()
    for (const name of ['position', 'normal', 'tone', 'feel']) far.setAttribute(name, near.attributes[name])
    tight(near); tight(far)
    for (const name of ['position', 'normal', 'tone', 'feel']) expect(far.attributes[name]).toBe(near.attributes[name])
    expect(tight(near).attributes.tone).toBe(far.attributes.tone)
  })
})

it('forgets the numbers of a shape that was drawn for the last time', () => {
  const g = new THREE.PlaneGeometry(1, 1, 300, 300), gone = vi.fn()
  g.addEventListener('dispose', gone)
  const kind = g.index!.array.constructor
  forget(g)
  expect(gone).toHaveBeenCalledOnce()
  expect([...Object.values(g.attributes), g.index!].map((a) => a.array.length)).toEqual([0, 0, 0, 0])
  expect(g.index!.array.constructor).toBe(kind)
})
