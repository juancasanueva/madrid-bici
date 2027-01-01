import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { BUNCH, bunched, depthsFirst, Herd, SEEN_THROUGH, throughs } from '../src/core/herd'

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

describe('what hides itself many times over, like leaves', () => {
  const box = new THREE.BoxGeometry(), mask = { isNode: true }, place = { isNode: true }
  const leaves = new THREE.MeshStandardNodeMaterial(), m = leaves as any
  m.maskNode = mask
  depthsFirst(leaves, place)
  const herd = new Herd([{ name: 'tree', shapes: [box, box], until: [10, 50], shadow: 1 }], new Float32Array(4), new Uint32Array(1), 1, (read) => read(0), () => [[leaves]])
  const drawn = (herd.group.children.find((c) => (c as any).isBundleGroup) as THREE.Group).children as THREE.Mesh[]
  const first = drawn[0].material as any
  it('has its depths drawn before any of it is lit, near and far, once', () => expect(drawn.map((c) => c.name)).toEqual(['tree-0-depths', 'tree-1-depths', 'tree-0', 'tree-1', 'tree-2']))
  it('writes no colour there, and leaves the holes out', () => { expect(first.colorWrite).toBe(false); expect(first.depthWrite).toBe(true); expect(first.maskNode).toBe(mask); expect(first.positionNode).toBe(place) })
  it('is lit only where it stayed in view, at the very same depth', () => {
    expect(leaves.depthFunc).toBe(THREE.EqualDepth)
    expect(leaves.depthWrite).toBe(false)
    expect(m.maskNode).toBeNull()
    expect(m.contextNode.getFlowContextData().invariant).toBe(true)
    expect(first.contextNode).toBe(m.contextNode)
  })
  it('throws its shadow with its holes', () => expect(m.maskShadowNode).toBe(mask))
  it('reads the same list for its depths as for its light', () => expect(drawn.slice(0, 2).map((c) => [c.userData.start, c.geometry])).toEqual(drawn.slice(2, 4).map((c) => [c.userData.start, c.geometry])))
})

describe('bunches of things', () => {
  const ball = (i: number): [number, number, number, number] => [i * 2, (i * 7) % 11, -i, 1 + (i % 3)]
  it('reach round every one of them, the last bunch too', () => {
    const count = BUNCH * 2 + 5, all = bunched(count, ball)
    expect(all).toHaveLength(3 * 4)
    for (let i = 0; i < count; i++) { const at = Math.floor(i / BUNCH) * 4, [x, y, z, r] = ball(i); expect(Math.hypot(x - all[at], y - all[at + 1], z - all[at + 2]) + r).toBeLessThanOrEqual(all[at + 3]) }
  })
  it('are no wider than they have to be', () => { const all = bunched(1, () => [3, 4, 5, 2]); expect([...all.slice(0, 3)]).toEqual([3, 4, 5]); expect(all[3]).toBeCloseTo(2, 1) })
})
