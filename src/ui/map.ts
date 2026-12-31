/** The city as a map: once on a hidden sheet, from which the round map by the street name and the large map are cut. */
import { H, W, type City } from '../city/data'
import type { Sight } from '../city/streets'
import { surface } from '../city/viaduct/deck'

const SCALE = 1.5
const INK = { land: '#33383c', house: '#24282b', street: '#7d858b', walk: '#5b6267', green: '#4b6047', water: '#4a7488' }

export function sheet(city: City, sights: Sight[]) {
  const canvas = document.createElement('canvas')
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const pen = canvas.getContext('2d')!
  pen.fillStyle = INK.house
  pen.fillRect(0, 0, canvas.width, canvas.height)
  pen.setTransform(SCALE, 0, 0, SCALE, canvas.width / 2, canvas.height / 2)
  // What lies open comes straight from the ground.
  const colours: Record<number, string> = { 0: INK.street, 1: INK.street, 2: INK.walk, 8: INK.walk, 3: INK.walk, 4: INK.green, 5: '#6b6552', 6: INK.water }
  // The street on the bridge comes last, over that in the valley.
  for (const { pos, idx, tag } of [city.ground, surface()]) for (const want of [2, 8, 3, 5, 4, 6, 1, 0]) {
    pen.beginPath()
    for (let i = 0; i < idx.length; i += 3) {
      if (tag[idx[i]] !== want) continue
      pen.moveTo(pos[idx[i] * 3], pos[idx[i] * 3 + 2])
      pen.lineTo(pos[idx[i + 1] * 3], pos[idx[i + 1] * 3 + 2])
      pen.lineTo(pos[idx[i + 2] * 3], pos[idx[i + 2] * 3 + 2])
    }
    pen.fillStyle = pen.strokeStyle = colours[want]
    pen.lineWidth = 0.6
    pen.fill()
    pen.stroke()
  }
  void sights
  return canvas
}

/** The round map: the rider in the middle, the way ahead on top. */
export class Round {
  readonly canvas = document.createElement('canvas')
  private readonly pen = this.canvas.getContext('2d')!
  private readonly size = 148 * Math.min(devicePixelRatio, 2)
  constructor(private readonly sheet: HTMLCanvasElement, private readonly sights: Sight[], private readonly found: Set<string>) {
    this.canvas.width = this.canvas.height = this.size
  }
  draw(x: number, z: number, heading: number, speed: number) {
    const { pen, size } = this
    // Faster riders see farther.
    const metres = 105 + speed * 4, k = size / 2 / metres
    pen.setTransform(1, 0, 0, 1, 0, 0)
    pen.globalCompositeOperation = 'source-over'
    pen.fillStyle = INK.house
    pen.fillRect(0, 0, size, size)
    pen.translate(size / 2, size / 2)
    pen.rotate(-heading)
    pen.scale(k, k)
    pen.translate(-x, -z)
    pen.imageSmoothingEnabled = true
    pen.drawImage(this.sheet, -W / 2, -H / 2, W, H)
    pen.setTransform(1, 0, 0, 1, size / 2, size / 2)
    const c = Math.cos(-heading), s = Math.sin(-heading), edge = size / 2 - 9 * (size / 148)
    for (const p of this.sights) {
      const dx = (p.x - x) * k, dz = (p.z - z) * k, far = Math.hypot(dx, dz)
      if (far > edge * 2.6) continue
      const pull = Math.min(1, edge / far)
      pen.fillStyle = this.found.has(p.name) ? '#f6c65b' : '#fff'
      pen.globalAlpha = far > edge ? 0.55 : 1
      pen.beginPath()
      pen.arc((dx * c - dz * s) * pull, (dx * s + dz * c) * pull, size * (far > edge ? 0.017 : 0.026), 0, 7)
      pen.fill()
    }
    pen.globalAlpha = 1
    const u = size / 148
    // North on the rim, the rider in the middle.
    pen.fillStyle = '#ffffffcc'
    pen.font = `700 ${11 * u}px "Figtree Variable", sans-serif`
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillText('N', Math.sin(-heading) * (size / 2 - 10 * u), -Math.cos(-heading) * (size / 2 - 10 * u))
    pen.fillStyle = '#fff'
    pen.strokeStyle = '#0009'
    pen.lineWidth = 2 * u
    pen.beginPath()
    pen.moveTo(0, -9 * u); pen.lineTo(6.5 * u, 7 * u); pen.lineTo(0, 3.6 * u); pen.lineTo(-6.5 * u, 7 * u)
    pen.closePath()
    pen.stroke()
    pen.fill()
  }
}
