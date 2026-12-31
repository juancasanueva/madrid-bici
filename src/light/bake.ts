/**
 * The city's own light, worked out once on the graphics card when the game loads:
 *  - height: the city seen from straight above, metres
 *  - shade: how high the shadow of the houses reaches at every spot, for a sun that stands still
 *  - volume: how much sky, and how much light from walls and streets, comes in at every spot of the air: from sunny ones,
 *    and from those the lamps shine on. The ways of the light are the same at any hour, so both come out of one run.
 *    This takes seconds, so it comes ready made, see air.ts, and is only worked out where those pictures are missing.
 */
import * as THREE from 'three/webgpu'
import { H, W, type City } from '../city/data'
import { unsettle } from '../core/herd'
import { forget, send } from '../core/lean'
import { json, picture } from '../core/load'
import { airy, buried, clear, gap, roofed, steely, under } from '../city/under'
import { aloft, beneath, kerbs, raised, shining, sunny } from '../city/viaduct/over'
import { HIGH } from '../city/viaduct/places'
import { Skyline } from '../core/skyline'
import { APART, small } from '../core/small'
import type { Lit } from './aside'
import { DRAW, file, NX, NY, NZ, RANGE, REACH, stampOf } from './air'
import { evening, MOODS, type Hour } from './hour'
import {
  Fn, If, Loop, Break, float, int, vec2, vec3, vec4, ivec2, uvec3, uniform, shared, exchangeable, texture, texture3D, textureLoad, textureStore, screenCoordinate,
  positionWorld, instanceIndex, max, min, clamp, smoothstep, sqrt, cos, sin, fract, floor, dot, normalize, abs, mix, pow, step, select, type Node,
} from '../look/tsl'

/** Points a metre in the maps of roofs and shadows. */
const RES = small ? 1 : 2
export const SKY = new THREE.Color(0.7, 0.79, 0.98)

/** The land without anything on it, a little below the pavement. */
export function bare({ grid, cols, rows }: Pick<City['land'], 'grid' | 'cols' | 'rows'>): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(W, H, cols - 1, rows - 1).rotateX(-Math.PI / 2), at = g.attributes.position
  for (let i = 0; i < at.count; i++) at.setY(i, grid[i] - 0.3)
  return g
}

