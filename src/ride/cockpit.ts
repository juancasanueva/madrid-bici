/** The front of the bicycle as its rider sees it, with the hands on it, from tools/assets/cockpit.py and hands.py. */
import * as THREE from 'three/webgpu'
import * as TSL from 'three/tsl'
import { hung } from '../core/hung'
import { packed, type Pack } from '../core/load'
import type { Light } from '../look/lit'
import { S } from '../look/surfaces'
import { cameraPosition, clamp, cross, dFdx, dFdy, float, max, mix, normalGeometry, normalWorldGeometry, normalize, positionLocal, positionWorld, reflect, smoothstep, texture, uv, vec3, type Node } from '../look/tsl'
import type { Rider } from './rider'

const { modelWorldMatrix, vertexColor } = TSL as any
/** The steering axis passes here; the wheel turns about its axle. Both as in tools/assets/cockpit.py. */
export const PIVOT = new THREE.Vector3(0, 0, -0.55)
export const AXLE = new THREE.Vector3(0, 0.335, -0.8)

/** Its pictures: the wear of all parts, the glove and the bare arm. */
export const PAGES = { bake: 'look/cockpit-bake.webp', glove: 'look/cockpit-glove.webp', gloveRelief: 'look/cockpit-glove-n.webp', skin: 'look/cockpit-skin.webp', skinRelief: 'look/cockpit-skin-n.webp' }
type Pages = Record<keyof typeof PAGES, THREE.Texture>

function page(path: string, colour: boolean) {
  const t = hung(path)
  if (colour) t.colorSpace = THREE.SRGBColorSpace
  t.flipY = false
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

interface Part { name: string; material: string; geometry: THREE.BufferGeometry }
/** What tools/assets/pack.py has packed: a part for every material of everything that moves on its own. */
export function parts({ of, about }: Pack): Part[] {
  return (about.things as { name: string; material: string; corners: [number, number]; faces: [number, number] }[]).map(({ name, material, corners: [first, many], faces: [from, long] }) => {
    const geometry = new THREE.BufferGeometry(), normal = new Int8Array(many * 4), color = new Uint8Array(many * 4)
    for (let i = 0; i < many; i++) {
      for (let k = 0; k < 3; k++) { normal[i * 4 + k] = of.normal[(first + i) * 3 + k]; color[i * 4 + k] = of.shade[first + i] }
      color[i * 4 + 3] = 255
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(of.at.slice(first * 3, (first + many) * 3), 3))
    geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true))
    geometry.setAttribute('uv', new THREE.BufferAttribute(of.spot.slice(first * 2, (first + many) * 2), 2, true))
    geometry.setAttribute('color', new THREE.BufferAttribute(color, 4, true))
    geometry.setIndex(new THREE.BufferAttribute(of.faces.slice(from, from + long), 1))
    return { name, material, geometry }
  })
}

interface Finish { albedo: Node; rough: Node | number; metal?: Node | number; crease?: Node; glow?: Node; shine?: Node | number; normal?: Node }

/** The relief of a picture, bent onto the mesh; green points up the picture. */
function relief(map: THREE.Texture, strength: number): Node {
  const n = texture(map, uv()).xyz.mul(2).sub(1)
  // Measured in the mesh's own small numbers: out in the city they are too coarse for this.
  const a = dFdx(positionLocal), b = dFdy(positionLocal), s = dFdx(uv()), t = dFdy(uv()), up = normalize(normalGeometry)
  const p = cross(b, up), q = cross(up, a)
  const along = p.mul(s.x).add(q.mul(t.x)), down = p.mul(s.y).add(q.mul(t.y))
  const size = max(along.dot(along), down.dot(down)).max(1e-20).inverseSqrt()
  const bent = along.mul(size).mul(n.x.mul(strength)).sub(down.mul(size).mul(n.y.mul(strength))).add(up.mul(n.z))
  return normalize(modelWorldMatrix.mul(TSL.vec4(bent as any, 0)).xyz)
}

