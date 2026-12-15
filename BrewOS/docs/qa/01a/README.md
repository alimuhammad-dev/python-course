# Phase 01A visual review

Reviewed the local production build on December 11, 2026. The hero places the espresso machine beside the heading on desktop and below the preview link on phones. The sample ticket, its status and the three service steps remain visible in document order.

| Viewport | Hero capture | Horizontal overflow |
| --- | --- | --- |
| 1440 × 900 | [Desktop](hero-1440.png) | None |
| 768 × 1024 | [Tablet](hero-768.png) | None |
| 390 × 844 | [Phone](hero-390.png) | None |
| 360 × 800 | [Phone, reduced motion](hero-360.png) | None |

[Desktop full page](page-1440.jpg) · [Phone full page](page-390.jpg) · [Desktop footer](end-1440.jpg) · [Phone footer](end-390.jpg)

Desktop scroll checkpoints use percentages of available scroll distance. [0%](scroll-000.jpg) · [20%](scroll-020.jpg) · [40%](scroll-040.jpg) · [60%](scroll-060.jpg) · [80%](scroll-080.jpg) · [100%](scroll-100.jpg)

## Browser checks

- Used the locally installed Playwright and headless Chromium 159.0.8154.6 on Windows, device scale factor 1. Ran the temporary Node script with the production server URL on loopback port 3173. Captures use fresh browser pages, wait for network idle and fonts, and disable WebGL.
- At all four sizes the image decoded, every in-page link had a matching target, keyboard activation reached each visible destination, and scrolling back reached position zero. The skip link was the first tab stop. Chromium emitted zero console errors, uncaught page errors or HTTP responses of 400 or above.
- A second run loaded the preview deep link with JavaScript disabled, 100 ms simulated latency and 200 KB/s download throughput. The response was HTTP 200, the poster decoded and the Back to top link returned to zero. Resizing that page through 768, 390, 360 and 1440 pixels matched the document width at every step.
- On the first capture at 360 pixels the wordmark and outlined preview link had only 1.39 pixels of clearance. The revised header has 46.45 pixels of clearance at the same width. The linked screenshots use the revised production build.
- In fresh Chromium contexts on local loopback, resource timing recorded 176,915 transferred subresource bytes and 3,994 document bytes at 1440 pixels. At 360 pixels those figures were 156,349 and 3,994 bytes. These measurements include framework resources and the responsive poster. Real-device performance and field Core Web Vitals remain unmeasured.
- A WebKit 27.2 smoke check reached the preview link at 390 pixels with reduced motion and a matching document width. Local Firefox headless launched a process but timed out establishing a Playwright session, leaving Firefox behavior unverified.