export class Bake {
  readonly sun = shared(new THREE.Vector3(0, 1, 0))
  readonly sunColour = shared(new THREE.Color(1, 0.8, 0.55))
  readonly skyColour = shared(SKY.clone())
  readonly height = new THREE.RenderTarget(W * RES, H * RES, { type: small ? THREE.HalfFloatType : THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false })
  private readonly shade = new THREE.RenderTarget(W * RES, H * RES, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false })
  /** What stands in the place of `shade`: by day the shadows, in the evening the light of the lamps. No material has room for both. */
  private readonly slot = exchangeable(this.shade.texture)
  private lamps!: THREE.DataTexture
  readonly sight = store(THREE.HalfFloatType)
  private readonly bounces: Record<Hour, THREE.Texture> = { afternoon: store(THREE.HalfFloatType), evening: store(THREE.HalfFloatType) }
  private readonly bounce = texture3D(this.bounces.afternoon)
  /**
   * What is known of every metre of ground, in one picture because a material may only use sixteen.
   * r: shade of the trees; g: leaves that come down right under the crowns, b: as far as the wind takes them;
   * a: pools of light under lamps and before shop windows, see look/glow.ts.
   */
  readonly marks = texture(white())
  /** The lamp of the bicycle: its place on the map, metres over the street, strength; and where it points. */
  readonly torch = shared(new THREE.Vector4(0, 0, 0.85, 0))
  readonly aim = shared(new THREE.Vector3(0, 0, -1))
  /** Middle and reach of the sharp shadows near the rider. */
  readonly near = shared(new THREE.Vector4(0, 0, 0, 46))
  readonly land: THREE.DataTexture
  readonly field: THREE.DataTexture

  private lamplit!: Pick<Lit, 'lamps'>
  private anew = false
  private readonly have = new Set<'shade' | 'sight' | Hour>()

  constructor(private readonly city: City) {
    const { land, field } = city
    const half = new Uint16Array(land.grid.length)
    for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(land.grid[i])
    this.land = new THREE.DataTexture(half, land.cols, land.rows, THREE.RedFormat, THREE.HalfFloatType)
    this.field = new THREE.DataTexture(field.data as any, W, H, THREE.RGFormat, THREE.UnsignedByteType)
    for (const t of [this.land, this.field]) {
      t.minFilter = t.magFilter = THREE.LinearFilter
      t.needsUpdate = true
    }
  }

  /** Terrain height at a place on the map. */
  ground(xz: Node): Node {
    return texture(this.land, xz.add(vec2(W / 2, H / 2)).div(5).add(0.5).div(vec2(W / 5 + 1, H / 5 + 1))).level(0).r
  }
  /** How high the street lies under a place: where one goes over another, that on which the place is. */
  street(at: Node): Node { return select(raised(at), HIGH, this.ground(at.xz)) }
  /** The same as `distances` for a place that may lie on the bridge. */
  kerb(at: Node): Node { return kerbs(at, this.distances(at.xz)) }
  /** x: metres into the carriageway from the kerb, y: metres from the nearest wall. */
  distances(xz: Node): Node {
    return texture(this.field, xz.div(vec2(W, H)).add(0.5)).rg.mul(255).sub(128).div(8)
  }
  /** From a place on the map to its spot in the pictures of the whole map. */
  spread(xz: Node): Node { return xz.div(vec2(W, H)).add(0.5) }
  /** Roofs and streets as seen from above. */
  top(xz: Node): Node { return textureLoad(this.height.texture, ivec2(clamp(xz.add(vec2(W / 2, H / 2)).mul(RES), vec2(0), vec2(W * RES - 1, H * RES - 1)))).r }
  /** The same for what stands on the ground: where one can go under a house there is none. */
  hiding(xz: Node): Node { return select(clear(xz), -100, this.top(xz)) }
  /** The same without steps: roofs slope evenly from one point of the picture to the next. */
  roof(xz: Node): Node {
    const p = xz.add(vec2(W / 2, H / 2)).mul(RES).sub(0.5).toVar(), i = floor(p).toVar(), f = p.sub(i).toVar()
    const at = (x: number, y: number) => textureLoad(this.height.texture, ivec2(clamp(i.add(vec2(x, y)), vec2(0), vec2(W * RES - 1, H * RES - 1)))).r
    return mix(mix(at(0, 0), at(1, 0), f.x), mix(at(0, 1), at(1, 1), f.x), f.y)
  }
  /** 0 in the shadow of a house, 1 in the sun. */
  sunlit(at: Node, soft: Node | number = 0.35): Node { return this.unshaded(this.slot, at, soft).mul(evening.oneMinus()) }
  private unshaded(shade: Node, at: Node, soft: Node | number): Node {
    const high = shade.sample(this.spread(at.xz)).level(0).r
    return smoothstep(float(soft).negate(), soft, at.y.sub(high))
  }
  /** Light of the lamps around a place, up in metres over the street: its colour, how much more or less of it than on the street, and the way to the lamp. */
  private around_(lamps: Node, xz: Node, up: Node) {
    const spot = this.spread(xz).mul(vec2(1, 0.5)).toVar()
    const a = lamps.sample(spot).level(0).toVar(), b = lamps.sample(spot.add(vec2(0, 0.5))).level(0).xyz.toVar()
    // The picture tells how it is on the street; up here the lamp is nearer or farther. Most lamps keep their light from going up.
    const rise = a.w.sub(up).toVar(), near = b.z.mul(b.z).toVar(), far2 = near.add(rise.mul(rise)).toVar()
    const more = near.add(a.w.mul(a.w)).div(max(far2, 0.5)), under = mix(0.24, 1, smoothstep(2.6, 0, rise.negate()))
    return { tone: a.rgb.mul(under), more, way: vec3(b.x, rise, b.y).div(sqrt(far2.add(0.2))) }
  }
  /** Light of the lamps on a surface. up: metres over the street; at: where, if it may lie on the bridge. Nothing by day. */
  lamplight(xz: Node, up: Node, normal: Node, at?: Node): Node {
    return Fn(() => {
      const sum = vec3(0).toVar()
      If(evening.greaterThan(0.5), () => {
        if (at) If(raised(at), () => { sum.assign(shining(at.sub(normal.mul(1.6)), normal)) }).Else(() => { sum.assign(this.fallen(this.slot, xz, up, normal)) })
        else sum.assign(this.fallen(this.slot, xz, up, normal))
        const { torch, aim } = this, to = vec3(torch.x.sub(xz.x), torch.z.sub(up), torch.y.sub(xz.y)).toVar(), far = to.length().max(0.3).toVar()
        to.divAssign(far)
        sum.addAssign(vec3(1, 0.95, 0.86).mul(torch.w).mul(smoothstep(0.9, 0.99, dot(to, aim).negate())).mul(max(dot(to, normal), 0)).div(far.mul(far).add(0.8)).mul(smoothstep(34, 14, far)))
      })
      return sum
    })()
  }
  private fallen(lamps: Node, xz: Node, up: Node, normal: Node): Node {
    const { tone, more, way } = this.around_(lamps, xz, up)
    // Where lamps stand all around their ways cancel out: that part comes from everywhere.
    return tone.mul(min(more, 7)).mul(max(dot(way, normal), 0).add(float(1).sub(way.length()).max(0).mul(0.32)).add(0.05))
  }
  /** Light of the lamps that haze in the air throws about. */
  misty(xz: Node, up: Node): Node { const { tone, more } = this.around_(this.slot, xz, up); return tone.mul(min(more, 3)) }
  /** The same with the shade of far trees, which the sharp shadows near the rider leave out. */
  shaded(at: Node) {
    const from = at.sub(this.near.xyz)
    const side = from.sub(this.sun.mul(dot(from, this.sun))).length()
    const low = smoothstep(4.5, 0.8, at.y.sub(this.ground(at.xz)))
    const far = smoothstep(this.near.w.mul(0.72), this.near.w.mul(0.98), side).mul(low)
    return this.sunlit(at).mul(sunny(at, this.sun)).mul(mix(1, this.marks.sample(at.xz.div(vec2(W, H)).add(0.5)).r, far))
  }
  /** Light from the sky and from around. sky: share of open sky for this normal, glow: light from sunny surfaces, open: mean openness with direction. */
  around(at: Node, normal: Node) {
    const up = at.y.sub(this.ground(at.xz)).toVar(), lift = max(up.sub(0.4), 0)
    const w = sqrt(lift.div(REACH)).mul(NY - 1).add(0.5).div(NY)
    const p = vec3(at.xz.div(vec2(W, H)).add(0.5), w)
    const a = texture3D(this.sight, p).toVar()
    const b = this.bounce.sample(p).toVar()
    // How much of the air around the place lies outside of houses. Cut off early, the edge between two cells without any air would show as a dark line.
    const share = max(b.w, 0.001)
    const open = a.div(share).toVar()
    const under_ = beneath(at).toVar(), sky = clamp(open.x.add(dot(open.yzw, normal).mul(2)), 0.015, 1).mul(under_)
    const facing = clamp(float(1).sub(dot(normal, normalize(open.yzw.add(vec3(0, 1e-4, 0)))).mul(0.45)), 0.4, 1.5)
    // Lamps and shop windows light the lowest metres of the street.
    const warm = this.marks.sample(at.xz.div(vec2(W, H)).add(0.5)).a.mul(smoothstep(3.4, 0.3, lift)).mul(normal.y.mul(0.3).add(0.7)).mul(select(aloft(at), 0, 1))
    const pools = vec3(0.62, 0.41, 0.21).mul(warm).mul(evening.oneMinus())
    // The place asked for lies before the surface, or the coarse light of the air would come out of the wall.
    return { sky, glow: b.rgb.div(share).mul(facing).mul(under_.mul(0.6).add(0.4)).add(pools).add(this.lamplight(at.xz, at.y.sub(this.street(at)).sub(normal.y.mul(1.6)).max(0), normal, at)), open }
  }

  /** The roofs once more for the processor, which wants to know what they hide. In strips: the whole picture is 86 MB. */
  async skyline(renderer: THREE.WebGPURenderer) {
    const out = new Skyline(W, H), deep = 200
    for (let from = 0; from < H; from += deep) out.lay((await renderer.readRenderTargetPixelsAsync(this.height, 0, from * RES, W * RES, deep * RES)) as Float32Array | Uint16Array, from, deep, RES)
    for (const [x, z] of roofed()) out.open(x, z)
    return out
  }

  /** Looks at the city from above. */
  survey(renderer: THREE.WebGPURenderer, scene: THREE.Scene, hide: THREE.Object3D[]) {
    const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 600)
    camera.position.set(0, 300, 0)
    camera.up.set(0, 0, -1)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    const plain = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide })
    plain.blending = THREE.NoBlending
    plain.outputNode = vec4(positionWorld.y, 0, 0, 1)
    const was = hide.map((o) => o.visible)
    hide.forEach((o) => (o.visible = false))
    // Where the street is open or a monument stands there is no ground of the city: the bare land lies below, or the hole would count as height nought.
    const land = new THREE.Mesh(bare(this.city.land))
    scene.add(land)
    const before = { background: scene.background, override: scene.overrideMaterial, tone: renderer.toneMapping }
    scene.background = null
    scene.overrideMaterial = plain
    renderer.toneMapping = THREE.NoToneMapping
    renderer.setRenderTarget(this.height)
    renderer.setClearColor(0x000000, 1)
    // Which roof is the higher one is only asked here: up to 82 MB that nobody needs afterwards.
    const depth = (this.height.depthTexture = new THREE.DepthTexture(W * RES, H * RES))
    renderer.render(scene, camera)
    depth.dispose()
    renderer.setRenderTarget(null)
    renderer.toneMapping = before.tone
    scene.overrideMaterial = before.override
    scene.background = before.background
    hide.forEach((o, i) => (o.visible = was[i]))
    scene.remove(land)
    forget(land.geometry)
  }

  /** What burns in the evening. anew: the light is worked out here, whatever lies ready. */
  begin(lamps: Lit, anew = false) {
    this.lamplit = { lamps: lamps.lamps }
    this.anew = anew
    this.lamps = new THREE.DataTexture(lamps.data, W / APART, (H / APART) * 2, THREE.RGBAFormat, THREE.HalfFloatType)
    this.lamps.minFilter = this.lamps.magFilter = THREE.LinearFilter
  }

  /** The light of the lamps goes to the graphics card when it is first wanted there. */
  private lighten() { if (!this.lamps.version) send(this.lamps) }

  /** Makes ready what an hour needs. to: where the sun stands in the afternoon. */
  async prepare(renderer: THREE.WebGPURenderer, hour: Hour, to: THREE.Vector3, progress: (share: number) => void = () => {}) {
    const { have } = this
    if (!have.has(hour)) {
      try {
        if (this.anew) throw new Error('asked for')
        if (import.meta.env.DEV && (await json<{ stamp: string }>('look/air.json')).stamp !== this.stamp(to)) throw new Error('the city or its lamps have changed, run node tools/light.mjs')
        const [sight, glow] = await Promise.all([have.has('sight') ? null : picture(file('sight')), picture(file(hour))])
        this.unfold(renderer, hour, glow, sight)
      } catch (error) {
        // On a ride this would halt the picture for seconds: then the hour rather stays as it is.
        if (have.has('sight')) throw error
        console.warn('The light is worked out anew:', error)
        await this.shadows(renderer, to)
        this.lighten()
        await this.volume(renderer, to, progress)
        have.add('afternoon').add('evening')
      }
      have.add('sight').add(hour)
    }
    if (hour === 'afternoon') await this.shadows(renderer, to)
  }
  /** Tells whether pictures of the light belong to this city. */
  stamp(to: THREE.Vector3) {
    const { blocks, roof } = this.city
    return stampOf(this.lamplit.lamps, to.toArray(), blocks, roof.pos, ...Object.values(MOODS).flatMap((m) => [m.sun, m.sky]))
  }
  /** From now on the light of this hour. */
  show(hour: Hour) {
    if (hour === 'evening') this.lighten()
    this.slot.value = hour === 'evening' ? this.lamps : this.shade.texture
    this.bounce.value = this.bounces[hour]
    unsettle()
  }

  /** Along the way to the sun: the highest roof line that stands before it. */
  private async shadows(renderer: THREE.WebGPURenderer, to: THREE.Vector3) {
    if (this.have.has('shade')) return
    this.have.add('shade')
    const top = this.height.texture
    const flat = Math.hypot(to.x, to.z), way = vec2(to.x / flat, to.z / flat), rise = to.y / flat
    const shadow = new THREE.NodeMaterial()
    shadow.fragmentNode = Fn(() => {
      const here = screenCoordinate.xy.toVar()
      const best = float(-100).toVar()
      const map = (p: Node) => p.div(RES).sub(vec2(W / 2, H / 2)), free = gap(map(here)).toVar()
      Loop({ start: int(1), end: int(270), type: 'int', condition: '<' }, ({ i }: any) => {
        // Finer near by; far enough for a tower under a low sun.
        const t = float(i).mul(0.5).add(float(i).mul(float(i)).mul(0.0021)).add(0.3)
        const q = ivec2(here.add(way.mul(t).mul(RES)))
        If(q.x.lessThan(0).or(q.y.lessThan(0)).or(q.x.greaterThanEqual(W * RES)).or(q.y.greaterThanEqual(H * RES)), () => { Break() })
        // Under an arcade the pavement sees the sun out between the pillars, if at all.
        const past = float(0).toVar()
        If(t.mul(rise).lessThan(free), () => { If(under(map(here.add(way.mul(t).mul(RES)))), () => { past.assign(1) }) })
        If(past.lessThan(0.5), () => { best.assign(max(best, textureLoad(top, q).r.sub(t.mul(rise)))) })
      })
      return vec4(best, 0, 0, 1)
    })()
    shadow.blending = THREE.NoBlending
    const quad = new THREE.QuadMesh(shadow), strips = 12
    this.shade.scissorTest = true
    for (let s = 0; s < strips; s++) {
      // Pictures of the ride may be drawn between two strips: each leaves everything as it was.
      const { toneMapping, autoClear } = renderer
      renderer.toneMapping = THREE.NoToneMapping
      renderer.autoClear = false
      this.shade.scissor.set(0, (s * H * RES) / strips, W * RES, (H * RES) / strips)
      renderer.setRenderTarget(this.shade)
      quad.render(renderer)
      renderer.setRenderTarget(null)
      renderer.autoClear = autoClear
      renderer.toneMapping = toneMapping
      await arrived(renderer)
    }
    this.shade.scissorTest = false
  }

  /** A spot of the air: its place on the map and height, how high the city stands anywhere, and what the spot counts for: nearly nothing inside houses. */
  private spot(ix: Node, iz: Node, layer: Node) {
    const top = this.height.texture
    const xz = vec2(float(ix).add(0.5).mul(4).sub(W / 2), float(iz).add(0.5).mul(4).sub(H / 2)).toVar()
    const share = float(layer).div(NY - 1)
    const y = this.ground(xz).add(0.4).add(share.mul(share).mul(REACH)).toVar()
    const cell = (p: Node) => ivec2(clamp(p.add(vec2(W / 2, H / 2)).mul(RES), vec2(0), vec2(W * RES - 1, H * RES - 1)))
    const tall = (p: Node) => textureLoad(top, cell(p)).r
    const w = select(airy(xz, y), 1, float(1).sub(step(y, tall(xz)))).add(0.0005).toVar()
    return { xz, y, tall, w }
  }

  /** Reads the light of an hour out of its picture, see air.ts. */
  private unfold(renderer: THREE.WebGPURenderer, hour: Hour, glow: ImageBitmap, sight: ImageBitmap | null) {
    const sheet = (image: ImageBitmap) => {
      const t = new THREE.Texture(image as any)
      t.minFilter = t.magFilter = THREE.NearestFilter
      t.generateMipmaps = t.flipY = false
      t.needsUpdate = true
      return t
    }
    const bright = sheet(glow), open = sight && sheet(sight), [low, high] = RANGE[hour]
    renderer.compute(Fn(() => {
      const ix = instanceIndex.mod(NX), iz = instanceIndex.div(NX).mod(NZ), layer = instanceIndex.div(NX * NZ)
      const { w } = this.spot(ix, iz, layer), at = ivec2(ix, iz.add(layer.mul(NZ))).toVar(), to = uvec3(ix, iz, layer)
      textureStore(this.bounces[hour], to, vec4(pow(vec3(high / low), textureLoad(bright, at).rgb).mul(low).mul(w), w)).toWriteOnly()
      if (!open) return
      const part = (k: number) => textureLoad(open, at.add(ivec2(k * NX, 0))).r
      textureStore(this.sight, to, vec4(part(0), vec3(part(1), part(2), part(3)).sub(0.5).mul(2 * DRAW)).mul(w)).toWriteOnly()
    })().compute(NX * NZ * NY))
    for (const t of [bright, open]) { t?.dispose(); (t?.image as ImageBitmap | undefined)?.close() }
  }

  /** Light in the air: rays from every point against the city's heights. round: another one sends them other ways. */
  private async volume(renderer: THREE.WebGPURenderer, to: THREE.Vector3, progress: (share: number) => void, round = 0) {
    const sun = vec3(to.x, to.y, to.z), shade = texture(this.shade.texture), lamps = texture(this.lamps), { afternoon, evening: dusk } = MOODS
    const level = uniform(0, 'uint'), from = uniform(0, 'uint'), PARTS = 3
    const RAYS = 56
    const fill = Fn(() => {
      const me = instanceIndex.add(from), ix = me.mod(NX), iz = me.div(NX)
      const { xz, y, tall, w } = this.spot(ix, iz, level)
      const open = vec4(0).toVar()
      const glow = vec3(0).toVar(), late = vec3(0).toVar()
      const turn = fract(sin(dot(xz, vec2(12.9898, 78.233)).add(float(level).mul(3.7))).mul(43758.5453)).add(round * 0.61803399).toVar()
      Loop(RAYS, ({ i }: any) => {
        const h = float(i).add((round * 0.7548777 + 0.5) % 1).div(RAYS).mul(2).sub(1).toVar()
        const a = float(i).mul(2.39996323).add(turn.mul(6.2832)).toVar()
        const r = sqrt(max(float(1).sub(h.mul(h)), 0))
        const d = vec3(cos(a).mul(r), h, sin(a).mul(r)).toVar()
        const t = float(0.7).toVar(), hit = float(0).toVar(), last = float(0).toVar()
        const q = vec3(0).toVar()
        Loop(26, () => {
          q.assign(vec3(xz.x, y, xz.y).add(d.mul(t)))
          If(tall(q.xz).greaterThan(q.y), () => { If(airy(q.xz, q.y).not(), () => { hit.assign(1); Break() }) })
          last.assign(t)
          t.assign(t.mul(1.17).add(0.35))
        })
        If(hit.lessThan(0.5), () => {
          open.addAssign(vec4(1, d))
        }).Else(() => {
          const p = vec3(xz.x, y, xz.y).add(d.mul(last)).toVar()
          const slope = vec2(tall(p.xz.sub(vec2(2, 0))).sub(tall(p.xz.add(vec2(2, 0)))), tall(p.xz.sub(vec2(0, 2))).sub(tall(p.xz.add(vec2(0, 2))))).toVar()
          // The pavement under an arcade is no wall, whatever stands over it.
          const upright = step(p.y.add(0.7), tall(q.xz)).mul(select(buried(q.xz, q.y), 0, 1)).toVar()
          const wall = normalize(vec3(slope.x, 0.001, slope.y))
          const n = mix(vec3(0, 1, 0), wall, upright)
          const lit = this.unshaded(shade, p.add(n.mul(0.6)), 0.8).mul(max(dot(n, sun), 0))
          const skin = select(steely(q.xz, q.y), vec3(0.3, 0.31, 0.32), mix(vec3(0.26, 0.25, 0.24), vec3(0.72, 0.53, 0.36), upright))
          glow.addAssign(skin.mul(vec3(...afternoon.sun).mul(lit.mul(SUN)).add(vec3(...afternoon.sky).mul(0.36))))
          late.addAssign(skin.mul(vec3(...dusk.sky).mul(0.36).add(this.fallen(lamps, p.xz.add(n.xz.mul(0.8)), p.y.sub(this.ground(p.xz)).max(0), n))))
        })
      })
      const cellAt = uvec3(ix, iz, level)
      textureStore(this.sight, cellAt, open.div(RAYS).mul(w)).toWriteOnly()
      textureStore(this.bounces.afternoon, cellAt, vec4(glow.div(RAYS).mul(w), w)).toWriteOnly()
      textureStore(this.bounces.evening, cellAt, vec4(late.div(RAYS).mul(w), w)).toWriteOnly()
    })().compute((NX * NZ) / PARTS)
    for (let l = 0; l < NY * PARTS; l++) {
      level.value = Math.floor(l / PARTS)
      from.value = ((l % PARTS) * NX * NZ) / PARTS
      renderer.compute(fill)
      progress((l + 1) / (NY * PARTS))
      await arrived(renderer)
    }
  }
}

