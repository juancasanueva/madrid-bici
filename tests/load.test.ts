import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { Line, type Job } from '../src/core/load'
import { needs } from '../src/needs'

const job = (path: string, kind: 'bytes' | 'picture' = 'bytes') => ({ path, kind }) as Job
/** A line whose files come when they are told to. */
function line(lanes: number) {
  const going = new Map<string, { come: (v: unknown) => void; lose: (e: Error) => void }>(), asked: string[] = []
  const it = new Line((j) => new Promise((come, lose) => { asked.push(j.path); going.set(j.path, { come, lose }) }), lanes)
  return { it, asked, going }
}
const soon = () => new Promise((go) => setTimeout(go))

describe('files that are asked for ahead', () => {
  it('go in order, only so many at once', async () => {
    const { it: l, asked, going } = line(2)
    l.ahead([job('a'), job('b'), job('c')])
    expect(asked).toEqual(['a', 'b'])
    going.get('b')!.come(1)
    await soon()
    expect(asked).toEqual(['a', 'b', 'c'])
  })
  it('are fetched once and handed over when somebody wants them', async () => {
    const { it: l, asked, going } = line(2)
    l.ahead([job('a')])
    going.get('a')!.come('here')
    expect(await l.get(job('a'))).toBe('here')
    expect(asked).toEqual(['a'])
    // Whoever wants it again gets a new one: the first may have been given away.
    void l.get(job('a'))
    expect(asked).toEqual(['a', 'a'])
  })
  it('jump the queue as soon as somebody waits for them', async () => {
    const { it: l, asked, going } = line(1)
    l.ahead([job('a'), job('b'), job('c')])
    void l.get(job('c'))
    going.get('a')!.come(1)
    await soon()
    expect(asked).toEqual(['a', 'c'])
  })
  it('keep their place when whoever wants them can wait', async () => {
    const { it: l, asked, going } = line(1)
    l.ahead([job('a'), job('b'), job('c')])
    void l.get(job('c'), true)
    void l.get(job('d'), true)
    for (const p of ['a', 'b', 'c']) { going.get(p)!.come(1); await soon() }
    expect(asked).toEqual(['a', 'b', 'c', 'd'])
  })
  it('do not hold up the others when one is lost, and the loss is told to whoever wants it', async () => {
    const { it: l, asked, going } = line(1)
    l.ahead([job('a'), job('b')])
    going.get('a')!.lose(new Error('a: 404'))
    await soon()
    expect(asked).toEqual(['a', 'b'])
    await expect(l.get(job('a'))).rejects.toThrow('a: 404')
  })
  it('tell how far they are', async () => {
    const { it: l, going } = line(4), told: number[] = []
    l.onCome = (share) => told.push(share)
    l.ahead([job('a'), job('b')])
    going.get('a')!.come(1)
    await soon()
    going.get('b')!.come(1)
    await soon()
    expect(told).toEqual([0.5, 1])
  })
})

describe('what the first picture needs', () => {
  const root = join(__dirname, '..')
  it('lies in the public folder, each file once', () => {
    for (const hour of ['evening', 'afternoon'] as const) {
      const paths = needs(hour).map((j) => j.path)
      expect(new Set(paths).size).toBe(paths.length)
      for (const p of paths) expect(existsSync(join(root, 'public', p)), p).toBe(true)
    }
  })
  it('leaves nothing out that a source file asks for by name', () => {
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : f.name.endsWith('.ts') ? [join(dir, f.name)] : []))
    const known = new Set([...needs('evening'), ...needs('afternoon')].map((j) => j.path))
    // Only asked for by the development server.
    known.add('look/air.json')
    for (const f of files(join(root, 'src'))) for (const [, path] of readFileSync(f, 'utf8').matchAll(/(?:json|bytes|floats|packed|moving|mesh|models|shaded|picture|squares|hung)(?:<[^>]*>)?\('([a-z]+\/[^'$]+)'/g)) expect(known.has(path), `${path} in ${f}`).toBe(true)
  })
})
