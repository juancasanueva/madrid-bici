/** Takes pictures of the running game on the real graphics card: node tools/shot.mjs name "query" [name "query" ...] */
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const jobs = []
for (let i = 2; i < process.argv.length; i += 2) jobs.push([process.argv[i], process.argv[i + 1] ?? ''])
const [width, height] = (process.env.SIZE ?? '1280x720').split('x').map(Number)
mkdirSync('shots', { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const plain = (q) => /^view=[-\d.,]+$/.test(q)
/** Views need the city loaded only once. */
let open = null
for (const [name, query] of jobs) {
  if (open && plain(query)) {
    await open.evaluate((v) => { window.game.lookFrom(v); window.game.from = window.frames }, query.slice(5).split(',').map(Number))
    await open.waitForFunction((n) => window.frames > window.game.from + n, Number(process.env.FRAMES ?? 30), { timeout: 40000, polling: 100 }).catch(() => console.log(`[${name}] slow`))
    await open.screenshot({ path: `shots/${name}.jpg`, type: 'jpeg', quality: 85, timeout: 20000 })
    continue
  }
  const page = await browser.newPage({ viewport: { width, height } })
  const seen = new Set()
  const say = (text) => { const t = text.slice(0, 700); if (!seen.has(t) && seen.size < 6) { seen.add(t); console.log(`[${name}] ${t}`) } }
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) || process.env.LOG) say(m.text()) })
  let broken = false
  page.on('pageerror', (e) => { broken = true; say(String(e.stack ?? e)) })
  const from = Date.now()
  await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?${query}`)
  const need = Number(process.env.FRAMES ?? 30)
  try {
    await page.waitForFunction((n) => window.frames > n || window.failed, need, { timeout: Number(process.env.WAIT ?? 40000), polling: 100 })
    // EVAL runs in the page first, with the game at hand as `game`.
    if (process.env.EVAL) { await page.evaluate(process.env.EVAL); await page.waitForTimeout(Number(process.env.THEN ?? 700)) }
    const a = await page.evaluate(() => [window.frames, performance.now()])
    await page.waitForTimeout(1200)
    const b = await page.evaluate(() => [window.frames, performance.now()])
    console.log(`[${name}] ready ${Date.now() - from} ms, ${(((b[0] - a[0]) * 1000) / (b[1] - a[1])).toFixed(1)} fps`, await page.evaluate(() => JSON.stringify(window.stats ?? '')))
  } catch { console.log(`[${name}] not ready:`, await page.evaluate(() => document.getElementById('line')?.textContent)) }
  await page.screenshot({ path: `shots/${name}.jpg`, type: 'jpeg', quality: 85, timeout: 20000 }).catch((e) => console.log(String(e).slice(0, 200)))
  if (plain(query) && !broken) { await open?.close(); open = page } else await page.close()
}
await browser.close()
