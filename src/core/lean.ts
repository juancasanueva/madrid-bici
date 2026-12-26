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
