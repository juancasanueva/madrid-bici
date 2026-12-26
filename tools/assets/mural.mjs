/**
 * What the painting of the title page is made from: the game seen from where the title page stands, by day, at dusk and as distances.
 * With the development server running: node tools/assets/mural.mjs folder, then
 * uv run --with numpy,pillow,opencv-python-headless python tools/assets/mural.py folder
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

// The window has the shape of PAINTED in src/title/wall.ts, a thousand points to a metre of the picture plane.
const folder = process.argv[2] ?? 'data/mural', size = { width: 2900, height: 1750 }
mkdirSync(folder, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, ignoreDefaultArgs: ['--headless', '--headless=old', '--disable-gpu'],
  args: ['--headless=new', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ozone-platform=headless', '--no-sandbox', '--mute-audio'],
})
const page = await browser.newPage({ viewport: size })
page.on('pageerror', (e) => console.log(String(e.stack ?? e).slice(0, 600)))
page.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 600)) })
await page.goto(`${process.env.URL ?? 'http://localhost:5199/'}?view=510,8,-73,420,8,-72&scale=1&people=0&cars=0`)
const ready = (n) => page.waitForFunction((n) => window.frames > n || window.failed, n, { timeout: 60000, polling: 100 })
const wait = async (n) => ready((await page.evaluate(() => window.frames)) + n)
await ready(3)
const shoot = (name) => page.screenshot({ path: join(folder, `${name}.png`), timeout: 30000 })
await page.evaluate(async () => {
  const { stand } = await import('/src/title/spot.ts'), { PAINTED: { left, right, foot, top } } = await import('/src/title/wall.ts'), { game } = window
  stand(game.camera, game.city.land, { x: (left + right) / 2, y: (foot + top) / 2, high: top - foot }, innerWidth / innerHeight)
  for (const part of [game.parked, game.people, game.driving]) part.herd.group.visible = false
  game.leaves.group.visible = false
  game.post.grade.value.w = 0
})
await wait(40)
await shoot('dusk')
await page.evaluate(() => game.day.turn())
await wait(60)
await shoot('day')
// Distances as numbers of 24 bits, spread by their logarithm from 1 metre to 6 kilometres.
await page.evaluate(async () => {
  const t = await import('/src/look/tsl.ts'), { post, camera } = game
  const depth = post.scene.getTextureNode('depth'), { near, far } = camera
  post.pipeline.outputNode = t.Fn(() => {
    const d = depth.sample(t.screenUV).r, metres = t.float(near * far).div(t.float(far).sub(d.mul(far - near)))
    const v = t.clamp(t.log2(t.max(metres, 1)).div(Math.log2(6000)), 0, 0.99999).mul(256).toVar()
    const a = t.floor(v), b = t.floor(v.sub(a).mul(256)), c = t.floor(v.sub(a).mul(256).sub(b).mul(256))
    return t.vec4(a.div(255), b.div(255), c.div(255), 1)
  })()
  post.pipeline.needsUpdate = true
})
await wait(20)
await shoot('far')
await browser.close()
