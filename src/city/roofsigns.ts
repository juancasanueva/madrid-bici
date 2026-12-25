/** Letters as high as a man on frames of iron, on the roofs of hotels, banks and picture houses. By day they are painted tin, in the evening their tubes are lit. */
import * as THREE from 'three/webgpu'
import { evening } from '../light/hour'
import type { Light } from '../look/lit'
import { abs, attribute, float, fwidth, max, mix, normalize, normalWorldGeometry, positionWorld, smoothstep, uv, varying, vec3 } from '../look/tsl'
import type { Signs } from './fronts'
import type { RoofSign } from './great'
import { noise } from './ground'
import { Faces } from './models'

/** Letters start this high over the roof, clear of the balustrade, and are this deep; so many sheets of tin make them look solid. */
export const SIGN = { over: 1.7, deep: 0.24, layers: 6 }
const RUST = [0.055, 0.047, 0.042], iron = [0.7, 0.3, 0, 0]

/** The frame one sign stands on, seen from before: x along it, z out of the roof. */
export function frameOf(s: Pick<RoofSign, 'wide' | 'size'>) {
  const f = new Faces(), half = s.wide / 2 + 0.25, top = SIGN.over + s.size, n = Math.max(2, Math.round((half * 2) / 1.9)), t = 0.035
  for (let i = 0; i <= n; i++) {
    const x = -half + (2 * half * i) / n
    f.box(x - t, -0.3, -0.16, x + t, top + 0.15, -0.09, RUST, iron)
    // A strut to the roof behind.
    for (const [y0, y1, z0, z1] of [[top - 0.2, -0.2, -0.12, -1.9]]) f.quad([x - t, y0, z0], [x + t, y0, z0], [x + t, y1, z1], [x - t, y1, z1], RUST, iron, true)
    // Crossed bars between two posts under the letters.
    if (i < n) { const e = x + (2 * half) / n; f.quad([x, 0.1, -0.13], [x + 0.06, 0.1, -0.13], [e, SIGN.over - 0.1, -0.13], [e - 0.06, SIGN.over - 0.1, -0.13], RUST, iron, true).quad([e - 0.06, 0.1, -0.13], [e, 0.1, -0.13], [x + 0.06, SIGN.over - 0.1, -0.13], [x, SIGN.over - 0.1, -0.13], RUST, iron, true) }
  }
  for (const y of [SIGN.over - 0.12, SIGN.over + s.size * 0.33, SIGN.over + s.size * 0.7, top + 0.06]) f.box(-half, y, -0.15, half, y + 0.06, -0.08, RUST, iron)
  return f
}

export function buildRoofSigns(all: RoofSign[], light: Light, signs: Signs) {
  const group = new THREE.Group()
  group.name = 'roofsigns'
  if (!all.length) return group
  const pos: number[] = [], nor: number[] = [], tone: number[] = [], feel: number[] = [], idx: number[] = []
  const at: number[] = [], out: number[] = [], flatAt: number[] = [], say: number[] = [], ink: number[] = [], order: number[] = []
  for (const s of all) {
    const c = Math.cos(s.turn), n = Math.sin(s.turn), place = (x: number, y: number, z: number) => [s.x + x * c - z * n, s.y + y, s.z + x * n + z * c]
    const frame = frameOf(s), k = pos.length / 3
    for (let i = 0; i < frame.pos.length; i += 3) {
      pos.push(...place(frame.pos[i], frame.pos[i + 1], frame.pos[i + 2]))
      nor.push(frame.nor[i] * c - frame.nor[i + 2] * n, frame.nor[i + 1], frame.nor[i] * n + frame.nor[i + 2] * c)
    }
    tone.push(...frame.tone); feel.push(...frame.feel); idx.push(...frame.idx.map((i) => i + k))
    const colour = new THREE.Color(s.colour), w = s.wide / 2 + 0.1, h = s.size * 0.72, y = SIGN.over + s.size / 2
    for (let l = 0; l < SIGN.layers; l++) {
      const k = at.length / 3, z = -0.06 + (SIGN.deep * l) / (SIGN.layers - 1)
      for (const [x, v] of [[-w, -h], [w, -h], [w, h], [-w, h]]) { at.push(...place(x, y + v, z)); out.push(-n, 0, c); flatAt.push(x, v); say.push(s.line, s.size, l / (SIGN.layers - 1)); ink.push(colour.r, colour.g, colour.b) }
      order.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
  }
  const buffer = (g: THREE.BufferGeometry, name: string, list: number[], size: number) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), size))
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => { g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, m); mesh.matrixAutoUpdate = false; mesh.receiveShadow = true; group.add(mesh) }

  const bars = new THREE.BufferGeometry()
  buffer(bars, 'position', pos, 3); buffer(bars, 'normal', nor, 3); bars.setIndex(idx)
  add(bars, light.dress(new THREE.MeshStandardNodeMaterial(), { albedo: vec3(...(RUST as [number, number, number])).mul(noise(positionWorld.xy.mul(3)).mul(0.5).add(0.75)), rough: float(0.7), metal: float(0.3) }))

  const letters = new THREE.BufferGeometry()
  buffer(letters, 'position', at, 3); buffer(letters, 'normal', out, 3); buffer(letters, 'uv', flatAt, 2); buffer(letters, 'say', say, 3); buffer(letters, 'ink', ink, 3); letters.setIndex(order)
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }), q = uv(), told = varying(attribute('say', 'vec3')), colour = varying(attribute('ink', 'vec3'))
  const blur = max(fwidth(q.x), fwidth(q.y)), away = signs.away(told.x.add(0.5).floor(), q, told.y, blur).toVar()
  // Only the first sheet carries the tube, which follows the edge of the letter; the others are the tin sides.
  const front = smoothstep(0.9, 0.99, told.z), tube = smoothstep(0.032, 0.012, abs(away.add(told.y.mul(0.045))).sub(blur.mul(0.4))).mul(front)
  const paint = mix(vec3(0.11, 0.1, 0.095), mix(colour, vec3(0.7, 0.67, 0.6), 0.35).mul(0.62), front).mul(noise(positionWorld.xy.mul(1.7)).mul(0.3).add(0.72))
  const face = normalize(normalWorldGeometry)
  light.dress(m, {
    albedo: mix(paint, vec3(0.75), tube.mul(0.5)), rough: float(0.45), face, normal: face,
    glow: colour.mul(tube.mul(9).add(front.mul(0.9)).add(0.12)).mul(evening).add(colour.mul(tube).mul(0.12)),
  })
  ;(m as any).maskNode = away.lessThan(blur.mul(0.25))
  add(letters, m)
  return group
}
