/** Close pictures of one parked vehicle of each kind: node tools/cars.mjs [kind...] writes shots/car-<kind>.jpg */
import { chromium } from 'playwright-core'

const kinds = process.argv.length > 2 ? process.argv.slice(2) : ['hatch', 'compact', 'sedan', 'van', 'suv', 'minivan', 'wagon', 'scooter']
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
page.on('pageerror', (e) => console.log(String(e.stack ?? e).slice(0, 600)))
page.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 400)) })
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?view=-205,1.6,-237,-100,6,-230`)
await page.waitForFunction(() => window.frames > 5, undefined, { timeout: 60000, polling: 100 })
for (const kind of kinds) {
  await page.evaluate(([kind, side]) => {
    const { parked, lookFrom } = window.game, a = parked.herd.data.array, all = parked.of.map((k, i) => (k === kind ? i : -1)).filter((i) => i >= 0)
    const i = all[Math.floor(all.length * 0.37)], [x, , z, h] = a.slice(i * 16, i * 16 + 4), fx = Math.sin(h), fz = -Math.cos(h)
    const d = kind === 'scooter' ? 1.9 : 3.6, s = -side
    lookFrom([x + fx * d - fz * d * s, 1.6, z + fz * d + fx * d * s, x, 0.85, z])
    window.from = window.frames
  }, [kind, Number(process.env.SIDE ?? 1)])
  await page.waitForFunction(() => window.frames > window.from + 24, undefined, { timeout: 40000, polling: 50 })
  await page.screenshot({ path: `shots/car-${kind}.jpg`, type: 'jpeg', quality: 88 })
}
await browser.close()
