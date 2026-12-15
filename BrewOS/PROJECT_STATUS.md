# Project status — persistent handoff
Last updated: 2026-12-15 · Phase 01F review

## Current state
Phases 01A through 01E are accepted for progression. Phase 01F is the final landing polish and review. The legacy v1 report remains separate and unverified.

## Decisions recorded
- Approved revision: focus the landing on product-scale espresso objects, order-flow motion graphics and AI overlays. The 01A poster establishes the product composition. Motion and AI overlays belong to later subphases.
- Approved: coffee/barista focus; The Art of Coffee; Italian Barista colors; particle morphing, exploded views, liquid/material transitions, motion graphics, kinetic typography and scroll-controlled animation.
- Phase 01C uses the existing Three.js renderer and GSAP ScrollTrigger for a single canvas shared by Origin and Craft. An original, self-contained GLB supplies the named machine parts. [Asset record](docs/espresso-craft-asset.md)
- Proposed baseline: BrewOS working name, multi-tenant SaaS, Next.js/FastAPI/PostgreSQL, hybrid 3D rendering, phased development.
- Deferred: final brand, payments, hosting, AI model, production market, exact dependency versions and asset licenses.

## Milestones
- [x] Creative direction selected
- [x] Planning documents and starter skill instructions prepared
- [ ] User reviews planning package
- [x] 01A repository/environment and static design foundation
- [x] 01B creative playground
- [x] 01C hero/craft
- [x] 01D liquid/ordering
- [x] 01E Intelligence Behind the Brew
- [x] 01F landing implementation and local QA
- [ ] Final user visual acceptance
- [ ] 02 technical foundation
- [ ] 03 identity/tenancy
- [ ] 04 menu
- [ ] 05 ordering
- [ ] 06 operations
- [ ] 07 analytics
- [ ] 08 inventory
- [ ] 09 digital twin
- [ ] 10 AI
- [ ] 11 predictive/agentic AI
- [ ] 12 expansion
- [ ] 13 release

## Blockers / risks
3D assets and their licensing remain open for later subphases. The 01A poster provenance, research limitations and local tooling inventory are recorded in `docs/landing-research.md`.

## Next action
Review the complete landing at the Phase 01F visual gate. Phase 02 requires landing acceptance. [Phase 01F performance evidence](docs/qa/01f/performance.md)

## Append-only task log (copy per task)
### YYYY-MM-DD — phase / task
- Status: planned / in progress / blocked / verified / accepted
- Goal and scope:
- Files changed:
- Decisions and rationale:
- Commands and actual results (include failures/skips):
- Screenshots/artifacts and paths:
- Remaining risks/blockers:
- Next action:
- User acceptance: pending / accepted (record evidence)

### 2026-12-11 — 01A static landing foundation

- Status: implemented and verified locally. Visual acceptance pending.
- Deliverables: Next.js App Router scaffold, package lock and check scripts in `apps/web`; hero, navigation, sample espresso ticket, order flow and footer in `src/app`; original local JPEG in `public/images`. Reference observations and asset provenance are in `docs/landing-research.md`.
- Design decisions: use an oxblood espresso-machine still as the first poster, system fonts for offline loading and plain HTML links to the local product preview. The sample ticket uses synthetic data.
- Verification: from `apps/web`, `npm.cmd run lint`, `npm.cmd run typecheck` and `npm.cmd run build` passed. The production build prerendered the homepage. The local production server returned HTTP 200 on port 3173. npm reported zero vulnerabilities at install time and warned that ESLint 9 is past support; upstream lint-plugin compatibility constrained that choice.
- Browser evidence: independent Chromium checks at 360, 390, 768 and 1440 CSS pixels; screenshots and procedure in `docs/qa/01a`. Fixed the initial cramped header at 360px, rebuilt and measured a 46px gap. Verified keyboard navigation, fragment links, image loading, reverse scroll and horizontal fit.
- Limits: desktop browser emulation; field performance and physical devices unmeasured. The motion playground and cinematic chapters await later review gates.
- Next action: user reviews desktop and mobile hero composition before 01B.

### 2026-12-13 — 01B creative playground verification

