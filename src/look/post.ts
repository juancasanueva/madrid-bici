import * as THREE from 'three/webgpu'
import { taau } from 'three/addons/tsl/display/TAAUNode.js'
import { ao } from 'three/addons/tsl/display/GTAONode.js'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { Fn, float, vec2, vec3, vec4, pass, mrt, output, velocity, screenUV, mix, smoothstep, luminance, uniform, fract, sin, dot, time, renderOutput, clamp, max, Loop, type Node, pow } from './tsl'

export class Post {
  readonly pipeline: any
  readonly speed = uniform(0)
  readonly dark = uniform(0)
  private readonly scene: any

  constructor(renderer: THREE.WebGPURenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, scale: number, fine: boolean) {
    const Pipeline = (THREE as any).RenderPipeline ?? (THREE as any).PostProcessing
    this.pipeline = new Pipeline(renderer)
    const picture = pass(scene, camera, { samples: 0 })
    this.scene = picture
    picture.setMRT(mrt({ output, velocity }))
    picture.setResolutionScale(scale)
    const colour = picture.getTextureNode('output')
    const depth = picture.getTextureNode('depth')
    const moved = picture.getTextureNode('velocity')
    let lit: Node = colour
    if (fine) {
      const hollow = (ao as any)(depth, null, camera)
      hollow.resolutionScale = 0.5
      hollow.radius.value = 0.9
      hollow.thickness.value = 1
      hollow.samples.value = 10
      const shade = hollow.getTextureNode().r
      // Creases darken what the sky lights, hardly what the sun lights.
      lit = vec4(colour.rgb.mul(mix(shade, 1, smoothstep(0.35, 1.6, luminance(colour.rgb)).mul(0.75))), colour.a)
    }
    const steady: Node = (taau as any)(lit, depth, moved, camera)
    const glow = (bloom as any)(steady, 0.12, 0.5, 2.6)
    this.pipeline.outputColorTransform = false
    this.pipeline.outputNode = Fn(() => {
      const from = screenUV.sub(0.5).toVar()
      const c = vec3(0).toVar()
      // The edges of the view run past when riding fast.
      const pull = this.speed.mul(dot(from, from)).mul(0.055)
      Loop(5, ({ i }: any) => {
        c.addAssign(steady.sample(screenUV.sub(from.mul(pull).mul(float(i).sub(2).div(2)))).rgb)
      })
      c.divAssign(5)
      c.addAssign(glow.rgb)
      const fade = float(1).sub(dot(from, from).mul(0.62))
      c.mulAssign(fade)
      const shown = clamp(renderOutput(vec4(max(c, 0), 1)).rgb, 0, 1).toVar()
      // Film: deeper shade, fuller colour.
      shown.assign(mix(shown, smoothstep(0, 1, shown), 0.62))
      const grey = luminance(shown)
      shown.assign(mix(vec3(grey), shown, 1.2))
      const grain = fract(sin(dot(screenUV.add(fract(time)), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5)
      shown.addAssign(grain.mul(0.012))
      return vec4(clamp(shown.mul(float(1).sub(this.dark)), 0, 1), 1)
    })()
  }
  resolution(scale: number) { this.scene.setResolutionScale(scale) }
  render() { this.pipeline.render() }
}
void [vec2, pow]
