import { start } from './game'
import { Cover } from './ui/cover'

const cover = new Cover(document.getElementById('line')!)
start(cover).catch((error) => {
  console.error(error)
  ;(window as any).failed = true
  cover.fail(error)
})
