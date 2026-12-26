/**
 * How long the game takes to open, and what the time goes into: npx vite build && node tools/start.mjs ["query"]
 * SITE=dist is the folder that is served, NET=100,30 over a line of 100 Mbit/s and 30 ms, or URL a site that is already there.
 * CPU=4 a processor four times as slow, PROFILE=file.cpuprofile keeps what the main thread did, FILES=1 lists every file,
 * AGAIN=1 opens it a second time with what the browser has kept.
 */
import { createReadStream, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright-core'

/** Serves a folder as over a line of so many Mbit/s, which all files share, and so many milliseconds there and back. */
function serve(folder, speed = Infinity, delay = 0) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' }, wait = (ms) => new Promise((go) => setTimeout(go, ms))
  let free = 0
  const server = createServer(async (request, answer) => {
    const path = join(folder, normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/\/$/, '/index.html')), kind = extname(path)
    await wait(delay)
    let size
    try { size = statSync(path).size } catch { answer.writeHead(404).end(); return }
    const head = { 'content-type': types[kind] ?? 'application/octet-stream', 'last-modified': statSync(path).mtime.toUTCString(), 'cache-control': 'public, max-age=0, must-revalidate' }
    if (request.headers['if-modified-since'] === head['last-modified']) { answer.writeHead(304, head).end(); return }
    // As hosts do, text goes packed.
    const packed = ['.html', '.js', '.css', '.json'].includes(kind) ? gzipSync(readFileSync(path)) : null
    answer.writeHead(200, { ...head, 'content-length': packed?.length ?? size, ...(packed && { 'content-encoding': 'gzip' }) })
    const parts = packed ? Array.from({ length: Math.ceil(packed.length / 16384) }, (_, i) => packed.subarray(i * 16384, i * 16384 + 16384)) : createReadStream(path, { highWaterMark: 16384 })
    for await (const part of parts) {
      const at = Math.max(free, performance.now())
      free = at + (part.length * 8) / (speed * 1000)
      if (free - performance.now() > 1) await wait(free - performance.now())
      if (!answer.write(part)) await new Promise((go) => { answer.once('drain', go); answer.once('close', go) })
      if (answer.destroyed) return
    }
    answer.end()
  })
  return new Promise((go) => server.listen(0, '127.0.0.1', () => go(server)))
}

const [width, height] = (process.env.SIZE ?? '1280x720').split('x').map(Number), server = process.env.URL ? null : await serve(process.env.SITE ?? 'dist', ...(process.env.NET ? process.env.NET.split(',').map(Number) : []))
const url = `${process.env.URL ?? `http://127.0.0.1:${server.address().port}/`}?${process.argv[2] ?? ''}`
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const context = await browser.newContext({ viewport: { width, height } })
for (let turn = 0; turn < (process.env.AGAIN ? 2 : 1); turn++) {
  const page = await context.newPage(), tools = await context.newCDPSession(page)
  page.on('pageerror', (e) => console.log(String(e.stack ?? e).slice(0, 400)))
  // Also what the workers of the page fetch.
  const files = [], done = []
  page.on('requestfinished', (r) => done.push(r.sizes().then((size) => { const t = r.timing(); if (t.startTime > 0) files.push({ name: new URL(r.url()).pathname, from: t.startTime, to: t.startTime + t.responseEnd, size: size.responseBodySize }) }, () => {})))
  if (process.env.CPU) await tools.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU) })
  if (process.env.PROFILE) { await tools.send('Profiler.enable'); await tools.send('Profiler.setSamplingInterval', { interval: 1000 }); await tools.send('Profiler.start') }
  await page.addInitScript(() => {
    window.said = []
    document.addEventListener('DOMContentLoaded', () => {
      const line = document.getElementById('line'), cover = document.getElementById('cover')
      new MutationObserver(() => { const t = line.textContent.replace(/ *[\d.]+ *%.*/, ''); if (window.said.at(-1)?.[1] !== t) window.said.push([performance.now(), t]) }).observe(line, { childList: true, characterData: true, subtree: true })
      new MutationObserver(() => { if (cover.classList.contains('gone')) window.gone ??= performance.now() }).observe(cover, { attributes: true })
    })
  })
  await page.goto(url)
  await page.waitForFunction(() => (window.gone && window.frames > 2) || window.failed, undefined, { timeout: Number(process.env.WAIT ?? 90000), polling: 50 })
  const seen = await page.evaluate(() => ({
    gone: window.gone, said: window.said, marks: performance.getEntriesByType('mark').map((m) => [m.startTime, m.name]), zero: performance.timeOrigin,
  }))
  if (process.env.PROFILE) writeFileSync(process.env.PROFILE, JSON.stringify((await tools.send('Profiler.stop')).profile))
  await Promise.all(done)
  for (const f of files) { f.from -= seen.zero; f.to -= seen.zero }
  const before = files.filter((f) => f.from < seen.gone).sort((a, b) => a.from - b.from), ms = (t) => `${(t / 1000).toFixed(2)} s`.padStart(8)
  console.log(`${turn ? 'the second time: ' : ''}the city is there after${ms(seen.gone)}; ${before.length} files, ${(before.reduce((s, f) => s + f.size, 0) / 1e6).toFixed(1)} MB, the last one at${ms(Math.max(...before.map((f) => f.to)))}`)
  for (const [t, what] of [...seen.said, ...seen.marks].sort((a, b) => a[0] - b[0])) console.log(`  ${ms(t)}  ${what}`)
  if (process.env.FILES) for (const f of before) console.log(`  ${ms(f.from)} –${ms(f.to)}  ${(f.size / 1e6).toFixed(2).padStart(6)} MB  ${f.name}`)
  await page.close()
}
await browser.close()
server?.close()
