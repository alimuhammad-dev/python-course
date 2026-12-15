# Phase 01B visual review

The `/playground` route uses an original procedural espresso machine, cup, beans and grounds. Scrubbing the timeline separates the shell, group head, portafilter, wand and drip tray. Guide lines show the direction of travel, and the grounds settle in the portafilter. The static view uses the 01A studio poster and keeps the parts guide available. [Poster provenance](../../landing-research.md)

## Captures

| View | Capture |
| --- | --- |
| 1440 × 900, assembled | [0%](assembled.jpg) |
| 1440 × 900, halfway | [50%](halfway.jpg) |
| 1440 × 900, exploded | [100%](exploded.jpg) |
| 390 × 844, halfway | [Phone viewport](mobile-halfway.jpg) |
| 390 × 844, reduced motion | [Static poster and parts guide](reduced-motion.jpg) |
| 1440 × 900, WebGL disabled | [Static fallback](webgl-fallback.jpg) |

Additional desktop checkpoints follow the assembly timeline. [20%](scroll-020.jpg) · [40%](scroll-040.jpg) · [60%](scroll-060.jpg) · [80%](scroll-080.jpg)

## Verification

- `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` passed in `apps/web` using Node 24.18.0 and Next.js 16.5.1. The build prerendered `/` and `/playground`.
- Local Playwright 1.65.2 with headless Chromium 159.0.8154.6 exercised the production build on Windows. The page fit at 360, 390, 768 and 1440 CSS pixels. The skip link received first focus; Arrow Right, Home and End operated the slider. Scrolling to 100%, back to 50% and back to 0% returned matching canvas captures at the repeated checkpoints.
- Chromium checked the system reduced-motion preference at load and while open, manual static mode, WebGL disabled, WebGL context loss and retry, and JavaScript disabled. The fallback retained the poster and parts guide. The run recorded zero console errors, uncaught page errors or HTTP responses of 400 or above.
- A separate Playwright run held the ScrollTrigger script request. The poster and loading text stayed visible while the slider stayed hidden. After the script loaded, the End key moved the timeline to 100% and dragging the thumb returned it to about 50%.
- For a manual review, run `npm.cmd run start -- --hostname 127.0.0.1 --port 3174` from `apps/web` after the build, then open `http://127.0.0.1:3174/playground`. Use Home and End with the timeline focused, then scroll back to reassemble the machine.

The scene uses Three.js 0.187.0 and GSAP 3.15.1. The workbench checks WebGL 2 before fetching its rendering and motion code. [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer) · [Three.js license](https://github.com/mrdoob/three.js/blob/dev/LICENSE) · [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [GSAP license](https://gsap.com/community/standard-license/)

## Rendering measurements

Headless Chromium drove three alternating scroll passes of 2.35 seconds each on the local production build, at device scale factor 1. The draw rate counts animation-frame intervals that included a WebGL draw. The p95 column reports the interval between animation-frame callbacks.

| Renderer | Viewport | Draws per second | p95 frame interval |
| --- | ---: | ---: | ---: |
| Intel HD Graphics 520, ANGLE D3D11 | 1440 × 900 | 58.7 | 16.8 ms |
| Intel HD Graphics 520, ANGLE D3D11 | 390 × 844 | 59.2 | 16.7 ms |
| SwiftShader software rendering | 1440 × 900 | 5.9 | 266.7 ms |
| SwiftShader software rendering | 390 × 844 | 12.1 | 133.4 ms |

The fresh 1440 × 900 software-rendered page recorded 403,995 transferred bytes across the document and resources available at initial readiness. This run includes the poster and framework resources. The 390 × 844 result uses a resized desktop browser. Physical phones and field Core Web Vitals remain unmeasured.

## December 14 motion revision

The perspective camera sweeps from the right of the machine to the left before returning for the final reveal. The shell lifts first, the filter and wand pivot out, and the cup lifts away from the tray. Beans rise and tumble before the grounds follow a curved path into the turning basket. The Play and Pause controls use the same progress as scroll and the range input. A full playthrough takes 6.5 seconds. [Three.js perspective camera](https://threejs.org/docs/pages/PerspectiveCamera.html) · [GSAP tween API](https://gsap.com/docs/v3/GSAP/gsap.to%28%29/)

| View | Updated capture |
| --- | --- |
| Desktop, assembled | [0%](motion/assembled.jpg) |
| Desktop, halfway | [50%](motion/halfway.jpg) |
| Desktop, exploded | [100%](motion/exploded.jpg) |
| Phone viewport, halfway | [50%](motion/mobile-halfway.jpg) |
| Phone viewport, exploded | [100%](motion/mobile-exploded.jpg) |
| Phone viewport, reduced motion | [Static poster](motion/reduced-motion.jpg) |
| Desktop, WebGL disabled | [Static fallback](motion/webgl-fallback.jpg) |

Additional desktop checkpoints show the staggered sequence. [20%](motion/scroll-020.jpg) · [40%](motion/scroll-040.jpg) · [60%](motion/scroll-060.jpg) · [80%](motion/scroll-080.jpg)

The updated build passed ESLint, TypeScript and production compilation. Chromium reproduced pixel-identical canvas frames after reversing to 50% and 0%. The browser checked Play, Pause, keyboard resume, completion, replay, cancellation by wheel and by external scrolling, and restored 50% at 768, 390 and 360 CSS pixels after resizing. It also checked reduced motion, context loss and retry, WebGL disabled, and JavaScript disabled. No page errors, console errors or HTTP responses of 400 or above were recorded.

On the same Intel HD Graphics 520 test setup, the revised scene drew 59.4 frames per second at 1440 × 900 and 59.3 at 390 × 844, with a p95 frame interval of 16.8 ms at both sizes. The desktop load transferred 404,698 bytes across the document and resources available at initial readiness. The motion revision was measured on desktop hardware, including the phone-sized viewport.
