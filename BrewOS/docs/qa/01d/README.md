# Phase 01D visual review

First Sip continues the existing scroll sequence after reassembly. The camera closes in on the portafilter, twin streams fill the cup, and a cream wipe expands from the crema inside the stage. The cream section below contains an interactive sample table menu and cart.

## Captures

| Checkpoint | Capture |
| --- | --- |
| Origin and Craft | [Origin](origin.jpg) · [Exploded view](exploded.jpg) · [Reassembled](assembled.jpg) |
| First Sip | [Pour starts](pour-start.jpg) · [Twin streams](pour-stream.jpg) · [Crema](crema-swirl.jpg) · [Wipe](cream-wipe.jpg) · [Cream stage](cream-fill.jpg) |
| Interactive menu | [Sample cart](sample-cart.jpg) |
| Phone viewport | [Pour](mobile-pour.jpg) · [Wipe](mobile-wipe.jpg) · [Cart](mobile-sample-cart.jpg) |
| Fallbacks | [Reduced motion](reduced-motion.jpg) · [WebGL disabled](webgl-fallback.jpg) · [Missing model](asset-fallback.jpg) |

## Liquid implementation

An original Three.js shader reuses the existing camera and model and computes the streams and crema from scroll progress. A rendered sequence would require transferring and decoding separate frames and matching their camera composition to the model. The shader path adds no media request. In an isolated check with the same GLB, the active pour drew 39 calls versus 38 at rest. The wipe is a scroll-driven CSS layer anchored to the projected cup. The menu uses synthetic prices and a local cart to simulate a table QR menu.

The follow-up revision scales the wipe to the projected cup and the stage corners. As the platform enters, the frame recedes into a warm gradient at the chapter boundary. The sample-menu link has a 44-pixel minimum tap target. [Revised wipe](refined-wipe.jpg) · [Revised handoff](refined-handoff.jpg)

## Verification

- `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` passed in `apps/web`. The production homepage at port 3174 returned HTTP 200.
- Chromium verified the seven Craft callouts, five First Sip checkpoints, and identical reverse frames at repeated Craft and First Sip positions. Tested phone and short landscape resizing.
- Keyboard checks covered drink selection, adding mixed items, quantity changes, removal, focus, and cart totals. The flow produced no submission or mutation request.
- Reduced motion, disabled WebGL, lost context, and missing-model checks kept or restored the poster. JavaScript-disabled pages exposed the read-only sample menu. The preview link worked with delayed model loading and direct navigation.
- At device pixel ratio 1, the production run recorded 58.3 and 59.1 First Sip draws per second at 1440 × 900 and 390 × 844 respectively, with p95 animation-frame intervals of 16.8 and 16.7 ms. Both used Chromium and Intel HD Graphics 520 through ANGLE D3D11. The desktop loaded 773,481 encoded bytes by scene readiness, including the 361,608-byte encoded GLB. Physical phones were outside this lab run.
- The follow-up passed the full Chromium suite again on the refreshed production preview, including exact reverse checkpoints, the keyboard cart, responsive layout, direct links, and the static fallbacks.
