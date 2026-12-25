/** From the rendered scene to the picture: shade in corners, lit haze, a steady and sharp image, the eye's adaption, film. */
import * as THREE from 'three/webgpu'
import { ao } from 'three/addons/tsl/display/GTAONode.js'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { fine, type Step } from './ease'
import type { Bake } from '../light/bake'
import { Steady } from './steady'
import {
  Fn, If, Loop, abs, clamp, dot, exp, float, fract, instanceIndex, interleavedGradientNoise, log2, luminance, max, min, mix, mod, mrt, output, pass, pow, renderOutput, rtt, screenCoordinate, screenUV, sin, smoothstep,
  storage, texture, time, uint, uniform, vec2, vec3, vec4, velocity, type Node,
} from './tsl'

/** Brightness is squeezed while pictures are blended over time, so that a glint does not drag a trail or flicker. */
const ROOM = 5
const squeeze = (c: Node): Node => c.div(max(c.r, max(c.g, c.b)).div(ROOM).add(1))
const release = (c: Node): Node => c.div(max(float(1).sub(max(c.r, max(c.g, c.b)).div(ROOM)), 0.03))

const size = new THREE.Vector2()

export class Post {
  readonly pipeline: any
  readonly speed = uniform(0)
  readonly dark = uniform(0)
  /** Strength of the shafts of light in the haze. */
  readonly haze = uniform(1)
  private readonly scene: any
  private readonly unproject = uniform(new THREE.Matrix4())
  private readonly place = uniform(new THREE.Matrix4())
  private readonly eye = uniform(new THREE.Vector3())
  private readonly turnSun = uniform(new THREE.Matrix4())
  private readonly tick = uniform(0)
  private readonly pace = uniform(1)
  private readonly gain = new THREE.StorageBufferAttribute(new Float32Array([1]), 1)
  private readonly sharp: any
  private readonly blank = new THREE.DepthTexture(1, 1)
  private readonly meter: any
  private readonly hollows = uniform(1)
  private readonly shafts = uniform(1)
  private readonly parts: { lit: any; net: any; hollow: any }
  private step: Step
  private frames = 0

  constructor(private readonly renderer: THREE.WebGPURenderer, scene: THREE.Scene, private readonly camera: THREE.PerspectiveCamera, private readonly bake: Bake, private readonly sun: THREE.DirectionalLight, step: Step) {
    const Pipeline = (THREE as any).RenderPipeline ?? (THREE as any).PostProcessing
    this.pipeline = new Pipeline(renderer)
    this.pipeline.outputColorTransform = false
    this.scene = pass(scene, camera, { samples: 0 })
    // Halos add their light and leave the motion of what is behind them; without this they would wipe it out.
    this.scene.setMRT(mrt({ output, velocity }).setBlendMode('velocity', new (THREE as any).BlendMode(THREE.MaterialBlending)))
    this.blank.compareFunction = THREE.LessEqualCompare
    this.sharp = texture(this.blank as any)

    // The eye: how bright the middle of the view is, followed slowly and only part of the way.
    const seen = texture(this.scene.renderTarget.texture), kept = storage(this.gain, 'float', 1)
    this.meter = Fn(() => {
      const sum = float(0).toVar(), weight = float(0).toVar()
      Loop({ start: uint(0), end: uint(160), type: 'uint', condition: '<' }, ({ i }: any) => {
        const at = vec2(float(mod(i, 16)).add(0.5).div(16), float(i.div(16)).add(0.5).div(10)).toVar()
        // The sky and one's own hands count little.
        const w = smoothstep(0.02, 0.4, at.y).mul(smoothstep(1.05, 0.7, at.y)).mul(float(1.15).sub(abs(at.x.sub(0.5))))
        const c = luminance(seen.sample(at).level(0).rgb)
        sum.addAssign(log2(clamp(c, 0.02, 3)).mul(w))
        weight.addAssign(w)
      })
      const mean = pow(2, sum.div(weight))
      const want = clamp(pow(float(0.27).div(mean), 0.62), 0.6, 2.1)
      kept.element(instanceIndex).assign(mix(kept.element(instanceIndex), want, this.pace))
    })().compute(1)
    this.step = step
    this.parts = this.build()
    this.ease(step)
  }

