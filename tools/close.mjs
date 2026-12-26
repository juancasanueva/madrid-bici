/**
 * Close pictures of one vehicle, thing of the street or person of each kind: node tools/close.mjs [kind...] writes shots/close-<kind>.jpg.
 * AT chooses which, 0 to 1; SIDE 1 or -1 the side; REAR=1 looks from behind; NEAR the distance in metres; SCALE the points a pixel.
 * Kinds that drive (bus, taxi, taxiev, taxiwagon) are taken where they are; people are "person", "walk", "talk", "phone" and "pack";
 * closer than a metre their face fills the picture.
 */
import { chromium } from 'playwright-core'

const kinds = process.argv.length > 2 ? process.argv.slice(2) : ['hatch', 'suv', 'saloon', 'electric', 'estate', 'van', 'scooter', 'motorbike', 'bus', 'taxi']
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: Number(process.env.SCALE ?? 1) })
page.on('pageerror', (e) => console.log(String(e.stack ?? e).slice(0, 600)))
page.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 900)) })
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?view=-205,1.6,-237,-100,6,-230`)
await page.waitForFunction(() => window.frames > 40, undefined, { timeout: 100000, polling: 100 })
for (const kind of kinds) {
  // Traffic and people gather anew where one looks, so whoever moves is looked for a second time, close to the first place.
  const look = (again) => page.evaluate(async ([kind, side, at, rear, near, again]) => {
    const { parked, props, driving, people, lookFrom, camera, renderer } = window.game
    const pick = (all, place) => (again ? all.sort((a, b) => far(place(a)) - far(place(b)))[0] : all[Math.floor(all.length * at)]), far = ([x, z]) => Math.hypot(x - camera.position.x, z - camera.position.z)
    // Whoever is looked at stands still for the picture.
    if (again) driving.traffic.step = () => {}
    const row = (w) => people.rows[people.crowd.walkers.indexOf(w) * 16 + 7]
    const persons = { person: () => true, talk: (w) => w.with?.with === w, walk: (w) => w.doing === 'walk' || w.doing === 'roam', phone: (w) => w.phone, pack: (w) => row(w) & 128 }[kind]
    let x, z, h, d, from_ = null
    if (persons) {
      if (kind !== 'talk' && again) people.crowd.step = () => {}
      const all = people.crowd.walkers.filter((w) => w.x < 9e4 && persons(w)), w = pick(all, (o) => [o.x, o.z])
      if (!w) return false
      ;({ x, z, heading: h } = w); d = near || 1.7
    } else {
      const from = [parked, driving, props].find((f) => (f === driving ? f.traffic.cars.map((c) => c.kind) : f.of).includes(kind)), names = from === driving ? driving.traffic.cars.map((c) => c.kind) : from.of
      // What stands still lies on the graphics card only.
      const wide = (from_ = from) === props ? 12 : 16, { data } = from.herd, a = data.array.length ? data.array : new Float32Array(await renderer.getArrayBufferAsync(data)), all = names.map((k, i) => (k === kind && a[i * wide] < 9e4 ? i : -1)).filter((i) => i >= 0)
      const i = pick(all, (k) => [a[k * wide], a[k * wide + 2]])
      ;[x, , z, h] = a.slice(i * wide, i * wide + 4)
      // Cars look along their heading, things of the street the other way.
      if (from === props) h += Math.PI
      d = near || (from === props ? { kiosk: 4.6, booth: 3, mupi: 2.6, planter: 2.2, pigeon: 1.3 }[kind] ?? 1.9 : ['scooter', 'motorbike'].includes(kind) ? 1.9 : kind === 'bus' ? 9 : 3.6)
    }
    const fx = Math.sin(h) * rear, fz = -Math.cos(h) * rear, high = persons ? (d < 1 ? 1.64 : 1.5) : d < 1.5 ? 0.8 : 1.6
    lookFrom([x + fx * d + fz * d * side * 0.7, high, z + fz * d - fx * d * side * 0.7, x, persons ? (d < 1 ? 1.6 : 1.1) : d < 1.5 ? 0.1 : d > 2.5 ? 1.1 : 0.7, z])
    window.from = window.frames
    return persons || from_ === driving ? 'again' : 'done'
  }, [kind, Number(process.env.SIDE ?? 1), Number(process.env.AT ?? 0.37), process.env.REAR ? -1 : 1, Number(process.env.NEAR ?? 0), again])
  const settled = () => page.waitForFunction(() => window.frames > window.from + 24, undefined, { timeout: 40000, polling: 50 })
  let found = await look(false)
  if (found === 'again') { await settled(); found = await look(true) }
  if (!found) { console.log('none', kind); continue }
  await settled()
  await page.screenshot({ path: `shots/close-${kind}${process.env.REAR ? '-rear' : ''}.jpg`, type: 'jpeg', quality: 88 })
}
await browser.close()
