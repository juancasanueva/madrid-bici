/**
 * Records what the game sounds like: node tools/listen.mjs name "query" [seconds]. Writes shots/<name>.webm.
 * EVAL runs in the page before; PRESS holds keys down meanwhile, as "KeyW,Space"; ONLY=people,terrace leaves nothing else.
 * Prints how loud each part is (gain, not level) and which single sounds there were; PARTS=1 also the level of each part alone, in dB.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const [name = 'ride', query = 'on=Gran_Vía&demo=0.4', seconds = '12'] = process.argv.slice(2)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const page = await browser.newPage({ viewport: { width: 640, height: 360 } })
page.on('pageerror', (e) => console.log(String(e).slice(0, 300)))
page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.log(m.text().slice(0, 300)) })
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?scale=0.5&${query}`)
await page.waitForFunction(() => window.frames > 3, undefined, { timeout: 60000, polling: 50 })
await page.keyboard.press('ShiftLeft')
await page.waitForFunction(() => window.game.sound.things && window.game.sound.beds.size === 5, undefined, { timeout: 20000, polling: 50 })
if (process.env.ONLY) await page.evaluate((only) => { const { mix } = window.game.sound; for (const k in mix) if (k !== 'main' && !only.includes(k)) mix[k] = 0 }, process.env.ONLY.split(','))
if (process.env.EVAL) await page.evaluate(process.env.EVAL)
for (const k of process.env.PRESS?.split(',') ?? []) await page.keyboard.down(k)
await page.waitForTimeout(700)
const { data, loud } = await page.evaluate(async (s) => {
  const { sound } = window.game, out = sound.ctx.createMediaStreamDestination(), parts = [], loud = {}, said = {}
  sound.last.connect(out)
  const play = sound.cut
  sound.cut = function (what, ...rest) { said[what] = (said[what] ?? 0) + 1; return play.call(this, what, ...rest) }
  const rec = new MediaRecorder(out.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 })
  rec.ondataavailable = (e) => parts.push(e.data)
  rec.start()
  let n = 0
  const look = setInterval(() => { n++; for (const [k, b] of sound.beds) loud[k] = (loud[k] ?? 0) + b.gain.gain.value; sound.slots.forEach((q) => (loud.engines = (loud.engines ?? 0) + (q.motor?.gain.gain.value ?? 0))) }, 200)
  await new Promise((r) => setTimeout(r, s * 1000))
  clearInterval(look)
  await new Promise((r) => { rec.onstop = r; rec.stop() })
  const bytes = new Uint8Array(await new Blob(parts).arrayBuffer())
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return { data: btoa(text), loud: { ...Object.fromEntries(Object.entries(loud).map(([k, v]) => [k, +(v / n).toFixed(2)])), said } }
}, Number(seconds))
const parts = process.env.PARTS && await page.evaluate(async () => {
  const { sound } = window.game, a = sound.ctx.createAnalyser(), d = new Float32Array((a.fftSize = 32768)), was = { ...sound.mix }, out = {}
  sound.last.connect(a)
  for (const part of Object.keys(was).filter((k) => k !== 'main' && k !== 'walls')) {
    for (const k in was) if (k !== 'main' && k !== 'walls') sound.mix[k] = k === part ? was[k] : 0
    await new Promise((r) => setTimeout(r, 1500))
    let sum = 0
    for (let i = 0; i < 4; i++) { await new Promise((r) => setTimeout(r, 450)); a.getFloatTimeDomainData(d); sum += d.reduce((e, v) => e + v * v, 0) / d.length }
    out[part] = Math.round(10 * Math.log10(sum / 4 + 1e-12))
  }
  return out
})
mkdirSync('shots', { recursive: true })
writeFileSync(`shots/${name}.webm`, Buffer.from(data, 'base64'))
const level = /I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-i', `shots/${name}.webm`, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary').at(-1))?.[1]
console.log(name, `${level} LUFS`, JSON.stringify(loud), parts ? JSON.stringify(parts) : '')
await browser.close()
