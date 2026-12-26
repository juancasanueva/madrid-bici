/** The wall of tiles beside the main thread, which is busy building the city. */
import { Mural } from './mural'
import { play, type First, type Word } from './play'

const post = (word: string) => (self as any).postMessage(word)
let told: ((word: Word) => void) | null = null, early: Word[] = []
self.onmessage = ({ data }: MessageEvent<First | Word>) => {
  if ('canvas' in data) {
    // A graphics card that is short of memory may take the canvas away: the painting hangs there without tiles, then.
    data.canvas.addEventListener('webglcontextlost', () => post('flat'))
    void bring(data).catch((error) => { console.warn('The wall of tiles is missing:', error); post('flat') })
  } else if (told) told(data)
  else early.push(data)
}
async function bring({ canvas, painting, pieces, ...first }: First) {
  const [a, b] = await Promise.all([painting, pieces].map(async (url) => {
    const answer = await fetch(url)
    if (!answer.ok) throw new Error(`${url}: ${answer.status}`)
    return createImageBitmap(await answer.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  }))
  told = play(new Mural(canvas, { painting: a, pieces: b }), first, post)
  for (const word of early) told(word)
  early = []
}
