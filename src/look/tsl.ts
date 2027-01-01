/** three's shading language without its types, which cannot follow computed nodes. */
import * as TSL from 'three/tsl'
import { TextureNode, type Texture } from 'three/webgpu'

const t = TSL as any
export const {
  Fn, If, Loop, Break, Return, Discard, float, int, uint, bool, vec2, vec3, vec4, ivec2, uvec2, uvec3, mat3,
  uniform, attribute, varying, storage, texture, texture3D, textureLoad, textureStore, pmremTexture,
  positionGeometry, positionLocal, positionPrevious, positionWorld, normalGeometry, normalLocal, normalWorld, normalWorldGeometry, cameraPosition,
  cameraViewMatrix, screenCoordinate, screenUV, instanceIndex, vertexIndex, uv, time, deltaTime, output, velocity, mrt, pass,
  mix, step, smoothstep, clamp, saturate, min, max, abs, sign, floor, fract, mod, sin, cos, atan, pow, exp, sqrt, dot, cross, normalize, length,
  reflect, fwidth, dFdx, dFdy, select, hash, luminance, atomicAdd, atomicStore, frontFacing, renderOutput, materialReference, convertToTexture,
  interleavedGradientNoise, log2, rtt, cameraProjectionMatrix, cameraNear, cameraFar, uniformArray, array, instancedBufferAttribute,
  unpackHalf2x16, context, OnBeforeRenderPipeline, OnAfterRenderPipeline,
} = t
export type Node = any
/** A number that is the same for everything drawn. A plain `uniform` is kept and sent again for each thing by itself. */
export const shared = (value: any): Node => t.uniform(value).setGroup(t.renderGroup)
/** A picture that others, with more or fewer channels, may take the place of. Shaders are written once, for the picture that hangs there first: this one is always read with four channels. */
class Exchangeable extends (TextureNode as any) { generateNodeType() { return 'vec4' } }
export const exchangeable = (picture: Texture): Node => t.nodeObject(new (Exchangeable as any)(picture))
/** Handed from the corners of a triangle to its inside without blending. */
export const flat = (node: Node): Node => t.varying(node).setInterpolation('flat', 'either')

/** What a surface shader finds out about a spot, handed back in one piece. */
const Found = t.struct({ colour: 'vec3', rough: 'float', slope: 'vec2', crease: 'float', metal: 'float', glow: 'vec3', wet: 'vec2' })
export function finding(work: () => { colour: Node; rough: Node; slope?: Node; crease?: Node; metal?: Node; glow?: Node; wet?: Node }) {
  const made = t.Fn(() => {
    const f = work()
    return Found(f.colour, f.rough, f.slope ?? t.vec2(0), f.crease ?? t.float(1), f.metal ?? t.float(0), f.glow ?? t.vec3(0), f.wet ?? t.vec2(0))
  })().toVar()
  return { colour: made.get('colour'), rough: made.get('rough'), slope: made.get('slope'), crease: made.get('crease'), metal: made.get('metal'), glow: made.get('glow'), wet: made.get('wet') }
}
