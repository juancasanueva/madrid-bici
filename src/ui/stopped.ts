/** Told on phones and tablets when the browser threw the page out: the game waits for a tap, for a browser gives up on a page that dies again and again. */
import { tellStart, type Start } from '../core/diary'
import { make } from './make'

export function stopped(start: Start, title = 'The game was thrown out last time', tap = 'Try again') {
  const card = make('div', 'stopped', document.body), box = make('div', '', card)
  card.setAttribute('role', 'alertdialog')
  card.setAttribute('aria-label', title)
  make('h2', '', box, title)
  make('p', '', box, tellStart(start))
  if (start.fault) make('p', 'fault', box, start.fault)
  make('p', '', box, 'This device has probably too little memory for the city.')
  const again = make('button', '', box, tap)
  make('a', '', box, 'See how much it allows').setAttribute('href', './limit.html')
  again.focus({ preventScroll: true })
  return new Promise<void>((go) => { again.onclick = () => { card.remove(); go() } })
}
