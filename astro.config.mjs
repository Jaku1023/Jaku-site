import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://jaku.runs-at.dev",

  output: "static",

  adapter: vercel({
    middlewareMode: "edge",
  }),

  integrations: [sitemap(), react()],

  vite: {
    // SSRでclsxを外部依存にせず、サーバーバンドルに含める
    ssr: {
      noExternal: ["clsx", "@oslojs/encoding"],
    },

    build: {
      cssMinify: false,
    },
  },
});
