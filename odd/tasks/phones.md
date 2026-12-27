# The game on phones and tablets

Objective: the game runs on an iPhone 17 and an iPad, while computers keep all they have. First round: branch `feat/phone-limit`, merged as pull request #12. Second round: branch `feat/phone-memory` from `main` (`17407fe`), merged as pull request #13. Third round: branch `fix/phone-pedal`, merged as pull request #14. Fourth round: branch `feat/phone-stick`, merged as pull request #15. Done: the user plays it on both, see L14. Delivery: ask-on-risk, one pull request a round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pages tried in a headless Chromium at the size of an iPhone (402x874 at 3). Only the user's own devices can prove S1.

## Specs

- **S1** "The game does not run on the iphone 17 or iPad. We need to make mobile versions so that in the PC we have all the quality for it will also run on phones."
- **S2** "The game notes how far it got, so after a crash it can show where it stopped."
- **S3** "A small test page measures how much memory your iPhone and iPad really allow." "You'd open one link on each device and tell me what it says."
- **S4** Assumptions, not asked for: only the lighter city keeps the diary and shows the card, computers see no change; after a crash the game waits for a tap instead of starting again by itself, or Safari gives up on the page; closing the page or leaving the app is no crash; the test page starts nothing by itself, tells beforehand that it will be thrown out, and on a computer stops at 512 MB; nothing is sent anywhere, the results stay in the browser.
- **S5** The plan the user agreed to: "Your results decide the next step: If the limit is around 2 GB, as I expect, I'll make the phone version fit well below it: loading in turns first, then lighter landmarks and textures."
- **S6** Budget for S5, my own reckoning: the iPhone 17 throws a page out at about 1950 MB, and Safari needs several hundred more than Chromium counts for the same page. So the lighter city stays below 1000 MB counted at its peak, better 800, and below 700 once open (`node tools/weigh.mjs`). Computers look as before.
- **S7** "ok, it loads on the iphoine. How to I peddal?" and then "it does not work": a left thumb held on the screen rides on an iPhone, too.
- **S8** What the user said yes to: "The stick would be visible on the left from the start, with 'Hold to pedal' next to it until they've ridden their first few metres. It's a small change, and only for phones and tablets."

## Tasks

- [x] **T1** (S2, S4) The diary: stages, crash or left on purpose, the card after a crash. Inline. `f443e7c`, tests red before.
- [x] **T2** (S3, S4) The test page: graphics memory, script memory, both together; goes on after a crash. Inline. `7cbcf0f`, tests red before.
- [x] **T3** (S2, S3) README, all checks, both pages tried with real crashes. Inline. In the commit after them.
- [ ] **T4** (S3) The numbers of the user's iPhone and iPad. iPhone 17 done, see L7. The iPad's were never sent and are no longer needed, for the game runs there.
- [x] **T5** (S6) `tools/weigh.mjs` measures the peak, stage by stage, and what the largest pieces are. Inline. `5c77386`.
- [x] **T6** (S5, S6) Bays of the great houses are kept once, with a short record for every place (a herd), instead of a copy each. Inline. `b80391a`, tests red before.
- [x] **T7** (S5, S6) Smaller maps on phones: lamplight, marks, signs, picture from the air, shadow, movements of the people. Inline. `c49e1e4`, `9c5a71e`, tests red before.
- [x] **T8** (S5, S6) What the graphics card has is let go at once, lists as well; the heavy parts come one after another. Inline. `c49e1e4`, tests red before.
- [x] **T9** (S1, S5) README, all checks, pictures of the computer version before and after. Inline. In the last commit.
- [x] **T10** (S1, S5) Shorter shaders for the house fronts, because the iPhone stopped while making them. Inline. `0a1492e`.
- [x] **T11** (S1) The user tries the lighter city on the iPhone 17 and the iPad. See L12 to L14.
- [x] **T12** (S1, S7) The thumb pedals on iPhones and iPads whatever number the touch has, and also when it rests on the round map. Inline. `9870654`, tests red before.
- [x] **T13** (S8) The stick lies on the left from the start, with "Hold to pedal" beside it for the first five metres. Inline. `facb564`, tests red before.

## Log

