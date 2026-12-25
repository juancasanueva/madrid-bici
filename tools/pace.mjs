/** How long pictures take on a ride: node tools/pace.mjs "query" [seconds]. Prints the middle and the worst, second by second. */
import { chromium } from 'playwright-core'

const [width, height] = (process.env.SIZE ?? '1280x720').split('x').map(Number), seconds = Number(process.argv[3] ?? 14)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const page = await browser.newPage({ viewport: { width, height } })
page.on('pageerror', (e) => console.log(String(e).slice(0, 300)))
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?${process.argv[2] ?? 'on=Gran_Vía&demo=1,0,1&scale=1'}`)
await page.waitForFunction(() => window.frames > 3, undefined, { timeout: 60000, polling: 50 })
if (process.env.EVAL) await page.evaluate(process.env.EVAL)
const times = await page.evaluate((s) => new Promise((done) => {
  const out = [], from = performance.now()
  let last = from
  const tick = (now) => { out.push([now - from, now - last]); last = now; if (now - from > s * 1000) done(out); else requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
}), seconds)
for (let s = 0; s < seconds; s++) {
  const t = times.filter(([at]) => at >= s * 1000 && at < s * 1000 + 1000).map(([, d]) => d).sort((a, b) => a - b)
  console.log(`${s}s  ${t.length} pictures, middle ${(t[t.length >> 1] ?? 0).toFixed(1)} ms, worst ${(t.at(-1) ?? 0).toFixed(0)} ms`)
}
await browser.close()
