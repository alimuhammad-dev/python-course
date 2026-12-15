# Phase 01 — cinematic landing page
Progress and approvals are tracked in [Project status](../../PROJECT_STATUS.md). The goal is a premium Italian Barista marketing experience for the BrewOS café platform.

## Storyboard: Beyond the Brew
| Scroll chapter | Visual and animation | Message |
|---|---|---|
| 01 Origin (0–15%) | dark espresso stage, floating roasted beans, ceramic cup, rosso editorial type; subtle orbit | Great coffee. Greater possibilities. |
| 02 Craft (15–35%) | beans morph into grounds; grinder transition; espresso machine separates into named components; tracked recipe/stock/station callouts; reassembles | Precision in every detail. |
| 03 First sip (35–50%) | espresso pours into cup, crema swirl becomes wipe to cream background; phone and QR appear, demo menu and cart | From scan to first sip. |
| 04 Connected café (50–70%) | camera orbits photorealistic espresso machine and cup; tracked motion graphics connect phone, barista tickets and payment indicators | Every order. Perfectly connected. |
| 05 Intelligence (70–85%) | particles reform into data points, motion graphics show example sales and stock insight, copilot mock | Your business. One step ahead. |
| 06 Finale (85–100%) | cup and devices settle into editorial product showcase, clear CTA, feature summary and footer | Brew better. Operate smarter. |
Percentages are normalized creative timeline guides, not mandatory page lengths. Copy can be refined without changing product claims. Use actual HTML for all headings/CTA; no critical content trapped in canvas. Mock metrics clearly labeled. CTA goes to a local demo/preview or honest coming-soon section, not fake registration.

## Subphases (stop after each for review)
01A Environment and research: inspect repo, Node/package manager, Codex capabilities, references and licenses; scaffold minimal Next.js TS/Tailwind if empty; define tokens, static semantic page and poster; document asset plan. No DB. Review moodboard and hero layout.
01B Creative playground: create /playground route with coffee cup/beans, named machine parts, slider and scroll timeline, particles, motion graphics, reduced motion toggle/fallback. Start with procedural geometry if no assets; show clearly that it is a prototype. Capture assembled/half/exploded screenshots and record FPS. Review before investing in photorealism.
01C Hero and craft: original/licensed GLB assets, persistent canvas, GSAP ScrollTrigger, camera path, kinetic typography, particle morph, exploded view and reverse scroll. Review desktop/mobile.
01D Liquid and ordering: choose shader or licensed rendered sequence after performance test; build accessible phone demo, cream transition and UI animations. No actual order submission.
01E Intelligence Behind the Brew: photorealistic espresso machine and cup, animated order tickets flowing from phone to barista to cashier, bean particles morph into sales charts, liquid wipe reveals AI insights, device product showcase, CTA and footer. No miniature café, diorama, architectural flythrough or cartoon environment. If assets unavailable, propose alternatives instead of silently substituting generic cards.
01F Polish: responsive layouts, fallback, keyboard, reduced motion, loading/error states, SEO metadata, visual and performance checks. Remove unused assets/deps, document setup and limitations. User accepts before Phase 02.

## Proposed frontend components
LandingShell, Header, SceneCanvas, ScrollDirector, ChapterSection, HeroScene, BeanParticles, EspressoMachine, LiquidTransition, PhoneDemo, OperationsMotionScene, DataOverlay, KineticHeading, ProductShowcase, StaticSceneFallback, Footer. Hooks: useReducedMotion, useWebGLSupport, useQualityTier, useSceneProgress, useVisibilityPause, useGsapContext (names proposed; use existing library hooks where suitable). React hooks are not Codex lifecycle hooks. Keep animation frame state in refs/uniforms, not React state.

## Acceptance evidence
- Responsive semantic landing, consistent approved Italian palette, readable navigation and CTA.
- Demonstrate particle morph, exploded-view reversible scroll, liquid/material transition, motion graphics and kinetic typography; no fade-only substitute. If any effect blocked, record and seek approval.
- At least six fixed scroll checkpoint screenshots plus mobile and reduced-motion screenshots; test reverse scrolling, resizing, keyboard and WebGL-disabled fallback.
- No uncaught console errors, broken links, misleading claims or inaccessible critical controls.
- Run lint/typecheck/build and focused Playwright checks; report actual commands and outcomes. Record payload and performance measurement conditions; do not claim field Core Web Vitals from lab runs.
- Asset manifest and license record; no unlicensed model or image. No real auth/payment/AI integration.
- Update PROJECT_STATUS.md and stop at current subphase gate.
