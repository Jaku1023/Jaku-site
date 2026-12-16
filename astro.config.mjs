import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://jaku.runs-at.dev",

  // サーバー描画を基本とし、静的化したいページだけ prerender = true にする
  output: "server",

  adapter: vercel({
    middlewareMode: "edge",
  }),

  integrations: [sitemap(), react()],

  vite: {
    ssr: {
      noExternal: ["clsx", "@oslojs/encoding"],
    },
    build: {
      cssMinify: false,
    },
  },
});
