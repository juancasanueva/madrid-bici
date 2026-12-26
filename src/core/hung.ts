/** Pictures on their way. The city is built around them: each hangs in its texture as soon as it has come, and `all` waits for the last one. */
import * as THREE from 'three/webgpu'
import { handOver } from './lean'
import { picture } from './load'

const coming: Promise<void>[] = []

export function hung(path: string): THREE.Texture {
  const t = handOver(new THREE.Texture())
  coming.push(picture(path, true).then((image) => { t.image = image as any; t.needsUpdate = true }))
  return t
}
export const all = () => Promise.all(coming.splice(0))
