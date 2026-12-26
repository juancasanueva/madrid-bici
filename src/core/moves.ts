/** Movements of bones as tools/assets/moves.py has packed them: a turn of four numbers and the place of the middle of what hangs on the bone. */
import { DataUtils } from 'three/src/extras/DataUtils.js'
import type { Numbers, Pack } from './pack'

/** The pack with `frames` in place of its turns, places and middles: for each person, picture and bone the three rows of the matrix that moves it. half: in half precision, a millimetre at most, two numbers in every one. */
export function moved({ of: { turns, places, middles, ...rest }, about }: Pack, half = false): Pack {
  const people = about.people.length as number, bones = about.bones.length as number, pictures = about.pictures as number, many = people * pictures * bones * 12, frames = half ? new Uint16Array(many) : new Float32Array(many), as = half ? DataUtils.toHalfFloat : (v: number) => v
  for (let p = 0, i = 0; p < people; p++) for (let b = 0; b < bones; b++) {
    const m = (p * bones + b) * 3, mx = middles[m], my = middles[m + 1], mz = middles[m + 2]
    for (let f = 0; f < pictures; f++, i++) {
      const w = turns[i * 4], x = turns[i * 4 + 1], y = turns[i * 4 + 2], z = turns[i * 4 + 3], s = 2 / (w * w + x * x + y * y + z * z), o = ((p * pictures + f) * bones + b) * 12
      const row = (r: number, a: number, b: number, c: number) => {
        frames[o + r * 4] = as(a); frames[o + r * 4 + 1] = as(b); frames[o + r * 4 + 2] = as(c)
        frames[o + r * 4 + 3] = as(places[i * 3 + r] / about.fine - a * mx - b * my - c * mz)
      }
      row(0, 1 - s * (y * y + z * z), s * (x * y - z * w), s * (x * z + y * w))
      row(1, s * (x * y + z * w), 1 - s * (x * x + z * z), s * (y * z - x * w))
      row(2, s * (x * z - y * w), s * (y * z + x * w), 1 - s * (x * x + y * y))
    }
  }
  return { of: { ...rest, frames: half ? new Uint32Array(frames.buffer) : frames } as Record<string, Numbers>, about }
}
