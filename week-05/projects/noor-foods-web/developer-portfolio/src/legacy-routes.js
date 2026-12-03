// These published filenames predate the single-page case study catalog.
const destinations = {
  "projects/index": "#project-index",
  "projects/noor-foods-api": "#project/noor-foods-api",
  "projects/product-listing-and-shopping-cart": "#project/product-listing-and-shopping-cart",
  "projects/orders-rest-api": "#project/orders-api",
  "projects/products-rest-api": "#project/products-api",
  "projects/weather-app": "#project/weather-app",
  "projects/react-to-do-list": "#project/react-to-do-list",
  "projects/nft-marketplace-ui": "#project/nft-marketplace",
  "projects/personal-portfolio-react-version": "#project/react-portfolio",
  "projects/notes-application": "#project-index",
  "projects/northwind-database-practice": "#project-index",
  "learning/index": "#training",
  "learning/fde-program": "#training",
};

export function legacyRoutes() {
  return {
    name: "legacy-portfolio-pages",
    apply: "build",
    generateBundle() {
      for (const [page, destination] of Object.entries(destinations)) {
        const href = `../../${destination}`;
        this.emitFile({
          type: "asset",
          fileName: `pages/${page}.html`,
          source: `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Portfolio page moved · Ali Muhammad Saeed</title><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${href}"></head>
<body><main><h1>This portfolio page has moved.</h1><a href="${href}">Open the updated portfolio</a></main></body></html>`,
        });
      }
    },
  };
}
