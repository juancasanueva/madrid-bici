import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { Herd, SEEN_THROUGH, throughs } from '../src/core/herd'

describe('ways through houses', () => {
  const gates = Array.from({ length: 12 }, (_, i): [number, number, number, number, number] => [i * 50, 0, i * 50, 10, 4])
  it('keeps the nearest ones, with their middle and how far their opening reaches', () => {
    const near = throughs(gates, 210, 5)
    expect(near).toHaveLength(SEEN_THROUGH)
    expect(near[0]).toEqual([200, 5, 2, 5])
    expect(Math.max(...near.map(([x]) => Math.abs(x - 210)))).toBeLessThan(250)
  })
  it('fills up with places far outside the map where there are few', () => {
    const near = throughs(gates.slice(0, 1), 0, 0)
    expect(near).toHaveLength(SEEN_THROUGH)
    expect(near[1][0]).toBeGreaterThan(1e5)
  })
})

describe('what a herd hands to the renderer', () => {
  const box = new THREE.BoxGeometry(), solid = new THREE.MeshStandardNodeMaterial(), clear = new THREE.MeshStandardNodeMaterial({ transparent: true })
  const herd = new Herd([{ name: 'post', shapes: [box, box], until: [10, 50], shadow: 1 }, { name: 'pane', shapes: [box], until: [50] }], new Float32Array(12), new Uint32Array([0, 0, 1]), 1, (read) => read(0), () => [[solid], [clear]])
  const [still] = herd.group.children.filter((c: any) => c.isBundleGroup)
  it('is recorded once where it is solid, with its shadows', () => expect(still.children.map((c) => c.name)).toEqual(['post-0', 'post-1', 'post-2']))
  it('stays out of the record where one sees through it, which has to be drawn after all that is solid', () => expect(herd.group.children.filter((c) => c !== still).map((c) => c.name)).toEqual(['pane-3']))
  it('is never of size nothing, which the graphics card refuses', () => {
    const none = new Herd([{ name: 'post', shapes: [box], until: [50] }], new Float32Array(0), new Uint32Array(0), 1, (read) => read(0), () => [[solid]])
    expect(none.data.count).toBeGreaterThan(0)
  })
  it('lists all of it', () => expect(herd.meshes).toHaveLength(4))
  it('asks nothing of a single thing between two pictures', () => {
    const watch = (solid as any).setupObserver({ material: solid, object: {}, renderer: { overrideNodes: {} }, context: {} })
    expect(watch.hasNode).toBe(false)
    expect(watch.needsVelocity({ getMRT: () => ({ has: () => true }) })).toBe(false)
  })
})
