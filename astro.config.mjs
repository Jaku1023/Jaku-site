import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import node from "@astrojs/node";

// プレビュー用の環境変数がtrueか判定
const isPreview = process.env.PREVIEW === "true";

export default defineConfig({
  site: "https://jaku.runs-at.dev",

  // サーバー描画を基本とし、静的化したいページだけ prerender = true にする
  output: "server",

  // PREVIEW=true のときだけローカル用の node アダプターを使用
  adapter: isPreview
    ? node({ mode: "standalone" })
    : vercel({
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