/** The graphics card has done all it was told so far. One piece after the other: given all at once, it would halt the page and the whole desktop for seconds, or have no room for it. */
export const arrived = (renderer: THREE.WebGPURenderer) => (renderer.backend as any).device.queue.onSubmittedWorkDone() as Promise<void>

/** Strength of the sun over that of the sky, divided by pi as walls give light back in all directions. */
export const SUN = 9.4 / Math.PI

function store(type: THREE.TextureDataType) {
  const t = new (THREE as any).Storage3DTexture(NX, NZ, NY)
  t.format = THREE.RGBAFormat
  t.type = type
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping
  t.generateMipmaps = false
  return t as THREE.Texture
}
/** Before anything is known: full sun, no leaves, no lamps. */
function white() {
  const t = new THREE.DataTexture(new Uint8Array([255, 0, 0, 0]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType)
  t.needsUpdate = true
  return t
}
/** What marks.ts has painted, for `Bake.marks`. */
export function marksOf(data: Uint8Array<ArrayBuffer>) {
  const t = new THREE.DataTexture(data, W / APART, H / APART, THREE.RGBAFormat, THREE.UnsignedByteType)
  t.minFilter = t.magFilter = THREE.LinearFilter
  return send(t)
}
void [abs, floor, min, select]
