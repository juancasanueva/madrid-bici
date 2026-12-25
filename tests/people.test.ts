import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { STAY } from '../src/city/crowd'
import { opened, PIECE, STAYS, type Head } from '../src/city/people'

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
  it('holds two dozen people in four finenesses each, of human size', () => {
    expect(head.people.length).toBe(24)
    for (const p of head.people) {
      const [a, b, c, d] = p.lods.map((l) => l[1] / 3)
      expect(a, p.name).toBeGreaterThan(8000)
      expect(b, p.name).toBeLessThan(4200)
      expect(c, p.name).toBeLessThan(1600)
      // Hundreds of them stand in the distance.
      expect(d, p.name).toBeLessThan(320)
      expect(d, p.name).toBeGreaterThan(150)
      expect(p.high, p.name).toBeGreaterThan(1.55)
      expect(p.high, p.name).toBeLessThan(2)
    }
  })
  it('points only at corners and bones there are, with weights that make a whole', () => {
    let wrong = 0
    for (let i = 0; i < head.corners; i++) {
      const w = pack.weights[i * 4] + pack.weights[i * 4 + 1] + pack.weights[i * 4 + 2]
      if (Math.abs(w - 255) > 2 || pack.joints[i * 4] >= bones.length || pack.joints[i * 4 + 3] > 7) wrong++
    }
    expect(wrong).toBe(0)
    head.people.forEach((p) => p.lods.forEach(([start, long]) => { for (let i = start; i < start + long; i += 7) if (pack.index[i] < p.first || pack.index[i] >= p.first + p.corners) wrong++ }))
    expect(wrong).toBe(0)
  })
  it('keeps the height and width of a body in the coarsest one', () => {
    const size = (p: (typeof head.people)[number], l: number) => {
      const [start, long] = p.lods[l], low = [9, 9, 9], high = [-9, -9, -9]
      for (let i = start; i < start + long; i++) if (pack.joints[pack.index[i] * 4 + 3] <= 1) for (let k = 0; k < 3; k++) { const x = pack.position[pack.index[i] * 3 + k]; low[k] = Math.min(low[k], x); high[k] = Math.max(high[k], x) }
      return high.map((h, k) => h - low[k])
    }
    for (const p of head.people) { const fine = size(p, 0), far = size(p, 3); expect(Math.abs(far[1] - fine[1]), p.name).toBeLessThan(0.06); expect(Math.abs(far[0] - fine[0]), p.name).toBeLessThan(0.08) }
  })
  it('is refused when it does not belong to its list, as after half a download', () => {
    expect(() => opened(head, body.slice(0, body.byteLength - 1000))).toThrow(/people/)
    expect(() => opened({ ...head, index: head.index - 3 }, body)).toThrow(/people/)
  })
  it('gives everybody a scarf, a pack, a telephone and a glass to carry or leave at home', () => {
    head.people.forEach((p) => {
      const seen = new Set<number>()
      for (let i = p.first; i < p.first + p.corners; i++) seen.add(pack.joints[i * 4 + 3])
      for (const k of [PIECE.scarf, PIECE.pack, PIECE.phone, PIECE.wet, PIECE.glass]) expect(seen.has(k), `${p.name} ${k}`).toBe(true)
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

describe('those who sit', () => {
  const SITS = ['sit', 'chat', 'lean', 'sip', 'read'] as const
  const from = (kind: keyof typeof STAYS) => WALKS * walk + STAYS[kind] * stay
  const hips = bones.indexOf('Pelvis')
  it('have movements of their own, packed after the others', () => {
    expect(Math.min(...SITS.map((k) => STAYS[k]))).toBeGreaterThan(STAYS.type)
    expect(pictures).toBe(WALKS * walk + Object.keys(STAYS).length * stay)
  })
  it('sit on a chair of the usual height with their feet on the ground', () => {
    head.people.forEach((p, who) => {
      expect(p.seat, p.name).toBeGreaterThan(0.42)
      expect(p.seat, p.name).toBeLessThan(0.52)
      const h = middle(who, hips) ?? [0, 0.95, 0], soles = ['L', 'R'].map((side) => [`${side} Foot`, `${side} Toe0`, `${side} Calf`].map((b) => bones.indexOf(b)).find((b) => middle(who, b))!), low = soles.map((b) => middle(who, b)!)
      for (const kind of SITS) for (let f = from(kind); f < from(kind) + stay; f += 8) {
        const [x, y, z] = at(who, f, hips, h)
        expect(y, `${p.name} ${kind}`).toBeGreaterThan(0.5)
        expect(y, `${p.name} ${kind}`).toBeLessThan(0.75)
        expect(Math.hypot(x, z), `${p.name} ${kind}`).toBeLessThan(0.16)
        soles.forEach((b, k) => { const [, foot, ahead] = at(who, f, b, low[k]); expect(foot, `${p.name} ${kind}`).toBeLessThan(bones[b].endsWith('Calf') ? 0.45 : 0.16); expect(ahead, `${p.name} ${kind}`).toBeLessThan(-0.2) })
      }
    })
  })
  it('go from resting to chatting and back in one attitude, and every movement ends as it began', () => {
    const tips = ['Head', 'L Hand', 'R Hand'].map((b) => bones.indexOf(b))
    head.people.forEach((p, who) => {
      for (const b of tips) {
        const m = middle(who, b)!
        expect(apart(at(who, from('sit'), b, m), at(who, from('chat'), b, m)), `${p.name} ${bones[b]}`).toBeLessThan(0.004)
        for (const kind of SITS) expect(apart(at(who, from(kind), b, m), at(who, from(kind) + stay - 1, b, m)), `${p.name} ${kind} ${bones[b]} ends`).toBeLessThan(0.05)
      }
    })
  })
  it('keep their hands above the seat', () => {
    const hands = ['L Hand', 'R Hand'].map((b) => bones.indexOf(b))
    head.people.forEach((p, who) => { for (const b of hands) { const m = middle(who, b)!; for (const kind of SITS) for (let f = from(kind); f < from(kind) + stay; f += 4) expect(at(who, f, b, m)[1], `${p.name} ${kind} ${bones[b]}`).toBeGreaterThan(p.seat + 0.04) } })
  })
  it('bring the glass to their lips now and then, and hold it upright in between', () => {
    const top = bones.indexOf('Head'), hand = bones.indexOf('R Hand')
    head.people.forEach((p, who) => {
      const own: number[] = []
      for (let i = p.first; i < p.first + p.corners; i++) if (pack.joints[i * 4 + 3] === PIECE.glass) own.push(i)
      expect(own.length, p.name).toBeGreaterThan(12)
      for (const i of own) expect(pack.joints[i * 4], p.name).toBe(hand)
      const corner = (i: number) => [0, 1, 2].map((k) => pack.position[i * 3 + k]), all = own.map(corner)
      const m = [0, 1, 2].map((k) => all.reduce((s, c) => s + c[k], 0) / all.length)
      const mouth = middle(who, bones.indexOf('MBottomLip')) ?? middle(who, top)!
      const far = Array.from({ length: stay }, (_, f) => apart(at(who, from('sip') + f, hand, m), at(who, from('sip') + f, mouth === null ? top : bones.indexOf('MBottomLip'), mouth)))
      expect(Math.min(...far), p.name).toBeLessThan(0.17)
      expect(Math.max(...far), p.name).toBeGreaterThan(0.3)
      const heights = all.map((c) => at(who, from('sip'), hand, c)[1])
      expect(Math.max(...heights) - Math.min(...heights), p.name).toBeGreaterThan(0.09)
    })
  })
})