/** What polished things mirror in a street: a bright strip of sky between the roofs, the dark road and house fronts below it. */
function strip(light: Light, soft: number): { sky: Node; share: Node } {
  const up = reflect(normalize(positionWorld.sub(cameraPosition)), normalWorldGeometry).y
  const around = light.bake.around(positionWorld.add(vec3(0, 1.5, 0)), vec3(0, 1, 0))
  const share = smoothstep(0.62 - soft, 0.62 + soft, up)
  return { sky: light.bake.skyColour.mul(around.sky).mul(share), share }
}

/** What is printed on the plates: the number of the bicycle, and a code with a line of small print. Invented. */
function plates() {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 256
  const pen = sheet.getContext('2d')!
  pen.fillStyle = '#1b4fa8'
  pen.fillRect(0, 0, 256, 128)
  pen.fillStyle = '#eef2f5'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.font = '700 104px "Figtree Variable", sans-serif'
  pen.fillText('1407', 128, 70)
  pen.fillRect(0, 128, 256, 128)
  pen.fillStyle = '#15181c'
  for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) {
    const corner = (i < 3 || i > 7) && (j < 3 || j > 7) && !(i > 7 && j > 7)
    if (corner ? !(i % 8 === 1 && j % 8 === 1) : (i * 7 + j * 13 + i * j * 5) % 3 === 0) pen.fillRect(14 + i * 9, 142 + j * 9, 9, 9)
  }
  for (let i = 0; i < 5; i++) pen.fillRect(130, 146 + i * 20, [100, 84, 108, 66, 92][i], i ? 7 : 12)
  const t = new THREE.CanvasTexture(sheet)
  t.colorSpace = THREE.SRGBColorSpace
  t.flipY = false
  t.anisotropy = 4
  return t
}

export class Cockpit {
  readonly wheel = new THREE.Group()
  private readonly canvas = document.createElement('canvas')
  private readonly pen = this.canvas.getContext('2d', { willReadFrequently: true })!
  /** Its points are read here and handed over: a canvas handed over as it is halts the ride until the graphics card is done with all else. */
  private readonly screen = new THREE.DataTexture(new Uint8ClampedArray(512 * 320 * 4), 512, 320)
  private shown = ''

  private constructor() {
    this.canvas.width = 512
    this.canvas.height = 320
    this.screen.minFilter = THREE.LinearMipmapLinearFilter
    this.screen.magFilter = THREE.LinearFilter
    this.screen.generateMipmaps = true
    this.screen.colorSpace = THREE.SRGBColorSpace
    this.screen.flipY = false
    this.screen.anisotropy = 4
    this.show(0)
  }

  static async load(rider: Rider, light: Light) {
    const cockpit = new Cockpit()
    const pages = Object.fromEntries(Object.entries(PAGES).map(([name, path]) => [name, page(path, name === 'glove' || name === 'skin')])) as Pages
    const made = new Map<string, THREE.Material>(), groups = new Map<string, THREE.Group>()
    for (const { name, material, geometry } of parts(await packed('models/cockpit.bin.gz'))) {
      if (!made.has(material)) {
        const leather = material === 'glove'
        made.set(material, light.dress(new THREE.MeshStandardNodeMaterial({ side: leather ? THREE.DoubleSide : THREE.FrontSide }), { normal: normalWorldGeometry, ...cockpit.finish(material, pages, light) }))
      }
      const mesh = new THREE.Mesh(geometry, made.get(material)!)
      mesh.receiveShadow = true
      mesh.castShadow = true
      mesh.layers.enable(1)
      mesh.frustumCulled = false
      if (!groups.has(name)) groups.set(name, new THREE.Group())
      groups.get(name)!.add(mesh)
    }
    rider.bar.position.copy(PIVOT)
    for (const [name, part] of groups) {
      if (name === 'frame') { rider.bicycle.add(part); continue }
      if (name === 'wheel') {
        // The wheel turns about its own axle.
        cockpit.wheel.position.copy(AXLE).sub(PIVOT)
        part.position.copy(AXLE).negate()
        cockpit.wheel.add(part)
        rider.bar.add(cockpit.wheel)
        continue
      }
      part.position.sub(PIVOT)
      rider.bar.add(part)
    }
    return cockpit
  }

