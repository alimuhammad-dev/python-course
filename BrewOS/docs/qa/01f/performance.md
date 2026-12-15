# Phase 01F landing performance

These are local Chromium lab measurements against the pre-polish production build served on loopback port `3174`. Each load used a new browser context in headless Chromium 159.0.8154.6 on Windows with hardware-accelerated ANGLE D3D11. The desktop run used 1440 × 900 at device scale factor 1. The mobile-viewport run used 390 × 844 at device scale factor 2, 4× simulated CPU slowdown, 150 ms simulated network latency, 1.6 Mbps download, and 0.75 Mbps upload. The second context could benefit from the existing browser process and driver caches. [Chrome DevTools performance methodology](https://developer.chrome.com/docs/devtools/performance/overview)

## Baseline load and interaction

| Viewport | Run | First contentful paint | Largest contentful paint | Layout shift score | Longest startup task | Subresource transfer | Script transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 1 | 1,060 ms | 1,060 ms | 0 | 2,306 ms | 801,682 B | 374,643 B |
| Desktop | 2 | 420 ms | 420 ms | 0 | 838 ms | 801,682 B | 374,643 B |
| Mobile viewport with throttling | 1 | 1,728 ms | 1,748 ms | 0 | 1,231 ms | 775,478 B | 374,643 B |
| Mobile viewport with throttling | 2 | 1,468 ms | 1,476 ms | 0 | 1,316 ms | 775,478 B | 374,643 B |
| Desktop with reduced motion | 1 | 532 ms | 532 ms | 0 | 123 ms | 267,196 B | 202,065 B |

The page document added 9,548 bytes of transfer in the desktop and throttled mobile samples. The largest painted element was the responsive machine poster. The transfer column uses browser Resource Timing and includes completion of the initial 3D setup in the animated runs. The reduced-motion baseline performed zero model requests and created zero canvases. [Resource Timing transfer size](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/transferSize) · [Layout shift diagnostics](https://web.dev/articles/optimize-cls)

The longest animated startup task varied substantially across runs. In the first desktop context the model response finished at 1,322 ms and the 2,306 ms task began around 1,330 ms. In the throttled mobile context the model response finished at 6,015 ms and the 1,231 ms task began around 6,064 ms. The poster painted before either long task. The relative contributions of decoding, scene setup and GPU shader work remain unmeasured. A separate shader-call probe stayed on the fallback poster and yielded no renderer timings.

The sample cart’s Add button produced Event Timing durations of 80 and 32 ms on desktop and 40 and 32 ms at the throttled mobile viewport. These are single interaction samples. Field Core Web Vitals remain unmeasured.

## Baseline motion and resource use

Headless Chromium drove approximately 2.4 seconds of scroll per sequence after readiness. The first number in each cell counts animation-frame callbacks per second. WebGL clears count actual canvas draws during the same interval.

| Sequence | Desktop | Throttled mobile viewport |
| --- | --- | --- |
| Hero and Craft | 57.9 callbacks/s, 138 clears | 58.3 callbacks/s, 122 clears |
| Connected orbit | 60.0 callbacks/s, 143 clears | 58.8 callbacks/s, 140 clears |

The p95 callback interval was 16.7–16.8 ms. Both canvas contexts remained allocated after visiting Connected, but the Hero canvas recorded zero clears during the Connected orbit sample. Initial 3D traffic remained inside the 3 MB compressed budget. The GLB transferred 361,908 bytes including headers on the first request. The later Connected request transferred 300 bytes and reused the 361,608-byte compressed body. Connected still creates a second parsed scene, studio reflection environment and WebGL context. Physical mobile GPU performance was not measured.

At baseline all four files under `apps/web/public` had runtime references. The playground subsequently adopted the homepage model and WebP poster. The original photograph is archived in `docs/qa/01a/espresso-studio.jpg`.

## Final reduced-motion verification

After the import guards, a fresh desktop context with reduced motion transferred 221,557 subresource bytes across 12 requests, including 156,395 script bytes. That is 45,639 fewer subresource bytes and 45,670 fewer script bytes than the reduced-motion baseline. The document transferred a further 9,916 bytes. First contentful paint and largest contentful paint were both 1,160 ms in this run. The single-run paint times varied enough to limit the comparison to resource transfer.

Scrolling through Connected and Intelligence brought the total to 226,537 subresource bytes across 13 requests with the same script total. The test checked downloaded script files for the GSAP and ScrollTrigger signatures. It observed zero GSAP chunks, zero GLB requests, zero canvases, and zero browser page or HTTP errors.
