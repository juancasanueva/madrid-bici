import { start } from './game'

start().catch((error) => {
  console.error(error)
  ;(window as any).failed = true
  const line = document.getElementById('line')
  if (line) line.textContent = String(error?.message ?? error)
})
