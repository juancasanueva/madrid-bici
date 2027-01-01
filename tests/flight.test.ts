import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { Land } from '../src/city/data'
import { granvia } from '../src/city/granvia'
import { Shape } from '../src/city/shape'
import { Flight } from '../src/ride/flight'
import { stand } from '../src/title/spot'
import { pane } from '../src/title/wall'
import { pack } from './files'

const land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), roof = pack('city/roof.bin.gz').of, at = roof.at as Float32Array, faces = roof.faces as Uint32Array
// Every roof on a map of two metre squares, its highest point in each.
const CELL = 2, WIDE = 1600, tops = new Map<number, number>()
for (let f = 0; f < faces.length; f += 3) {
  const p = [0, 1, 2].map((k) => [at[faces[f + k] * 3], at[faces[f + k] * 3 + 1], at[faces[f + k] * 3 + 2]]), xs = p.map((q) => q[0]), zs = p.map((q) => q[2]), y = Math.max(...p.map((q) => q[1]))
  if (Math.min(...xs) > 560 || Math.max(...xs) < -480 || Math.min(...zs) > 0 || Math.max(...zs) < -420) continue
  const [a, b, c] = p, area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])
  if (Math.abs(area) < 1e-6) continue
  for (let i = Math.floor(Math.min(...xs) / CELL); i <= Math.max(...xs) / CELL; i++) for (let j = Math.floor(Math.min(...zs) / CELL); j <= Math.max(...zs) / CELL; j++) {
    const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL
    const u = ((b[0] - x) * (c[2] - z) - (c[0] - x) * (b[2] - z)) / area, v = ((c[0] - x) * (a[2] - z) - (a[0] - x) * (c[2] - z)) / area
    if (u < -0.2 || v < -0.2 || 1 - u - v < -0.2) continue
    const key = j * WIDE + i
    tops.set(key, Math.max(tops.get(key) ?? -Infinity, y))
  }
}
/** The highest roof within so many metres. */
const top = (x: number, z: number, r: number) => {
  let y = -Infinity
  for (let i = Math.floor((x - r) / CELL); i <= (x + r) / CELL; i++) for (let j = Math.floor((z - r) / CELL); j <= (z + r) / CELL; j++) y = Math.max(y, tops.get(j * WIDE + i) ?? -Infinity)
  return y
}

const START = { x: -205, z: -236.5, heading: 1.67 }
const saddle = () => {
  const camera = new THREE.PerspectiveCamera(70, 1.6, 0.06, 6000)
  camera.position.set(START.x, land.at(START.x, START.z) + 1.7, START.z)
  camera.lookAt(START.x + Math.sin(START.heading), camera.position.y, START.z - Math.cos(START.heading))
  return camera
}
const flight = () => { const end = saddle(); return new Flight(end.position.clone(), end.quaternion.clone(), (x, z) => land.at(x, z), 70, pane) }

describe('the flight from the title page to the saddle', () => {
  const camera = saddle(), way = flight(), steps: { p: THREE.Vector3; q: THREE.Quaternion }[] = []
  way.step(0, camera)
  const first = camera.clone()
  steps.push({ p: camera.position.clone(), q: camera.quaternion.clone() })
  while (!way.step(1 / 60, camera)) steps.push({ p: camera.position.clone(), q: camera.quaternion.clone() })

  it('sets off from where the painting was made, through the same lens', () => {
    const painted = saddle()
    stand(painted, land, pane(1.6), 1.6)
    expect(first.position.distanceTo(painted.position)).toBeLessThan(1e-3)
    expect(first.quaternion.angleTo(painted.quaternion)).toBeLessThan(1e-4)
    first.projectionMatrix.elements.forEach((v, i) => expect(v).toBeCloseTo(painted.projectionMatrix.elements[i], 5))
  })
  it('ends in the saddle with the eyes of the rider', () => {
    const end = saddle()
    expect(camera.position.distanceTo(end.position)).toBeLessThan(1e-3)
    expect(camera.quaternion.angleTo(end.quaternion)).toBeLessThan(1e-3)
    camera.projectionMatrix.elements.forEach((v, i) => expect(v).toBeCloseTo(end.projectionMatrix.elements[i], 5))
  })
  it('keeps well clear of every roof', () => {
    expect(tops.size).toBeGreaterThan(10000)
    for (const { p } of steps) expect(p.y - top(p.x, p.z, 7), `at ${p.x.toFixed(0)}, ${p.y.toFixed(0)}, ${p.z.toFixed(0)}`).toBeGreaterThan(9)
  })
  it('keeps away from the towers that stand on their own', () => {
    // Telefónica, Capitol: middle, radius, height over the sea level of the map.
    for (const [x, z, r, y] of [[52, -242, 16, 100], [-336, -248, 14, 72]]) for (const { p } of steps) if (p.y < y) expect(Math.hypot(p.x - x, p.z - z), `at ${p.x.toFixed(0)}, ${p.y.toFixed(0)}, ${p.z.toFixed(0)}`).toBeGreaterThan(r + 5)
  })
  it('keeps clear of the three houses at the mouth of the Gran Vía and of the statue on the dome', () => {
    const lies = (x: number, z: number) => land.at(x, z), way = steps.filter(({ p }, i) => p.x > 380 && i % 3 === 0).map(({ p }) => p)
    for (const house of granvia) {
      const s = new Shape()
      house.build(s, lies)
      let near = Infinity
      for (const p of way) {
        for (let i = 0; i < s.pos.length; i += 3) near = Math.min(near, Math.hypot(s.pos[i] - p.x, s.pos[i + 1] - p.y, s.pos[i + 2] - p.z))
        // No figure reaches farther than four metres from its foot.
        for (const f of house.figures!(lies)) near = Math.min(near, Math.hypot(f.x - p.x, f.y - p.y, f.z - p.z) - 4)
      }
      expect(near, house.name).toBeGreaterThan(9)
    }
  })
  it('never jerks: neither the way nor the gaze', () => {
    for (let i = 2; i < steps.length; i++) {
      const pace = steps[i].p.distanceTo(steps[i - 1].p) * 60, before = steps[i - 1].p.distanceTo(steps[i - 2].p) * 60
      expect(pace).toBeLessThan(95)
      expect(Math.abs(pace - before), `after ${(i / 60).toFixed(2)} s: ${before} to ${pace}`).toBeLessThan(1.6)
      expect((steps[i].q.angleTo(steps[i - 1].q) * 180) / Math.PI * 60, `after ${(i / 60).toFixed(1)} s`).toBeLessThan(75)
    }
  })
})
