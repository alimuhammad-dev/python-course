# Phase 01C machine detail review

![The original espresso machine on the left and the revised machine on the right, captured at the same Origin camera and viewport](origin-before-after.jpg)

Both panels crop the same 703 × 563 pixel stage from a 1440 × 900 Chromium capture at the start of Origin. The revision adds twin dials, a temperature display, ribbed controls, a brushed-steel backplate, a slotted tray, and a ceramic saucer. At full separation, the open shell exposes two boilers and their copper lines. The portafilter and steam wand remain in frame at desktop and phone widths. [Asset and poster record](../../../espresso-craft-asset.md)

| Checkpoint | Capture |
| --- | --- |
| Desktop Origin and bean lift | [0%](origin.jpg), [18%](bean-lift.jpg) |
| Desktop morph and opening | [42%](morph.jpg), [57%](opening.jpg) |
| Desktop full separation and return | [72%](exploded.jpg), [89%](reassembly.jpg), [100%](assembled.jpg) |
| Phone viewport | [Origin](mobile-origin.jpg), [full separation](mobile-exploded.jpg) |
| Short landscape viewport | [Craft anchor](landscape-craft.jpg) |
| Static modes | [Reduced motion](reduced-motion.jpg), [WebGL disabled](webgl-fallback.jpg), [missing model](asset-fallback.jpg) |

## Browser verification

The Playwright Chromium run used the production build at `127.0.0.1:3174`. The seven desktop checkpoints shared one canvas. Reversing to 42% and 72% reproduced identical WebGL drawing-buffer pixels at the same scroll positions. The skip link received first keyboard focus. The layout fit 360, 390, 740, 768, and 1440 CSS pixels, and the Craft anchor cleared the stage at 740 × 360.

The matched poster remained visible with reduced motion, WebGL disabled, JavaScript disabled, a forced model 404, and simulated WebGL context loss. Reduced motion and disabled WebGL skipped the model request. The preview link and direct `#preview` navigation worked with a 950 ms model delay. No unexpected HTTP or JavaScript errors were recorded. The simulated model failure logged a fallback warning, and the deliberate context loss logged a renderer cleanup warning.

## Lab performance

Playwright 1.65.2 ran Chromium 159.0.8154.6 with the Intel HD Graphics 520 on ANGLE D3D11. The test drove three alternating 2.1-second scroll passes at device scale factor 1. Draws per second counts animation-frame intervals containing a WebGL draw.

| Viewport | Draws per second | p95 frame interval |
| --- | ---: | ---: |
| 1440 × 900 | 59.8 | 16.8 ms |
| 390 × 844 | 59.8 | 16.8 ms |

The fresh desktop visit transferred 767,432 bytes by scene readiness. The encoded model accounted for 361,608 bytes. The phone viewport used the desktop GPU. Physical-device performance, software rendering, and field Core Web Vitals remain unmeasured for this revision.
