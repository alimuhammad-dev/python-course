# Ali Muhammad Saeed · Engineering portfolio

A personal portfolio covering frontend work, backend projects and ongoing Forward Deployed Engineer training at Edversity. The project catalog links each case study to the evidence available for it. The site is designed for a static host and uses HTML, CSS Grid and Flexbox, compiled Tailwind CSS, daisyUI, vanilla JavaScript modules, Vite and npm.

## Local development

Run the following inside `developer-portfolio/`. Use the Node.js version specified in the CI workflow.

```sh
npm ci
npm run dev
```

Open the local address Vite prints. To inspect the production bundle, run `npm run build` followed by `npm run preview`. The web host serves the generated `dist/` directory.

## Working in the project

| Location | Responsibility |
| --- | --- |
| `index.html` | Document metadata, primary navigation and homepage entry point |
| `src/` | Browser modules, compiled styles and interactive components |
| `data/` | Structured profile, projects, skills, training and career history |
| `assets/` | Original résumé and portrait |
| `public/` | Static resources copied into the production bundle, including notices |
| `tests/` | Automated regression coverage |
| `docs/` | Design, content, deployment and release records |
| `pages/`, `css/` | Earlier static implementation retained in the workspace |

For a content update, start with the [content guide](docs/CONTENT_GUIDE.md). It covers profile and résumé replacement, project and skill records, training status, certifications and the contact form. Verify the public claims against the [source record](docs/CONTENT_EVIDENCE.md).

Use the [design system](docs/DESIGN_SYSTEM.md) when extending the homepage. The [component register](docs/COMPONENT_SOURCES.md) identifies distributed code, fonts, licenses and design references. The npm lockfile supplies the exact dependency versions.

## Verification

```sh
npm run lint
npm run format:check
npm test
npm run build
npx playwright install
npm run test:e2e
```

`npm run format` applies formatting to the configured source files. Check `package.json` for the visual test and reporting commands. Review changed screenshots before updating a baseline. The [test report](docs/TEST_REPORT.md) records the actual browser, accessibility and performance results, along with limitations and independent review findings.

## Delivery

The [deployment guide](docs/DEPLOYMENT.md) covers Vercel, Netlify and GitHub Pages, including monorepo settings, subpath builds, custom domains, HTTPS and cache behavior. The [changelog](CHANGELOG.md) tracks significant revisions. Public claims, links and downloadable assets should be rechecked whenever the résumé or hosted domain changes.
