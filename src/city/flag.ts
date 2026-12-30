/** Flags of the country that fly from a pole in the wind. */
import * as THREE from 'three/webgpu'
import { small } from '../core/small'
import type { Light } from '../look/lit'
import { abs, attribute, cameraPosition, cross, deltaTime, dot, finding, float, Fn, max, min, mix, normalize, positionGeometry, positionPrevious, positionWorld, saturate, sin, smoothstep, step, texture, time, varying, vec2, vec3, type Node } from '../look/tsl'

/** What a cloth shows at u along it and v up it, 0 to 1. */
export type Cloth = (u: number, v: number) => readonly [red: number, green: number, blue: number]
/** Its upper corner at the pole, which way the wind blows it, and how long it is; cloth: what it shows, if it is not the flag of the country. */
export interface Flag { x: number; y: number; z: number; way: [number, number]; long: number; cloth?: Cloth }
/** Where it flies at u along its length and v up its height, 0 to 1, in metres from its upper corner: long waves that run outwards, short ones on them, and it sinks towards its end. */
const flown = (u: Node, v: Node, moment: Node, long: Node): Node => {
  // The larger the cloth, the slower its waves; that of fifteen metres and more is too heavy for most winds and hangs half down in deep folds.
  const t = moment.mul(min(float(4).div(long).sqrt(), 1)), heavy = smoothstep(5, 18, long)
  const run = u.mul(6.4).sub(t.mul(4.6)), side = sin(run.add(v.mul(0.9))).mul(0.135).mul(u).add(sin(run.mul(1.9).add(v.mul(2.2)).add(1)).mul(0.042).mul(u)).mul(heavy.mul(0.35).add(1))
  return vec3(u.mul(0.94).sub(u.mul(u).mul(0.03)).sub(heavy.mul(u).mul(0.1)), v.sub(1).mul(0.66).sub(u.mul(u).mul(0.13)).sub(heavy.mul(u.mul(0.2).add(u.mul(u).mul(0.12)))).add(sin(run.mul(0.8).add(2)).mul(0.022).mul(u)), side).mul(long)
}

const RED = vec3(0.5, 0.012, 0.018), GOLD = vec3(0.82, 0.46, 0.015)

/** How many threads of a painted cloth are kept, along it and up it. */
const WIDE = 96, HIGH = 64
/** Every cloth that is not the country's, painted once: one sheet over the other. */
export function sheets(cloths: Cloth[]): Uint8Array {
  const out = new Uint8Array(cloths.length * WIDE * HIGH * 4), shade = (x: number) => Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055))
  cloths.forEach((cloth, k) => { for (let j = 0; j < HIGH; j++) for (let i = 0; i < WIDE; i++) out.set([...cloth((i + 0.5) / WIDE, (j + 0.5) / HIGH).map(shade), 255], ((k * HIGH + j) * WIDE + i) * 4) })
  return out
}

