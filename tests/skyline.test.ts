import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { Hiding, partOf } from '../src/city/landmarks'
import { Skyline } from '../src/core/skyline'

/** 400 by 200 metres, one point a metre: a street along z = 100, a row of houses 20 m high from z = 40 to 80, a yard inside it. */
const wide = 400, high = 200, map = new Float32Array(wide * high)
for (let z = 40; z < 80; z++) for (let x = 0; x < wide; x++) map[z * wide + x] = x >= 300 && x < 310 ? 0 : 20
const city = new Skyline(wide, high).lay(map, 0, high, 1)
/** Places in the middle of the map are at 0, 0. */
const at = (x: number, z: number) => [x - wide / 2, z - high / 2] as const
const eye = (x: number, z: number, y = 1.6) => { const [a, b] = at(x, z); return { x: a, y, z: b } }
const sees = (e: { x: number; y: number; z: number }, x: number, z: number, r: number, top: number, gates: [number, number, number, number, number][] = []) => { const [a, b] = at(x, z); return !city.hides(e, a, b, r, top, gates) }

describe('what houses hide', () => {
  it('is what lies low behind them', () => expect(sees(eye(100, 100), 100, 20, 5, 12)).toBe(false))
  it('is not what stands before them or beside the street', () => {
    expect(sees(eye(100, 100), 100, 95, 3, 12)).toBe(true)
    expect(sees(eye(100, 100), 300, 105, 5, 12)).toBe(true)
  })
  it('is not what rises over them', () => expect(sees(eye(100, 100), 100, 10, 5, 80)).toBe(true))
  it('is not what shows through a gap', () => expect(sees(eye(305, 100), 305, 20, 5, 12)).toBe(true))
  it('is not what shows a part of its side through a gap', () => expect(sees(eye(305, 130), 317, -10, 44, 12)).toBe(true))
  it('is not what is part of the houses themselves', () => expect(sees(eye(100, 100), 100, 76, 6, 21)).toBe(true))
  it('is nothing for an eye above the roofs', () => expect(sees(eye(100, 100, 60), 100, 20, 5, 12)).toBe(true))
  it('is not what one sees through a way under a house', () => {
    const [x, z0] = at(100, 80), [, z1] = at(100, 40)
    expect(sees(eye(100, 100), 100, 20, 5, 12, [[x, z0, x, z1, 5]])).toBe(true)
    expect(sees(eye(180, 100), 180, 20, 5, 12, [[x, z0, x, z1, 5]])).toBe(false)
  })
  it('is nothing for an eye that is in such a way, under the house', () => {
    const [x, z0] = at(100, 80), [, z1] = at(100, 40), way: [number, number, number, number, number][] = [[x, z0, x, z1, 5]]
    for (const z of [78, 60, 50, 41]) { expect(sees(eye(100, z), 100, 20, 5, 12, way), `${z}`).toBe(true); expect(sees(eye(100, z), 100, 120, 5, 12, way), `${z}`).toBe(true) }
  })
  it('is all behind a way that is hidden itself', () => {
    // From the yard behind the row the way through another row, farther on, leads nowhere one could look.
    const two = Float32Array.from(map)
    for (let z = 110; z < 130; z++) for (let x = 0; x < wide; x++) two[z * wide + x] = 20
    const [x, z0] = at(100, 80), [, z1] = at(100, 40), both = new Skyline(wide, high).lay(two, 0, high, 1), from = eye(100, 150), [a, b] = at(100, 20)
    expect(both.hides(from, a, b, 5, 12, [[x, z0, x, z1, 5]])).toBe(true)
    expect(both.hides(from, a, b, 60, 12, [[x, z0, x, z1, 5]])).toBe(true)
  })
  it('is not the near side of something deep that rises over the houses before it', () => {
    // A line to its middle meets the houses; its near side stands under a steeper one.
    expect(sees(eye(100, 150), 100, 34, 1, 40)).toBe(true)
    expect(sees(eye(100, 150), 100, -26, 60, 40)).toBe(true)
  })
  it('is not the near corner of something wide that shows through a gap far to the side', () => {
    const row = new Float32Array(wide * high)
    for (let z = 72; z < 80; z++) for (let x = 0; x < wide; x++) row[z * wide + x] = x >= 128 && x < 144 ? 0 : 20
    const gap = new Skyline(wide, high).lay(row, 0, high, 1), [a, b] = at(100, -30), [c, d] = at(168, 39)
    expect(gap.hides(eye(100, 120), c, d, 1, 10, [])).toBe(false)
    expect(gap.hides(eye(100, 120), a, b, 99, 10, [])).toBe(false)
  })
  it('is not the near corner of something wide that shows through a way far to the side', () => {
    const row = new Float32Array(wide * high)
    for (let z = 72; z < 80; z++) for (let x = 0; x < wide; x++) row[z * wide + x] = 20
    const thin = new Skyline(wide, high).lay(row, 0, high, 1), [a, b] = at(100, -230), [x, z0] = at(152, 80), [, z1] = at(152, 72)
    expect(thin.hides(eye(100, 120), a, b, 300, 10, [])).toBe(true)
    expect(thin.hides(eye(100, 120), a, b, 300, 10, [[x, z0, x, z1, 10]])).toBe(false)
    expect(thin.hides(eye(100, 120), a, b, 200, 10, [[x, z0, x, z1, 10]])).toBe(true)
  })
  it('is no piece of a house behind its own front, which may have a porch, but one behind other houses', () => {
    const [x, z] = at(100, 45), [x0, z0] = at(60, 40), [x1, z1] = at(140, 80), whole = new THREE.Box3(new THREE.Vector3(x0, 0, z0), new THREE.Vector3(x1, 20, z1))
    expect(city.hides(eye(100, 100), x, z, 3, 12, [])).toBe(true)
    expect(city.hides(eye(100, 100), x, z, 3, 12, [], whole)).toBe(false)
    expect(city.hides(eye(100, 60), x, z, 3, 12, [], whole)).toBe(false)
    const two = Float32Array.from(map)
    for (let z = 110; z < 130; z++) for (let x = 0; x < wide; x++) two[z * wide + x] = 20
    expect(new Skyline(wide, high).lay(two, 0, high, 1).hides(eye(100, 150), x, z, 3, 12, [], whole)).toBe(true)
  })
  it('comes out the same from strips, finer points and padded rows', () => {
    const same = new Skyline(wide, high), long = wide * 2 + 32
    for (const from of [0, 50, 100, 150]) {
      const strip = new Float32Array(long * 100).fill(-99)
      for (let j = 0; j < 100; j++) for (let i = 0; i < wide * 2; i++) strip[j * long + i] = map[(from + (j >> 1)) * wide + (i >> 1)]
      same.lay(strip, from, 50, 2)
    }
    for (const [x, z, r, top] of [[100, 20, 5, 12], [305, 20, 5, 12], [100, 10, 5, 80], [200, 25, 3, 18]]) {
      const [a, b] = at(x, z), e = eye(x, 100)
      expect(same.hides(e, a, b, r, top, [])).toBe(city.hides(e, a, b, r, top, []))
    }
  })
})

