/** Photographed surfaces in layers of one texture, and the sky. */
import * as THREE from 'three/webgpu'
import { bytes, json, picture } from '../core/load'
import { Fn, float, texture, vec2, vec3, cos, sin, atan, clamp, cross, normalize, sqrt, max, mix, pow, smoothstep, type Node } from './tsl'

/** Layer numbers; the order is that of tools/assets/surfaces.py. */
export const S = { asphalt: 0, smooth: 1, sett: 2, slab: 3, plaster: 4, concrete: 5, brick: 6, granite: 7, limestone: 8, grass: 9, sand: 10, bark: 11 }

/** Where the air is thickest: the colour far things fade to. */
export const HORIZON = vec3(0.74, 0.92, 1.22)

async function layers(path: string, colour: boolean) {
  const image = await picture(path)
  const size = image.width, count = image.height / size
  const canvas = new OffscreenCanvas(size, size)
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  const data = new Uint8Array(size * size * 4 * count)
  for (let i = 0; i < count; i++) {
    pen.drawImage(image, 0, -i * size)
    data.set(pen.getImageData(0, 0, size, size).data, i * size * size * 4)
  }
  const t = new THREE.DataArrayTexture(data, size, size, count)
  t.format = THREE.RGBAFormat
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

export class Look {
  colour!: THREE.DataArrayTexture
  relief!: THREE.DataArrayTexture
  light!: THREE.DataTexture
  sky!: THREE.Texture
  mean!: number[][]
  sun = new THREE.Vector3()
  private spin = 0
  private rows = 0.5

  async load() {
    const [info, colour, relief, light, sky] = await Promise.all([
      json<any>('look/look.json'), layers('look/surface-colour.webp', true), layers('look/surface-relief.webp', false), bytes('look/light.bin.gz'), picture('look/sky.webp'),
    ])
    this.colour = colour
    this.relief = relief
    this.mean = info.mean.map((m: number[]) => m.map((c) => Math.pow(c, 2.2)))
    this.light = new THREE.DataTexture(new Uint16Array(light), 512, 256, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping)
    this.light.minFilter = this.light.magFilter = THREE.LinearFilter
    // Rows run from the zenith down in the file.
    this.light.flipY = false
    this.light.needsUpdate = true
    const t = new THREE.Texture(sky as any)
    t.wrapS = THREE.RepeatWrapping
    t.minFilter = THREE.LinearFilter
    t.generateMipmaps = false
    t.flipY = false
    t.needsUpdate = true
    this.sky = t
    this.rows = info.sky.rows / info.sky.height
    // South-west, as on an afternoon; the height is that of the photographed sun.
    const elevation = (info.sky.elevation * Math.PI) / 180, bearing = (233 * Math.PI) / 180
    this.sun.set(Math.sin(bearing) * Math.cos(elevation), Math.sin(elevation), -Math.cos(bearing) * Math.cos(elevation))
    this.spin = Math.atan2(this.sun.z, this.sun.x) - (info.sky.u - 0.5) * 2 * Math.PI
    return this
  }

  /** From the world's directions to those of the photographed sky. */
  turn(d: Node): Node {
    const c = Math.cos(-this.spin), s = Math.sin(-this.spin)
    return vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
  }
  skyAt(way: Node): Node {
    const d = this.turn(way)
    const u = atan(d.z, d.x).div(2 * Math.PI).add(0.5)
    const v = float(0.5).sub(d.y.clamp(-1, 1).asin().div(Math.PI)).div(this.rows)
    const c = pow(texture(this.sky, vec2(u, clamp(v, 0.001, 0.995))).level(0).rgb, vec3(2.4)).mul(12).toVar()
    // The deep blue of Castile; clouds stay white.
    const white = smoothstep(0.55, 1.1, c.r.div(max(c.b, 1e-3)))
    const blue = mix(vec3(0.86, 1.0, 1.42), vec3(1.5, 1.46, 1.4), white)
    const low = smoothstep(0.24, 0.0, d.y)
    return mix(c.mul(blue).mul(1.55), HORIZON, low.mul(low).mul(0.85))
  }

  /** Colour of a layer, its average taken out: multiply by the colour wanted. */
  grain(layer: number, at: Node): Node {
    const m = this.mean[layer]
    return texture(this.colour, at).depth(layer).rgb.div(vec3(m[0], m[1], m[2]))
  }
  tint(layer: Node | number, at: Node): Node { return texture(this.colour, at).depth(layer).rgb }
  /** xy: slope, z: roughness */
  rough(layer: Node | number, at: Node): Node {
    const r = texture(this.relief, at).depth(layer).rgb
    return vec3(r.xy.mul(2).sub(1), r.z)
  }
}

/** Bends a world normal by a slope given along the horizontal and upward directions of the surface. */
export const bend = Fn(([n, slope]: any) => {
  const side = normalize(cross(vec3(0, 1, 0), n).add(vec3(1e-5, 0, 0)))
  const up = cross(n, side)
  return normalize(n.mul(sqrt(max(float(1).sub(slope.dot(slope)), 0.05))).add(side.mul(slope.x)).add(up.mul(slope.y)))
})
void [cos, sin]
