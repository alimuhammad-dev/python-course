# Architecture

The Vite homepage combines an HTML entry point with vanilla JavaScript modules and local content records. The project and contact features each have a dedicated module. The build emits static HTML, compiled CSS, bundled JavaScript and same-origin assets into `dist/`. The earlier multipage HTML and CSS remain in the source tree.

Keep reusable data independent of DOM event handlers. A future renderer or backend can read the same project and training records while retaining stable section and project identifiers. See the [content guide](CONTENT_GUIDE.md) and [deployment settings](DEPLOYMENT.md).
