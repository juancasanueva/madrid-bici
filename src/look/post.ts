/** From the rendered scene to the picture: shade in corners, lit haze, a steady and sharp image, the eye's adaption, film. */
import * as THREE from 'three/webgpu'
import { ao } from 'three/addons/tsl/display/GTAONode.js'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { dark, evening } from '../light/hour'
import { fine, type Step } from './ease'
import type { Light } from './lit'
import { mirrors } from './mirrors'
import { Steady } from './steady'
import {
  Fn, If, Loop, abs, clamp, dot, exp, float, fract, instanceIndex, interleavedGradientNoise, log2, luminance, max, min, mix, mod, mrt, output, pass, pow, rtt, screenCoordinate, screenUV, sin, smoothstep, step,
  storage, texture, time, uint, uniform, vec2, vec3, vec4, velocity, type Node,
} from './tsl'

/** Brightness is squeezed while pictures are blended over time, so that a glint does not drag a trail or flicker. */
const ROOM = 5
const squeeze = (c: Node): Node => c.div(max(c.r, max(c.g, c.b)).div(ROOM).add(1))
const release = (c: Node): Node => c.div(max(float(1).sub(max(c.r, max(c.g, c.b)).div(ROOM)), 0.03))

/** Film as in the cinema (the ACES curve as fitted by Stephen Hill): deep shade, full colour, lights that roll off softly. */
const film = (c: Node): Node => {
  const row = (v: Node, m: number[][]) => vec3(dot(v, vec3(...(m[0] as [number, number, number]))), dot(v, vec3(...(m[1] as [number, number, number]))), dot(v, vec3(...(m[2] as [number, number, number]))))
  const a = row(c, [[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]]).toVar()
  const b = a.mul(a.add(0.0245786)).sub(0.000090537).div(a.mul(a.mul(0.983729).add(0.432951)).add(0.238081))
  return clamp(row(b, [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]]), 0, 1)
}

const size = new THREE.Vector2()

export class Post {
  readonly pipeline: any
  readonly speed = uniform(0)
  /** Strength of the shafts of light in the haze. */
  readonly haze = uniform(1)
  private readonly scene: any
  private readonly unproject = uniform(new THREE.Matrix4())
  private readonly place = uniform(new THREE.Matrix4())
  private readonly project = uniform(new THREE.Matrix4())
  private readonly lens = uniform(new THREE.Vector2())
  private readonly eye = uniform(new THREE.Vector3())
  private readonly turnSun = uniform(new THREE.Matrix4())
  private readonly tick = uniform(0)
  /** How the picture is developed: exposure, share of the local exposure, fullness of colour, blur by motion. */
  readonly grade = uniform(new THREE.Vector4(1, 0.34, 1.06, 0.65))
  private readonly pace = uniform(1)
  private readonly gain = new THREE.StorageBufferAttribute(new Float32Array([1]), 1)
  private readonly sharp: any
  private readonly blank = new THREE.DepthTexture(1, 1)
  private readonly meter: any
  private readonly hollows = uniform(1)
  private readonly shafts = uniform(1)
  private readonly mirrored = uniform(1)
  private readonly parts: { lit: any; net: any; hollow: any; wet: any }
  private step: Step
  private frames = 0

  constructor(private readonly renderer: THREE.WebGPURenderer, scene: THREE.Scene, private readonly camera: THREE.PerspectiveCamera, private readonly light: Light, private readonly sun: THREE.DirectionalLight, step: Step) {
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
    this.mirrored.value = step.mirrors ? 1 : 0
    this.hollows.value = step.hollows ? 1 : 0
  }

  /** Lets the eye get used to another light at once. */
  blink() { this.frames = 0 }

  /** To be told when the window has another size. */
  fit() {
    const { x, y } = this.renderer.getDrawingBufferSize(size), scale = fine(this.step, x, y), { lit, net, wet, hollow } = this.parts
    this.scene.setResolutionScale(scale)
    lit.setResolutionScale(scale)
    net.setResolutionScale(scale * 0.36)
    hollow.resolutionScale = scale * 0.5
    wet.setResolutionScale(scale * (this.step.mirrors ? 0.6 : 0.3))
  }

