# Portfolio design system

## Color and typography

The two palettes live on `:root` and `:root[data-theme=dark]` in `src/shell.css`. Use variables throughout the site's components so a theme switch applies immediately.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--bg` | `#f7f8f3` | `#141714` | Page and sticky navigation |
| `--surface` | `#ffffff` | `#1c201c` | Panels and the stack strip |
| `--text` | `#181d18` | `#f3f4ec` | Main text |
| `--muted` | `#50594e` | `#b1b8ad` | Supporting text |
| `--line` | `#cdd2c7` | `#3d443b` | Dividers and frames |
| `--accent` | `#456820` | `#c5f36b` | Short emphasis and keyboard focus |
| `--lime` | `#c5f36b` | `#c5f36b` | Primary action background and monogram |

Locally served Manrope gives display headings a compact silhouette. Inter carries paragraphs, navigation and controls. An italic Georgia surname introduces a second texture to the nameplate. System monospace is reserved for small technical labels and metadata. Body text starts at 1rem. The hero name scales with `clamp()`.

## Layout and components

- The main wrapper uses 90% of the viewport, capped at 1320px. Keep section boundaries aligned with the hero and masthead. Separate sections with whitespace and a single rule.
- The wide hero uses unequal text and image columns. The mobile hero stacks them. Keep the original photograph's aspect ratio inside its grid-backed frame. Its caption holds location and timezone.
- The navigation switches to a disclosure at 880px. The hero stacks below 691px. Test intervening widths as labels grow or change language.
- The primary action uses a solid lime fill and dark text. Secondary actions use a fine border and the page palette. Keep action labels descriptive and reserve the monogram's slight rotation for branding.
- Use detail dialogs for project exploration and disclosure summaries for training. Keyboard users should be able to move through triggers, operate controls, dismiss dialogs and recover their place.
- Use a visible focus ring and pair selection or status colors with text or structural cues. Honor reduced motion and retain native scrolling and focus behavior.

Use the [component register](COMPONENT_SOURCES.md) when extending third-party components and the [QA report](TEST_REPORT.md) when checking visual changes.
