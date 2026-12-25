/**
 * Sets the names over the shops in type, and draws the little pictures, cards and plates: data/work/signs/*.png, large
 * and black on white. tools/assets/signs.py makes public/look/signs.webp of them.
 *
 *   node tools/assets/signs.mjs
 *
 * Typefaces: Aileron, Vegur, Seshat and Ferrum by Sora Sagano (dotcolon.net, CC0), unpacked in data/raw/fonts;
 * Noto Serif Display as installed on the machine.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { CARDS, DRAWINGS, FACES, LINES } from '../../src/city/signs.ts'

const OUT = 'data/work/signs'
mkdirSync(OUT, { recursive: true })
const font = (family, weight, style, path) => `@font-face{font-family:'${family}';font-weight:${weight};font-style:${style};src:url(data:font/otf;base64,${readFileSync(`data/raw/fonts/${path}`).toString('base64')})}`
const A = 'aileron_0102/Aileron-'
const fonts = [
  ['Aileron', 200, 'normal', `${A}Thin.otf`], ['Aileron', 300, 'normal', `${A}Light.otf`], ['Aileron', 400, 'normal', `${A}Regular.otf`], ['Aileron', 700, 'normal', `${A}Bold.otf`], ['Aileron', 800, 'normal', `${A}Heavy.otf`], ['Aileron', 900, 'normal', `${A}Black.otf`], ['Aileron', 900, 'italic', `${A}BlackItalic.otf`],
  ['Vegur', 700, 'normal', 'vegur_0701/Vegur-Bold.otf'], ['Seshat', 400, 'normal', 'seshat_0100/Seshat.otf'], ['Ferrum', 400, 'normal', 'ferrum_0200/ferrum.otf'],
].map((f) => font(...f)).join('')

/** Drawn on a square of 100. */
const line = (d, w = 9) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const solid = (d) => `<path d="${d}" fill-rule="evenodd"/>`
const drawn = {
  cutlery: line('M22 14V34Q22 44 32 44Q42 44 42 34V14M32 14V88', 7) + solid('M62 12C76 16 80 38 74 54H70V88A4 4 0 0 1 62 88Z'),
  cup: solid('M14 34H70V62Q70 80 52 80H32Q14 80 14 62ZM8 86H78V92H8Z') + line('M70 42H78Q88 42 88 51Q88 62 72 62', 7) + line('M32 24Q26 18 32 10M50 24Q44 18 50 10', 5),
  hanger: line('M41 26Q41 14 51 14Q61 14 60 24Q59 31 50 34V42L88 68Q92 76 82 77H18Q8 76 12 68L50 42', 7),
  book: solid('M50 26Q32 14 8 18V76Q32 72 50 84Q68 72 92 76V18Q68 14 50 26ZM47 74Q32 66 15 68V26Q34 24 47 33ZM53 74V33Q66 24 85 26V68Q68 66 53 74Z'),
  leaf: solid('M38 8H62V38H92V62H62V92H38V62H8V38H38Z'),
  wheat: line('M50 94V30', 5) + [28, 44, 60, 76].map((y) => solid(`M48 ${y + 6}Q26 ${y + 4} 24 ${y - 14}Q46 ${y - 12} 48 ${y + 6}ZM52 ${y + 6}Q74 ${y + 4} 76 ${y - 14}Q54 ${y - 12} 52 ${y + 6}Z`)).join('') + solid('M50 26Q38 14 50 2Q62 14 50 26Z'),
  coin: solid('M50 8A42 42 0 1 0 50 92A42 42 0 1 0 50 8ZM50 17A33 33 0 1 1 50 83A33 33 0 1 1 50 17Z') + line('M64 36Q50 26 42 40Q36 52 44 64Q52 74 65 64M30 46H54M30 56H52', 6),
  key: solid('M30 28A22 22 0 1 0 30 72A22 22 0 0 0 51 57H62V68H72V57H78V72H90V43H51A22 22 0 0 0 30 28ZM28 41A9 9 0 1 1 28 59A9 9 0 1 1 28 41Z'),
  scissors: line('M34 66L74 12M66 66L26 12', 8) + line('M28 88A11 11 0 1 0 28 66A11 11 0 1 0 28 88ZM72 88A11 11 0 1 0 72 66A11 11 0 1 0 72 88Z', 7),
  glass: solid('M24 8H76Q80 46 54 54V82H72V90H28V82H46V54Q20 46 24 8ZM32 16Q31 24 33 31H67Q69 24 68 16Z'),
  spectacles: line('M8 46Q12 30 26 32H36Q46 32 44 48Q42 66 27 66Q11 66 10 48M92 46Q88 30 74 32H64Q54 32 56 48Q58 66 73 66Q89 66 90 48M44 42Q50 36 56 42', 6),
  clock: line('M50 12A38 38 0 1 0 50 88A38 38 0 1 0 50 12ZM50 28V52L66 62', 8),
  shoe: solid('M8 26Q20 36 34 26Q44 46 70 50Q92 54 92 68V72H8ZM8 77H92V84H40V80H30V84H8Z'),
  guitar: solid('M84 6L94 16L86 24L82 22L58 46Q66 58 56 66Q48 70 48 78Q42 94 24 92Q8 88 8 74Q8 58 22 54Q30 54 34 44Q42 34 54 42L78 18L76 14ZM36 54A10 10 0 1 0 36 74A10 10 0 1 0 36 54Z'),
  cone: solid('M50 6Q72 6 74 28Q84 32 80 42H20Q16 32 26 28Q28 6 50 6ZM24 48H76L50 96Z'),
  needle: solid('M88 6Q96 14 84 24L20 88L12 92L16 82L78 18Q82 4 88 6ZM80 22L84 18L86 20L82 24Z') + line('M82 20Q50 6 44 30Q40 52 66 54Q86 58 78 80Q68 94 50 84', 4),
}
const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '%', '€', 'P', 'H', 'M', 'T']

