# Espresso machine asset

The Phase 01C espresso machine is an original BrewOS product study. The recess under its oxblood brow houses two pressure dials, an illuminated temperature display, and ribbed rotary controls. Formed side cheeks, the cup-warming surface, and the drip grate have modeled openings. The shell lifts to expose two boilers and copper runs behind the brushed-steel chassis insert and its polished trim. The demitasse has a turned ceramic profile and vertex-colored crema. The geometry and metallic-roughness materials are generated locally with the web app’s locked Three.js dependency. [Three.js license](https://github.com/mrdoob/three.js/blob/dev/LICENSE)

## Visual references

The front photograph in La Marzocco’s Linea Mini brochure shows the distance between the controls and group, the projection of the paddle and the open space a barista needs above the grate. The Synchronika II manual identifies the separate pump and boiler gauges, the valve and wand, and the removable grid over the drip tray. These manufacturer references informed the arrangement of the BrewOS machine. All geometry is authored locally. [Linea Mini brochure, cover](https://lamarzocco.com/uk/en/wp-content/uploads/2024/03/linea-mini-r-brochure-en.pdf#page=1) · [ECM Synchronika II, machine parts](https://www.ecm.de/wp-content/uploads/2026/04/Synchronika-II-2505-web.pdf#page=37)

Rocket Espresso’s RE Doppia documentation describes the distinct steam system, saturated group, and dual boilers. The BrewOS model uses an original arrangement of these components for the exploded illustration. [Rocket Espresso RE Doppia](https://rocket-espresso.com/products/commercial-models/re-doppia)

## File and pivots

| Property | Value |
| --- | --- |
| Public asset | [`espresso-craft.glb`](../apps/web/public/models/espresso-craft.glb) |
| Source | [`generate.mjs`](../assets/espresso-craft/generate.mjs) |
| Format | Binary glTF 2.0 |
| File size | 1,229,360 bytes, or 361,608 bytes with local gzip compression |
| Geometry | 38,680 triangles in 38 material batches |
| Assembled bounds | X −1.328 to 1.391, Y 0 to 2.586, Z −1.360 to 1.481 in scene units |
| Orientation | Y up, +Z facing the viewer, base at Y 0 |
| Material data | Embedded metallic-roughness materials and vertex colors |

The model root is `BrewOS_Espresso_Craft`. Each child pivot keeps its assembled translation in the GLB. The landing timeline can animate the pivots independently. The recorded coordinates use the GLB's standard axis convention. [glTF specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#coordinate-system-and-units)

| Pivot | Assembled position |
| --- | --- |
| `Chassis` | [0, 0, 0] |
| `Shell` | [0, 2.07, −0.02] |
| `GroupHead` | [−0.23, 1.67, 0.555] |
| `Portafilter` | [−0.23, 1.395, 0.555] |
| `SteamWand` | [0.94, 1.73, 0.55] |
| `DripTray` | [0, 0.379, 0.315] |
| `Cup` | [−0.23, 0.5, 0.63] |

The basket center uses portafilter-local coordinates `[0, 0.044, 0]`. The visual basket radius is approximately 0.26 scene units at its base.

## Reproduction

The homepage poster is a 1250 × 1000 WebP capture of the live model at the Origin camera position. The static and reduced-motion views use the same machine, light rig and background as the animated view. To reproduce the composition, set the desktop stage to 1250 × 1000 CSS pixels at pixel ratio 1, hide the stage border and capture the stage after its canvas becomes visible at the top of the page. [Homepage poster](../apps/web/public/images/espresso-craft-hero.webp)

The finale uses a 480 × 368 transparent WebP render of the existing `Cup` pivot, including the saucer and baked crema. The scene was isolated from the same locally authored GLB, lit in Three.js and captured by Chromium. The file is 14,224 bytes and adds no third-party imagery. [Finale cup render](../apps/web/public/images/espresso-finale-cup.webp)

With the web app's locked dependencies installed, run `node assets/espresso-craft/generate.mjs` from the repository root. The script batches indexed geometry by pivot and material and writes the GLB directly into `apps/web/public/models`. The model uses metallic-roughness properties and takes its lighting from the Phase 01C renderer.

On Node 24.18.0 with Three.js 0.187.0, two exports matched byte for byte. SHA-256 was `6dce64abb5b34e99f499e0e0aaf3d8fac0d912615a1fd1054120b21a11077ee6`. A local Three.js `GLTFLoader` check parsed the binary, loaded the seven pivots, verified the crema vertex colors and distinct chassis finishes, and counted 38,680 indexed triangles. The gzip figure measures the file locally.
