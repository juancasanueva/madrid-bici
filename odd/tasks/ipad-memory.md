# The city on an iPad

Objective: the game opens in Safari on an iPad instead of being thrown out for want of memory. Branch `feat/ipad-memory` from `9e02ae1`; delivery `ask-on-risk`; tests `npm test`, types `npx tsc --noEmit`, build `npx vite build`; memory measured in a WebKit window on macOS (WKWebView, 1032x1290).

## Specs

- **S1** What the user sees on the iPad: "The page reloads by itself, or "A problem repeatedly occurred"".
- **S2** "Pause the wall while the main thread is blocked. It's a small change, and the only visible difference is that the tiles hold still for those seconds."
- **S3** "Make texture uploads leaner. three.js hands over a whole texture stack again for every layer: 3.6 GB in total, when 343 MB is enough. Also free images once they're uploaded."
- **S4** "Add a tablet mode with half-size textures and fewer people and cars. Desktop keeps its current quality."
- **S5** Assumption, not asked for: phones get the tablet mode too, and `?small=1` or `?small=0` chooses by hand, to try it on a computer.

## Tasks

- [x] **T1** (S2) The wall waits for the page in WebKit. Inline. `1132a7b`; both pacing tests red before, green after.
- [x] **T2** (S3) Only the layer that is meant is handed over; pictures and numbers are let go once the graphics card has them. Inline. `e69a219`; tests written with the code.
- [x] **T3** (S4, S5) Tablet mode. Inline. `87ba1d6`, and the blur of the rooms behind the windows right after it.
- [x] **T4** README, all checks, the numbers afterwards. Inline.

## Log

- **L1** 2026-12-26, the user, to the three steps quoted in S2 to S4: "yes, go ahead with all three on a branch".
- **L2** Before, published site and local build alike: 9.7 to 10.4 GB at the most, 4.1 to 4.9 GB once open. Without the wall 4.5 GB at the most: while the main thread draws the first picture (17 s in WebKit) every frame of the wall stays in memory, 5.3 MB sixty times a second.
- **L3** The simulator of an iPad has no graphics device for WebGPU: it cannot show the game. Only a real iPad can prove S1.
- **L4** Afterwards, tablet mode at the pixel density of an iPad (2), shaders new: 3.2 GB at the most, 2.1 GB once open. The whole city at density 1: 4.4 to 4.9 GB at the most, 3.1 to 3.2 GB once open. Written to textures: 3655 MB before, 343 MB after. The old build was never measured to the end at density 2.
- **L5** What an iPad allows a page is not known here, nor which iPad it is: S1 stays open until the user has tried it. With new shaders WebKit on a Mac still takes 57 s to open, as before.
- **L6** Found in Chrome, which had not been tried until the end: computers were sent the halved pictures too, and the game did not start. A test that said so was wrong; it now asks for both cases, red before the fix.
- **L7** Seen in Chrome, four places, both hours and back again: the whole city differs from the old build no more than the old build from itself (mean 1.4 to 2.3 of 255). Title page and resizing in both sizes. 650 tests.
- **L8** Tried and dropped: the wall without smoothed edges saves nothing that can be measured.
- **L9** An independent check of the order of events (wall, workers, letting go) found no blocker, and one slip: floors and ceilings behind the windows were blurred one step too much in tablet mode. Corrected. Known price: going back to an hour fetches its sky again.
- **L10** WebKit draws nothing in a window nobody sees: with the screen locked the measurements stand still before the city is built and look far too good.
