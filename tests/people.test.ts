import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { STAY } from '../src/city/crowd'
import { opened, PIECE, type Head } from '../src/city/people'

const head: Head = JSON.parse(readFileSync('public/models/people.json', 'utf8'))
const raw = gunzipSync(readFileSync('public/models/people.bin.gz'))
const body = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer
const pack = opened(head, body)
const { bones, walk, stay, pictures } = head, WALKS = 3
/** A place on a bone in some picture of a person's movements. */
const at = (who: number, frame: number, bone: number, p: number[]) => {
  const o = ((who * pictures + frame) * bones.length + bone) * 12, m = pack.frames
  return [0, 1, 2].map((r) => m[o + r * 4] * p[0] + m[o + r * 4 + 1] * p[1] + m[o + r * 4 + 2] * p[2] + m[o + r * 4 + 3])
}
/** The middle of what hangs on a bone alone, at rest. */
const middle = (who: number, bone: number) => {
  const { first, corners } = head.people[who], sum = [0, 0, 0]
  let n = 0
  for (let i = first; i < first + corners; i++) if (pack.joints[i * 4] === bone && pack.weights[i * 4] > 230) { n++; for (let k = 0; k < 3; k++) sum[k] += pack.position[i * 3 + k] }
  return n ? sum.map((v) => v / n) : null
}
const apart = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

describe('the pack of people', () => {
  it('holds two dozen people in three finenesses each, of human size', () => {
    expect(head.people.length).toBe(24)
    for (const p of head.people) {
      const [a, b, c] = p.lods.map((l) => l[1] / 3)
      expect(a, p.name).toBeGreaterThan(8000)
      expect(b, p.name).toBeLessThan(4200)
      expect(c, p.name).toBeLessThan(1600)
      expect(p.high, p.name).toBeGreaterThan(1.55)
      expect(p.high, p.name).toBeLessThan(2)
    }
  })
  it('points only at corners and bones there are, with weights that make a whole', () => {
    let wrong = 0
    for (let i = 0; i < head.corners; i++) {
      const w = pack.weights[i * 4] + pack.weights[i * 4 + 1] + pack.weights[i * 4 + 2]
      if (Math.abs(w - 255) > 2 || pack.joints[i * 4] >= bones.length || pack.joints[i * 4 + 3] > 6) wrong++
    }
    expect(wrong).toBe(0)
    head.people.forEach((p) => p.lods.forEach(([start, long]) => { for (let i = start; i < start + long; i += 7) if (pack.index[i] < p.first || pack.index[i] >= p.first + p.corners) wrong++ }))
    expect(wrong).toBe(0)
  })
  it('is refused when it does not belong to its list, as after half a download', () => {
    expect(() => opened(head, body.slice(0, body.byteLength - 1000))).toThrow(/people/)
    expect(() => opened({ ...head, index: head.index - 3 }, body)).toThrow(/people/)
  })
  it('gives everybody a scarf, a pack and a telephone to wear or leave at home', () => {
    head.people.forEach((p) => {
      const seen = new Set<number>()
      for (let i = p.first; i < p.first + p.corners; i++) seen.add(pack.joints[i * 4 + 3])
      for (const k of [PIECE.scarf, PIECE.pack, PIECE.phone, PIECE.wet]) expect(seen.has(k), `${p.name} ${k}`).toBe(true)
    })
  })
})

describe('the movements', () => {
  it('keeps the foot that bears the weight where it stands while the body walks on', () => {
    const feet = [bones.indexOf('L Foot'), bones.indexOf('R Foot')]
    head.people.forEach((p, who) => {
      for (let w = 0; w < WALKS; w++) {
        const soles = feet.map((b) => middle(who, b)!), slips: number[] = []
        const step = (p.paces[w] * p.periods[w]) / walk
        for (let f = 0; f < walk; f++) {
          const now = feet.map((b, k) => at(who, w * walk + f, b, soles[k])), next = feet.map((b, k) => at(who, w * walk + ((f + 1) % walk), b, soles[k]))
          const k = now[0][1] + next[0][1] < now[1][1] + next[1][1] ? 0 : 1
          // Looking north the body goes against z, so the foot must come back by as much.
          slips.push(Math.abs(next[k][2] - now[k][2] - step))
        }
        slips.sort((a, b) => a - b)
        expect(slips[Math.floor(walk * 0.6)], `${p.name} walk ${w}`).toBeLessThan(step * 0.35)
      }
    })
  })
  it('walks at human paces, no two walks of a person alike', () => {
    for (const p of head.people) {
      expect(p.paces.length).toBe(WALKS)
      for (const v of p.paces) { expect(v, p.name).toBeGreaterThan(0.65); expect(v, p.name).toBeLessThan(1.7) }
      expect(Math.abs(p.paces[0] - p.paces[1]), p.name).toBeGreaterThan(0.01)
    }
  })
  it('begins waiting, talking and listening in one attitude, so that any may follow any', () => {
    const tips = ['Head', 'L Hand', 'R Hand', 'L Foot'].map((b) => bones.indexOf(b))
    head.people.forEach((p, who) => {
      const [wait, talk, hear, text] = [0, 1, 2, 3].map((k) => WALKS * walk + k * stay)
      for (const b of tips) {
        const m = middle(who, b)!
        expect(m, `${p.name} has no ${bones[b]}`).not.toBeNull()
        for (const other of [talk, hear]) expect(apart(at(who, wait, b, m), at(who, other, b, m)), `${p.name} ${bones[b]}`).toBeLessThan(0.004)
        for (const from of [wait, talk, hear, text]) expect(apart(at(who, from, b, m), at(who, from + stay - 1, b, m)), `${p.name} ${bones[b]} ends`).toBeLessThan(0.05)
      }
    })
  })
  it('lasts as long as the crowd counts for a round of gestures', () => { expect(stay / head.rate).toBeCloseTo(STAY, 6) })
  it('moves the lips of who talks, and lets everybody blink', () => {
    const jaw = bones.indexOf('MBottomLip'), lid = bones.indexOf('REyeBlinkTop'), top = bones.indexOf('Head')
    const sway = (who: number, from: number, bone: number) => {
      const m = middle(who, bone) ?? pack.position.slice(head.people[who].first * 3, head.people[who].first * 3 + 3), d: number[] = []
      for (let f = from; f < from + stay; f++) d.push(apart(at(who, f, bone, m as number[]), at(who, f, top, m as number[])))
      return Math.max(...d) - Math.min(...d)
    }
    head.people.forEach((p, who) => {
      const wait = WALKS * walk, talk = wait + stay
      expect(sway(who, talk, jaw), `${p.name} talks`).toBeGreaterThan(0.002)
      expect(Math.max(sway(who, wait, lid), sway(who, talk, lid)), `${p.name} blinks`).toBeGreaterThan(0.002)
    })
  })
})