/** All of them in one mesh: each carries its place, its length, which way it blows, and a moment of its own. */
export function buildFlags(list: Flag[], light: Light): THREE.Group {
  const group = new THREE.Group(), plane = new THREE.PlaneGeometry(1, 1, small ? 16 : 40, small ? 6 : 14).translate(0.5, 0.5, 0), g = new THREE.InstancedBufferGeometry(), m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
  group.name = 'flags'
  if (!list.length) return group
  g.index = plane.index
  for (const name of ['position', 'normal', 'uv']) g.setAttribute(name, plane.attributes[name])
  g.setAttribute('mast', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(({ x, y, z, long }) => [x, y, z, long])), 4))
  g.setAttribute('blown', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(({ way: [a, b] }, i) => { const l = Math.hypot(a, b); return [a / l, b / l, i * 1.7] })), 3))
  g.instanceCount = list.length
  // Which sheet each one shows: less than nothing for the flag of the country.
  const cloths = [...new Set(list.flatMap(({ cloth }) => cloth ?? []))], painted = cloths.length ? new THREE.DataArrayTexture(sheets(cloths) as Uint8Array<ArrayBuffer>, WIDE, HIGH, cloths.length) : undefined
  if (painted) {
    painted.colorSpace = THREE.SRGBColorSpace; painted.minFilter = THREE.LinearMipmapLinearFilter; painted.magFilter = THREE.LinearFilter; painted.generateMipmaps = true; painted.anisotropy = 4; painted.needsUpdate = true
    g.setAttribute('sheet', new THREE.InstancedBufferAttribute(new Float32Array(list.map(({ cloth }) => (cloth ? cloths.indexOf(cloth) : -1))), 1))
  }
  const pole = varying(attribute('mast', 'vec4')), way = varying(attribute('blown', 'vec3')), own = positionGeometry
  const placed = (p: Node, mast: Node, way: Node) => vec3(p.x.mul(way.x).sub(p.z.mul(way.y)).add(mast.x), p.y.add(mast.y), p.x.mul(way.y).add(p.z.mul(way.x)).add(mast.z)), flying = (mast: Node, way: Node) => (u: Node, v: Node, t: Node) => placed(flown(u, v, t.add(way.z), mast.w), mast, way)
  m.positionNode = Fn(() => { const at = flying(attribute('mast', 'vec4'), attribute('blown', 'vec3')); positionPrevious.assign(at(own.x, own.y, time.sub(deltaTime))); return at(own.x, own.y, time) })()
  const at = flying(pole, way), uv = varying(own.xy), e = 0.01, here = at(uv.x, uv.y, time), n = normalize(cross(at(uv.x.add(e), uv.y, time).sub(here), at(uv.x, uv.y.add(e), time).sub(here)))
  const face = n.mul(dot(n, cameraPosition.sub(positionWorld)).sign())
  const f = finding(() => {
    // Red, twice as much yellow, red; the arms stand a third of the way out: a shield in quarters between two pillars, under a crown.
    const band = step(abs(uv.y.sub(0.5)), 0.25), c = vec2(uv.x.sub(0.36).mul(1.5), uv.y.sub(0.5)).toVar(), shield = step(abs(c.x), 0.055).mul(step(abs(c.y.add(0.01)), 0.075)).mul(step(c.y.negate().sub(0.065).add(abs(c.x).mul(0.55)), 0.02))
    const quarter = step(0, c.x.mul(c.y.add(0.01))), field = mix(vec3(0.42, 0.02, 0.03), vec3(0.62, 0.58, 0.52), quarter), pillar = step(abs(abs(c.x).sub(0.085)), 0.009).mul(step(abs(c.y.add(0.012)), 0.07)), crown = step(abs(c.x), 0.042).mul(step(abs(c.y.sub(0.09)), 0.018))
    const cloth = mix(mix(mix(RED, GOLD, band), field, shield), vec3(0.6, 0.57, 0.5), pillar).toVar()
    cloth.assign(mix(cloth, vec3(0.45, 0.16, 0.02), crown))
    // The hem, and seams between the colours.
    const hem = smoothstep(0.985, 1, uv.x), seam = smoothstep(0.012, 0, abs(abs(uv.y.sub(0.5)).sub(0.25)))
    cloth.mulAssign(float(1).sub(max(hem, seam).mul(0.22)))
    if (painted) { const sheet = varying(attribute('sheet', 'float')); cloth.assign(mix(cloth, texture(painted, uv).depth(max(sheet.add(0.5).floor(), 0).toInt()).rgb.mul(float(1).sub(hem.mul(0.22))), step(-0.5, sheet))) }
    const { sun, sunColour, skyColour } = light.bake
    return { colour: cloth, rough: float(0.82), glow: cloth.mul(sunColour.mul(saturate(dot(face.negate(), sun))).mul(0.95).add(skyColour.mul(0.14))) }
  })
  const mesh = new THREE.Mesh(g, light.dress(m, { albedo: f.colour, rough: f.rough, normal: face, face, glow: f.glow, shine: 0.03 })), box = new THREE.Box3()
  for (const { x, y, z, long } of list) box.expandByPoint(new THREE.Vector3(x - long, y - long, z - long)).expandByPoint(new THREE.Vector3(x + long, y + long, z + long))
  g.boundingSphere = box.getBoundingSphere(new THREE.Sphere())
  mesh.matrixAutoUpdate = false; mesh.receiveShadow = true
  group.add(mesh)
  return group
}