- Status: implemented and verified locally. Visual acceptance pending.
- Goal and scope: review the existing procedural `/playground` and close gaps in the reversible exploded view, timeline controls and fallback before the 01B gate.
- Files changed: `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/src/app/playground/Workbench.tsx`, `apps/web/src/app/playground/machine.ts`, `docs/qa/01b/` and this log.
- Decisions and rationale: declared exact versions of the renderer and scroll controller already used by the playground. Kept the poster and loading text visible through timeline initialization after an independent code review identified a slider readiness race. Raised the camera target through the explosion to keep the raised shell and cup rail clear of the top edge.
- Verification: initial lint flagged a fallback function named like a React hook, and initial typecheck found undeclared Three.js and GSAP imports. Renamed the function and declared `three@0.187.0`, `gsap@3.15.1` and `@types/three@0.187.0`. Offline npm could not resolve the metadata, and the sandboxed registry request was denied. The approved registry install completed with lifecycle scripts disabled. `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` then passed. The production build prerendered `/` and `/playground`.
- Browser evidence: local Playwright checked four viewport widths, reversible scrolling, keyboard and drag input, delayed ScrollTrigger, reduced motion, JavaScript disabled, WebGL disabled, and context-loss recovery. Screenshots, timing methodology and results are in [the 01B QA record](docs/qa/01b/README.md).
- Remaining risks: the local Intel GPU drew 58.7 frames per second at the desktop viewport and 59.2 at the phone viewport. SwiftShader drew 5.9 and 12.1 respectively. Physical mobile and field performance remain unmeasured. Photorealistic assets and their licensing are open for Phase 01C.
- Next action: user reviews the playground before Phase 01C.
- User acceptance: pending.

### 2026-12-13 — Local 01B preview

- Started the existing production build with `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3174` from `apps/web`. `/playground` returned HTTP 200 and included the espresso machine workbench. The preview is available while the local server is running.

### 2026-12-14 — 01B motion revision

