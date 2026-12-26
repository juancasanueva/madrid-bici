import * as THREE from 'three/webgpu'
import { describe, expect, it, vi } from 'vitest'
import { handOver, sparing, tight, unburden } from '../src/core/lean'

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

describe('shapes', () => {
  const there = new Set<object>(), renderer = { backend: { has: (a: object) => there.has(a), get: () => ({ buffer: {} }) } } as any
  it('are let go once they are there, but not those that move or are still to come', () => {
    const plane = () => new THREE.PlaneGeometry(2, 2), scene = new THREE.Scene(), here = plane(), late = plane()
    const moving = new THREE.InstancedBufferAttribute(new Float32Array(8), 4)
    here.setAttribute('moving', moving)
    for (const a of [...Object.values(here.attributes), here.index!]) there.add(a)
    scene.add(new THREE.Mesh(here), new THREE.Mesh(late))
    unburden(renderer, scene)
    expect([here.attributes.position.array.length, here.attributes.position.count, here.attributes.position.array.constructor, here.index!.array.constructor, here.index!.count]).toEqual([0, 4, Float32Array, Uint16Array, 6])
    expect(here.boundingSphere!.radius).toBeCloseTo(Math.SQRT2)
    expect(moving.array.length).toBe(8)
    expect(late.attributes.position.array.length).toBe(12)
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
  it('goes on sharing its numbers with the one for far away', () => {
    const near = made(), far = new THREE.BufferGeometry()
    for (const name of ['position', 'normal', 'tone', 'feel']) far.setAttribute(name, near.attributes[name])
    tight(near); tight(far)
    for (const name of ['position', 'normal', 'tone', 'feel']) expect(far.attributes[name]).toBe(near.attributes[name])
    expect(tight(near).attributes.tone).toBe(far.attributes.tone)
  })
})
