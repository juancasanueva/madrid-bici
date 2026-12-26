import { describe, expect, it } from 'vitest'
import { Tiles } from '../src/title/tiles'
import { straight } from '../src/title/title'
import { arrange } from '../src/title/wall'

const wall = arrange(1440, 900), pass = (tiles: Tiles, seconds: number, each?: () => void) => { for (let t = 0; t < seconds; t += 1 / 60) { tiles.step(1 / 60); each?.() } }
const shown = (tiles: Tiles) => tiles.poses.filter((p) => p.shown > 0).length
/** A wall that stands and is fired. */
const fired = (still = false) => { const tiles = new Tiles(wall, still); tiles.share = 1; tiles.ready = true; pass(tiles, 7); expect(tiles.whole && tiles.fired).toBe(true); return tiles }
/** How far a tile is turned, radians. */
const lean = (tiles: Tiles, i: number) => 2 * Math.acos(Math.min(1, Math.abs(tiles.poses[i].q[3])))
const plate = wall.pieces.find((p) => p.name === 'plate')!.ink, on = (x: number, y: number) => wall.tiles.findIndex((t) => Math.abs(t.x - x) <= t.w / 2 && Math.abs(t.y - y) <= t.h / 2)

describe('the tiles on the wall', () => {
  it('are laid as far as the city has come, and no further', () => {
    const tiles = new Tiles(wall)
    pass(tiles, 1)
    expect(shown(tiles)).toBe(0)
    tiles.share = 0.4
    pass(tiles, 4)
    expect(shown(tiles)).toBe(Math.floor(0.4 * tiles.all))
    expect(tiles.whole).toBe(false)
    tiles.share = 1
    pass(tiles, 4)
    expect(shown(tiles)).toBe(tiles.all)
    expect(tiles.whole).toBe(true)
  })
  it('come one after the other, even when everything is there at once', () => {
    const tiles = new Tiles(wall)
    tiles.share = 1
    pass(tiles, 0.5)
    expect(shown(tiles)).toBeGreaterThan(tiles.all * 0.15)
    expect(shown(tiles)).toBeLessThan(tiles.all * 0.45)
  })
  it('are laid with the name first', () => {
    const tiles = new Tiles(wall)
    tiles.share = 0.25
    pass(tiles, 2)
    for (const name of ['mad', 'rid']) { const { ink } = wall.pieces.find((p) => p.name === name)!; expect(tiles.poses[on(ink.x + ink.w / 2, ink.y + ink.h / 2)].shown).toBe(1) }
    expect(tiles.poses[on(plate.x + plate.w / 2, plate.y + plate.h / 2)].shown).toBe(1)
  })
  it('are fired only when all are laid and the city is there', () => {
    const tiles = new Tiles(wall)
    tiles.share = 1
    pass(tiles, 5)
    expect(tiles.fire).toBeLessThan(0)
    const early = new Tiles(wall)
    early.ready = true
    early.share = 0.5
    pass(early, 5)
    expect(early.fire).toBeLessThan(0)
    early.share = 1
    pass(early, 5)
    expect(early.fired).toBe(true)
  })
  it('open under the pointer and close behind it, but only onto a city that is there', () => {
    const { x, y } = wall.tiles.find((t) => t.kind === 'field' && t.x > wall.wide * 0.8 && t.y > wall.high * 0.6)!, i = on(x, y)
    const early = new Tiles(wall)
    early.share = 1
    early.pointer = { x, y }
    pass(early, 5)
    expect(lean(early, i)).toBeLessThan(0.1)
    expect(early.poses[i].bed).toBe(1)
    const tiles = fired()
    tiles.pointer = { x, y }
    pass(tiles, 1.5)
    expect(lean(tiles, i)).toBeGreaterThan(1.5)
    expect(tiles.poses[i].bed).toBe(0)
    const far = tiles.poses.filter((_, k) => Math.hypot(wall.tiles[k].x - x, wall.tiles[k].y - y) > wall.tile * 2.5)
    for (const p of far) expect(p.open).toBeLessThan(1e-3)
    tiles.pointer = { x: 1e5, y: 1e5 }
    pass(tiles, 2.5)
    expect(lean(tiles, i)).toBeLessThan(0.02)
    expect(tiles.poses[i].bed).toBe(1)
  })
  it('keep the cartouche shut, where one reads and presses', () => {
    const tiles = fired(), x = plate.x + plate.w / 2, y = plate.y + plate.h / 2
    tiles.pointer = { x, y }
    pass(tiles, 1.5)
    expect(lean(tiles, on(x, y))).toBeLessThan(0.02)
  })
  it('open now and then by themselves when nobody touches them', () => {
    const tiles = fired()
    let open = 0
    pass(tiles, 8, () => { open = Math.max(open, tiles.poses.filter((p) => p.open > 1).length) })
    expect(open).toBeGreaterThan(0)
    expect(open).toBeLessThan(5)
  })
  it('all fall, those near by first, and leave nothing behind', () => {
    const tiles = fired(), from = { x: 200, y: 700 }
    tiles.fall(from.x, from.y)
    pass(tiles, 0.4)
    const away = (fallen: boolean) => { const at = tiles.poses.flatMap((p, i) => ((p.y !== 0 || p.shown === 0) === fallen ? [Math.hypot(wall.tiles[i].x - from.x, wall.tiles[i].y - from.y)] : [])); return at.reduce((a, b) => a + b, 0) / at.length }
    expect(away(true)).toBeLessThan(away(false))
    expect(tiles.empty).toBe(false)
    pass(tiles, 3.6)
    expect(tiles.empty).toBe(true)
    for (const p of tiles.poses) expect(p.bed).toBe(-1)
  })
  it('go on where they were when the window changes: laid as far, no door flung open', () => {
    const other = arrange(844, 390), half = new Tiles(wall)
    half.share = 0.4
    pass(half, 4)
    const next = new Tiles(other)
    next.resume(half)
    next.step(1 / 60)
    expect(Math.abs(shown(next) / next.all - 0.4)).toBeLessThan(0.02)
    expect(next.fire).toBeLessThan(0)
    const turned = new Tiles(other)
    turned.resume(fired())
    let open = 0
    pass(turned, 0.5, () => { expect(shown(turned)).toBe(turned.all); expect(turned.whole && turned.fired).toBe(true); open = Math.max(open, ...turned.poses.map((p) => Math.abs(p.open))) })
    expect(open).toBeLessThan(0.05)
    pass(turned, 8, () => { open = Math.max(open, ...turned.poses.map((p) => Math.abs(p.open))) })
    expect(open).toBeGreaterThan(1)
    expect(open).toBeLessThan(2.6)
  })
  it('do not move for those who asked for less movement', () => {
    const tiles = fired(true), { x, y } = wall.tiles.find((t) => t.kind === 'field' && t.y > wall.high * 0.6)!
    tiles.pointer = { x, y }
    pass(tiles, 3, () => { for (const p of tiles.poses) { expect(Math.abs(p.x) + Math.abs(p.y)).toBeLessThan(1e-9); expect(p.q[3]).toBe(1) } })
    tiles.fall(x, y)
    pass(tiles, 1.2)
    expect(tiles.empty).toBe(true)
  })
})

describe('links that go straight into the city', () => {
  it('skip the title page: a place, a view, a ride', () => {
    for (const q of ['view=1,2,3', 'ride', 'on=Gran_Vía', 'at=1,2,90', 'fly=0.4', 'demo=0.4', 'hour=afternoon&ride']) expect(straight(new URLSearchParams(q)), q).toBe(true)
  })
  it('do not skip it otherwise', () => {
    for (const q of ['', 'hour=afternoon', 'scale=0.5', 'light=anew']) expect(straight(new URLSearchParams(q)), q).toBe(false)
  })
})