  /** How each part takes the light: worn edges, dust where it settles, hands that have held many bars. */
  private finish(name: string, pages: Pages, light: Light): Finish {
    const look = light.look, at = positionLocal.xy.add(positionLocal.zx)
    const c = (r: number, g: number, b: number): Node => vec3(r, g, b)
    if (name === 'glove' || name === 'skin') {
      const leather = name === 'glove', albedo = texture(pages[name], uv()).rgb, shade = vertexColor().rgb
      const normal = relief(leather ? pages.gloveRelief : pages.skinRelief, leather ? 1.15 : 0.8)
      // Between skin and skin the shade is red, not grey.
      const crease = shade.r
      return leather
        ? { albedo, rough: clamp(float(0.7).sub(albedo.r.mul(0.35)), 0.45, 0.8), normal, crease, shine: 0.035, glow: strip(light, 0.45).sky.mul(crease).mul(0.03) }
        : { albedo: albedo.mul(mix(vec3(1.06, 0.86, 0.8), vec3(1), crease)), rough: 0.5, normal, crease, shine: 0.028 }
    }
    if (name === 'screen') return { albedo: c(0.006, 0.007, 0.008), rough: 0.09, glow: texture(this.screen, uv()).rgb.mul(1.9) }
    if (name === 'label') return { albedo: texture(plates(), uv()).rgb.mul(look.grain(S.plaster, at.mul(5)).g.mul(0.25).add(0.75)), rough: 0.34, shine: 0.05 }
    const baked = texture(pages.bake, uv())
    const crease = baked.r.mul(0.85).add(0.15), edge = baked.g.mul(smoothstep(0.35, 0.85, baked.b)).toVar(), hollow = baked.b.oneMinus()
    const fine = look.grain(S.concrete, at.mul(7)).g, broad = look.grain(S.plaster, at.mul(1.7)).g
    const smudge = smoothstep(0.8, 1.3, broad.mul(0.6).add(fine.mul(0.4)))
    // Dust lies on what looks up, and in the corners.
    const dust = clamp(normalWorldGeometry.y.mul(0.5).add(0.2).add(hollow.mul(0.6)), 0, 1).mul(smoothstep(0.75, 1.35, broad))
    const dusty = (colour: Node, share: number) => mix(colour, c(0.2, 0.185, 0.16), dust.mul(share))
    const chipped = smoothstep(0.35, 0.8, edge.mul(fine.mul(0.75).add(0.35)))
    const shiny = (colour: Node, soft: number, strength: number) => {
      const { sky, share } = strip(light, soft)
      return { albedo: colour.mul(share.mul(0.45).add(0.55)), glow: colour.mul(sky).mul(strength).mul(crease) }
    }
    // Lacquer and mouldings show the same strip faintly.
    const coat = (soft: number, strength: number) => strip(light, soft).sky.mul(strength).mul(crease)
    switch (name) {
      case 'metal': return { ...shiny(dusty(c(0.36, 0.375, 0.4).mul(fine.mul(0.3).add(0.72)), 0.25), 0.3, 1.5), rough: float(0.3).add(smudge.mul(0.2)).add(dust.mul(0.2)), metal: float(1).sub(dust.mul(0.4)), crease }
      case 'steel': return { ...shiny(c(0.42, 0.425, 0.44).mul(fine.mul(0.3).add(0.72)), 0.25, 1.5), rough: float(0.34).add(smudge.mul(0.25)), metal: 1, crease }
      case 'brass': return { ...shiny(mix(c(0.6, 0.43, 0.18), c(0.34, 0.24, 0.12), smudge.mul(0.55)), 0.16, 1.8), rough: float(0.2).add(smudge.mul(0.28)), metal: 1, crease }
      case 'paint': return { albedo: mix(dusty(c(0.66, 0.67, 0.675).mul(mix(1, broad, 0.12)), 0.3), c(0.28, 0.28, 0.29), chipped.mul(0.75)), rough: float(0.22).add(smudge.mul(0.16)).add(dust.mul(0.25)), crease, shine: 0.05, glow: coat(0.2, 0.16) }
      case 'accent': return { albedo: mix(dusty(c(0.014, 0.062, 0.27), 0.12), c(0.3, 0.32, 0.36), chipped.mul(0.6)), rough: float(0.27).add(smudge.mul(0.16)), crease, shine: 0.05, glow: coat(0.2, 0.08) }
      case 'rubber': return { albedo: mix(dusty(c(0.019, 0.019, 0.02).mul(fine.mul(0.5).add(0.55)), 0.35), c(0.075, 0.073, 0.07), edge.mul(0.7)), rough: float(0.78).sub(smudge.mul(0.12)), crease, glow: coat(0.45, 0.02) }
      case 'glass': return { albedo: c(0.008, 0.009, 0.01), rough: float(0.07).add(smudge.mul(0.12)), crease, glow: coat(0.08, 0.06) }
      case 'lamp': return { albedo: c(0.72, 0.72, 0.7), rough: 0.14, crease, glow: c(0.12, 0.12, 0.11) }
      case 'led': return { albedo: c(0.05, 0.2, 0.6), rough: 0.3, glow: c(0.25, 0.9, 2.6) }
      // Moulded plastic: a fine grain, greyer where sleeves and hands rub it.
      default: {
        const n = look.rough(S.concrete, at.mul(16)).xy.mul(0.22)
        return { albedo: mix(dusty(c(0.027, 0.028, 0.031).mul(fine.mul(0.45).add(0.6)), 0.3), c(0.1, 0.1, 0.105), edge.mul(0.6)), rough: float(0.5).add(smudge.mul(0.16)), crease, glow: coat(0.35, 0.045), normal: normalize(normalWorldGeometry.add(vec3(n.x, 0, n.y))) }
      }
    }
  }

