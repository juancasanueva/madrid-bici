/**
 * The posters in the street furniture, printed from photographs taken in the game itself; what they announce is invented.
 * First the photographs: SIZE=800x1200 node tools/shot.mjs p-prado "view=740,1.6,100,715,5,270" (and the others below),
 * then: node tools/assets/posters.mjs, which writes shots/posters.png; it goes to public/look/posters.webp.
 */
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const data = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`
const photo = (name) => data(`shots/p-${name}.jpg`, 'image/jpeg')
const face = data('node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', 'font/woff2')
const wheel = (x) => `<circle cx="${x}" cy="150" r="62" fill="none" stroke="#f7efe0" stroke-width="13"/>`
const posters = [
  `<i style="background-image:url(${photo('prado')});background-position:62% 0;background-size:170%"></i><i style="background:linear-gradient(#0003,#0000 45%,#2a1206cc)"></i>
   <h1 style="top:64px;font:italic 700 96px/0.86 'Liberation Serif'">Otoño<br>en<br>Madrid</h1><p style="bottom:54px">Paseos, conciertos y castañas<br><b>1 oct – 30 nov</b></p>`,
  `<i style="background-image:url(${photo('gate')});background-size:150%;background-position:50% 30%;filter:grayscale(1) contrast(1.5) brightness(.8)"></i><i style="background:#1a2a6c;mix-blend-mode:screen"></i><i style="background:linear-gradient(#ff6a3d00 40%,#ff6a3dee)"></i>
   <h1 style="top:44px;font:900 82px/0.9 Fig;letter-spacing:-3px">Noches<br>de Alcalá</h1><p style="bottom:46px;font-weight:700">Música al aire libre<br>Entrada gratuita</p>`,
  `<i style="background:#efe3cb"></i><i style="background-image:url(${photo('plaza')});background-size:190%;background-position:66% 52%;inset:250px 40px 150px;filter:contrast(1.15) saturate(1.2)"></i>
   <h1 style="top:44px;color:#7d1f16;font:700 66px/0.95 'Liberation Serif'">Feria del<br>Libro Viejo</h1><p style="bottom:44px;color:#3a2a1e">Plaza Mayor · todos los domingos<br><b>de 9 a 14 h</b></p>`,
  `<i style="background-image:url(${photo('metropolis')});background-size:125%;background-position:40% 55%;filter:contrast(1.35) brightness(.72) sepia(.35)"></i><i style="background:linear-gradient(#0000 45%,#000c)"></i>
   <p style="top:36px;letter-spacing:3px;font-size:17px;font-weight:600">UNA PELÍCULA DE INÉS ROBLEDO</p><h1 style="bottom:120px;font:800 74px/0.88 Fig;letter-spacing:-1px">LA CIUDAD<br>DESPIERTA</h1><p style="bottom:46px;font-size:22px">Solo en cines · 14 de noviembre</p>`,
  `<i style="background-image:url(${photo('fountain')});background-size:230%;background-position:42% 42%;filter:saturate(.75) contrast(1.1)"></i><i style="background:linear-gradient(#063b5a00 55%,#063b5a)"></i>
   <h1 style="top:30px;font:200 150px/1 Fig;letter-spacing:-8px">agua</h1><p style="bottom:48px">Las fuentes de Madrid<br><b>Exposición · Sala del Canalillo</b></p>`,
  `<i style="background-image:url(${photo('royal')});background-size:210%;background-position:50% 47%;filter:sepia(.55) saturate(1.7) brightness(.9)"></i><i style="background:linear-gradient(#5b1a3acc,#5b1a3a00 40%,#0000 70%,#2b0f22dd)"></i>
   <h1 style="top:52px;font:italic 700 78px/0.92 'Liberation Serif'">El palacio<br>al atardecer</h1><p style="bottom:46px">Visitas con luz de velas<br><b>viernes y sábados</b></p>`,
  `<i style="background:#d8352a"></i><i style="background:radial-gradient(circle at 50% 62%,#f5c33b 0 150px,#0000 151px),repeating-conic-gradient(from 0deg at 50% 62%,#b92319 0 9deg,#d8352a 9deg 18deg)"></i><i style="background:radial-gradient(circle at 50% 62%,#f5c33b 0 150px,#0000 151px)"></i>
   <p style="top:40px;letter-spacing:4px;font-size:20px;font-weight:700">TEATRO LÍRICO DEL CENTRO</p><h1 style="top:84px;font:900 88px/0.86 Fig;letter-spacing:-3px">La<br>verbena</h1><h1 style="top:424px;color:#7a120c;font:italic 700 50px/1 'Liberation Serif';text-align:center">de la<br>Paloma</h1><p style="bottom:40px;font-weight:700">Zarzuela en un acto · 20 h</p>`,
  `<i style="background:#1f6f63"></i><svg viewBox="0 0 400 220" style="position:absolute;left:40px;top:330px;width:432px">${wheel(82)}${wheel(318)}<path d="M82 150 L150 52 L262 52 L318 150 M150 52 L200 150 L262 52 M82 150 L200 150 M136 30 L170 30 M262 52 L252 18 L286 12" fill="none" stroke="#f7efe0" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg><i style="background:#f2b632;top:600px"></i>
   <h1 style="top:52px;color:#f7efe0;font:900 120px/0.84 Fig;letter-spacing:-6px">En bici,<br>mejor.</h1><p style="bottom:52px;color:#1b3c36;font-weight:800;font-size:30px">Respira el centro</p>`,
]
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true })
const page = await browser.newPage({ viewport: { width: 2048, height: 1536 } })
await page.setContent(`<style>@font-face{font-family:Fig;src:url(${face});font-weight:300 900}*{margin:0;box-sizing:border-box}body{display:grid;grid-template-columns:repeat(4,512px);background:#000}
section{position:relative;width:512px;height:768px;overflow:hidden;color:#fff}i{position:absolute;inset:0;background-size:cover}h1,p{position:absolute;left:40px;right:30px}p{font:500 25px/1.3 Fig}</style>${posters.map((p) => `<section>${p}</section>`).join('')}`)
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(500)
await page.screenshot({ path: 'shots/posters.png' })
await browser.close()
