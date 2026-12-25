/**
 * Blends many pictures into one, each drawn a hair aside, and so brings a coarse picture up to the size of the window.
 * The frame round it is three's TAAU node (MIT licence); how old and new are blended is made for riding: what is kept
 * from before stays crisp however long it moves, and is believed without a check only where nothing moves.
 */
import TAAUNode from 'three/addons/tsl/display/TAAUNode.js'
import { clipAABB, flickerReduction, sampleCurrentDepth } from 'three/addons/tsl/utils/TAAUtils.js'
import { Fn, OnAfterRenderPipeline, OnBeforeRenderPipeline, clamp, context, float, floor, ivec2, luminance, max, min, mix, smoothstep, uv, vec2, vec4, type Node } from './tsl'

/** What lies between the points of a picture, by a curve through four of them each way instead of a straight line. */
const between = (image: Node, uv: Node): Node => Fn(() => {
  const size = vec2(image.size()).toVar(), p = uv.mul(size).toVar(), at = floor(p.sub(0.5)).add(0.5).toVar(), f = p.sub(at).toVar()
  const w0 = f.mul(f.mul(float(1).sub(f.mul(0.5))).sub(0.5)).toVar(), w1 = f.mul(f).mul(f.mul(1.5).sub(2.5)).add(1).toVar()
  const w2 = f.mul(f.mul(float(2).sub(f.mul(1.5))).add(0.5)).toVar(), w3 = f.mul(f).mul(f.mul(0.5).sub(0.5)).toVar()
  const w = w1.add(w2).toVar()
  const low = at.sub(1).div(size).toVar(), mid = at.add(w2.div(w)).div(size).toVar(), high = at.add(2).div(size).toVar()
  const parts: [Node, Node][] = [[mid, w.x.mul(w.y)], [vec2(mid.x, low.y), w.x.mul(w0.y)], [vec2(low.x, mid.y), w0.x.mul(w.y)], [vec2(high.x, mid.y), w3.x.mul(w.y)], [vec2(mid.x, high.y), w.x.mul(w3.y)]]
  const sum = vec4(0).toVar(), all = float(0).toVar(), least = vec4(1e3).toVar(), most = vec4(0).toVar()
  for (const [spot, share] of parts) {
    const c = image.sample(spot).toVar()
    sum.addAssign(c.mul(share)); all.addAssign(share); least.assign(min(least, c)); most.assign(max(most, c))
  }
  // The curve swings past hard edges, and what it adds there would grow from picture to picture.
  return clamp(sum.div(all), least, most)
})()

export class Steady extends (TAAUNode as any) {
  static get type() { return 'Steady' }

  setup(builder: any) {
    const { depthNode, velocityNode, beautyNode, _historyTextureNode: history } = this
    depthNode.build(builder)
    velocityNode.build(builder)
    beautyNode.build(builder)
    if (builder.renderPipeline && !builder.context.renderPipelineState.viewOffsetOwner) {
      builder.context.renderPipelineState.viewOffsetOwner = this
      OnBeforeRenderPipeline(() => { const { width, height } = beautyNode.renderTarget.texture; this.setViewOffset(width, height) })
      OnAfterRenderPipeline(() => this.clearViewOffset())
    }
    const resolve = Fn(() => {
      const here = uv(), drawn = ivec2(beautyNode.size()), size = vec2(drawn), spot = here.mul(size)
      const nearest = spot.sub(vec2(0.5).add(this._jitterOffset)).round(), tap = ivec2(nearest)
      // Moves with whatever is nearest about it, so that edges go with the thing and not with what is behind.
      const depths = sampleCurrentDepth(depthNode, nearest, this._cameraNearFar) as Node
      const close = depths.get('closestDepth'), wide = depths.get('farthestDepth').sub(close).greaterThan(this.edgeDepthDiff)
      const was = this._reprojection.getHistoryUV(here, depths.get('closestPositionTexel')).toConst()
      const before = this._reprojection.getPreviousDepth(was, this._cameraNearFar)
      const inside = was.greaterThanEqual(0).all().and(was.lessThanEqual(1).all())
      const known = inside.and(wide.or(close.sub(before).lessThanEqual(this.depthThreshold))).toConst()
      const kernel = known.select(vec2(history.size()).div(size).min(1.99), vec2(1)).toConst()

      const sum = vec4(0).toVar(), weights = float(0).toVar(), one = vec4(0).toVar(), two = vec4(0).toVar(), least = vec4(1e3).toVar(), most = vec4(0).toVar()
      for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
        const at = tap.add(ivec2(x, y)), way = spot.sub(vec2(at).add(vec2(0.5).add(this._jitterOffset))).mul(kernel), d = way.dot(way).toVar()
        const taper = d.mul(0.25).oneMinus().max(0).toVar(), w = d.oneMinus().mul(taper.mul(taper)).mul(taper).toVar()
        const c = clamp(beautyNode.load(at.clamp(ivec2(0), drawn.sub(1))), 0, 1e3).toVar()
        sum.addAssign(c.mul(w)); weights.addAssign(w)
        one.addAssign(c); two.addAssign(c.mul(c))
        least.assign(min(least, c)); most.assign(max(most, c))
      }
      const mean = one.div(9).toVar(), covered = weights.greaterThan(1e-5)
      const fresh = covered.select(clamp(sum.div(max(weights, 1e-5)), least, most), mean).toVar()

      const moved = here.sub(was).mul(vec2(history.size())).length().toVar()
      const spread = two.div(9).sub(mean.mul(mean)).max(0).sqrt().mul(mix(1.15, 0.9, smoothstep(0, 6, moved)))
      const old = between(history, was).toVar()
      const checked = clipAABB(clamp(mean, mean.sub(spread), mean.add(spread)), old, mean.sub(spread), mean.add(spread)) as Node
      // Thin things come and go from picture to picture: where nothing moves they are kept as they are.
      const thin = smoothstep(0, 0.2, luminance(fresh.rgb).sub(luminance(mean.rgb)).abs().div(luminance(mean.rgb).max(1e-4)))
      const still = smoothstep(0.35, 0.05, moved).mul(inside.and(close.sub(before).abs().lessThanEqual(this.depthThreshold)).select(1, 0))
      const kept = mix(checked, old, thin.mul(still))
      const share = covered.select(weights.mul(kernel.x.mul(kernel.y)), 0).mul(mix(this.currentFrameWeight, 0.1, smoothstep(0.2, 8, moved)))
      // What comes out from behind something has no past: soft for a moment rather than ragged.
      return flickerReduction(known.select(fresh, mix(fresh, mean, 0.6)), kept, known.select(clamp(share, 0, 1), 1))
    })
    const shared = context(builder.getSharedContext())
    this._resolveMaterial.contextNode = shared
    this._resolveMaterial.fragmentNode = resolve()
    this._seedMaterial.contextNode = shared
    this._seedMaterial.fragmentNode = beautyNode.sample(uv())
    return this._textureNode
  }
}