  /** Speed, charge and help of the motor on the screen. */
  show(kmh: number, rolled = 0) {
    const text = String(Math.round(kmh))
    if (text !== this.shown) {
      this.shown = text
      const { pen } = this, face = '"Figtree Variable", sans-serif'
      pen.fillStyle = '#05080c'
      pen.fillRect(0, 0, 512, 320)
      pen.fillStyle = '#f3f7fa'
      pen.textBaseline = 'alphabetic'
      pen.textAlign = 'right'
      pen.font = `700 232px ${face}`
      pen.fillText(text, 306, 236)
      pen.textAlign = 'left'
      pen.font = `600 62px ${face}`
      pen.fillText('km/h', 322, 234)
      // Battery.
      pen.strokeStyle = '#f3f7fa'
      pen.lineWidth = 5
      pen.strokeRect(364, 34, 106, 52)
      pen.fillRect(473, 48, 10, 24)
      pen.fillStyle = '#6fe09a'
      for (let i = 0; i < 3; i++) pen.fillRect(374 + i * 30, 44, 25, 32)
      // The motor helps more the faster one goes.
      const help = Math.min(5, Math.ceil(kmh / 6))
      for (let i = 0; i < 5; i++) { pen.fillStyle = i < help ? '#4aa3ff' : '#22303f'; pen.fillRect(44 + i * 86, 274, 76, 14) }
      ;(this.screen.image.data as Uint8ClampedArray).set(pen.getImageData(0, 0, 512, 320).data)
      this.screen.needsUpdate = true
    }
    this.wheel.rotation.x = -rolled / AXLE.y
  }
}