  /** Puts the picture together. */
  private build() {
    const colour = this.scene.getTextureNode('output'), depth = this.scene.getTextureNode('depth'), moved = this.scene.getTextureNode('velocity')
    const hollow = (ao as any)(depth, null, this.camera)
    hollow.radius.value = 1.1
    hollow.thickness.value = 1
    hollow.scale.value = 1.25
    hollow.samples.value = 8
    hollow.useTemporalFiltering = true
    const shade = hollow.getTextureNode().r
    const net = rtt(this.beams(depth), null, null, { depthBuffer: false })
    const wet = rtt(mirrors(this.light, { colour, depth, moved, unproject: this.unproject, place: this.place, project: this.project, lens: this.lens, eye: this.eye, tick: this.tick, near: this.mirrored }), null, null, { depthBuffer: false })
    // Of the scene's own size: the blending over time looks up depth and motion by its points.
    const lit = rtt(Fn(() => {
      const c = colour.rgb.toVar()
      // Creases darken what the sky lights, hardly what the sun lights.
      c.mulAssign(mix(1, mix(shade, 1, smoothstep(0.5, 2.2, luminance(c)).mul(0.7)), this.hollows))
      const film = moved.sample(screenUV).z.toVar()
      If(film.greaterThan(0.004), () => {
        const shown = wet.sample(screenUV).toVar()
        c.addAssign(shown.rgb.div(max(shown.a, 0.05)).mul(film).mul(mix(1, shade, this.hollows.mul(0.6))))
      })
      return vec4(squeeze(min(c.add(net.sample(screenUV).rgb.mul(this.shafts)), 60)), 1)
    })(), null, null, { depthBuffer: false })
    const steady = new (Steady as any)(lit, depth, moved, this.camera)
    // Told as a share of the farthest distance: about a third of a metre, or walkers leave ghosts on the wall behind them.
    steady.depthThreshold = 0.35 / this.camera.far
    steady.edgeDepthDiff = 0.7 / this.camera.far
    steady.currentFrameWeight = 0.045
    const glow = (bloom as any)(steady, 0.13, 0.7, 1.2)
    const gain = storage(this.gain, 'float', 1).toReadOnly()
    const point = vec2(1).div(vec2(steady.getTextureNode().size()))
    // How bright each part of the view is, very soft: the eye opens for a dark street under a bright sky.
    const part = (from: Node, step_: Node, first: boolean) => rtt(Fn(() => {
      const sum = float(0).toVar(), all = float(0).toVar()
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
        const w = Math.exp(-(x * x + y * y) / 4), c = from.sample(screenUV.add(vec2(x, y).mul(step_)))
        sum.addAssign((first ? log2(clamp(luminance(release(c.rgb)), 0.015, 6)) : c.r).mul(w)); all.addAssign(w)
      }
      return vec4(sum.div(all), 0, 0, 1)
    })(), null, null, { depthBuffer: false })
    const wide = part(steady.getTextureNode(), vec2(0.008, 0.014), true), soft = part(wide, vec2(0.036, 0.06), false)
    wide.setResolutionScale(0.05); soft.setResolutionScale(0.03)
    this.pipeline.outputNode = Fn(() => {
      const from = screenUV.sub(0.5).toVar()
      const image = steady.getTextureNode()
      const at = (x: number, y: number) => image.sample(screenUV.add(point.mul(vec2(x, y)))).rgb
      const middle = image.sample(screenUV).rgb.toVar()
      const n = at(0, -1).toVar(), s = at(0, 1).toVar(), e = at(1, 0).toVar(), w = at(-1, 0).toVar()
      const low = min(middle, min(min(n, s), min(e, w))), high = max(middle, max(max(n, s), max(e, w)))
      // Crisp again after the blending, never beyond what lies around.
      const c = clamp(middle.add(middle.mul(4).sub(n).sub(s).sub(e).sub(w).mul(0.17)), low, high).toVar()
      // What moves in the view runs a little, as on film; the bicycle and one's hands move along and stay sharp.
      const run = moved.sample(screenUV).xy.mul(vec2(0.5, -0.5)).mul(this.grade.w).toVar(), long = run.length().toVar()
      run.mulAssign(min(float(0.03).div(max(long, 1e-5)), 1))
      If(long.greaterThan(0.0012), () => {
        const sum = c.toVar(), all = float(1).toVar(), jitter = interleavedGradientNoise(screenCoordinate.xy).toVar()
        Loop(7, ({ i }: any) => {
          const spot = screenUV.add(run.mul(float(i).add(jitter).div(7).sub(0.5))).toVar()
          const w_ = smoothstep(0.15, 0.6, moved.sample(spot).xy.length().mul(0.5).mul(this.grade.w).div(long))
          sum.addAssign(image.sample(spot).rgb.mul(w_)); all.addAssign(w_)
        })
        c.assign(sum.div(all))
      })
      c.assign(release(c))
      c.addAssign(glow.rgb)
      const here = soft.sample(screenUV).r, eye = gain.element(0)
      // Around the middle grey of the whole view, part of the way only: day stays day and shade stays shade.
      c.mulAssign(eye.mul(this.grade.x).mul(pow(2, clamp(log2(float(0.3).div(eye)).sub(here).mul(this.grade.y), -0.9, 0.9))))
      c.mulAssign(float(1).sub(dot(from, from).mul(0.45)))
      const shown = film(max(c, 0)).toVar(), grey = luminance(shown).toVar()
      shown.assign(max(mix(vec3(grey), shown, this.grade.z), 0))
      // Cool shade against warm lights.
      shown.mulAssign(mix(vec3(0.97, 1.0, 1.05), vec3(1.02, 1.0, 0.975), smoothstep(0.02, 0.45, grey)))
      shown.assign(mix(shown.mul(12.92), pow(max(shown, 0.0031308), vec3(1 / 2.4)).mul(1.055).sub(0.055), step(0.0031308, shown)))
      const grain = fract(sin(dot(screenUV.add(fract(time)), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5)
      shown.addAssign(grain.mul(0.013))
      return vec4(clamp(shown.mul(float(1).sub(dark)), 0, 1), 1)
    })()
    return { lit, net, hollow, wet }
  }

  /** Haze lit by the sun, or by the lamps: along each line of sight, how much light the air gets. */
  private beams(depth: Node): Node {
    const { bake } = this.light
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
      const sum = float(0).toVar(), last = float(0).toVar(), lamps = vec3(0).toVar()
      Loop(STEPS, ({ i }: any) => {
        const share = float(i).add(jitter).div(STEPS)
        const t = reach.mul(pow(share, 1.5)).toVar()
        const p = this.eye.add(way.mul(t)).toVar()
        const high = p.y.sub(bake.ground(p.xz)).toVar()
        If(evening.greaterThan(0.5), () => {
          lamps.addAssign(bake.misty(p.xz, max(high, 0)).mul(t.sub(last)).mul(smoothstep(-0.5, 0.5, high)))
        })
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
      return vec4(vec3(1.0, 0.8, 0.55).mul(sum.mul(phase).mul(0.0014)).add(lamps.mul(0.0022)).mul(this.haze), 1)
    })()
  }

  /** Makes every shader before the ride begins, also for what is not in view yet: made on the way each would halt it. Pictures may still be on their way. */
  async compile() {
    const culled: THREE.Object3D[] = []
    this.scene.scene.traverse((o: THREE.Object3D) => { if (o.frustumCulled) { o.frustumCulled = false; culled.push(o) } })
    await this.scene.compileAsync(this.renderer)
    for (const o of culled) o.frustumCulled = true
  }
  /** The first picture, and with it all that is made only while one is drawn. */
  async warm() {
    this.render()
    await (this.renderer.backend as any).device.queue.onSubmittedWorkDone()
  }

  render() {
    const { camera } = this
    this.unproject.value.copy(camera.projectionMatrixInverse)
    this.place.value.copy(camera.matrixWorld)
    this.project.value.copy(camera.projectionMatrix)
    this.lens.value.set(camera.projectionMatrix.elements[10], -camera.projectionMatrix.elements[14])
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
