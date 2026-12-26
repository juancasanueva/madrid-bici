import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { arrange, PAINTED, type Wall } from '../src/title/wall'
import { frame, SPOT, stand } from '../src/title/spot'

const WINDOWS: [string, number, number][] = [
  ['a desk', 1440, 900], ['a large screen', 2560, 1440], ['full HD', 1920, 1080], ['a very wide one', 3440, 1440], ['two in one', 5120, 1440], ['a tablet', 1024, 768], ['a tablet upright', 768, 1024],
  ['a phone', 390, 844], ['a narrow phone', 360, 820], ['a phone on its side', 844, 390], ['a small one on its side', 667, 375], ['a square', 900, 900],
]
const at = (wall: Wall, name: string) => wall.pieces.find((p) => p.name === name)!

describe.each(WINDOWS)('the wall of tiles on %s', (_, wide, high) => {
  const wall = arrange(wide, high)
  it('is covered with tiles from edge to edge, without a gap or an overlap', () => {
    expect(wall.tiles.reduce((s, t) => s + t.w * t.h, 0)).toBeCloseTo(wide * high, 0)
    for (const t of wall.tiles) {
      expect(t.x - t.w / 2).toBeGreaterThan(-0.01); expect(t.x + t.w / 2).toBeLessThan(wide + 0.01)
      expect(t.y - t.h / 2).toBeGreaterThan(-0.01); expect(t.y + t.h / 2).toBeLessThan(high + 0.01)
    }
  })
  it('has tiles that are nearly square, neither few nor countless', () => {
    const inner = wall.tiles.filter((t) => t.kind === 'field')
    for (const t of inner) { expect(t.w / t.h).toBeGreaterThan(0.85); expect(t.w / t.h).toBeLessThan(1.18) }
    expect(wall.tiles.length).toBeGreaterThan(50)
    expect(wall.tiles.length).toBeLessThan(420)
  })
  it('shows nothing beyond the painting, and its points stay square', () => {
    const { pane } = wall, half = (pane.high * wide) / high / 2
    expect(pane.x - half).toBeGreaterThanOrEqual(PAINTED.left - 1e-6); expect(pane.x + half).toBeLessThanOrEqual(PAINTED.right + 1e-6)
    expect(pane.y - pane.high / 2).toBeGreaterThanOrEqual(PAINTED.foot - 1e-6); expect(pane.y + pane.high / 2).toBeLessThanOrEqual(PAINTED.top + 1e-6)
  })
  it('has the whole tower in view', () => {
    const { pane } = wall
    expect(pane.y + pane.high / 2).toBeGreaterThan(0.7)
  })
  it('keeps letters and cartouche off the frame and off each other', () => {
    for (const p of wall.pieces) {
      expect(p.ink.x).toBeGreaterThanOrEqual(wall.rim); expect(p.ink.x + p.ink.w).toBeLessThanOrEqual(wide - wall.rim)
      expect(p.ink.y).toBeGreaterThanOrEqual(wall.rim); expect(p.ink.y + p.ink.h).toBeLessThanOrEqual(high - wall.rim)
    }
    for (const a of wall.pieces) for (const b of wall.pieces) if (a !== b) {
      const apart = a.ink.x + a.ink.w <= b.ink.x || b.ink.x + b.ink.w <= a.ink.x || a.ink.y + a.ink.h <= b.ink.y || b.ink.y + b.ink.h <= a.ink.y
      expect(apart, `${a.name} and ${b.name}`).toBe(true)
    }
  })
  it('reads MAD, then RID, at one height, and leaves the statue on the dome free', () => {
    const mad = at(wall, 'mad').ink, rid = at(wall, 'rid').ink, s = high / wall.pane.high
    expect(mad.x + mad.w).toBeLessThan(rid.x)
    expect(mad.y).toBeCloseTo(rid.y, 3); expect(mad.h).toBeCloseTo(rid.h, 3)
    const top = high / 2 - (0.68 - wall.pane.y) * s, left = wide / 2 - 0.055 * s, right = wide / 2 + 0.055 * s
    for (const p of [mad, rid, at(wall, 'bici').ink]) expect(p.y + p.h <= top || p.x + p.w <= left || p.x >= right).toBe(true)
  })
  it('has letters and a button large enough for eyes and thumbs', () => {
    expect(at(wall, 'mad').ink.h).toBeGreaterThan(high < 500 ? 36 : 34)
    expect(wall.write.w).toBeGreaterThan(140); expect(wall.write.h).toBeGreaterThan(48)
  })
})

describe('the camera behind the wall', () => {
  const camera = new THREE.PerspectiveCamera(68, 1, 0.06, 6000), land = { at: () => 3 }
  const seen = (x: number, y: number, z: number) => { camera.updateMatrixWorld(); return new THREE.Vector3(x, y, z).project(camera) }
  it('sees each thing exactly where it is painted', () => {
    for (const [, wide, high] of WINDOWS) {
      const { pane } = arrange(wide, high)
      stand(camera, land, pane, wide / high)
      // A point one metre before the eye, to the right and up by so much, is that point of the painting.
      const ahead = new THREE.Vector3(SPOT.to.x - SPOT.x, 0, SPOT.to.z - SPOT.z).normalize(), side = new THREE.Vector3().crossVectors(ahead, new THREE.Vector3(0, 1, 0))
      for (const [x, y] of [[0, 0], [0.2, 0.5], [-0.3, -0.1]]) {
        const p = camera.position.clone().addScaledVector(ahead, 50).addScaledVector(side, 50 * x).add(new THREE.Vector3(0, 50 * y, 0)), at = seen(p.x, p.y, p.z)
        expect(at.x).toBeCloseTo((x - pane.x) / ((pane.high * wide) / high / 2), 4)
        expect(at.y).toBeCloseTo((y - pane.y) / (pane.high / 2), 4)
      }
    }
  })
  it('keeps houses upright', () => {
    stand(camera, land, arrange(1440, 900).pane, 1.6)
    expect(seen(440, 0, -100).x).toBeCloseTo(seen(440, 60, -100).x, 5)
  })
  it('looks through an ordinary lens again when told so', () => {
    frame(camera, null, 1.5, 70)
    const plain = new THREE.PerspectiveCamera(70, 1.5, 0.06, 6000)
    camera.projectionMatrix.elements.forEach((v, i) => expect(v).toBeCloseTo(plain.projectionMatrix.elements[i], 5))
  })
})