- **L1** 2026-12-26, verbatim: "The game does not run on the iphone 17 or iPad. We need to make mobile versions so that in the PC we have all the quality for it will also run on phones. How can we do that?" And to the plan of four steps, the first being the diary and the test page: "yes, start with finding the real limit"
- **L2** Known so far: a log on the three.js forum shows a page process on iOS 26 with a limit of 2048 (MB); WebKit marks WebGPU memory as owned by the page (`Device::setOwnerWithIdentity`), so graphics and script memory probably share one budget. What the user's devices show is not known.
- **L3** Measured in Chromium, lighter city at the size of an iPhone: graphics 954 MB (textures 482, buffers 472, of which landmarks 228), script arrays 1.0 GB at the most while opening and 304 MB left, 106 pipelines, 148 shaders. No cars and no people change nothing. Computers, 1920x1080: graphics 1845 MB.
- **L4** Tried in Chromium at the size of an iPhone, on the development server and on the built files, the page killed on purpose: the game says "Stopped while bringing the cars, about 2 seconds after the start." and waits for a tap; the test page comes back with "128 MB were fine, thrown out at 192 MB" and goes on. Leaving half way does not count. A lost graphics card (its message called by hand) shows the card once, loading again asks nothing. Computers keep no diary. 666 tests, types, build, light check.
- **L5** Found while trying: the start button could be tapped before the page was ready; now it waits. The notes of the game came only after the graphics card had answered; now they come first.
- **L6** Not known until a real device has tried it: whether Safari keeps the last note when it throws a page out, and whether its limit is the same for every page.
- **L7** 2026-12-26, verbatim: "its an iphone 17", with three pictures. Safari 27.2: graphics memory 1920 MB fine, thrown out at 1984; script memory 1984 fine, thrown out at 2048; both together 1920 fine, thrown out at 1984. So it is one budget of about 2 GB for the page, and Safari does keep the last note (L6). The game stopped "while making the shaders", about 5 seconds after the start.
- **L8** Weighed in the evening, 402x874 at 3: 1950 MB at the peak (graphics 1029, page 920), once open 1030 and 316. Bays and single things of the landmarks: 200 lumps with 5.17 million corners, 324 MB on the graphics card and as much again in the page until the shaders are made. Lists for the shaders 93 MB, kept twice for good. Lamplight 86 MB, signs 39, people 41, picture from the air 29.
- **L9** Weighed after T6 to T10, evening, 402x874 at 3, Chromium: 783 MB at the peak with everything thrown out that is no longer needed (1903 before), 1377 MB when Chromium collects no garbage at all (1950 before). Riding: 608 MB on the graphics card (1029 before) and about 170 in the page. Afternoon the same within 10 MB. Better than the budget of S6 where only what is needed counts; Safari's own share is unknown until T11.
- **L10** The fragment shader of the house fronts was 243,000 letters long: choosing one of four channels with `select` wrote the reading of the sheet of signs down four times, in 22 places, and a search of ten steps was written out. Now 190,000 and 171,000 for the two of them, 132 readings instead of 228. Nine shop signs, one of each kind, look the same up close.
- **L11** Checks: 683 tests, types, build, the light still belongs to the city, the pages after a crash, riding and changing the hour on the lighter city at 16.7 ms a picture. Computers: 8 views in the evening against the published version and 7 in the afternoon against the step before, only leaves and water differ. `tools/close.mjs` had stopped working for what stands still, because its places now lie on the graphics card only; it reads them back.
- **L12** 2026-12-27, verbatim: "ok, it loads on the iphoine. How to I peddal?", then "it does not work". WebKit on iOS begins to count touches at `arc4random()` (`WKTouchEventsGestureRecognizer.mm`) and hands the number over as a signed `long`, so it is below nothing in about half of all starts of Safari. The controls took a number below nothing for "no thumb". Tried on the published page with such numbers: 0 km/h, no stick. Chromium only gives small numbers, so no check had seen it. The round map, where the left thumb rests, swallowed the touch as well and opened the map. Now "no thumb" is null, and a thumb held on the map rides while a short tap opens it. Checks: 701 tests, types, build, the built game ridden with both kinds of numbers.
- **L13** 2026-12-27, verbatim: "yes, it pedals now", and to the stick: "yes, build that". The hint now begins with "Hold left thumb: pedal". On a phone on its side the round map is as small as on one held upright, or the stick would not fit over it, and the hint moves beside the stick. Stick and bell are gone while the large map is open. Looked at as a phone upright (402x740) and on its side (800x340), an iPad (820x1100) and a computer, which has no stick. 705 tests, types, build.
- **L14** 2026-12-27, verbatim: "it plays weel on both", after being asked for a ride of about five minutes on the iPhone 17 and for the game on the iPad. S1 is met.
