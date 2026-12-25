/** Close pictures of one parked vehicle or thing of the street of each kind: node tools/close.mjs [kind...] writes shots/close-<kind>.jpg. AT chooses which, 0 to 1. */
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
  await page.evaluate(([kind, side, at]) => {
    const { parked, props, lookFrom } = window.game, car = parked.of.includes(kind), from = car ? parked : props, wide = car ? 16 : 12, a = from.herd.data.array
    const all = from.of.map((k, i) => (k === kind ? i : -1)).filter((i) => i >= 0)
    const i = all[Math.floor(all.length * at)], [x, , z, h] = a.slice(i * wide, i * wide + 4)
    // Cars look along their heading, things of the street the other way.
    const fx = car ? Math.sin(h) : -Math.sin(h), fz = car ? -Math.cos(h) : Math.cos(h), d = car && kind !== 'scooter' ? 3.6 : { kiosk: 4.6, booth: 3, mupi: 2.6, planter: 2.2, pigeon: 1.3 }[kind] ?? 1.9
    lookFrom([x + fx * d + fz * d * side * 0.7, d < 1.5 ? 0.8 : 1.6, z + fz * d - fx * d * side * 0.7, x, d < 1.5 ? 0.1 : d > 2.5 ? 1.1 : 0.7, z])
    window.from = window.frames
  }, [kind, Number(process.env.SIDE ?? 1), Number(process.env.AT ?? 0.37)])
  await page.waitForFunction(() => window.frames > window.from + 24, undefined, { timeout: 40000, polling: 50 })
  await page.screenshot({ path: `shots/close-${kind}.jpg`, type: 'jpeg', quality: 88 })
}
await browser.close()
