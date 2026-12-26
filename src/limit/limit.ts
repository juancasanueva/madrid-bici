/** The page limit.html: measures how much memory the browser gives a page, and tells how far the game got here the last time. */
import { Diary, tellStart } from '../core/diary'
import { small } from '../core/small'
import { climb, Climbs, KINDS, tellClimb, type Kind } from './climb'

const NAMES: Record<Kind, string> = { graphics: 'Graphics memory', script: 'Script memory', both: 'Both together, half and half' }
/** In MB. A computer would give all it has: there a little shows that the page works. */
const STEP = 64, MOST = Number(new URLSearchParams(location.search).get('most')) || (small ? 4096 : 512)
/** Milliseconds between two steps. */
const REST = 150
const PIECE = 8 * 2 ** 20

const find = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const go = find<HTMLButtonElement>('go'), climbs = new Climbs(), last = new Diary().last
let running = false, adapter: GPUAdapter | null = null

/** Something that cannot be pressed together: phones squeeze memory full of zeros. */
let seed = 0x2f6e2b1
function noise(bytes: number) {
  const out = new Uint32Array(bytes / 4)
  let x = seed
  for (let i = 0; i < out.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; out[i] = x }
  seed = x
  return out
}

/** Whatever was taken stays here. */
const held: unknown[] = []
const script = async (mb: number) => { for (let left = mb * 2 ** 20; left > 0; left -= PIECE) held.push(noise(PIECE)) }
function graphics(device: GPUDevice) {
  const gone = device.lost.then(({ message, reason }) => { throw Object.assign(new Error(message || reason || 'no reason given'), { lost: true }) })
  gone.catch(() => {})
  return async (mb: number) => {
    device.pushErrorScope('out-of-memory')
    device.pushErrorScope('validation')
    const size = mb * 2 ** 20, buffer = device.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.STORAGE })
    held.push(buffer)
    // Only what was written to is really taken.
    for (let from = 0; from < size; from += PIECE) device.queue.writeBuffer(buffer, from, noise(PIECE))
    const wrong = await Promise.race([gone, Promise.all([device.popErrorScope(), device.popErrorScope()])])
    for (const error of wrong) if (error) throw new Error(error.message || 'out of memory')
    await Promise.race([gone, device.queue.onSubmittedWorkDone()])
  }
}

async function measure(kind: Kind) {
  running = true
  go.disabled = true
  try {
    const device = kind === 'script' ? null : await adapter!.requestDevice(), draw = device && graphics(device)
    const take = { graphics: draw!, script, both: async (mb: number) => { await draw!(mb / 2); await script(mb / 2) } }[kind]
    await climb({
      step: STEP, most: MOST, take, rest: () => new Promise((on) => setTimeout(on, REST)),
      note: (c) => { climbs.set(kind, c); go.textContent = `${NAMES[kind]}: ${c.held} MB`; show() },
    })
  } catch (error) { climbs.set(kind, { held: 0, tried: 0, end: 'refused', why: String((error as Error)?.message ?? error) }) }
  running = false
  // All of it is given back before the next one.
  location.reload()
}

function about(): [string, string][] {
  const { limits, features, info } = adapter ?? {}, mb = (n = 0) => `${Math.round(n / 2 ** 20)} MB`
  return [
    ['Screen', `${screen.width} x ${screen.height} at ${devicePixelRatio}, ${small ? 'the lighter city' : 'the whole city'}`],
    ['WebGPU', adapter ? [info?.vendor, info?.architecture, info?.description].filter(Boolean).join(' ') || 'yes' : 'none: the game cannot run in this browser'],
    ...(adapter ? [
      ['Limits', `buffer ${mb(limits!.maxBufferSize)}, storage ${mb(limits!.maxStorageBufferBindingSize)}, texture ${limits!.maxTextureDimension2D}, layers ${limits!.maxTextureArrayLayers}, samplers ${limits!.maxSamplersPerShaderStage}, pictures ${limits!.maxSampledTexturesPerShaderStage}, targets ${limits!.maxColorAttachmentBytesPerSample} bytes`],
      ['Can do', [...features!].sort().join(', ') || 'nothing beyond the basics'],
    ] as [string, string][] : []),
    ['Browser', navigator.userAgent],
  ]
}
function game(): [string, string][] {
  if (!last) return [['Last start', small ? 'none yet: open the game once, then come back' : 'only phones and tablets keep one']]
  return [['Last start', tellStart(last)], ['On the way', last.steps.map(([what, at]) => `${at} s ${what}`).join(', ') || 'nothing'], ...(last.fault ? [['First complaint of the graphics', last.fault] as [string, string]] : [])]
}
const measured = (): [string, string][] => KINDS.filter((kind) => climbs.get(kind)).map((kind) => [NAMES[kind], tellClimb(climbs.get(kind)!)])

function list(id: string, lines: [string, string][]) {
  find(id).replaceChildren(...lines.flatMap(([name, what]) => { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = name; dd.textContent = what; return [dt, dd] }))
}
function show() {
  list('measured', measured())
  if (running) return
  const next = climbs.next, one = next && KINDS.indexOf(next) + 1
  go.hidden = !next
  go.disabled = !adapter
  go.textContent = !adapter ? 'No WebGPU here' : one === 1 ? 'Start' : `Go on: ${one} of ${KINDS.length}`
  find('again').hidden = !measured().length
  for (const id of ['lead', 'warn']) find(id).hidden = !next
  find('told').textContent = next ? '' : 'That is all. Take a picture of this page, or copy it.'
}

go.onclick = () => { if (climbs.next && !running) void measure(climbs.next) }
find('again').onclick = () => { climbs.clear(); show() }
find('copy').onclick = async () => {
  const text = [...measured(), ...game(), ...about()].map((line) => line.join(': ')).join('\n')
  find('copy').textContent = await navigator.clipboard.writeText(text).then(() => 'Copied', () => 'Copying is not allowed here')
}
addEventListener('pagehide', () => climbs.leave())
// Phones stop a page nobody sees, and may put an end to it: that says nothing about memory.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') climbs.leave() })
list('game', game())
adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }).catch(() => null) ?? null
list('device', about())
show()
