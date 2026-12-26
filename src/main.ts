import { straight, Title } from './title/title'

// The page is small and there at once; the game comes after it.
const title = new Title(straight(new URLSearchParams(location.search)))
import('./game').then(({ start }) => start(title)).catch((error) => {
  console.error(error)
  ;(window as any).failed = true
  title.fail(error)
})
