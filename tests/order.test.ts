import { expect, it } from 'vitest'
import * as THREE from 'three/webgpu'
import { bundlesFirst, LATE, skyLast } from '../src/core/order'

/** As much of a renderer as the order of drawing needs. */
function stage() {
  const drawn: string[] = [], pass: any = { renderBundles: ['cars', 'trees'], currentSets: { pipeline: 'ground' }, currentPass: { executeBundles: (b: string[]) => drawn.push(...b) } }
  const renderer: any = {
    _currentRenderContext: {}, backend: { get: () => pass },
    _renderTransparents(list: string[]) { drawn.push(...list, String(pass.currentSets.pipeline)) },
    _renderObjects(list: any[]) { drawn.push(...list.map((i) => i.object.name), String(pass.currentSets.pipeline)) },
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

const item = (name: string) => ({ object: { name }, material: { depthTest: false } })

it('draws recorded groups first of all and the sky last, only where nothing stands before it', () => {
  const { renderer, pass, drawn } = stage(), sky = item('Background.mesh')
  renderer._renderObjects([sky, item('bicycle'), item('ground')])
  expect(drawn).toEqual(['cars', 'trees', 'bicycle', 'ground', 'Background.mesh', 'null'])
  expect(sky.material.depthTest).toBe(true)
  expect(pass.renderBundles).toEqual([])
})

it('leaves lists without a sky as they are: shadows, and what is recorded', () => {
  const { renderer, pass, drawn } = stage()
  renderer._renderObjects([item('tree'), item('house')])
  expect(drawn).toEqual(['tree', 'house', 'ground'])
  expect(pass.renderBundles).toEqual(['cars', 'trees'])
})

it('draws the ground, the roofs and the houses far away after what stands before them', () => {
  const scene = new THREE.Scene(), named = (name: string) => { const g = new THREE.Group(); g.name = name; g.add(new THREE.Group().add(new THREE.Mesh())); return g }
  const [beyond, ground, trees, roofs] = ['beyond', 'ground', 'trees', 'roofs'].map(named)
  scene.add(beyond, ground, trees, roofs)
  skyLast(scene)
  const orders = (g: THREE.Object3D) => { const all: number[] = []; g.traverse((o) => { all.push(o.renderOrder) }); return all }
  expect(orders(trees)).toEqual([0, 0, 0])
  // Each group inside starts its own order in three.js, so all of them are told.
  LATE.forEach((name, i) => expect(orders(scene.getObjectByName(name)!), name).toEqual([i + 1, i + 1, i + 1]))
  expect([ground, roofs, beyond].map((g) => g.renderOrder)).toEqual([1, 2, 3])
})

it('finds in three.js what it relies on', () => {
  for (const name of ['_renderTransparents', '_renderObjects']) expect(typeof (THREE.WebGPURenderer.prototype as any)[name], name).toBe('function')
})
