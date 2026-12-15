# Phase 01E visual review

Connected Orders pairs the BrewOS espresso machine and cup with a sample ticket that travels from the guest phone to the barista and cashier. The Intelligence chapter arranges 83 bean shapes into seven sales columns, then reveals the sample stock note with a liquid edge. The Finale shows the guest menu, barista queue and cup, with a link back to the interactive sample menu.

| View | Capture |
| --- | --- |
| Desktop connected chapter | [Machine and cup](01e-connected-machine.jpg) |
| Desktop order journey | [Guest phone](01e-order-phone.jpg), [barista](01e-order-barista.jpg), [cashier](01e-order-cashier.jpg) |
| Desktop sales chart | [Beans](01e-beans.jpg), [morph](01e-bean-morph.jpg), [chart](01e-sales-chart.jpg) |
| Desktop sample insight | [Opening](01e-insight-opening.jpg), [liquid edge](01e-insight-wipe.jpg), [revealed](01e-insight-revealed.jpg) |
| Finale | [Desktop](01e-finale.jpg), [phone viewport](01e-mobile-finale.jpg) |
| Phone viewport | [Connected Orders](01e-mobile-order.jpg), [Intelligence in motion](01e-mobile-intelligence.jpg), [reduced motion](01e-reduced-motion.jpg) |

## Browser verification

- Thirteen check groups passed against the local production build on port 3174. The Chromium suite covered 360, 390, 740, 768 and 1440 CSS pixel widths with no horizontal overflow and verified the short-landscape Craft anchor.
- The Connected Orders canvas loaded when its chapter entered view. Desktop and phone-sized viewports reproduced the same orbit pixels on reverse scroll. Ticket translations and active stations matched in both directions at 8%, 50% and 92%. The chart repeated all 83 sampled transforms and the copilot mask repeated its wave path at the same reverse checkpoints.
- The caption and first focusable link remained accessible. Keyboard activation of the Finale CTA reached `#first-sip`. The sample cart regression covered keyboard selection, addition, quantity changes, removal and focus recovery without a form or HTTP mutation. Craft reproduced both reverse frames and all seven labels fit without overlap at the checked desktop and phone checkpoints. The First Sip pour and wipe repeated their sampled states.
- With reduced motion or JavaScript disabled, the order journey, seven sales counts, and complete sample insight stayed visible. Disabling WebGL preserved the machine posters and the SVG motion. Reduced motion and disabled WebGL made no model request. A missing GLB and simulated context loss retained the original hero poster. The delayed GLB test preserved fragment navigation. There were no unexpected HTTP or page errors. Expected warnings came from the forced model 404s and simulated WebGL context loss.

## Lab performance

Playwright 1.65.2 ran Chromium 159.0.8154.6 on Intel HD Graphics 520 via ANGLE D3D11, at device scale factor 1. Each result comes from three alternating 2.1-second scroll passes. Draw rate counts animation-frame intervals containing a WebGL draw. The phone-sized run retained the drawing buffer for reverse pixel comparisons.

| Chapter | Desktop 1440 × 900 | Phone viewport 390 × 844 |
| --- | ---: | ---: |
| Craft | 59.7 draws/s, p95 16.7 ms | 59.8 draws/s, p95 16.8 ms |
| First Sip | 59.4 draws/s, p95 16.8 ms | 59.5 draws/s, p95 16.7 ms |
| Connected Orders orbit | 59.8 draws/s, p95 16.7 ms | 59.8 draws/s, p95 16.7 ms |

The fresh desktop visit transferred 811,230 bytes through Origin scene readiness, including the 361,608-byte encoded GLB. These are measurements from a desktop Chromium process. Physical phones, software rendering and field Core Web Vitals remain unmeasured.
