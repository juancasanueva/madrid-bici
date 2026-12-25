/** The one way everything in the city takes its light: sun with shadows, sky by openness, light from sunny walls. */
import * as THREE from 'three/webgpu'
import type { Bake } from '../light/bake'
import { HORIZON, type Look } from './surfaces'
import {
  Fn, float, vec2, vec3, vec4, cameraPosition, cameraViewMatrix, positionWorld, normalWorldGeometry, max, min, mix, clamp, pow, dot, normalize, reflect, exp, smoothstep, pmremTexture, saturate, type Node,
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
  at?: Node
}

export class Light {
  constructor(readonly bake: Bake, readonly look: Look) {}
  readonly far = new THREE.Color(0.62, 0.72, 0.86)

  /** What a mirror would show at this place: sky where it is open, sunny walls where it is not. */
  mirror(at: Node, normal: Node, rough: Node, around: { glow: Node; open: Node }) {
    const eye = normalize(at.sub(cameraPosition))
    const r = reflect(eye, normal).toVar()
    const open = around.open
    const seen = clamp(open.x.add(dot(open.yzw, r).mul(3)), 0, 1)
    const sky = pmremTexture(this.look.light, this.look.turn(r), rough).rgb.mul(vec3(1.4, 1.55, 1.95))
    const s = smoothstep(0.22, 0.62, seen).mul(smoothstep(-0.12, 0.06, r.y).mul(0.9).add(0.1))
    return mix(around.glow.mul(1.15), sky, s)
  }

  /** Haze in the distance, bluer up high and warmer towards the sun. */
  air(colour: Node, at: Node) {
    const way = at.sub(cameraPosition).toVar()
    const far = way.length()
    const thick = float(1).sub(exp(far.mul(-0.00016).mul(exp(max(at.y.add(cameraPosition.y).mul(0.5), 0).mul(-0.004)))))
    const warm = pow(saturate(dot(way.div(far), this.bake.sun)), 6).mul(0.5)
    return mix(colour, mix(HORIZON, vec3(1.7, 1.45, 1.15), warm), thick)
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
    m.receivedShadowNode = Fn(([near]: any) => min(near, bake.shaded(at.add(face.mul(0.7)))))
    m.emissiveNode = Fn(() => {
      const around = bake.around(at.add(face.mul(1.8)), normal)
      const diffuse = skin.albedo.mul(float(1).sub(metal)).mul(bake.skyColour.mul(around.sky).add(around.glow)).mul(crease)
      const facing = saturate(dot(normal, normalize(cameraPosition.sub(at))))
      const f0 = mix(vec3(shine), skin.albedo, metal)
      const edge = f0.add(max(vec3(float(1).sub(rough)), f0).sub(f0).mul(pow(float(1).sub(facing), 5)))
      const gloss = this.mirror(at, normal, rough, around).mul(edge).mul(mix(1, 0.45, rough.mul(float(1).sub(metal)))).mul(crease)
      return diffuse.add(gloss).add(skin.glow ?? vec3(0))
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
