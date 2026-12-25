/** The one way everything in the city takes its light: sun with shadows, sky by openness, light from sunny walls. */
import * as THREE from 'three/webgpu'
import { SUN, type Bake } from '../light/bake'
import { ember, evening, horizon, level } from '../light/hour'
import type { Look } from './surfaces'
import {
  Fn, If, Loop, shared, abs, floor, fract, sin, float, vec2, vec3, vec4, cameraPosition, cameraViewMatrix, positionWorld, normalWorldGeometry, max, min, mix, clamp, pow, dot, normalize, reflect, exp, smoothstep, pmremTexture, saturate, step, mrt, velocity, type Node,
} from './tsl'

export interface Skin {
  albedo: Node
  rough?: Node | number
  metal?: Node | number
  /** World normal, the mesh's own if left out. */
  normal?: Node
  /** World normal of the shape itself, where the mesh is placed by a shader. */
  face?: Node
  /** Shade in creases, 0 to 1. */
  crease?: Node | number
  /** Light of its own. */
  glow?: Node
  /** Strength of mirror-like reflection at right angles. */
  shine?: Node | number
  /** Has panes that show what stands opposite: costs two textures of the sixteen a material may use. */
  glass?: boolean
  /** A clear layer on top, smooth as a mirror: car paint, varnish, glazed tiles. 0 to 1. */
  coat?: Node | number
  /** Water on the ground, x how much of it, y how still it lies: 1 is a mirror, 2 open water with ripples. What it shows is put in by the picture, see mirrors.ts. */
  wet?: Node
  at?: Node
}

export class Light {
  constructor(readonly bake: Bake, readonly look: Look) {}
  /** Surfaces smoother than this show the houses opposite; 0 switches that off. */
  readonly sharp = shared(0.1)
  readonly far = new THREE.Color(0.62, 0.72, 0.86)

  /** What a mirror would show at this place: sky where it is open, sunny walls where it is not. */
  mirror(at: Node, normal: Node, rough: Node, around: { glow: Node; open: Node }, glass = false) {
    const eye = normalize(at.sub(cameraPosition))
    const r = reflect(eye, normal).toVar()
    const open = around.open
    const seen = clamp(open.x.add(dot(open.yzw, r).mul(3)), 0, 1)
    const sky = pmremTexture(this.look.light, this.look.turn(r), rough).rgb.mul(level)
    const s = smoothstep(0.22, 0.62, seen).mul(smoothstep(-0.12, 0.06, r.y).mul(0.9).add(0.1))
    const shown = mix(around.glow.mul(1.15), sky, s).toVar()
    // Glass is sharp enough to show the houses opposite against the sky, and the sun itself.
    if (glass) If(rough.lessThan(this.sharp), () => { shown.assign(this.opposite(at.add(normal.mul(0.9)), r, around.glow)) })
    return shown
  }

  /** Follows a ray over the roofs of the city: a house with its windows, the street, or the sky with its sun. */
  opposite(from: Node, r: Node, glow: Node, spark = true) {
    const { bake } = this
    const flatly = r.xz.length().max(0.05)
    const hit = float(0).toVar(), last = float(0).toVar(), p = vec3(0).toVar()
    for (const step_ of [3, 6, 10, 15, 22, 32, 45, 64, 90]) {
      If(hit.lessThan(0.5), () => {
        const t = float(step_).div(flatly)
        p.assign(from.add(r.mul(t)))
        If(p.y.lessThan(bake.top(p.xz)), () => { hit.assign(1) }).Else(() => { last.assign(t) })
      })
    }
    const colour = vec3(0).toVar()
    If(hit.greaterThan(0.5), () => {
      // Halving the last step puts the wall in its place.
      const lo = last.toVar(), hi = p.sub(from).length().toVar()
      Loop(7, () => {
        const m = lo.add(hi).mul(0.5).toVar(), q = from.add(r.mul(m)).toVar()
        If(q.y.lessThan(bake.roof(q.xz)), () => { hi.assign(m) }).Else(() => { lo.assign(m) })
      })
      // What only a corner of the coarse picture of the roofs stood for is sky.
      const end = from.add(r.mul(hi)).toVar()
      If(end.y.greaterThan(bake.roof(end.xz)), () => { hit.assign(0) })
      p.assign(from.add(r.mul(lo)))
    })
    If(hit.greaterThan(0.5), () => {
      const wall = normalize(vec3(r.x.negate(), 0.12, r.z.negate())), lit = bake.sunlit(p, 1).mul(saturate(dot(wall, bake.sun).mul(1.2)))
      const up = p.y.sub(bake.ground(p.xz)), house = fract(sin(dot(floor(p.xz.div(17)), vec2(12.99, 78.2))).mul(4375.5))
      const tone = mix(vec3(0.5, 0.4, 0.3), vec3(0.62, 0.55, 0.45), house)
      // Along fixed lines of the map: measured across the ray it would flicker, the numbers being hundreds of metres.
      const along = dot(p.xz, vec2(0.78, 0.62))
      const hole = smoothstep(0.3, 0.24, abs(fract(along.div(2.9)).sub(0.5))).mul(smoothstep(0.42, 0.36, abs(fract(up.div(3.4)).sub(0.5)))).mul(smoothstep(0.5, 1.5, up))
      // Panes give back some sky, or a blind is down; a line of shade under every floor.
      const own = fract(sin(dot(floor(vec2(along.div(2.9), up.div(3.4))), vec2(41.3, 28.1))).mul(2673.7))
      const pane = mix(vec3(0.075, 0.095, 0.125), vec3(0.5, 0.47, 0.42), smoothstep(0.68, 0.7, own).mul(smoothstep(0.3, 0.34, fract(up.div(3.4)))))
      const band = smoothstep(0.05, 0.02, abs(fract(up.div(3.4)).sub(0.03)))
      const face = mix(tone.mul(float(1).sub(band.mul(0.35))), pane, hole).mul(smoothstep(0, 1.2, up).mul(0.5).add(0.5))
      colour.assign(face.mul(bake.sunColour.mul(lit.mul(SUN)).add(bake.skyColour.mul(0.34)).add(glow.mul(0.8)).add(bake.lamplight(p.xz.add(wall.xz.mul(1.5)), up, wall))))
      // Lamps behind every other pane, and the shops below.
      const home = step(0.52, fract(own.mul(37.7))).mul(fract(own.mul(91.3)).mul(0.6).add(0.3)), shop = smoothstep(3.1, 2.8, up).mul(smoothstep(0.35, 0.6, up)).mul(step(0.3, house))
      colour.addAssign(vec3(1, 0.68, 0.36).mul(max(hole.mul(home), shop.mul(0.55))).mul(evening))
    }).Else(() => {
      colour.assign(this.look.skyAt(vec3(r.x, abs(r.y).max(0.02), r.z)))
      if (spark) {
        const c = saturate(dot(r, bake.sun)).toVar()
        colour.addAssign(bake.sunColour.mul(pow(c, 1400).mul(150).add(pow(c, 60).mul(1.2))).mul(bake.sunlit(from, 0.5)))
      }
    })
    return colour
  }

