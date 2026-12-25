/**
 * What the graphics card spends its time on: node tools/passes.mjs "query" [pictures]. Prints milliseconds pass by pass, the middle of many pictures.
 * r is drawn, with so many colour pictures, c is computed; # counts passes of one name. Says more than pictures a second, which stay at 60 until the card is full.
 */
import { chromium } from 'playwright-core'

const [query = 'on=Gran_Vía&demo=1,0,1', pictures = 80] = process.argv.slice(2), [width, height] = (process.env.SIZE ?? '1920x1080').split('x').map(Number)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio', '--enable-dawn-features=allow_unsafe_apis', '--disable-dawn-features=timestamp_quantization'],
})
const page = await browser.newPage({ viewport: { width, height } })
page.on('pageerror', (e) => console.log(String(e).slice(0, 300)))
await page.addInitScript(() => {
  const clocks = window.clocks = { taken: [], wanted: false }
  let device, set, on = false, busy = false, names = []
  const ask = GPUAdapter.prototype.requestDevice
  GPUAdapter.prototype.requestDevice = async function (d) {
    device = await ask.call(this, { ...d, requiredFeatures: [...new Set([...(d?.requiredFeatures ?? []), 'timestamp-query'])] })
    set = device.createQuerySet({ type: 'timestamp', count: 256 })
    return device
  }
  for (const [begin, kind] of [['beginRenderPass', 'r'], ['beginComputePass', 'c']]) {
    const was = GPUCommandEncoder.prototype[begin]
    GPUCommandEncoder.prototype[begin] = function (d) {
      if (!on || names.length > 126 || d?.timestampWrites) return was.call(this, d)
      const i = names.push(`${kind}${kind === 'r' ? [...(d.colorAttachments ?? [])].length : ''} ${d?.label ?? ''}`) - 1, own = {}
      for (const k of ['label', 'colorAttachments', 'depthStencilAttachment', 'occlusionQuerySet', 'maxDrawCount']) if (d?.[k] !== undefined) own[k] = d[k]
      return was.call(this, { ...own, timestampWrites: { querySet: set, beginningOfPassWriteIndex: i * 2, endOfPassWriteIndex: i * 2 + 1 } })
    }
  }
  const next = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (draw) => next((t) => {
    if (clocks.wanted && !busy) { on = true; names = [] }
    draw(t)
    if (!on || !names.length) return
    on = false; busy = true
    const said = names, size = said.length * 16, e = device.createCommandEncoder()
    const from = device.createBuffer({ size, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }), to = device.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ })
    e.resolveQuerySet(set, 0, said.length * 2, from, 0); e.copyBufferToBuffer(from, 0, to, 0, size); device.queue.submit([e.finish()])
    to.mapAsync(GPUMapMode.READ).then(() => {
      const v = new BigUint64Array(to.getMappedRange())
      clocks.taken.push(said.map((name, i) => [name, Number(v[i * 2 + 1] - v[i * 2]) / 1e6]))
      from.destroy(); to.destroy(); busy = false
    })
  })
})
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?${query}`)
await page.waitForFunction(() => window.frames > 100 || window.failed, undefined, { timeout: 60000, polling: 100 })
if (process.env.EVAL) await page.evaluate(process.env.EVAL)
const taken = await page.evaluate(async (n) => {
  clocks.wanted = true
  for (const from = performance.now(); clocks.taken.length < n && performance.now() - from < 15000;) await new Promise((r) => setTimeout(r, 50))
  return clocks.taken
}, Number(pictures))
await browser.close()
const middle = (a) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0, passes = new Map()
for (const picture of taken) {
  const seen = {}
  for (const [name, ms] of picture) { const key = `${name} #${seen[name] = (seen[name] ?? 0) + 1}`; passes.set(key, [...(passes.get(key) ?? []), ms]) }
}
console.log(`${taken.length} pictures, all passes together ${middle(taken.map((p) => p.reduce((sum, [, ms]) => sum + ms, 0))).toFixed(2)} ms`)
for (const [name, ms] of [...passes].map(([name, all]) => [name, middle(all)]).sort((a, b) => b[1] - a[1]).slice(0, Number(process.env.TOP ?? 12))) console.log(`${ms.toFixed(2).padStart(6)}  ${name}`)
