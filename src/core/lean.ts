/** Memory. The graphics card has its own copy of all it draws: what was handed over is let go here, and nothing is handed over twice. */
import * as THREE from 'three/webgpu'

/** Of a stack of pictures three hands over all of it for every single layer, and WebKit copies all of it every time: from here on only the bytes that are meant. */
export function sparing(renderer: THREE.WebGPURenderer) {
  const device = (renderer.backend as any).device as GPUDevice | undefined, queue = device?.queue
  if (!device || !queue) return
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

const tightened = new WeakMap<object, THREE.BufferAttribute>()
/** Normals in steps of a hundredth, colour and feel in half precision: 32 bytes a corner instead of 52. What several shapes share they go on sharing. */
export function tight(g: THREE.BufferGeometry) {
  for (const name of ['normal', 'tone', 'feel']) {
    const old = g.attributes[name] as THREE.BufferAttribute | undefined
    if (!old || !(old.array instanceof Float32Array)) continue
    let made = tightened.get(old)
    if (!made) {
      // The graphics card reads them by fours.
      const { array, itemSize: wide, count } = old, normal = name === 'normal', out = normal ? new Int8Array(count * 4) : new Float32Array(count * 4)
      for (let i = 0; i < count; i++) for (let c = 0; c < wide; c++) out[i * 4 + c] = normal ? Math.round(array[i * wide + c] * 127) : array[i * wide + c]
      made = normal ? new THREE.BufferAttribute(out, 4, true) : new THREE.Float16BufferAttribute(out as unknown as number[], 4)
      tightened.set(old, made)
    }
    g.setAttribute(name, made)
  }
  return g
}

/** Lets go of all shapes that are on the graphics card. Those that move with the ride are left alone: they are handed over again and again. */
export function unburden(renderer: THREE.WebGPURenderer, scene: THREE.Object3D) {
  const backend = renderer.backend as any
  scene.traverse((o) => {
    const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined
    if (!g) return
    // Where a thing is and how far it reaches is worked out from the corners: now or never.
    if (!g.boundingSphere) g.computeBoundingSphere()
    for (const a of [...Object.values(g.attributes), g.index] as any[]) {
      if (!a?.isBufferAttribute || a.isInstancedBufferAttribute || a.isStorageBufferAttribute || !a.array.length || !backend.has(a) || !backend.get(a).buffer) continue
      // Its kind tells the shaders how to read the numbers.
      a.array = new a.array.constructor(0)
    }
  })
}
