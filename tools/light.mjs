/**
 * Works out the light in the air of the city once for everybody: node tools/light.mjs [rounds]
 * Needs `npm run dev`. To be run again whenever houses, lamps, shops or the light itself have changed; the development server
 * tells when. A round is what the game itself would work out, more of them make the light smoother.
 * `node tools/light.mjs check` only tells whether the pictures belong to the city.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const check = process.argv[2] === 'check', rounds = Number(process.argv[2]) || 8, out = 'public/look/air'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const page = await browser.newPage({ viewport: { width: 640, height: 360 } })
page.on('pageerror', (e) => console.log(String(e.stack ?? e).slice(0, 400)))
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?ride&hour=afternoon&light=${check ? '' : 'anew'}`)
await page.waitForFunction(() => window.frames > 2 || window.failed, undefined, { timeout: 60000 })
const stamp = await page.evaluate(() => { const { renderer, light: { bake, look } } = window.game; renderer.setAnimationLoop(null); return bake.stamp(look.sun) })
if (check) {
  const good = JSON.parse(readFileSync(`${out}.json`, 'utf8')).stamp === stamp
  console.log(good ? 'The light belongs to this city.' : 'The light is out of date: run node tools/light.mjs')
  process.exitCode = good ? 0 : 1
} else {
  const made = await page.evaluate(async (rounds) => {
    const { NX, NY, NZ, drawnOn, step, openStep, sideStep } = await import('/src/light/air.ts')
    const { renderer, light: { bake, look } } = window.game, many = NX * NZ
    const half = Float32Array.from({ length: 65536 }, (_, h) => { const e = (h >> 10) & 31, f = h & 1023; return (h & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + f / 1024) : (2 ** -14 * f) / 1024) })
    const of = { sight: bake.sight, afternoon: bake.bounces.afternoon, evening: bake.bounces.evening }
    // For every picture, layer and channel the sum over all rounds.
    const sums = Object.fromEntries(Object.keys(of).map((k) => [k, Array.from({ length: NY }, () => Array.from({ length: 4 }, () => new Float32Array(many)))]))
    for (let round = 0; round < rounds; round++) {
      await bake.volume(renderer, look.sun, () => {}, round)
      for (const [k, texture] of Object.entries(of)) for (let l = 0; l < NY; l++) {
        const data = await renderer.backend.copyTextureToBuffer(texture, 0, 0, NX, NZ, l)
        for (let c = 0; c < 4; c++) { const to = sums[k][l][c]; for (let i = 0; i < many; i++) to[i] += half[data[i * 4 + c]] / rounds }
      }
    }
    const paint = async (wide, deep, quality, put) => {
      const canvas = new OffscreenCanvas(wide, deep), pen = canvas.getContext('2d'), image = pen.createImageData(wide, deep)
      image.data.fill(255)
      put(image.data)
      pen.putImageData(image, 0, 0)
      const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/webp', quality })).arrayBuffer())
      let text = ''
      for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
      return btoa(text)
    }
    const free = sums.evening.map((layer) => Uint8Array.from(layer[3], (w) => (w > 0.5 ? 1 : 0)))
    const out = {}
    out.sight = await paint(NX * 4, NZ * NY, 0.8, (data) => {
      for (let l = 0; l < NY; l++) for (let c = 0; c < 4; c++) {
        const v = drawnOn(sums.sight[l][c], free[l], NX, NZ), tell = c ? sideStep : openStep
        for (let i = 0; i < many; i++) { const o = ((l * NZ + Math.floor(i / NX)) * NX * 4 + c * NX + (i % NX)) * 4; data[o] = data[o + 1] = data[o + 2] = tell(v[i]) }
      }
    })
    for (const hour of ['afternoon', 'evening']) out[hour] = await paint(NX, NZ * NY, 0.85, (data) => {
      for (let l = 0; l < NY; l++) for (let c = 0; c < 3; c++) { const v = drawnOn(sums[hour][l][c], free[l], NX, NZ); for (let i = 0; i < many; i++) data[(l * many + i) * 4 + c] = step(v[i], hour) }
    })
    return out
  }, rounds)
  for (const [name, text] of Object.entries(made)) { const data = Buffer.from(text, 'base64'); writeFileSync(`${out}-${name}.webp`, data); console.log(name, (data.length / 1024).toFixed(0), 'KB') }
  writeFileSync(`${out}.json`, `${JSON.stringify({ stamp, rounds })}\n`)
}
await browser.close()
