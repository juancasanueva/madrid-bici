/** Photographed surfaces in layers of one texture, and the sky. */
import * as THREE from 'three/webgpu'
import { handOver } from '../core/lean'
import { bytes, json, picture, squares } from '../core/load'
import { dots } from '../core/small'
import { heaven } from '../needs'
import { horizon, level, mist, type Hour } from '../light/hour'
import { Fn, float, texture, vec2, vec3, cos, sin, atan, clamp, cross, dot, normalize, saturate, shared, sqrt, max, mix, pow, smoothstep, type Node } from './tsl'

/** Layer numbers; the order is that of tools/assets/surfaces.py. */
export const S = { asphalt: 0, smooth: 1, sett: 2, slab: 3, plaster: 4, concrete: 5, brick: 6, granite: 7, limestone: 8, grass: 9, sand: 10, bark: 11, cracked: 12, plane: 13, fallen: 14, covers: 15 }

/** Rooms in the picture of tools/assets/rooms.py. */
const ROOMS = 24

/** Layers of one size, still empty. */
function stack(size: number, deep: number, count: number, colour: boolean) {
  const t = new THREE.DataArrayTexture(null, size, deep, count)
  t.format = THREE.RGBAFormat
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  return t
}
const fill = (t: THREE.DataArrayTexture, data: Uint8Array) => { (t.image as any).data = data; handOver(t).needsUpdate = true }

/** A direction from its bearing and its height, both in degrees. */
const toward = (bearing: number, high: number) => { const b = (bearing * Math.PI) / 180, h = (high * Math.PI) / 180; return new THREE.Vector3(Math.sin(b) * Math.cos(h), Math.sin(h), -Math.cos(b) * Math.cos(h)) }

export class Look {
  colour!: THREE.DataArrayTexture
  relief!: THREE.DataArrayTexture
  light!: THREE.DataTexture
  sky!: THREE.Texture
  /** Rooms behind shop fronts and windows, see tools/assets/rooms.py. */
  rooms!: THREE.DataArrayTexture
  mean!: number[][]
  sun = new THREE.Vector3()
  /** Where it went down: west, the way the Gran Vía runs from Callao. */
  readonly dusk = toward(278, 1)
  /** From the world's directions to those of the photographed sky: cosine and sine. */
  private readonly spun = shared(new THREE.Vector2(1, 0))
  private rows = 0.5
  /** Whose sky hangs there, or will as soon as it has come. */
  private hour!: Hour
  private info: any
  private readonly skies: Partial<Record<Hour, Promise<{ sky: ImageBitmap; light: Uint16Array }>>> = {}

  /** All pictures hang. */
  ready!: Promise<unknown>

  /** The city can be built with it from now on; its pictures follow. */
  async load(hour: Hour) {
    const info = (this.info = await json<any>('look/look.json')), size = dots(info.size)
    this.colour = stack(size, size, info.layers.length, true)
    this.relief = stack(size, size, info.layers.length, false)
    this.rooms = stack(dots(1024), dots(512), ROOMS, true)
    this.rooms.wrapS = this.rooms.wrapT = THREE.ClampToEdgeWrapping
    this.mean = info.mean.map((m: number[]) => m.map((c) => Math.pow(c, 2.2)))
    this.light = new THREE.DataTexture(null, 512, 256, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping)
    this.light.minFilter = this.light.magFilter = THREE.LinearFilter
    // Rows run from the zenith down in the file.
    this.light.flipY = false
    const t = new THREE.Texture()
    t.wrapS = THREE.RepeatWrapping
    t.minFilter = THREE.LinearFilter
    t.generateMipmaps = false
    t.flipY = false
    this.sky = t
    this.rows = info.sky.rows / info.sky.height
    // South-west, as on an afternoon; the height is that of the photographed sun.
    this.sun.copy(toward(233, info.sky.elevation))
    this.hour = hour
    this.spin(hour)
    this.ready = Promise.all([this.surfaces(info), squares('look/rooms.avif', dots(1024), dots(512)).then((r) => fill(this.rooms, r.data)), this.fetch(hour).then((h) => { if (this.hour === hour) this.hang(h) })])
    this.ready.catch(() => {})
    return this
  }
  private async surfaces(info: any) {
    const size = dots(info.size), [colour, relief] = await Promise.all([squares('look/surface-colour.avif', size), squares('look/surface-relief.avif', size)])
    // Cut-out layers bring what they cover along with their relief; the colour is where it is asked for.
    const each = size * size
    for (const layer of info.cut) for (let i = layer * each; i < (layer + 1) * each; i++) colour.data[i * 4 + 3] = relief.data[i * 4 + 2]
    fill(this.colour, colour.data)
    fill(this.relief, relief.data)
  }

