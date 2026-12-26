/** The paintings on the Casa de la Panadería: where each lies in the sheet that tools/assets/fresco.py makes, and the plaster they are on. */
import * as THREE from 'three/webgpu'
import { hung } from '../../core/hung'
import { flood } from '../../light/flood'
import { attribute, dot, finding, float, max, mix, normalWorldGeometry, positionWorld, texture, varying, vec3, type Node } from '../../look/tsl'
import type { Light } from '../../look/lit'
import { noise } from '../../look/noise'
import type { P3, Paint, Shape } from '../shape'
import { settled } from '../../core/herd'

/** How large the sheet is, in dots. */
const SIZE = 2048
/** A part of the sheet: its left and upper edge, how wide and high. */
export type Cut = readonly [x: number, y: number, wide: number, high: number]
/** Eighteen figures. */
export const FIGURES: Cut[] = Array.from({ length: 18 }, (_, i) => [(i % 9) * 227, Math.floor(i / 9) * 564, 224, 560])
/** Leaves, flames and flowers for the narrow places. */
export const BROAD: Cut[] = Array.from({ length: 6 }, (_, i) => [i * 138, 1128, 135, 560]), SLIM: Cut[] = Array.from({ length: 6 }, (_, i) => [828 + i * 103, 1128, 100, 560])
export const ROSES: Cut = [1446, 1128, 280, 500], PLATE: Cut = [1530, 1692, 512, 192], SKY: Cut = [1740, 1140, 300, 480]
/** Ribbons in the wind. */
export const RIBBONS: Cut[] = Array.from({ length: 3 }, (_, i) => [0, 1692 + i * 92, 1500, 88])

/** So many dots from its edge a cut begins: the next picture must not shine through from afar. */
const EDGE = 2
const spot = ([x, y, wide, high]: Cut, a: number, b: number): Paint => ({ tone: [(x + EDGE + a * (wide - 2 * EDGE)) / SIZE, (y + EDGE + (1 - b) * (high - 2 * EDGE)) / SIZE, 0], feel: [0, 0, 0, 0] })
/** A painting on a wall that looks to the front, from u0, v0 to u1, v1; `from` and `to`: which part of the cut, from left to right. */
export function picture(s: Shape, cut: Cut, u0: number, v0: number, u1: number, v1: number, w: number, from = 0, to = 1) {
  const k = ([[u0, v0, from, 0], [u1, v0, to, 0], [u1, v1, to, 1], [u0, v1, from, 1]] as const).map(([u, v, a, b]) => s.corner([u, v, w], [0, 0, 1], spot(cut, a, b)))
  s.idx.push(k[0], k[1], k[2], k[0], k[2], k[3])
}
/** A painting on a flat piece of wall of any shape, its corners against the clock; the cut lies over the frame u0, v0 to u1, v1. */
export function shaped(s: Shape, cut: Cut, points: P3[], [u0, v0, u1, v1]: readonly [number, number, number, number]) {
  const k = points.map((p) => s.corner(p, [0, 0, 1], spot(cut, (p[0] - u0) / (u1 - u0), (p[1] - v0) / (v1 - v0))))
  for (let i = 1; i + 1 < k.length; i++) s.idx.push(k[0], k[i], k[i + 1])
}

/** Paint on lime plaster, dull and a little uneven; after sunset the lamps before the house shine up at it. */
export function frescoed(light: Light) {
  const map = hung('look/fresco.avif')
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 8
  const at = positionWorld, n = normalWorldGeometry, uv = varying(attribute('tone', 'vec3')).xy
  const f = finding(() => {
    // Three decades of sun have made it chalky.
    const paint = texture(map, uv).rgb, colour: Node = mix(vec3(dot(paint, vec3(0.3, 0.59, 0.11))), paint, 0.84).mul(0.74).add(0.022).mul(noise(at.xy.add(at.zz).mul(1.3)).mul(0.16).add(0.86)), over = max(at.y.sub(light.bake.ground(at.xz)), 0)
    return { colour, rough: float(0.9), glow: colour.mul(flood(over, at.x)).mul(0.62) }
  })
  return light.dress(settled(new THREE.MeshStandardNodeMaterial()), { at, albedo: f.colour, rough: f.rough, normal: n, face: n, glow: f.glow, shine: 0.02 })
}