  /** Spends as much on the picture as the step allows. The shaders stay as they are: making them anew would halt the ride for seconds. */
  ease(step: Step) {
    const { net, hollow } = this.parts
    this.step = step
    this.fit()
    net.autoUpdate = step.shafts
    hollow.updateBeforeType = step.hollows ? THREE.NodeUpdateType.FRAME : THREE.NodeUpdateType.NONE
    this.shafts.value = step.shafts ? 1 : 0
    this.hollows.value = step.hollows ? 1 : 0
  }

  /** To be told when the window has another size. */
  fit() {
    const { x, y } = this.renderer.getDrawingBufferSize(size), scale = fine(this.step, x, y), { lit, net } = this.parts
    this.scene.setResolutionScale(scale)
    lit.setResolutionScale(scale)
    net.setResolutionScale(scale * 0.36)
  }

  /** Puts the picture together. */
  private build() {
    const colour = this.scene.getTextureNode('output'), depth = this.scene.getTextureNode('depth'), moved = this.scene.getTextureNode('velocity')
    const hollow = (ao as any)(depth, null, this.camera)
    hollow.resolutionScale = 0.5
    hollow.radius.value = 1.1
    hollow.thickness.value = 1
    hollow.scale.value = 1.25
    hollow.samples.value = 8
    hollow.useTemporalFiltering = true
    const shade = hollow.getTextureNode().r
    const net = rtt(this.beams(depth), null, null, { depthBuffer: false })
    // Of the scene's own size: the blending over time looks up depth and motion by its points.
    const lit = rtt(Fn(() => {
      const c = colour.rgb.toVar()
      // Creases darken what the sky lights, hardly what the sun lights.
      c.mulAssign(mix(1, mix(shade, 1, smoothstep(0.5, 2.2, luminance(c)).mul(0.7)), this.hollows))
      return vec4(squeeze(min(c.add(net.sample(screenUV).rgb.mul(this.shafts)), 60)), 1)
    })(), null, null, { depthBuffer: false })
    const steady = new (Steady as any)(lit, depth, moved, this.camera)
    // Told as a share of the farthest distance: about a third of a metre, or walkers leave ghosts on the wall behind them.
    steady.depthThreshold = 0.35 / this.camera.far
    steady.edgeDepthDiff = 0.7 / this.camera.far
    steady.currentFrameWeight = 0.045
    const glow = (bloom as any)(steady, 0.16, 0.62, 1.55)
    const gain = storage(this.gain, 'float', 1).toReadOnly()
    const point = vec2(1).div(vec2(steady.getTextureNode().size()))
    this.pipeline.outputNode = Fn(() => {
      const from = screenUV.sub(0.5).toVar()
      const image = steady.getTextureNode()
      const at = (x: number, y: number) => image.sample(screenUV.add(point.mul(vec2(x, y)))).rgb
      const middle = image.sample(screenUV).rgb.toVar()
      const n = at(0, -1).toVar(), s = at(0, 1).toVar(), e = at(1, 0).toVar(), w = at(-1, 0).toVar()
      const low = min(middle, min(min(n, s), min(e, w))), high = max(middle, max(max(n, s), max(e, w)))
      // Crisp again after the blending, never beyond what lies around.
      const c = clamp(middle.add(middle.mul(4).sub(n).sub(s).sub(e).sub(w).mul(0.17)), low, high).toVar()
      // The edges of the view run past when riding fast.
      const pull = this.speed.mul(dot(from, from)).mul(0.05).toVar()
      If(pull.greaterThan(0.0012), () => {
        c.assign(0)
        Loop(6, ({ i }: any) => { c.addAssign(image.sample(screenUV.sub(from.mul(pull).mul(float(i).sub(2.5).div(2.5)))).rgb) })
        c.divAssign(6)
      })
      c.assign(release(c))
      c.addAssign(glow.rgb)
      c.mulAssign(gain.element(0))
      c.mulAssign(float(1).sub(dot(from, from).mul(0.42)))
      const shown = clamp(renderOutput(vec4(max(c, 0), 1)).rgb, 0, 1).toVar()
      // Film: a little more contrast about the middle, fuller colour, warm lights over neutral shade.
      // Bright walls keep their grain: the curve is let go of towards white.
      shown.assign(mix(shown, smoothstep(0, 1, shown), smoothstep(1.02, 0.5, shown).mul(0.6)))
      const grey = luminance(shown)
      shown.assign(mix(vec3(grey), shown, 1.24))
      shown.mulAssign(mix(vec3(1.0, 0.995, 1.012), vec3(1.022, 1.0, 0.965), smoothstep(0.15, 0.75, grey)))
      const grain = fract(sin(dot(screenUV.add(fract(time)), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5)
      shown.addAssign(grain.mul(0.014))
      return vec4(clamp(shown.mul(float(1).sub(this.dark)), 0, 1), 1)
    })()
    return { lit, net, hollow }
  }

  /** Haze lit by the sun: along each line of sight, how much of the air stands in the sun. */
  private beams(depth: Node): Node {
    const { bake } = this
    return Fn(() => {
      const uv = screenUV
      const d = depth.sample(uv).r
      const clip = vec4(uv.x.mul(2).sub(1), float(1).sub(uv.y).mul(2).sub(1), d, 1)
      const view = this.unproject.mul(clip).toVar()
      const far = this.place.mul(vec4(view.xyz.div(view.w), 1)).xyz
      const way = far.sub(this.eye).toVar()
      const long = way.length().toVar()
      way.divAssign(long)
      const reach = min(long, 130).toVar()
      const STEPS = 12
      const jitter = fract(interleavedGradientNoise(screenCoordinate.xy).add(this.tick.mul(0.61803399)))
      const sum = float(0).toVar(), last = float(0).toVar()
      Loop(STEPS, ({ i }: any) => {
        const share = float(i).add(jitter).div(STEPS)
        const t = reach.mul(pow(share, 1.5)).toVar()
        const p = this.eye.add(way.mul(t)).toVar()
        const high = p.y.sub(bake.ground(p.xz)).toVar()
        const spot = this.turnSun.mul(vec4(p, 1)).xyz
        const inside = max(abs(spot.x.sub(0.5)), abs(spot.y.sub(0.5))).lessThan(0.49)
        const near = this.sharp.sample(vec2(spot.x, float(1).sub(spot.y))).compare(spot.z).r
        // Beyond the sharp shadows the crowns' shade on the ground is followed up towards the sun.
        const foot = p.xz.sub(bake.sun.xz.div(bake.sun.y).mul(high))
        const crowns = mix(1, bake.marks.sample(bake.spread(foot)).r, smoothstep(10, 5, high))
        const lit = bake.sunlit(p, 0.8).mul(inside.select(near, crowns))
        sum.addAssign(lit.mul(t.sub(last)).mul(exp(max(high, 0).mul(-0.035))))
        last.assign(t)
      })
      // Mostly forward: strong towards the sun, faint away from it.
      const c = dot(way, bake.sun)
      const phase = float(0.055).add(float(0.115).div(pow(float(1.36).sub(c.mul(1.2)), 1.5)))
      return vec4(vec3(1.0, 0.8, 0.55).mul(sum.mul(phase).mul(0.0014).mul(this.haze)), 1)
    })()
  }

  /** Makes every shader before the ride begins, also for what is not in view yet: made on the way each would halt it. */
  async warm() {
    const culled: THREE.Object3D[] = []
    this.scene.scene.traverse((o: THREE.Object3D) => { if (o.frustumCulled) { o.frustumCulled = false; culled.push(o) } })
    await this.scene.compileAsync(this.renderer)
    for (const o of culled) o.frustumCulled = true
    this.render()
    await (this.renderer.backend as any).device.queue.onSubmittedWorkDone()
  }

  render() {
    const { camera } = this
    this.unproject.value.copy(camera.projectionMatrixInverse)
    this.place.value.copy(camera.matrixWorld)
    this.eye.value.setFromMatrixPosition(camera.matrixWorld)
    const shadow = this.sun.shadow
    this.turnSun.value.copy(shadow.matrix)
    this.sharp.value = shadow.map?.depthTexture ?? this.blank
    this.tick.value = (this.tick.value + 1) % 64
    this.pipeline.render()
    // At once for the first pictures, then at the pace of an eye.
    this.pace.value = this.frames++ < 12 ? 1 : 0.02
    if (this.frames > 3) this.renderer.compute(this.meter)
  }
}