  private fetch(hour: Hour) {
    const file = heaven(hour)
    return (this.skies[hour] ??= Promise.all([picture(file.sky, true), bytes(file.light)]).then(([sky, light]) => ({ sky: sky as ImageBitmap, light: new Uint16Array(light) }), (error) => { delete this.skies[hour]; throw error }))
  }
  /** Gets the other sky ready; `dawn` puts it up. */
  async prepare(hour: Hour) { await this.fetch(hour) }
  /** Puts up the sky of another hour in the place of the one that hangs there. */
  async dawn(hour: Hour) {
    const sky = await this.fetch(hour)
    this.hour = hour
    this.hang(sky)
    this.spin(hour)
  }
  /** The next time this hour comes its sky is fetched again: it goes once it hangs. */
  private hang({ sky, light }: { sky: ImageBitmap; light: Uint16Array }) {
    const { hour } = this
    this.sky.image = sky as any
    handOver(this.sky, () => { delete this.skies[hour] }).needsUpdate = true
    ;(this.light.image as any).data = light
    this.light.needsUpdate = true
    this.light.needsPMREMUpdate = true
  }
  /** Turns the picture so that its brightest part stands where the sun does, or where it went down. */
  private spin(hour: Hour) {
    const { info } = this, [to, u] = hour === 'evening' ? [this.dusk, info.dusk.u] : [this.sun, info.sky.u], a = Math.atan2(to.z, to.x) - (u - 0.5) * 2 * Math.PI
    this.spun.value.set(Math.cos(-a), Math.sin(-a))
  }

  /** From the world's directions to those of the photographed sky. */
  turn(d: Node): Node {
    const { x: c, y: s } = this.spun
    return vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
  }
  skyAt(way: Node): Node {
    const d = this.turn(way)
    const u = atan(d.z, d.x).div(2 * Math.PI).add(0.5)
    const v = float(0.5).sub(d.y.clamp(-1, 1).asin().div(Math.PI)).div(this.rows)
    // Kept as c / (c + 1) with more steps for the dark, see tools/assets/surfaces.py.
    const kept = pow(texture(this.sky, vec2(u, clamp(v, 0.001, 0.995))).level(0).rgb, vec3(1.6)).toVar()
    const c = kept.div(max(float(1).sub(kept), 0.02)).mul(level)
    const low = smoothstep(0.15, 0.0, d.y)
    return mix(c, horizon, low.mul(low).mul(mist))
  }
  /** The sky with its sun, as one sees it: a small disc in a wide glow. */
  heaven(way: Node, sun: Node, colour: Node): Node {
    const c = saturate(dot(way, sun)).toVar()
    const halo = pow(c, 900).mul(5).add(pow(c, 90).mul(0.85)).add(pow(c, 9).mul(0.32))
    return this.skyAt(way).add(colour.mul(halo.add(smoothstep(0.99985, 0.99995, c).mul(60))))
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

/**
 * What one sees through a pane in the plane z = 0: a room as a box, its walls a photographed panorama taken from the
 * middle. at: metres from the room's middle and from its floor; way: view direction, z negative into the house.
 */
export const roomSeen = (look: Look, layer: Node, at: Node, way: Node, half: number, tall: Node | number, deep: number, blur: Node): Node => {
  const safe = (v: Node) => v.abs().max(2e-3).mul(v.lessThan(0).select(-1, 1))
  const dx = safe(way.x), dy = safe(way.y), dz = way.z.negate().max(0.02)
  const tx = dx.sign().mul(half).sub(at.x).div(dx).max(0), ty = dy.greaterThan(0).select(float(tall), 0).sub(at.y).div(dy).max(0), tz = float(deep).div(dz)
  const t = tx.min(ty).min(tz)
  const to = vec3(at, 0).add(vec3(way.xy, dz.negate()).mul(t)).sub(vec3(0, float(tall).mul(0.46), -deep * 0.36)).toVar()
  const round = atan(to.x, to.z.negate()).abs()
  const u = round.greaterThan(Math.PI / 2).select(float(Math.PI).sub(round), round).mul(to.x.sign()).div(Math.PI).add(0.5)
  const v = float(40 / 90).sub(normalize(to).y.asin().div(Math.PI / 2))
  // Points of the picture to a point of the screen, for the right copy of it.
  const fine = blur.mul(t.mul(0.25).add(1)).mul(dots(1024) / Math.PI).div(to.length()).log2().clamp(0, 7)
  return texture(look.rooms, vec2(u.clamp(0.002, 0.998), v.clamp(0.004, 0.996))).depth(layer).level(fine).rgb
}

/** Bends a world normal by a slope given along the horizontal and upward directions of the surface. */
export const bend = Fn(([n, slope]: any) => {
  const side = normalize(cross(vec3(0, 1, 0), n).add(vec3(1e-5, 0, 0)))
  const up = cross(n, side)
  return normalize(n.mul(sqrt(max(float(1).sub(slope.dot(slope)), 0.05))).add(side.mul(slope.x)).add(up.mul(slope.y)))
})
void [cos, sin]