describe('heights as half floats', () => {
  it('hide the same', () => {
    const half = new Skyline(wide, high).lay(Uint16Array.from(map, THREE.DataUtils.toHalfFloat), 0, high, 1), e = eye(100, 100)
    for (const [x, z, r, top] of [[100, 20, 5, 12], [305, 20, 5, 12], [100, 10, 5, 80]]) { const [a, b] = at(x, z); expect(half.hides(e, a, b, r, top, [])).toBe(city.hides(e, a, b, r, top, [])) }
  })
})

describe('what can be hidden', () => {
  it('knows its middle, its reach and its top from its shape and its place', () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 8))
    mesh.position.set(100, 5, -20); mesh.updateMatrixWorld()
    expect(partOf(mesh)).toEqual({ what: mesh, x: 100, z: -20, r: 5, top: 7 })
  })
})

describe('Hiding', () => {
  const parts = Array.from({ length: 30 }, (_, i) => ({ what: new THREE.Object3D(), x: i, z: 0, r: 1, top: 10 }))
  const all = { hides: () => true }, seen = () => parts.filter((p) => p.what.visible).length
  it('looks at everything at once after a jump, then at a few a picture', () => {
    const h = new Hiding(parts, all, [])
    h.look(new THREE.Vector3(0, 2, 0), 2)
    expect(seen()).toBe(0)
    parts.forEach((p) => (p.what.visible = true))
    h.look(new THREE.Vector3(0.1, 2, 0), 2)
    expect(seen()).toBeGreaterThan(20)
    for (let i = 0; i < 12; i++) h.look(new THREE.Vector3(0.1, 2, 0), 2)
    expect(seen()).toBe(0)
  })
  it('never looks at everything again on a ride', () => {
    let asked = 0
    const many = Array.from({ length: 31 }, (_, i) => ({ what: new THREE.Object3D(), x: i, z: 0, r: 1, top: 10 })), h = new Hiding(many, { hides: () => (asked++, true) }, [])
    h.look(new THREE.Vector3(0, 2, 0), 2)
    for (let i = 1; i < 200; i++) { asked = 0; h.look(new THREE.Vector3(i * 0.2, 2, 0), 2); expect(asked).toBe(3) }
  })
  it('knows of a piece which house it belongs to', () => {
    const whole = new THREE.Box3(), asked: unknown[] = []
    new Hiding([{ ...parts[0], whole }, parts[1]], { hides: (...a) => { asked.push(a[6]); return false } }, []).look(new THREE.Vector3(0, 2, 0), 2)
    expect(asked).toEqual([whole, undefined])
  })
  it('leaves the finest parts out of what is far away', () => {
    const shape = new THREE.BufferGeometry(), what = new THREE.Mesh(shape), h = new Hiding([{ what, x: 500, z: 0, r: 20, top: 10 }], { hides: () => false }, [])
    shape.userData.steps = [60, 30, 12]
    h.look(new THREE.Vector3(480, 2, 0), 2)
    expect(shape.drawRange.count).toBe(60)
    h.look(new THREE.Vector3(0, 2, 0), 2)
    expect(shape.drawRange.count).toBe(12)
  })
  it('leaves out what is small and stands among trees from as far off as it says, but not for an eye in the air', () => {
    const what = new THREE.Object3D(), bench = { what, x: 300, z: 0, r: 20, top: 1, until: 200 }, none = { hides: () => false }, seen = (x: number, over: number) => { new Hiding([bench], none, []).look(new THREE.Vector3(x, over, 0), over); return what.visible }
    expect(seen(0, 2)).toBe(false)
    expect(seen(90, 2)).toBe(true)
    expect(seen(0, 38)).toBe(true)
  })
  it('shows everything from above', () => {
    new Hiding(parts, all, []).look(new THREE.Vector3(0, 40, 0), 38)
    expect(seen()).toBe(30)
  })
})
