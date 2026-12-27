/**
 * A browser may start from the page and the program it has in its memory, as phones do when they open an old tab, while the city comes from the server.
 * After an update the two do not fit: the old program took the new paving of a square for water. So the server is asked which program belongs to its city.
 */
const KEY = 'madrid-program'

/** The program a page starts. */
export const program = (html: string) => /<script[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/.exec(html)?.[1] ?? null

interface From {
  /** The program that runs here, as its page names it. */
  mine: string | null
  where: string
  ask: (where: string, how: RequestInit) => Promise<Response>
  reload: () => void
  box: () => Pick<Storage, 'getItem' | 'setItem'>
}
const here = (): From => ({
  mine: document.querySelector('script[type=module][src]')?.getAttribute('src') ?? null,
  where: location.href.split('#')[0], ask: (where, how) => fetch(where, how), reload: () => location.reload(), box: () => sessionStorage,
})

/** Loads the page afresh if the server has another program than this one, for each such program once; tells whether it does. */
export async function renew({ mine, where, ask, reload, box }: From = here()): Promise<boolean> {
  try {
    const page = await ask(where, { cache: 'no-store' }), theirs = page.ok ? program(await page.text()) : null
    if (!mine || !theirs || theirs === mine || box().getItem(KEY) === theirs) return false
    // The browser would start from the old page again if its memory did not get the new one.
    await ask(where, { cache: 'reload' })
    box().setItem(KEY, theirs)
    reload()
    return true
  } catch { return false }
}
