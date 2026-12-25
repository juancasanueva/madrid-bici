/** Puts what is seen through, such as halos, spray and fountains, in front of the herds behind it. */

/**
 * three.js notes recorded groups down and draws them all when a pass ends, after everything that is seen through.
 * A halo before a house would then be painted over by the house. Here they are drawn first instead.
 * Recorded groups leave nothing of the state of the pass behind, so three.js has to forget what it had set.
 */
export function bundlesFirst(renderer: any) {
  const { backend } = renderer, clear = renderer._renderTransparents
  if (!clear || !backend?.get) return
  renderer._renderTransparents = function (...all: unknown[]) {
    const pass = this._currentRenderContext && backend.get(this._currentRenderContext)
    // While a group is being recorded there is no pass that could draw others; they wait for the next chance.
    if (pass?.currentPass?.executeBundles && pass.renderBundles?.length) {
      pass.currentPass.executeBundles(pass.renderBundles)
      pass.renderBundles = []
      pass.currentSets = { attributes: {}, bindingGroups: [], pipeline: null, index: null }
    }
    return clear.apply(this, all)
  }
}
