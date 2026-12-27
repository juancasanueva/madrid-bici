/** Memory. The graphics card has its own copy of all it draws: what was handed over is let go here, and nothing is handed over twice. */
import * as THREE from 'three/webgpu'
import { bounded } from './bounds'
import { small } from './small'

/** The renderer, as soon as it has a graphics card. */
let card: any = null

/** Of a stack of pictures three hands over all of it for every single layer, and WebKit copies all of it every time: from here on only the bytes that are meant. */
export function sparing(renderer: THREE.WebGPURenderer) {
  const device = (renderer.backend as any).device as GPUDevice | undefined, queue = device?.queue
  if (!device || !queue) return
  card = renderer
  // WebKit may forget what was changed about a queue that nobody holds.
  Object.defineProperty(device, 'queue', { value: queue })
  const write = queue.writeTexture.bind(queue)
  queue.writeTexture = ((to: GPUTexelCopyTextureInfo, data: ArrayBufferView<ArrayBuffer>, how: GPUTexelCopyBufferLayout, size: GPUExtent3DDict) => {
    const rows = how.rowsPerImage ?? size.height ?? 1, from = how.offset ?? 0, long = (how.bytesPerRow ?? 0) * rows * (size.depthOrArrayLayers ?? 1)
    if (!long || !ArrayBuffer.isView(data) || from + long > data.byteLength || long === data.byteLength) return write(to, data, how, size)
    write(to, new Uint8Array(data.buffer, data.byteOffset + from, long), { ...how, offset: 0 }, size)
  }) as GPUQueue['writeTexture']
}

/** For a picture or numbers that nobody reads again: they are let go as soon as the graphics card has them. */
export function handOver<T extends THREE.Texture>(t: T, then = () => {}): T {
  t.onUpdate = () => {
    const image = t.image as any
    if (!image) return
    const { width, height, depth = 1 } = image
    // Its size is still asked for.
    t.image = { width, height, depth, data: null } as any
    image.close?.()
    then()
  }
  return t
}

/** The same for one that is complete: it goes to the graphics card now, not when it is first drawn. Else all that has come would wait there together, unpacked. */
export function send<T extends THREE.Texture>(t: T, then?: () => void): T {
  handOver(t, then).needsUpdate = true
  card?.initTexture(t)
  return t
}

const tightened = new WeakMap<object, THREE.BufferAttribute>()
/** Normals in steps of a hundredth, colour and feel in half precision: 32 bytes a corner instead of 52; and corners counted in two bytes where that is enough. What several shapes share they go on sharing. */
export function tight(g: THREE.BufferGeometry) {
  /** What it was made into before, or now. */
  const into = (old: THREE.BufferAttribute, make: () => THREE.BufferAttribute) => { let made = tightened.get(old); if (!made) tightened.set(old, (made = make())); return made }
  const { index } = g
  if (index && index.array instanceof Uint32Array && g.attributes.position.count <= 65535) g.setIndex(into(index, () => new THREE.BufferAttribute(new Uint16Array(index.array), 1)))
  for (const name of ['normal', 'tone', 'feel']) {
    const old = g.attributes[name] as THREE.BufferAttribute | undefined
    if (!old || !(old.array instanceof Float32Array) || (old as any).isInstancedBufferAttribute) continue
    g.setAttribute(name, into(old, () => {
      // The graphics card reads them by fours.
      const { array, itemSize: wide, count } = old, normal = name === 'normal', out = normal ? new Int8Array(count * 4) : new Float32Array(count * 4)
      for (let i = 0; i < count; i++) for (let c = 0; c < wide; c++) out[i * 4 + c] = normal ? Math.round(array[i * wide + c] * 127) : array[i * wide + c]
      return normal ? new THREE.BufferAttribute(out, 4, true) : new THREE.Float16BufferAttribute(out as unknown as number[], 4)
    }))
  }
  return g
}

/** Its kind tells the shaders how to read the numbers, so that is kept. */
const empty = (a: THREE.BufferAttribute) => { a.array = new (a.array.constructor as Float32ArrayConstructor)(0) }
/** A shape that was drawn for the last time. What three notes of every drawing would hold on to its numbers for good. */
export function forget(g: THREE.BufferGeometry) {
  g.dispose()
  for (const a of [...Object.values(g.attributes), g.index]) if (a) empty(a as THREE.BufferAttribute)
}

/** What three calls lists of corners, of triangles and for the shaders. */
const CORNERS = 1, TRIANGLES = 2, SHADERS = 3
function pass(a: THREE.BufferAttribute, as: number) {
  if (!card || !a.array.length) return
  card._attributes.update(a, as)
  empty(a)
}

/** For lists that only the shaders read from now on. */
export const stow = (...lists: THREE.StorageBufferAttribute[]) => { for (const a of lists) pass(a, SHADERS) }

/** Makes all of them tight. The herds still know the shapes they were made of, so these are emptied, too. */
function shrink(shapes: Iterable<THREE.BufferGeometry>) {
  const lists = (g: THREE.BufferGeometry) => [...Object.values(g.attributes), g.index] as (THREE.BufferAttribute | null)[], before = new Set<THREE.BufferAttribute | null>(), after = new Set<THREE.BufferAttribute | null>()
  for (const g of shapes) { for (const a of lists(g)) before.add(a); tight(g); for (const a of lists(g)) after.add(a) }
  for (const a of before) if (a && !after.has(a)) empty(a)
}

/** Hands over all shapes of a part of the city and lets go of them, as soon as it is built. Those that move with the ride are left alone: they are handed over again and again. */
export function unburden(what: THREE.Object3D) {
  const shapes = new Set<THREE.BufferGeometry>()
  what.traverse((o) => { const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; if (g) shapes.add(g) })
  // Where a thing is and how far it reaches is worked out from the corners: now or never.
  for (const g of shapes) bounded(g)
  if (small) shrink(shapes)
  for (const g of shapes) {
    const fixed = (a: any) => a?.isBufferAttribute && !a.isInstancedBufferAttribute && !a.isStorageBufferAttribute && a.usage === THREE.StaticDrawUsage
    for (const a of Object.values(g.attributes)) if (fixed(a)) pass(a as THREE.BufferAttribute, CORNERS)
    if (fixed(g.index)) pass(g.index!, TRIANGLES)
  }
}
