# Italian Barista — creative and design system
Approved direction: The Art of Coffee, not a generic SaaS dashboard or coffee ecommerce site. Italian espresso culture, bold editorial typography, cinematic product photography, brushed steel, ceramic, warm paper and roasted beans. Original composition; do not clone references.

## Tokens (proposed starting values)
| Token | Hex | Use |
|---|---|---|
| espresso | #211710 | dark scene/background |
| rosso | #A32F24 | signature red, primary accent |
| crema | #F1DFBC | warm cream surface |
| paper | #FFF8EA | reading surfaces |
| verde | #2F3830 | muted green contrast |
| caramel | #C48A52 | detail/highlights |
| steel | #B8B5AE | machine materials |
| ink | #241B16 | text |
Use red sparingly; verify contrast for actual pairs. Status colors separate from branding and always include text/icon. Typography: proposed Bodoni Moda or Playfair Display for editorial headlines, Manrope or Geist for interface, condensed uppercase labels only where legible. Verify licenses and local font loading. Responsive type with clamp; 4/8 spacing grid; generous editorial whitespace; avoid excessive rounded cards, neon gradients, glassmorphism and generic AI imagery.

## Experiences
Marketing: dark espresso and rosso hero → cream editorial scenes → deep green/steel operational scenes → warm final CTA. Guest menu: tenant branding, light readable cards, optional rotatable drink with standard controls. Dashboard: clean cream/ink, restrained motion, dense but legible data. KDS/POS: high contrast, large touch targets, minimal animation. Digital twin: consistent 2D/3D coordinates, status legend and accessible table list. AI centre: chat plus evidence, charts, proposed action and approval states.

## Motion language
| Technique | Use | Implementation |
|---|---|---|
| Particle morphing | beans to grounds/data points | instanced points, seeded target positions, shader interpolation; no per-frame React state |
| Exploded view | machine shell, group head, portafilter, steam wand, drip tray | named GLB meshes, authored transforms, GSAP timeline, reversible |
| Liquid transition | espresso pour, crema swirl, scene wipe | pre-rendered licensed sequence/video or shader mask; no heavy fluid simulation in browser |
| Material transition | steel/ceramic/cream scene lighting | shader uniforms or material interpolation |
| Motion graphics | tracked callouts, SVG lines, counters, order paths | HTML/SVG overlay projected from 3D anchors; accessible text |
| Kinetic typography | headline masks, stagger, editorial reveal | GSAP SplitText or accessible CSS/GSAP equivalent; preserve readable text |
| Camera | orbit, dolly, macro to wide | R3F camera path and scroll timeline |
| UI transitions | menus, drawers, hover, cards | Motion; 120–180ms feedback, 200–300ms overlays, 250–400ms route transitions |
Use one timeline owner per property; GSAP for cinematic timeline, Motion for UI. Optional Lenis only if native scrolling remains accessible and synchronized. Clean up contexts/listeners, dispose GPU resources, pause hidden scenes. Avoid scroll hijacking and blocking loaders. Reverse scroll should reverse narrative deterministically. Reduced motion disables pinning/large movement and presents static content in document order.

## Assets and rendering
Blender original modular espresso machine, cup, beans, grinder and phone; named parts, consistent scale/pivots, UVs, PBR materials, baked shadows. Export GLB, optimize geometry with Meshopt/Draco as appropriate, textures KTX2 where supported. Use reusable scene components; one persistent WebGL canvas for landing where practical, lazy-load heavy assets after readable hero. Static poster and non-WebGL fallback; mobile quality tiers, capped DPR, on-demand rendering when idle, context-loss recovery. Track asset source, author, license, modifications and file size. Never hotlink/copy unlicensed assets. Placeholder geometry is allowed only as explicitly labeled prototype.

## Performance and QA budgets (targets, not verified results)
LCP <=2.5s, INP <=200ms, CLS <=0.1 at 75th percentile when field data exists; lab tests are proxies. Aim 60fps desktop, 30fps mobile or static fallback; initial 3D payload <=3MB compressed, defer later chapters. Measure on actual device or documented emulation; record bundle sizes and frame timings. Check 360/390/768/1440 widths, keyboard, reduced motion, no WebGL, slow network, resize, reverse scroll, deep links, console errors. Avoid decorative effects that obscure CTA or content.

## Reference research starting points
- https://oryzo.ai/ — cohesive cinematic narrative and scene transitions.
- https://kiln-coffee-roasters.netlify.app/ — coffee objects and warm visual vocabulary.
- https://kemengeek.github.io/Kemen-Coffee/ — 3D café environment.
- https://but-first-coffee-three.vercel.app/ — scroll-linked image sequence alternative.
- https://bruno-simon.com/ — interactive 3D world.
- https://hilostudiolab.com/en/projects/tabasco — product storytelling case study.
These are prior discussion references, not assets to reuse. Recheck availability and inspect actual interactions during Phase 01. Record what was observed versus inferred.

## Landing visual constraint (approved)
No miniature café, diorama or architectural flythrough. Keep photorealistic product-scale coffee objects, Italian Barista materials and editorial motion graphics throughout. This constraint applies to marketing scenes; the later operational floor-plan feature remains separate.
