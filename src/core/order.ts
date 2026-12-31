/** In which order the picture is drawn: what is near before what it hides, so that little is worked out in vain, and the herds before what one sees through, such as halos, spray and fountains. */
import type { Object3D } from 'three/webgpu'

/** Parts of the scene that nearly everything stands before, by name, in the order in which they come after it. Behind them there is only the sky. */
export const LATE = ['ground', 'roofs', 'beyond']

/** Puts what lies behind everything at the end. */
export function skyLast(scene: Object3D) {
  for (const part of scene.children) {
    const place = LATE.indexOf(part.name) + 1
    // Each group within starts an order of its own in three.js: all have to be told.
    if (place) part.traverse((o) => { o.renderOrder = place })
  }
}

/**
 * three.js notes recorded groups down and draws them all when a pass ends, after everything that is seen through, and it draws the sky first of all.
 * A halo before a house would then be painted over by the house, and every point of the sky, the ground and the house behind a tree worked out before the tree covers it.
 * Here recorded groups are drawn first, and the sky last, where nothing stands before it.
 * Recorded groups leave nothing of the state of the pass behind, so three.js has to forget what it had set.
 */
export function bundlesFirst(renderer: any) {
  const { backend } = renderer, clear = renderer._renderTransparents, solid = renderer._renderObjects
  if (!clear || !solid || !backend?.get) return
  const bundles = (of: any) => {
    const pass = of._currentRenderContext && backend.get(of._currentRenderContext)
    // While a group is being recorded there is no pass that could draw others; they wait for the next chance.
    if (!pass?.currentPass?.executeBundles || !pass.renderBundles?.length) return
    pass.currentPass.executeBundles(pass.renderBundles)
    pass.renderBundles = []
    pass.currentSets = { attributes: {}, bindingGroups: [], pipeline: null, index: null }
  }
  renderer._renderTransparents = function (...all: unknown[]) {
    bundles(this)
    return clear.apply(this, all)
  }
  renderer._renderObjects = function (list: any[], ...rest: unknown[]) {
    if (list[0]?.object.name === 'Background.mesh') {
      bundles(this)
      const sky = list.shift()
      sky.material.depthTest = true
      list.push(sky)
    }
    return solid.call(this, list, ...rest)
  }
}
