# Landing foundation research

Reviewed 11 December 2026 for the Phase 01A hero and moodboard gate.

## Art direction

Pair an espresso-dark headline panel with a studio portrait of a rosso machine, a ceramic demitasse and roasted beans. Warm cream type and a paper-colored action keep the copy legible. On the next warm-paper surface, show how a single drink order reaches the barista. Use real HTML for the order and its status so the workflow stays legible at mobile widths and without graphics.

| Reference | Observation | Application |
| --- | --- | --- |
| Oryzo | The chapter links move from introduction to features to product. Each feature describes a distinct property of the same cork coaster. | Keep the cup recognizable as the story moves from craft into operations. [Oryzo](https://oryzo.ai/) |
| Hilo Studio | The studio describes a pepper changing color, a barrel representing aging time, and a bottle reveal. Each object marks a step in the process. | Give each future transition a café event, such as an order reaching the barista. [Tabasco case study](https://hilostudiolab.com/en/projects/tabasco) |
| Bruno Simon | The published control guide lists keyboard and touch inputs alongside quality controls and a recovery action. | Keep the local preview and chapter navigation operable with ordinary links. Revisit quality controls in the playground. [Bruno Simon](https://bruno-simon.com/) |

These observations come from published page content. Animation timing, scroll reversal and GPU performance on those sites remain untested. The research browser could not retrieve the other three references. [Kiln Coffee](https://kiln-coffee-roasters.netlify.app/), [Kemen Coffee](https://kemengeek.github.io/Kemen-Coffee/), [But First Coffee](https://but-first-coffee-three.vercel.app/)

## Asset plan

| Shipped asset | Origin and reuse record | Delivery |
| --- | --- | --- |
| `docs/qa/01a/espresso-studio.jpg` | Original studio still generated for BrewOS with OpenAI ImageGen on 11 December 2026, from a text prompt. No third-party reference image or downloaded stock asset was used. Retain this provenance for brand review. | 1536 × 1024, 145,870 bytes. JPEG export from the generated PNG. The responsive crop keeps the cup and group head together. |
| Typography and mark | Local system serif, sans-serif and monospace stacks. The bean mark is drawn in CSS. | No font files or logo downloads. |

Keep the original hero poster local. Record its source, authoring method, dimensions, shipped size and reuse terms with the asset. The reference sites supplied ideas only. For 01B, use a separately labeled procedural prototype. A later modular machine needs distinct meshes and pivots for the group head, portafilter, wand and tray. Check redistribution rights before including third-party models, fonts or textures.

## Environment and tooling

- PowerShell located Node 24.18.0, npm 11.16.0 and Git 2.54.0.1. Blender was absent from the command path. Next.js documents Node 20.9 as its minimum and supports Windows. Tailwind documents its Next.js PostCSS integration. [Next.js installation](https://nextjs.org/docs/app/getting-started/installation), [Tailwind setup](https://tailwindcss.com/docs/installation/framework-guides/nextjs)
- The extension-bundled CLI returned `codex-cli 0.177.0-alpha.2.1` from `codex --version`. The session exposed project skills and successfully delegated this research. The official manual documents repository skills under `.agents/skills`, explicit delegation, MCP configuration and optional lifecycle hooks. [Codex manual](https://developers.openai.com/codex/codex-manual.md)
- `codex mcp --help` exposed the management commands. Inside the restricted shell, `codex mcp list --json` and `codex features list` could not resolve the CLI home directory. The user's global server inventory and active hook flags remain unverified. Public reference checks used web access. The manual helper succeeded with approved network access after its sandboxed request failed.
- The static foundation can use the repository instructions and explicit npm check scripts. Additional MCP credentials, project hooks and external service accounts are unnecessary for this gate.
