import { attend, crashed, Diary } from './core/diary'
import { renew } from './core/fresh'
import { small } from './core/small'
import { straight, Title } from './title/title'
import { stopped } from './ui/stopped'

void renew()
/** Computers have memory enough and keep none. */
const diary = small ? new Diary() : null
if (diary) {
  if (crashed(diary.last)) await stopped(diary.last!)
  attend(diary, () => { const { frames } = window as any; return typeof frames === 'number' ? frames : undefined })
}
// The page is small and there at once; the game comes after it.
const title = new Title(straight(new URLSearchParams(location.search)))
import('./game').then(({ start }) => start(title, diary)).catch((error) => {
  console.error(error)
  ;(window as any).failed = true
  diary?.stop('failed', String(error?.message ?? error))
  title.fail(error)
})