/** A tile painted by hand in blue and yellow; the darkness says which colour goes there. */
const quarter = `<path d="M0 0H50V50H0Z" fill="#fff"/><path d="M0 0H50V4H4V50H0Z" fill="#666"/><path d="M50 50V22Q38 22 34 34Q22 38 22 50Z" fill="#666"/><path d="M50 50V31Q42 32 40 40Q32 42 31 50Z" fill="#bbb"/><path d="M10 10Q26 8 30 26Q12 26 10 10Z" fill="#666"/><path d="M14 14Q22 14 25 22Q17 22 14 14Z" fill="#bbb"/><path d="M50 10Q42 12 40 4H50ZM10 50Q12 42 4 40V50Z" fill="#bbb"/><circle cx="50" cy="50" r="7" fill="#444"/>`
const azulejo = [0, 1, 2, 3].map((i) => `<g transform="rotate(${i * 90} 50 50)">${quarter}</g>`).join('')

const c = (css, inside) => `<section style="${css}">${inside}</section>`
const rows = (list, css = '') => list.map(([a, b]) => `<p style="display:flex;justify-content:space-between;${css}"><span>${a}</span><b>${b}</b></p>`).join('')
const cards = {
  hours: c('background:#f3f1ea;color:#1c1c1c;padding:22px', `<h1 style="font-size:36px;letter-spacing:3px;border-bottom:4px solid;padding-bottom:8px;margin-bottom:12px">HORARIO</h1>${rows([['Lunes a viernes', ''], ['', '10:00 – 14:00'], ['', '17:00 – 20:30'], ['Sábados', '10:00 – 14:00'], ['Domingos', 'cerrado']], 'font-size:20px;line-height:1.35')}`),
  sale: c('background:#c4161c;color:#fff;text-align:center;padding-top:32px', '<h1 style="font:italic 900 50px/1.15 Aileron;letter-spacing:-3px">REBAJAS</h1><h1 style="font:900 92px/1.15 Aileron;letter-spacing:-6px">-50%</h1><p style="font-size:19px;letter-spacing:2px">HASTA AGOTAR</p>'),
  let: c('background:#f4b400;color:#111;text-align:center;padding-top:26px', '<h1 style="font:900 54px/1 Aileron">SE<br>ALQUILA</h1><p style="font:700 24px/1.6 Aileron">LOCAL 85 m²</p><h1 style="font:900 38px/1.2 Aileron">91 000 00 00</h1>'),
  menu: c('background:#20251f;color:#ece7d6;padding:14px 6px;border:10px solid #6d4526', `<h1 style="font:italic 700 29px/1.1 'Noto Serif Display';text-align:center;margin-bottom:5px">Menú del día</h1>${['Gazpacho', 'Judías blancas', 'Merluza a la romana', 'Filete con patatas'].map((t) => `<p style="font:400 17px/1.24 Vegur;text-align:center">${t}</p>`).join('')}<h1 style="font:700 38px/1.1 Vegur;text-align:center;color:#ffd97a">13,50 €</h1>`),
  prices: c('background:#fbfaf4;color:#262626;padding:18px', `<h1 style="font:700 26px/1.3 Seshat;text-align:center">CARTA</h1>${rows([['Café solo', '1,60'], ['Caña', '2,20'], ['Vermut', '3,00'], ['Tortilla', '3,80'], ['Croquetas', '9,50'], ['Bravas', '8,00'], ['Jamón', '18,00']], 'font:400 19px/1.45 Vegur;border-bottom:1px dotted #888')}`),
  pay: c('background:#fff;padding:14px;color:#222', '<svg width="100%" height="150" viewBox="0 0 170 110"><g transform="rotate(-7 85 55)"><rect x="17" y="12" width="136" height="86" rx="9" fill="#24505a"/><rect x="17" y="27" width="136" height="17" fill="#10191b"/><rect x="29" y="55" width="22" height="16" rx="3" fill="#cfae5c"/><rect x="29" y="80" width="74" height="6" fill="#d9e4e4"/></g></svg><p style="font:700 23px/1.3 Aileron;text-align:center;padding-top:12px">ACEPTAMOS<br>TARJETAS</p>'),
  open: c('background:#0f5a34;color:#fff;text-align:center;padding-top:62px;border:8px solid #fff', '<h1 style="font:900 47px/1.2 Aileron;letter-spacing:-1px">ABIERTO</h1><p style="font:300 30px/1.8 Aileron">open</p>'),
  gate: c('background:#f5f5f2;color:#1d3f96;text-align:center;border:10px solid #c22;padding-top:12px', '<h1 style="font:900 38px/1 Aileron">VADO</h1><svg width="124" height="124" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#1d3f96" stroke="#c22" stroke-width="10"/><path d="M22 22L78 78" stroke="#c22" stroke-width="10"/></svg><h1 style="font:900 25px/1 Aileron">PERMANENTE</h1>'),
  bells: c('background:linear-gradient(100deg,#b9bbbd,#8f9294 45%,#c4c6c7);padding:16px', `<div style="height:62px;border-radius:6px;background:repeating-linear-gradient(#333 0 4px,#8a8c8e 4px 10px);margin:0 40px 14px"></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px 12px">${Array.from({ length: 16 }, (_, i) => `<i style="height:27px;border-radius:4px;background:${i % 2 ? '#e8e4d2' : '#5b5d5f'};box-shadow:0 2px 3px #0008"></i>`).join('')}</div>`),
  cash: c('background:#17428f;padding:13px', '<h1 style="font:900 27px/1.1 Aileron;color:#fff;text-align:center;margin-bottom:8px">CAJERO 24 h</h1><div style="background:#c9ccce;border-radius:8px;height:176px;padding:10px;position:relative"><div style="background:linear-gradient(#a9d8ff,#4f9fe0);height:84px;width:128px;border:6px solid #1b1c1e"></div><div style="position:absolute;right:14px;top:14px;width:62px;height:12px;background:#111;border-radius:3px"></div><div style="position:absolute;right:14px;top:42px;width:62px;height:34px;background:#2f8f4e;border-radius:4px"></div><div style="position:absolute;left:14px;top:108px;width:96px;display:grid;grid-template-columns:repeat(3,1fr);gap:4px">' + '<i style="height:11px;background:#555;border-radius:2px"></i>'.repeat(12) + '</div><div style="position:absolute;right:14px;top:112px;width:92px;height:20px;background:#0c0c0d;border-radius:3px"></div></div>'),
  power: c('background:#8d9088;padding:12px', '<div style="border:4px solid #6c6f68;height:232px;position:relative"><div style="position:absolute;left:84px;top:40px;border-left:32px solid transparent;border-right:32px solid transparent;border-bottom:58px solid #e8c21a"></div><p style="position:absolute;left:111px;top:58px;font:900 38px/1 Aileron;color:#111">!</p><i style="position:absolute;right:12px;top:112px;width:14px;height:34px;background:#3a3c38;border-radius:4px"></i><div style="position:absolute;left:30px;right:50px;bottom:24px;height:48px;background:repeating-linear-gradient(#5b5e57 0 5px,#8d9088 5px 12px)"></div></div>'),
  concert: c('background:#f1b52b;color:#26130a;padding:18px', '<h1 style="font:900 66px/0.84 Aileron;letter-spacing:-4px">Gran<br>Baile</h1><p style="font:700 21px/1.3 Aileron;margin-top:14px">Orquesta Vistillas<br>sábado 14 · 21 h</p><i style="position:absolute;right:-60px;bottom:-74px;width:150px;height:150px;border-radius:50%;background:#b3231f"></i>'),
  tag: c('background:#fff;color:#111;text-align:center;padding-top:42px;border:6px solid #d8261c', '<p style="font:700 34px/1 Aileron;color:#d8261c">OFERTA</p><h1 style="font:900 88px/1.2 Aileron;letter-spacing:-5px">19,95</h1><p style="font:700 28px/1 Aileron">euros</p>'),
  plain: c('background:#e9e7df;color:#444;padding:24px', `<h1 style="font:700 30px/1.3 Vegur;text-align:center">AVISO</h1>${'<p style="height:9px;background:#8a8a86;margin:14px 0 0"></p>'.repeat(6)}`),
  camera: c('background:#ffd21f;color:#111;text-align:center;padding-top:20px', '<svg width="130" height="100" viewBox="0 0 130 100"><path d="M14 30L88 12L96 44L22 62ZM98 18L118 20L122 38L102 38ZM40 60V88H18" stroke="#111" stroke-width="8" fill="none" stroke-linejoin="round"/></svg><h1 style="font:900 34px/1.05 Aileron">ZONA<br>VIGILADA</h1>'),
  tiles: c('background:#fff', '<h1 style="font:700 48px/1.5 Vegur;text-align:center;color:#1d3f96;padding-top:60px">Vinos y<br>Aceites</h1>'),
}
const order = Object.keys(cards)
for (const [name, at] of Object.entries(CARDS)) if (order[at] !== name) throw new Error(`card ${name} should be number ${at}`)
for (const name of Object.keys(DRAWINGS)) if (!drawn[name]) throw new Error(`no drawing of ${name}`)

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true })
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 })
const style = `<style>${fonts}*{margin:0;padding:0;box-sizing:border-box}body{background:#fff;color:#000}.l{position:absolute;left:0;white-space:nowrap;padding:60px 120px;line-height:1.25}section{position:relative;width:256px;height:256px;overflow:hidden;font-family:Aileron}h1,p{font-weight:inherit;font-size:inherit}h1{font-weight:800}</style>`
const typed = LINES.map(([text, face], i) => ({ text, face: FACES[face], i })).filter((l) => l.face.family !== 'stroke')
await page.setContent(`${style}${typed.map(({ text, face, i }) => `<div class="l" id="l${i}" style="top:${i * 420}px;font:${face.css} 220px/1.25 '${face.family}';letter-spacing:${face.track}em">${(face.caps ? text.toUpperCase() : text).replace('&', '&amp;')}</div>`).join('')}`)
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(300)
for (const { i } of typed) await page.screenshot({ path: `${OUT}/line-${i}.png`, clip: await page.locator(`#l${i}`).boundingBox(), fullPage: true })
const sheet = async (name, body) => { await page.setContent(style + body); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200); await page.screenshot({ path: `${OUT}/${name}.png` }) }
const grid = (cells) => `<div style="display:grid;grid-template-columns:repeat(4,256px)">${cells.join('')}</div>`
await sheet('drawings', grid(Object.keys(DRAWINGS).map((k) => `<svg width="256" height="256" viewBox="-14 -14 128 128">${drawn[k]}</svg>`)))
await sheet('digits', grid(digits.map((d) => `<section style="font:700 236px/256px Vegur;text-align:center">${d}</section>`)))
await sheet('azulejo', `<svg width="1024" height="1024" viewBox="0 0 100 100">${azulejo}</svg>`)
await sheet('cards', grid(order.map((k) => cards[k])))
await browser.close()
