# Phase 01C visual review

The December 14 machine revision has its own [visual review and matched-camera comparison](machine-detail/README.md). The captures below record the initial 01C implementation.

The homepage carries the same espresso machine and camera through Origin and Craft. The heading settles line by line. Beans lift, break into grounds, and land in the portafilter while the named parts separate. The machine reassembles as the product preview comes into view. A single canvas follows the native scroll position through both chapters. The approved studio poster, the parts guide, and the preview links are available in the static experience. [Asset provenance](../../espresso-craft-asset.md) · [Poster provenance](../../landing-research.md)

## Captures

| View | Capture |
| --- | --- |
| Desktop, Origin | [Assembled machine](origin.jpg) |
| Desktop, bean lift | [18%](bean-lift.jpg) |
| Desktop, grounds in motion | [42%](morph.jpg) |
| Desktop, parts opening | [57%](opening.jpg) |
| Desktop, full separation | [72%](exploded.jpg) |
| Desktop, parts returning | [89%](reassembly.jpg) |
| Desktop, end of Craft | [Reassembled machine](assembled.jpg) |
| Phone viewport | [Origin](mobile-origin.jpg) and [full separation](mobile-exploded.jpg) |
| Short landscape viewport | [Craft anchor](landscape-craft.jpg) |
| Static variants | [Reduced motion](reduced-motion.jpg), [WebGL disabled](webgl-fallback.jpg), and [asset unavailable](asset-fallback.jpg) |

## Design and implementation

Hilo Studio’s published Tabasco case study describes product objects changing as the reader moves through a process. ORYZO centers its page on a single product and uses short editorial headings. BrewOS uses an espresso machine, beans, and a demitasse as its own subject, with warm studio lighting and the existing Italian Barista typography. These observations are based on the published pages. [Hilo Studio case study](https://hilostudiolab.com/en/projects/tabasco) · [ORYZO](https://oryzo.ai/)

The asset uses the existing Three.js GLTFLoader and PBR room lighting. ScrollTrigger drives model transforms and the perspective camera. An accessible parts guide repeats the two visual labels in document order. [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) · [RoomEnvironment](https://threejs.org/docs/pages/RoomEnvironment.html) · [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)

## Verification

- `npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` passed from `apps/web`. Next.js prerendered `/` and `/playground`. The local production preview on port 3174 returned HTTP 200 for the homepage and model.
- Playwright 1.65.2 used Chromium 159.0.8154.6 at 1440 × 900 and 390 × 844, then checked resizing through 360 × 800, 768 × 900, and 740 × 360. The same canvas persisted through the desktop sequence and mobile resize. The reversed scene reproduced identical canvas pixels at 42% and 72% when compared using the WebGL drawing buffer. The keyboard skip link received first focus, and the Craft anchor stayed clear of the landscape stage.
- Reduced motion and disabled WebGL retained the poster without requesting the GLB. A forced missing model and a simulated context loss both returned to the poster. The HTML and product-preview link worked with JavaScript disabled and while model loading was delayed. Chromium reported zero unexpected HTTP or page errors. The failure simulations emitted the expected asset warning and a renderer warning when releasing the lost WebGL context.

## Lab measurements

Chromium drove three alternating 2.1-second scroll passes on the local production build at device scale factor 1. Draw rate counts animation-frame intervals containing a WebGL draw. The p95 column measures the interval between animation-frame callbacks on the Intel HD Graphics 520 via ANGLE D3D11.

| Viewport | Draws per second | p95 frame interval |
| --- | ---: | ---: |
| 1440 × 900 | 58.6 | 16.8 ms |
| 390 × 844 | 59.8 | 16.7 ms |

The fresh desktop page transferred 558,645 bytes across the document and resources measured at scene readiness. The encoded GLB accounted for 152,836 bytes. The phone-sized viewport used the same desktop GPU. Physical phones, software rendering performance, and field Core Web Vitals remain unmeasured for this revision.
