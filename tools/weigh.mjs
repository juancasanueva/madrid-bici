/**
 * Tells how much memory the game takes while it opens, and what takes it: node tools/weigh.mjs ["query"] [seconds to ride on]
 * Counted are the buffers and textures on the graphics card and the numbers and things of the page and its workers. Needs the game at
 * URL (http://localhost:5199/). SIZE=402x874x3 is the window and its pixels a point; LIST=1 names the largest pieces, HOLD=1 who holds on to numbers
 * in the end, HOLD="making the shaders" who does at that stage;
 * LIVE=1 cleans up before every look: what is left is really needed at that moment. TRAIL=1 tells every look.
 * An iPhone 17 throws a page out at 2 GB. WebKit takes several hundred MB more than what is counted here.
 */
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const query = process.argv[2] ?? 'ride&small=1', stay = Number(process.argv[3] ?? 2), [width, height, deviceScaleFactor] = (process.env.SIZE ?? '402x874x3').split('x').map(Number)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor, hasTouch: true })
const page = await context.newPage(), mb = (n) => Math.round(n / 1e6), pad = (n) => String(n).padStart(6)
page.on('pageerror', (e) => console.log(String(e.stack ?? e).slice(0, 400)))
await page.addInitScript(() => {
  if (!window.GPUDevice) return
  const w = (window.weight = { textures: 0, buffers: 0, most: 0, written: 0, pipelines: 0, all: new Map() }), D = GPUDevice.prototype
  const WIDE = { r8unorm: 1, r8snorm: 1, r8uint: 1, rg8unorm: 2, r16float: 2, depth16unorm: 2, rgba16float: 8, rg32float: 8, rgba32float: 16 }
  const size = (t) => {
    let n = 0
    const block = /^(bc|etc2|eac|astc)/.test(t.format), [bw, bh] = block ? (t.format.match(/(\d+)x(\d+)/)?.slice(1).map(Number) ?? [4, 4]) : [1, 1], each = block ? (/^(bc1|bc4|etc2-rgb8|eac-r11)/.test(t.format) ? 8 : 16) : WIDE[t.format] ?? 4
    for (let l = 0; l < t.mipLevelCount; l++) n += Math.ceil(Math.max(1, t.width >> l) / bw) * Math.ceil(Math.max(1, t.height >> l) / bh) * (t.dimension === '3d' ? Math.max(1, t.depthOrArrayLayers >> l) : t.depthOrArrayLayers)
    return n * each * t.sampleCount
  }
  const watch = (name, kind, weigh, tell) => {
    const make = D[name]
    D[name] = function (d) {
      const it = make.call(this, d), n = weigh(it), gone = it.destroy.bind(it)
      w[kind] += n
      w.most = Math.max(w.most, w.textures + w.buffers)
      w.all.set(it, [n, tell(it, d)])
      it.destroy = () => { if (w.all.delete(it)) w[kind] -= n; gone() }
      return it
    }
  }
  watch('createTexture', 'textures', size, (t, d) => `${t.width}x${t.height}x${t.depthOrArrayLayers} ${t.format} ${t.mipLevelCount} steps ${d.label ?? ''}`)
  watch('createBuffer', 'buffers', (b) => b.size, (b, d) => `buffer ${d.label ?? ''} use ${d.usage}`)
  for (const name of ['createRenderPipeline', 'createRenderPipelineAsync', 'createComputePipeline', 'createComputePipelineAsync']) { const make = D[name]; D[name] = function (d) { w.pipelines++; return make.call(this, d) } }
})
const cdp = await context.newCDPSession(page), top = await browser.newBrowserCDPSession()
/** The workers of the page, each with an ear of its own. */
const workers = new Map()
let turn = 0
const ask = (session, method) => new Promise((done) => {
  const id = ++turn, hear = ({ sessionId, message }) => { const m = JSON.parse(message); if (sessionId === session && m.id === id) { cdp.off('Target.receivedMessageFromTarget', hear); done(m.result) } }
  cdp.on('Target.receivedMessageFromTarget', hear)
  setTimeout(() => { cdp.off('Target.receivedMessageFromTarget', hear); done(null) }, 400)
  cdp.send('Target.sendMessageToTarget', { sessionId: session, message: JSON.stringify({ id, method }) }).catch(() => done(null))
})
cdp.on('Target.attachedToTarget', ({ sessionId }) => workers.set(sessionId, 0))
cdp.on('Target.detachedFromTarget', ({ sessionId }) => workers.delete(sessionId))
await cdp.send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: false })
const sum = (u) => (u ? u.usedSize + (u.backingStorageSize ?? 0) : 0)
/** The process of the page as the system sees it, without the graphics card. */
const process_ = async () => {
  const { processInfo } = await top.send('SystemInfo.getProcessInfo')
  return Math.max(0, ...processInfo.filter((p) => p.type === 'renderer').map((p) => { try { return Number(readFileSync(`/proc/${p.id}/status`, 'utf8').match(/RssAnon:\s+(\d+)/)[1]) * 1024 } catch { return 0 } }))
}
/** Every list of numbers, and the way from there to who holds it. */
const holders = async () => {
  const parts = []
  cdp.on('HeapProfiler.addHeapSnapshotChunk', ({ chunk }) => parts.push(chunk))
  await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false })
  const s = JSON.parse(parts.join('')), { node_fields: nf, edge_fields: ef, edge_types: [et] } = s.snapshot.meta, N = nf.length, E = ef.length, [name, own, count] = ['name', 'self_size', 'edge_count'].map((f) => nf.indexOf(f)), held = new Map()
  for (let n = 0, e = 0; n < s.nodes.length; n += N) for (let k = 0; k < s.nodes[n + count]; k++, e += E) { const to = s.edges[e + 2], kind = et[s.edges[e]]; if (kind !== 'weak' && !held.has(to) && to !== n) held.set(to, []); if (kind !== 'weak' && to !== n) held.get(to).push([n, kind === 'element' || kind === 'hidden' ? '[]' : s.strings[s.edges[e + 1]]]) }
  const groups = {}
  for (let n = 0; n < s.nodes.length; n += N) {
    if (!/ArrayBufferData/.test(s.strings[s.nodes[n + name]]) || s.nodes[n + own] < 5e4) continue
    // The shortest way out.
    const came = new Map([[n, null]]), line = [n]
    let last = n
    for (let i = 0; i < line.length && i < 4000; i++) { last = line[i]; if (/^\(GC roots\)|^Window|^\(Global/.test(s.strings[s.nodes[last + name]])) break; for (const [by, how] of held.get(last) ?? []) if (!came.has(by)) { came.set(by, [last, how]); line.push(by) } }
    const way = []
    for (let at = last; came.get(at); at = came.get(at)[0]) way.push(`${s.strings[s.nodes[at + name]].slice(0, 24)}.${came.get(at)[1].slice(0, 24)}`)
    const key = way.slice(-9, -2).join(' > ');(groups[key] ??= [0, 0])[0] += s.nodes[n + own]; groups[key][1]++
  }
  for (const [key, [n, many]] of Object.entries(groups).sort((a, b) => b[1][0] - a[1][0]).slice(0, 30)) console.log(`${(n / 1e6).toFixed(1).padStart(7)} MB in ${many}: ${key}`)
}
const from = Date.now(), trail = []
let on = true, told = false
const look = async () => {
  while (on) {
    if (process.env.LIVE) await cdp.send('HeapProfiler.collectGarbage').catch(() => {})
    const [card, script, whole, ...others] = await Promise.all([
      page.evaluate(() => { const w = window.weight; let stage = ''; try { stage = JSON.parse(localStorage.getItem('madrid-diary')).steps.at(-1)[0] } catch {} return w ? [w.textures + w.buffers, stage] : [0, stage] }).catch(() => [0, '']),
      cdp.send('Runtime.getHeapUsage').catch(() => null), process_().catch(() => 0),
      ...[...workers.keys()].map((id) => ask(id, 'Runtime.getHeapUsage').then((u) => { if (u) workers.set(id, sum(u)); return workers.get(id) ?? 0 })),
    ])
    trail.push({ at: (Date.now() - from) / 1000, card: card[0], stage: card[1], script: sum(script), others: others.reduce((a, b) => a + b, 0), whole })
    if (!told && card[1] === process.env.HOLD) { told = true; await holders() }
    await new Promise((go) => setTimeout(go, 40))
  }
}
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?${query}`, { waitUntil: 'commit' })
const looking = look()
await page.waitForFunction(() => typeof window.frames === 'number' && window.frames > 2 || window.failed, undefined, { timeout: 60000 })
const open = (Date.now() - from) / 1000
await page.waitForTimeout(stay * 1000)
on = false
await looking
await cdp.send('HeapProfiler.collectGarbage')
const end = await cdp.send('Runtime.getHeapUsage'), w = await page.evaluate(() => { const { textures, buffers, most, pipelines } = window.weight; return { textures, buffers, most, pipelines } })
const all = (t) => t.card + t.script + t.others, peak = trail.reduce((a, b) => (all(b) > all(a) ? b : a)), full = trail.reduce((a, b) => (b.whole + b.card > a.whole + a.card ? b : a))
console.log(`${query}: open after ${open.toFixed(1)} s, ${w.pipelines} pipelines`)
console.log(`counted at the most ${mb(all(peak))} MB after ${peak.at.toFixed(1)} s, ${peak.stage || 'no diary'}: card ${mb(peak.card)}, page ${mb(peak.script)}, workers ${mb(peak.others)}`)
console.log(`process and card at the most ${mb(full.whole + full.card)} MB after ${full.at.toFixed(1)} s, ${full.stage || 'no diary'}: card ${mb(full.card)}, process ${mb(full.whole)}`)
console.log(`once open: textures ${mb(w.textures)}, buffers ${mb(w.buffers)}, page ${mb(end.usedSize)} things and ${mb(end.backingStorageSize ?? 0)} numbers`)
let stage = null
for (const t of trail) { const mark = stage !== t.stage; if (mark || process.env.TRAIL) console.log(`${t.at.toFixed(1).padStart(6)} s card${pad(mb(t.card))} page${pad(mb(t.script))} workers${pad(mb(t.others))} process${pad(mb(t.whole))}  ${t.stage}`); stage = t.stage }
if (process.env.LIST) {
  const pieces = await page.evaluate(() => { const g = {}; for (const [n, name] of window.weight.all.values()) { (g[name] ??= [0, 0])[0] += n; g[name][1]++ } return Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).slice(0, 40) })
  for (const [name, [n, many]] of pieces) if (n > 1e6) console.log(`${(n / 1e6).toFixed(1).padStart(7)} MB in ${many}: ${name}`)
}
if (process.env.HOLD === '1') await holders()
await browser.close()
