/** What a shower has left: damp stone, and water standing where the ground lies low. */
import { noise } from '../look/noise'
import { float, mix, smoothstep, vec2, type Node } from '../look/tsl'

/** How low the ground lies, 0 to 1, in wide dips with small ones in them. */
export const hollows = (at: Node): Node => noise(at.mul(0.17).add(60)).mul(0.54).add(noise(at.mul(0.61).add(13)).mul(0.32)).add(noise(at.mul(2.7)).mul(0.14))
/** How deep it stands; below nothing it has run off. It gathers along the kerb. kerb: metres into the carriageway, less than nothing on the pavement. */
export const onTar = (hollow: Node, kerb: Node): Node => hollow.sub(0.6).add(kerb.lessThan(0).select(-0.02, smoothstep(1.0, 0.05, kerb).mul(0.13)))

/** Darkens and smooths a surface under so much water, and tells how much of a mirror it is, see Skin.wet. */
export const soak = ({ colour, rough, slope, stands, lying }: { colour: Node; rough: Node; slope?: Node; stands: Node; lying: Node | number }): Node => {
  const damp = smoothstep(-0.15, -0.005, stands).mul(lying).toVar(), pool = smoothstep(0, 0.022, stands).mul(lying).toVar()
  colour.mulAssign(mix(1, 0.52, damp.mul(0.8).add(pool.mul(0.2))))
  rough.assign(mix(mix(rough, 0.34, damp.mul(0.75)), 0.06, pool))
  slope?.mulAssign(float(1).sub(damp.mul(0.35))).mulAssign(float(1).sub(pool.mul(0.97)))
  return vec2(damp.mul(0.5).add(pool.mul(0.5)), damp.mul(0.35).add(pool.mul(0.65))).toVar()
}
