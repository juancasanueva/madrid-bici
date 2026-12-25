import { describe, expect, it } from 'vitest'
import * as THREE from 'three/webgpu'
import { settled, unsettle } from '../src/core/herd'
import { exchangeable, texture, vec2 } from '../src/look/tsl'

/** What the renderer asks before it looks a drawn thing over: false if something about it changed. */
const watch = () => (settled(new THREE.MeshStandardNodeMaterial()) as any).setupObserver({ object: {}, renderer: {}, context: {} }) as { equals: (thing: object) => boolean }

describe('things that never change', () => {
  it('are not looked over from one picture to the next', () => {
    const w = watch(), house = {}
    w.equals(house)
    expect([w.equals(house), w.equals(house)]).toEqual([true, true])
  })
  it('are looked over once each after a picture they read was exchanged, also those that come into view later', () => {
    const w = watch(), house = {}, far = {}
    w.equals(house)
    w.equals(far)
    unsettle()
    expect([w.equals(house), w.equals(house)]).toEqual([false, true])
    unsettle()
    expect([w.equals(far), w.equals(far)]).toEqual([false, true])
    expect(w.equals(house)).toBe(false)
  })
})

describe('a place for one picture or another', () => {
  it('is read with all four channels, whichever hangs there when the shaders are written', () => {
    const one = new THREE.Texture(), four = new THREE.Texture()
    one.format = THREE.RedFormat
    expect(texture(one).sample(vec2(0, 0)).getNodeType({ getDataFromNode: () => ({}) })).toBe('float')
    const place = exchangeable(one), read = place.sample(vec2(0, 0)).level(0)
    expect(read.generateNodeType()).toBe('vec4')
    place.value = four
    expect(read.value).toBe(four)
  })
})
