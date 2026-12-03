import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://jaku.runs-at.dev",
  integrations: [sitemap(), react()],
  vite: {
    build: {
      cssMinify: false,
    },
  },
});
