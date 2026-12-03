import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

import { legacyRoutes } from "./src/legacy-routes.js";

export default defineConfig({
  base: "./",
  plugins: [tailwindcss(), legacyRoutes()],
  build: { assetsInlineLimit: 0 },
});

