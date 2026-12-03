# Deployment

## Build and inspect

Run these commands from the directory containing this portfolio's `package.json`.

```sh
npm ci
npm run build
npm run preview
```

Vite prints the preview address. Open it and check the project dialog, theme, résumé download and contact flow. Upload the **contents of `dist/`**. The preview server is for local verification. [Vite static deployment](https://vite.dev/guide/static-deploy.html)

In the existing Git repository, the app directory is `week-05/projects/noor-foods-web/developer-portfolio`. If the portfolio is extracted into its own repository, the app directory is the repository root.

| Host | App directory setting | Build | Output |
| --- | --- | --- | --- |
| Vercel | Set **Root Directory** to the app directory and select the Vite preset. | `npm run build` | `dist` |
| Netlify | Set **Base directory** to the app directory. | `npm run build` | `dist` relative to the base |
| GitHub Pages | Build inside the app directory and upload its generated directory as the Pages artifact. | `npm ci`, then `npm run build` | `<app directory>/dist` |

Vercel and Netlify also accept a custom domain after the project exists. Add the domain in the selected host's domain settings, apply the exact DNS records provided for that site and verify certificate issuance over HTTPS. [Vercel Vite setup](https://vercel.com/docs/frameworks/frontend/vite) · [Netlify Vite setup](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)

For GitHub Pages, an owner can select **Settings → Pages → Build and deployment → GitHub Actions** and add a separate deployment workflow. Use the current GitHub Pages static-site template: check out the repository, install dependencies and build the app, upload its `dist` directory with `actions/upload-pages-artifact`, then publish that artifact with `actions/deploy-pages`. The deployment job needs `pages: write`, `id-token: write` and the `github-pages` environment. The project’s CI workflow is for validation. Keep deployment opt-in. A project site normally lives below `/<repository>/`; visit the deployed subpath when checking assets. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## URL, contact and cache checks

- Serve the homepage from a directory URL ending with a slash. Section links use fragments on that page. Use relative or Vite-managed asset paths when adding media so the site works under a repository subpath.
- The Vite build uses a relative base and emits lightweight aliases for previously published project and learning pages. For example, `pages/projects/orders-rest-api.html` forwards to `#project/orders-api` on the new homepage. Older project entries without verified replacement case studies point to the catalog.
- Browser-visible contact configuration is public. Configure the recipient, spam controls and allowed origin in the contact provider's dashboard. Use the email fallback when publishing without a delivery service.
- Once a permanent domain is assigned, use its HTTPS origin for canonical and social-sharing URLs, any sitemap and any allowed contact origins.
- Vite fingerprints bundled resources. Long-lived immutable caching is appropriate for fingerprinted assets. Allow revalidation for HTML and same-name public files such as license notices. Check a second release with a previously cached browser session.
