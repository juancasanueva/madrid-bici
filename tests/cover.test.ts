import { describe, expect, it } from 'vitest'
import { Cover } from '../src/ui/cover'

describe('the line on the cover', () => {
  it('says how far the city has come', () => {
    const line = { textContent: '' }, cover = new Cover(line)
    cover.say('fetching the city 20%')
    expect(line.textContent).toBe('fetching the city 20%')
  })
  it('goes on telling what went wrong, whatever still comes', () => {
    const line = { textContent: '' }, cover = new Cover(line)
    cover.fail(new Error('city/meta.json: 404'))
    cover.say('fetching the city 100%')
    expect(line.textContent).toBe('city/meta.json: 404')
  })
  it('tells what went wrong first, also when it is only a word', () => {
    const line = { textContent: '' }, cover = new Cover(line)
    cover.fail('no way')
    cover.fail(new Error('and then this'))
    expect(line.textContent).toBe('no way')
  })
})
