/**
 * How long the game takes to open, and what the time goes into: node tools/start.mjs ["query"]
 * URL is the site (a build served by `npx vite preview` says more than the development server), NET=50,30 a line of 50 Mbit/s and 30 ms,
 * CPU=4 a processor four times as slow, PROFILE=file.cpuprofile keeps what the script did, AGAIN=1 opens it a second time with what the browser has kept,
 * FILES=1 lists every file.
 */
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const [width, height] = (process.env.SIZE ?? '1280x720').split('x').map(Number), url = `${process.env.URL ?? 'http://localhost:4173/'}?${process.argv[2] ?? ''}`
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const context = await browser.newContext({ viewport: { width, height } })
for (let turn = 0; turn < (process.env.AGAIN ? 2 : 1); turn++) {
  const page = await context.newPage(), tools = await context.newCDPSession(page)
  page.on('pageerror', (e) => console.log(String(e.stack ?? e).slice(0, 400)))
  if (process.env.NET) {
    const [speed, delay] = process.env.NET.split(',').map(Number)
    await tools.send('Network.enable')
    await tools.send('Network.emulateNetworkConditions', { offline: false, latency: delay ?? 0, downloadThroughput: (speed * 1e6) / 8, uploadThroughput: (speed * 1e6) / 8 })
  }
  if (process.env.CPU) await tools.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU) })
  if (process.env.PROFILE) { await tools.send('Profiler.enable'); await tools.send('Profiler.setSamplingInterval', { interval: 1000 }); await tools.send('Profiler.start') }
  await page.addInitScript(() => {
    window.said = []
    performance.setResourceTimingBufferSize(1000)
    document.addEventListener('DOMContentLoaded', () => {
      const line = document.getElementById('line'), cover = document.getElementById('cover')
      new MutationObserver(() => { const t = line.textContent.replace(/ *[\d.]+ *%.*/, ''); if (window.said.at(-1)?.[1] !== t) window.said.push([performance.now(), t]) }).observe(line, { childList: true, characterData: true, subtree: true })
      new MutationObserver(() => { if (cover.classList.contains('gone')) window.gone ??= performance.now() }).observe(cover, { attributes: true })
    })
  })
  await page.goto(url)
  await page.waitForFunction(() => (window.gone && window.frames > 2) || window.failed, undefined, { timeout: Number(process.env.WAIT ?? 90000), polling: 50 })
  const seen = await page.evaluate(() => ({
    gone: window.gone, said: window.said, marks: performance.getEntriesByType('mark').map((m) => [m.startTime, m.name]),
    files: performance.getEntriesByType('resource').map((r) => ({ name: r.name.replace(location.origin, ''), from: r.startTime, to: r.responseEnd, size: r.transferSize })),
  }))
  if (process.env.PROFILE) writeFileSync(process.env.PROFILE, JSON.stringify((await tools.send('Profiler.stop')).profile))
  const files = seen.files.filter((f) => f.from < seen.gone).sort((a, b) => a.from - b.from), ms = (t) => `${(t / 1000).toFixed(2)} s`.padStart(8)
  console.log(`${turn ? 'the second time: ' : ''}the city is there after${ms(seen.gone)}; ${files.length} files, ${(files.reduce((s, f) => s + f.size, 0) / 1e6).toFixed(1)} MB, the last one at${ms(Math.max(...files.map((f) => f.to)))}`)
  for (const [t, what] of [...seen.said, ...seen.marks].sort((a, b) => a[0] - b[0])) console.log(`  ${ms(t)}  ${what}`)
  if (process.env.FILES) for (const f of files) console.log(`  ${ms(f.from)} –${ms(f.to)}  ${(f.size / 1e6).toFixed(2).padStart(6)} MB  ${f.name}`)
  await page.close()
}
await browser.close()
