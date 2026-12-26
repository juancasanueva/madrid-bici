/** What a shower has left: damp stone, and water standing where the ground lies low. */
import { noise, noiseAt } from '../look/noise'
import { float, mix, shared, smoothstep, vec2, type Node } from '../look/tsl'

/** 0 as the shower has left the streets, 1 when all of it has dried. */
export const dry = shared(0)
/** How far the water sinks until not even the deepest place is damp, and how many seconds that takes. */
const SINK = 0.9, TIME = 2.4
let aim = 0
/** Lets water stand in the streets, or dries them. */
export function puddles(on: boolean, now = false) { aim = on ? 0 : 1; if (now) dry.value = aim }
export function drying(dt: number) { const by = dt / TIME; dry.value += Math.max(-by, Math.min(by, aim - dry.value)) }

/** How low the ground lies, 0 to 1, in wide dips with small ones in them. */
export const hollows = (at: Node): Node => noise(at.mul(0.17).add(60)).mul(0.54).add(noise(at.mul(0.61).add(13)).mul(0.32)).add(noise(at.mul(2.7)).mul(0.14))
/** How deep it stands; below nothing it has run off. It gathers along the kerb. kerb: metres into the carriageway, less than nothing on the pavement. */
export const onTar = (hollow: Node, kerb: Node): Node => hollow.sub(0.6).add(kerb.lessThan(0).select(-0.02, smoothstep(1.0, 0.05, kerb).mul(0.13)))
/** The same for what rolls through it. */
export function deepAt(x: number, z: number, kerb: number) {
  const hollow = noiseAt(x * 0.17 + 60, z * 0.17 + 60) * 0.54 + noiseAt(x * 0.61 + 13, z * 0.61 + 13) * 0.32 + noiseAt(x * 2.7, z * 2.7) * 0.14
  const t = Math.min(Math.max((1 - kerb) / 0.95, 0), 1)
  return hollow - 0.6 + (kerb < 0 ? -0.02 : t * t * (3 - 2 * t) * 0.13) - dry.value * SINK
}

/** Darkens and smooths a surface under so much water, and tells how much of a mirror it is, see Skin.wet. */
export const soak = ({ colour, rough, slope, stands, lying }: { colour: Node; rough: Node; slope?: Node; stands: Node; lying: Node | number }): Node => {
  const deep = stands.sub(dry.mul(SINK)).toVar(), damp = smoothstep(-0.15, -0.005, deep).mul(lying).toVar(), pool = smoothstep(0, 0.022, deep).mul(lying).toVar()
  colour.mulAssign(mix(1, 0.52, damp.mul(0.8).add(pool.mul(0.2))))
  rough.assign(mix(mix(rough, 0.34, damp.mul(0.75)), 0.06, pool))
  slope?.mulAssign(float(1).sub(damp.mul(0.35))).mulAssign(float(1).sub(pool.mul(0.97)))
  return vec2(damp.mul(0.5).add(pool.mul(0.5)), damp.mul(0.35).add(pool.mul(0.65))).toVar()
}
