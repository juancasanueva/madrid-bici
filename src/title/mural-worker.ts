/** The wall of tiles beside the main thread, which is busy building the city. */
import { Mural, type Pictures } from './mural'
import { play, type Word } from './play'

const post = (word: string) => (self as any).postMessage(word)
let told: ((word: Word) => void) | null = null, early: Word[] = []
self.onmessage = ({ data }: MessageEvent<{ canvas: OffscreenCanvas; pictures: Promise<Pictures> } & Word>) => {
  if (data.canvas) {
    void bring(data as any).catch((error) => { console.warn('The wall of tiles is missing:', error); post('flat') })
  } else if (told) told(data)
  else early.push(data)
}
async function bring({ canvas, painting, pieces, ...first }: { canvas: OffscreenCanvas; painting: string; pieces: string } & Word) {
  const [a, b] = await Promise.all([painting, pieces].map(async (url) => {
    const answer = await fetch(url)
    if (!answer.ok) throw new Error(`${url}: ${answer.status}`)
    return createImageBitmap(await answer.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  }))
  told = play(new Mural(canvas, { painting: a, pieces: b }), first, post)
  for (const word of early) told(word)
  early = []
}
