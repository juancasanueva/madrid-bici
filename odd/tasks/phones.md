# The game on phones and tablets

Objective: the game runs on an iPhone 17 and an iPad, while computers keep all they have. Branch `feat/phone-limit` from `main` (`09972d1`). Delivery: ask-on-risk, one pull request a round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pages tried in a headless Chromium at the size of an iPhone (402x874 at 3). Only the user's own devices can prove S1.

## Specs

- **S1** "The game does not run on the iphone 17 or iPad. We need to make mobile versions so that in the PC we have all the quality for it will also run on phones."
- **S2** "The game notes how far it got, so after a crash it can show where it stopped."
- **S3** "A small test page measures how much memory your iPhone and iPad really allow." "You'd open one link on each device and tell me what it says."
- **S4** Assumptions, not asked for: only the lighter city keeps the diary and shows the card, computers see no change; after a crash the game waits for a tap instead of starting again by itself, or Safari gives up on the page; closing the page or leaving the app is no crash; the test page starts nothing by itself, tells beforehand that it will be thrown out, and on a computer stops at 512 MB; nothing is sent anywhere, the results stay in the browser.
- **S5** Proposed and not authorised yet: loading in turns, lighter phone files, simpler light and effects.

## Tasks

- [x] **T1** (S2, S4) The diary: stages, crash or left on purpose, the card after a crash. Inline. `f443e7c`, tests red before.
- [x] **T2** (S3, S4) The test page: graphics memory, script memory, both together; goes on after a crash. Inline. `7cbcf0f`, tests red before.
- [x] **T3** (S2, S3) README, all checks, both pages tried with real crashes. Inline. In the commit after them.
- [ ] **T4** (S3) The numbers of the user's iPhone and iPad. Waits for the user.

## Log

- **L1** 2026-12-26, verbatim: "The game does not run on the iphone 17 or iPad. We need to make mobile versions so that in the PC we have all the quality for it will also run on phones. How can we do that?" And to the plan of four steps, the first being the diary and the test page: "yes, start with finding the real limit"
- **L2** Known so far: a log on the three.js forum shows a page process on iOS 26 with a limit of 2048 (MB); WebKit marks WebGPU memory as owned by the page (`Device::setOwnerWithIdentity`), so graphics and script memory probably share one budget. What the user's devices show is not known.
- **L3** Measured in Chromium, lighter city at the size of an iPhone: graphics 954 MB (textures 482, buffers 472, of which landmarks 228), script arrays 1.0 GB at the most while opening and 304 MB left, 106 pipelines, 148 shaders. No cars and no people change nothing. Computers, 1920x1080: graphics 1845 MB.
- **L4** Tried in Chromium at the size of an iPhone, on the development server and on the built files, the page killed on purpose: the game says "Stopped while bringing the cars, about 2 seconds after the start." and waits for a tap; the test page comes back with "128 MB were fine, thrown out at 192 MB" and goes on. Leaving half way does not count. A lost graphics card (its message called by hand) shows the card once, loading again asks nothing. Computers keep no diary. 666 tests, types, build, light check.
- **L5** Found while trying: the start button could be tapped before the page was ready; now it waits. The notes of the game came only after the graphics card had answered; now they come first.
- **L6** Not known until a real device has tried it: whether Safari keeps the last note when it throws a page out, and whether its limit is the same for every page.