- Status: implemented and verified locally. Visual acceptance pending.
- Scope and decisions: replaced the orthographic view with a perspective orbit, staggered the translated and rotated parts, and attached the particle landing positions to the portafilter's rotating basket. Play and Pause drive the same timeline as scroll and keyboard controls. The revision uses the existing dependencies and procedural asset.
- Files changed: `apps/web/src/app/playground/machine.ts`, `Workbench.tsx`, `playground.css`, `docs/qa/01b/README.md`, the captures under `docs/qa/01b/motion/`, and this log.
- Review and verification: the independent review identified a playback interruption gap. Playback now yields to external scrolling. The first browser capture showed the rail touching the frame midway, and the resize check exposed a timeline shift at 768 pixels. Adjusted camera framing and stabilized the readout layout. The final `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` passed. Chromium passed playback, reverse checkpoints, keyboard and responsive checks, reduced motion, and fallback coverage. The refreshed loopback preview at port 3174 returned HTTP 200.
- Evidence: the revised scene drew 59.4 frames per second at the desktop viewport and 59.3 at the phone viewport on local Intel HD Graphics 520. Mobile device performance remains unmeasured. [Revised captures and measurements](docs/qa/01b/README.md#december-14-motion-revision)
- Next action: review and accept the revised playground before Phase 01C.
- User acceptance: pending.

### 2026-12-14 — Phase 01B visual acceptance

- Status: accepted. The user said “its good” after reviewing the revised playground with the camera orbit and animated assembly.
- Files changed: `PROJECT_STATUS.md`. This is a status-only update and uses the existing Phase 01B verification evidence.
- Next action: Phase 01C (hero and craft) when requested.

### 2026-12-14 — Phase 01C hero and craft

- Status: implemented and verified locally. Visual acceptance pending.
- Scope: added the scroll-driven Origin and Craft chapters to the homepage. One canvas animates the original espresso machine, beans and cup. Scroll reverses the camera, particle morph, machine separation and reassembly. The poster, semantic headings, parts guide, and existing product preview support the static experience.
- Files changed: `apps/web/src/app/page.tsx`, `globals.css`, `coffee/`, `apps/web/public/models/espresso-craft.glb`, `assets/espresso-craft/generate.mjs`, `docs/espresso-craft-asset.md`, `docs/phases/01-LANDING_PAGE.md`, `docs/qa/01c/`, and this log.
- Decisions and review: generated the modular GLB locally with the locked Three.js dependency. Used a direct bean-to-grounds morph into the portafilter to depict grinding. Capped the landscape stage and verified the Craft anchor after independent review found that a tall sticky stage could cover the content. Retuned the studio light and camera after the first captures showed tight framing and overly bright enamel.
- Evidence: `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` passed after correcting the initial tuple typing error. Playwright verified fixed scroll states, exact reversed drawing-buffer pixels, reduced motion, keyboard and responsive behavior, asset failure, context loss, disabled WebGL, and JavaScript-disabled fallback. The local refresh on port 3174 served the homepage and model with HTTP 200. The desktop GPU drew 58.6 and 59.8 frames per second for desktop and phone viewports respectively. [Captures and lab results](docs/qa/01c/README.md)
- Remaining risk: physical phone and field performance are unmeasured. Phase 01C awaits visual acceptance before Phase 01D.

### 2026-12-14 — Phase 01C preview restored

- Restarted the existing production build on loopback port 3174 after it stopped responding. The homepage and espresso GLB returned HTTP 200. The Chrome preview window was minimized, and the in-app browser access host was unavailable.

### 2026-12-14 — Phase 01C espresso machine realism revision

- Rebuilt the homepage machine with twin pressure gauges, a temperature display, formed and vented panels, ribbed controls, a slotted tray and a ceramic cup and saucer. The shell lifts to expose two boilers and copper pipework. The original seven pivots keep the assembly reversible.
- The renderer uses a baked six-panel studio environment and directional grain on brushed steel. The homepage uses a 1250 × 1000 still of the revised model for loading, reduced motion and WebGL fallback.
- Changed the asset generator, GLB, coffee scene, homepage poster and its component. Recorded manufacturer references, provenance, size and deterministic regeneration in the [asset record](docs/espresso-craft-asset.md). The work uses existing dependencies and project skills.
- Verification: `npm.cmd run lint`, `npm.cmd run typecheck` and `npm.cmd run build` passed. The local production preview on port 3174 returned HTTP 200 for the homepage, the 1,229,360-byte model and its 107,108-byte poster. Both binary responses matched the workspace files.
- Chromium reproduced identical pixels on reverse scroll at 42% and 72%. The final local run measured 59.8 draws per second at both 1440 × 900 and 390 × 844 using the same Intel HD Graphics 520. Reduced motion, missing-model, disabled-WebGL and JavaScript-disabled paths passed. [Browser evidence and comparison](docs/qa/01c/machine-detail/README.md)
- Next action: review the revised machine at the Phase 01C visual gate. Physical handset performance remains unmeasured.

### 2026-12-14 — Phase 01C exploded-view labels

- Updated `CoffeeSequence.tsx`, `coffeeScene.ts` and `coffee.css` to track all seven model assemblies and give each a matching entry in the accessible Craft guide.
- Lint, typecheck and production build passed. Chromium verified seven unclipped, nonoverlapping labels at three points in the explosion on desktop, portrait mobile and short landscape viewports. The scroll and fallback suite also passed. The refreshed production homepage returned HTTP 200 and served all seven callouts. [Desktop capture](docs/qa/01c/machine-detail/parts-desktop.jpg) · [Mobile capture](docs/qa/01c/machine-detail/parts-mobile.jpg)
- Phase 01C awaits visual review.

### 2026-12-14 — Phase 01C visual acceptance

- The user approved the revised seven-label exploded view and confirmed progression to Phase 01D.

### 2026-12-14 — Phase 01D First Sip and sample ordering

- Extended `apps/web/src/app/coffee/` with a scroll-driven close-up, original espresso stream and crema shaders, and a cup-anchored CSS wipe. Reused the original GLB and existing renderer. No new dependencies or media requests.
- Updated `apps/web/src/app/page.tsx` and added `apps/web/src/app/ordering/` to provide an accessible sample table menu and local cart with synthetic prices.
- Lint, typecheck, production build, and Chromium checks passed. Reverse frames matched at repeated scroll positions, and the keyboard cart, direct links, and fallback paths worked. Production serves on loopback port 3174. [Captures and lab results](docs/qa/01d/README.md)
- Next action: review First Sip and the sample cart at the Phase 01D visual gate. Performance on physical phones remains unmeasured.

### 2026-12-14 — Phase 01D transition refinement

- The user liked First Sip and requested another review. Refined the wipe in `coffeeScene.ts`, `CoffeeSequence.tsx`, and `coffee.css` so it fits the stage dimensions and the frame recedes into the cream section. Increased the sample-menu link’s tap target.
- Lint, typecheck, production build, and the full Chromium suite passed. The refreshed preview remained at port 3174. [Revised capture and QA](docs/qa/01d/README.md#liquid-implementation)
- Next action: review the refined handoff at the Phase 01D visual gate.

### 2026-12-14 — Phase 01D acceptance

- The user approved First Sip, reviewed the transition refinement, and asked to continue to Phase 01E.

### 2026-12-14 — Phase 01E Intelligence Behind the Brew

- Added Connected Orders, Intelligence and the finale in `apps/web/src/app/intelligence/`. The page follows a sample ticket from guest phone to barista and cashier. Seeded coffee beans form seven daily sales bars, and a liquid edge reveals a stock-coverage estimate computed from the sample sales. The finale links to the interactive table menu.
- Reused the BrewOS machine model in an on-demand orbit through `coffee/ConnectedMachine.tsx` and `coffee/coffeeScene.ts`. The finale cup is a transparent render of the existing GLB. The static views expose the order steps and sample sales in HTML. [Asset record](docs/espresso-craft-asset.md)
- Lint, typecheck and production build passed. The production homepage at port 3174 returned HTTP 200. A separate Chromium check verified the orbit loads only when needed, reverse scroll reproduces the same image at desktop and phone widths, and reduced motion uses the poster without requesting the model.
- The full Chromium suite passed 13 check groups with no unexpected browser errors. It covered reverse motion, keyboard cart and finale navigation, mobile layouts, direct links, reduced motion, disabled WebGL and JavaScript, and the earlier Craft and First Sip scenes. The Connected Orders orbit measured 59.8 draws per second at both tested viewport sizes on an Intel HD Graphics 520. Physical-phone performance remains unmeasured. [Phase 01E visuals and test results](docs/qa/01e/README.md)
- Next action: review the three new chapters at the Phase 01E visual gate before moving to final landing polish.

### 2026-12-14 — Phase 01E progression

- The user asked to continue after the Connected Orders, Intelligence, and Finale preview. Proceeded to the final landing polish.

### 2026-12-14 — Phase 01F landing polish

- Made the landing and playground skip destinations explicitly focusable, added focusable section destinations, and enlarged the header and footer link tap targets. Reserved the mobile Craft anchor offset before WebGL activates and shortened the insight reveal so its headline can be read on short viewports.
- Deferred the order and intelligence animation imports for visitors using reduced motion. A measured desktop lab visit transferred 45,639 fewer subresource bytes and made no GSAP or model requests. The chapters respond to changes in the system preference during the visit. [Performance measurements](docs/qa/01f/performance.md)
- Added landing metadata and the local BrewOS icon. Updated [local setup and fallback instructions](START_HERE.md). All original public assets and direct dependencies remain referenced by the landing or playground.
- The local production homepage, playground, and icon returned HTTP 200. The final lint, typecheck and production build passed. Targeted Chromium verified cold Craft links at 320 × 256, 320 × 800 and 390 × 844.

### 2026-12-15 — Landing status check

- Phase 01A through 01E remain accepted. Phase 01F polish is implemented and awaits final visual acceptance. The checkpoint captures in `docs/qa/01f/` include desktop, mobile, reduced motion and WebGL fallback.
- Restarted the existing production build with `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3174` from `apps/web`. `curl.exe` returned HTTP 200 for `/` and `/playground`. Lint, typecheck, build and browser QA results above are from the implementation runs. This status check did not rerun them.
- Updated this status file only. Animated startup long tasks were observed in the baseline lab measurements. Physical-phone performance and field Core Web Vitals remain unmeasured. Next action is final visual review and any fixes it identifies.

### 2026-12-15 — Playground and final landing verification

- `/playground` now uses the homepage Craft renderer, seven-part espresso GLB, parts guide and fallback poster. The scrubber ends at full separation for inspection. Removed the older playground renderer and archived its poster with the 01A evidence. The sample menu now describes the available static experience when JavaScript is disabled.
- Changed the playground workbench and metadata, the shared coffee parts data and its homepage consumer, the ordering demo, the asset provenance and the QA records. `npm.cmd run lint`, `npm.cmd run typecheck` and `npm.cmd run build` passed from `apps/web`. The refreshed production preview on port 3174 served both routes, the GLB and the WebP poster with HTTP 200.
- Independent Chromium checks passed all 15 homepage groups. Playground checks covered four widths, keyboard scrubbing, playback, scroll interruption, context recovery and static fallbacks. Repeated frames at 50% and 0% matched exactly. Both suites finished without browser errors. One immediate resize after the timing stress test timed out on the first run. Focused Home/End checks and a full rerun after layout settled passed. Physical handset performance is unmeasured.
- [Exploded machine](docs/qa/01f/playground-exploded.jpg) · [Mobile scrubber](docs/qa/01f/playground-mobile-halfway.jpg) · [Static fallback](docs/qa/01f/playground-reduced-motion.jpg). Implementation and local QA are complete. Final visual acceptance is pending.
