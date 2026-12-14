import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://jaku.runs-at.dev",

  // 基本は静的サイトとして配信
  output: "static",

  // VercelでSSRを利用可能にする
  adapter: vercel(),

  integrations: [sitemap(), react()],

  vite: {
    build: {
      cssMinify: false,
    },
  },
});