  /** Haze in the distance, bluer up high and warmer towards the sun. */
  air(colour: Node, at: Node) {
    const way = at.sub(cameraPosition).toVar()
    const far = way.length()
    const thick = float(1).sub(exp(far.mul(-0.00011).mul(exp(max(at.y.add(cameraPosition.y).mul(0.5), 0).mul(-0.004)))))
    const warm = pow(saturate(dot(way.div(far), this.bake.sun)), 6).mul(0.3)
    return mix(colour, mix(horizon, ember, warm), thick)
  }

  dress<M extends THREE.MeshStandardNodeMaterial>(material: M, skin: Skin): M {
    const at = skin.at ?? positionWorld
    const face = skin.face ?? normalWorldGeometry
    const normal = skin.normal ?? normalize(face)
    const rough = float(skin.rough ?? 0.85), metal = float(skin.metal ?? 0), crease = float(skin.crease ?? 1), shine = float(skin.shine ?? 0.04)
    const m = material as any
    m.colorNode = vec4(skin.albedo, 1)
    m.roughnessNode = clamp(rough, 0.06, 1)
    m.metalnessNode = metal
    m.normalNode = normal.transformDirection(cameraViewMatrix)
    m.envMapIntensity = 0
    const bake = this.bake
    // How much of the light the water throws back: little from above, most of it far ahead.
    const film = skin.wet && skin.wet.x.mul(pow(float(1).sub(saturate(dot(normal, normalize(cameraPosition.sub(at))))), 5).mul(0.98).add(0.02)).mul(min(skin.wet.y, 1).mul(0.45).add(0.55)).toVar()
    if (film) m.mrtNode = mrt({ velocity: vec4(velocity.xy, film, skin.wet.y) })
    m.receivedShadowNode = Fn(([near]: any) => min(near, bake.shaded(at.add(face.mul(0.7)))))
    m.emissiveNode = Fn(() => {
      const around = bake.around(at.add(face.mul(1.8)), normal)
      const diffuse = skin.albedo.mul(float(1).sub(metal)).mul(bake.skyColour.mul(around.sky).add(around.glow)).mul(crease)
      const facing = saturate(dot(normal, normalize(cameraPosition.sub(at))))
      const f0 = mix(vec3(shine), skin.albedo, metal)
      const edge = f0.add(max(vec3(float(1).sub(rough)), f0).sub(f0).mul(pow(float(1).sub(facing), 5)))
      const coated = skin.coat !== undefined
      const gloss = this.mirror(at, normal, rough, around, skin.glass && !coated).mul(edge).mul(mix(1, 0.45, rough.mul(float(1).sub(metal)))).mul(crease)
      if (skin.wet) return diffuse.add(gloss.mul(float(1).sub(saturate(skin.wet.x.mul(1.5))))).mul(float(1).sub(film!)).add(skin.glow ?? vec3(0))
      const own = diffuse.add(gloss)
      if (!coated) return own.add(skin.glow ?? vec3(0))
      // The clear layer lies on the shape itself, whatever is rough beneath it, and takes its share of the light first.
      const clear = float(skin.coat).mul(pow(float(1).sub(saturate(dot(normalize(face), normalize(cameraPosition.sub(at))))), 5).mul(0.95).add(0.05)).toVar()
      return own.mul(float(1).sub(clear)).add(this.mirror(at, normalize(face), float(0.04), around, skin.glass).mul(clear).mul(crease)).add(skin.glow ?? vec3(0))
    })()
    const light = this
    m.outputNode = Fn(() => {
      const c = (THREE as any).TSL.output
      return vec4(light.air(c.rgb, positionWorld), c.a)
    })()
    return material
  }
}
void vec2
