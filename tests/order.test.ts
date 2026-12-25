import { expect, it } from 'vitest'
import * as THREE from 'three/webgpu'
import { bundlesFirst } from '../src/core/order'

/** As much of a renderer as the order of drawing needs. */
function stage() {
  const drawn: string[] = [], pass: any = { renderBundles: ['cars', 'trees'], currentSets: { pipeline: 'ground' }, currentPass: { executeBundles: (b: string[]) => drawn.push(...b) } }
  const renderer: any = {
    _currentRenderContext: {}, backend: { get: () => pass },
    _renderTransparents(list: string[]) { drawn.push(...list, String(pass.currentSets.pipeline)) },
  }
  bundlesFirst(renderer)
  return { renderer, pass, drawn }
}

it('draws recorded groups before what is seen through, and only once', () => {
  const { renderer, pass, drawn } = stage()
  renderer._renderTransparents(['halos'])
  // The state of the pass is gone after recorded groups, so nothing of it may be taken for granted.
  expect(drawn).toEqual(['cars', 'trees', 'halos', 'null'])
  expect(pass.renderBundles).toEqual([])
})

it('leaves a pass without recorded groups as it is', () => {
  const { renderer, pass, drawn } = stage()
  pass.renderBundles = []
  renderer._renderTransparents(['halos'])
  expect(drawn).toEqual(['halos', 'ground'])
})

it('waits while a group is being recorded, which cannot draw other groups', () => {
  const { renderer, pass, drawn } = stage()
  pass.currentPass = {}
  renderer._renderTransparents(['halos'])
  expect(drawn).toEqual(['halos', 'ground'])
  expect(pass.renderBundles).toEqual(['cars', 'trees'])
})

it('finds in three.js what it relies on', () => {
  expect(typeof (THREE.WebGPURenderer.prototype as any)._renderTransparents).toBe('function')
})
