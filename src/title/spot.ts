/** Where the title page stands: in the middle of the Calle de Alcalá, before the Metrópolis building. */
import type { PerspectiveCamera } from 'three/webgpu'

/** Metres over the street; one looks level, so that houses stand upright as in a painting. */
export const SPOT = { x: 510, up: 8, z: -73, to: { x: 420, z: -78.6 } }
/** A piece of the picture plane one metre before the eye: its middle and its height. */
export interface Pane { x: number; y: number; high: number }

/** Lets the camera see this pane and nothing else: the lens is shifted, the camera does not tilt. Without a pane it looks straight on, `fov` degrees high. */
export function frame(camera: PerspectiveCamera, pane: Pane | null, aspect: number, fov = 70) {
  camera.fov = pane ? (Math.atan(pane.high / 2) * 360) / Math.PI : fov
  camera.aspect = aspect
  camera.view = pane && { enabled: true, fullWidth: aspect, fullHeight: 1, offsetX: pane.x / pane.high, offsetY: -pane.y / pane.high, width: aspect, height: 1 }
  camera.updateProjectionMatrix()
}
export function stand(camera: PerspectiveCamera, land: { at(x: number, z: number): number }, pane: Pane, aspect: number) {
  const y = land.at(SPOT.x, SPOT.z) + SPOT.up
  camera.position.set(SPOT.x, y, SPOT.z)
  camera.up.set(0, 1, 0)
  camera.lookAt(SPOT.to.x, y, SPOT.to.z)
  frame(camera, pane, aspect)
}
