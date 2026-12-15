import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { A as renderTemplate, C as renderComponent, j as maybeRenderHead } from "./sequence_CZ9ZNu9Y.mjs";
import "./compiler_DiHkMPJB.mjs";
import { r as createComponent, t as $$BaseLayout } from "./BaseLayout_C-sI2ZWF.mjs";
// src/pages/playground/index.astro
var playground_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$Index = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "BaseLayout", $$BaseLayout, {
		"title": "Playground",
		"description": "Jakuが制作したゲームやWebツールを紹介するPlaygroundです。"
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<main class="tools-page"><section class="tools-hero"><div class="tools-hero-content"><p class="tools-eyebrow">JAKU / PLAYGROUND</p><h1>Playground.</h1><p class="tools-description">遊んで、使って、楽しんで。<br>自分で作ったゲームやツールを、ここに集めています。</p><a href="#tools-list" class="tools-scroll"><span>EXPLORE PLAYGROUND</span><span class="tools-scroll-arrow">↓</span></a></div><div class="tools-hero-decoration" aria-hidden="true"><span class="decoration-circle circle-one"></span><span class="decoration-circle circle-two"></span><span class="decoration-text">CREATE<br>SOMETHING<br>NEW.</span><span class="decoration-number">01 — 26</span></div></section><section class="tools-intro"><div><p class="tools-section-label">ABOUT THIS SPACE</p><h2>作って、試して、楽しむ。</h2></div><p>過去に制作したゲームやツールを改良しながら、 新しいアイデアも少しずつ形にしていく場所です。</p></section><section class="tools-list-section" id="tools-list"><div class="tools-list-heading"><div><p class="tools-section-label">COLLECTION</p><h2>Explore</h2></div><span class="tools-count">01 / 02</span></div><div class="tools-grid"><a href="/playground/games/" class="tool-card game-card"><div class="tool-card-top"><span class="tool-category">ENTERTAINMENT</span><span class="tool-card-number">01</span></div><div class="tool-card-content"><span class="tool-icon" aria-hidden="true">▣</span><h3>Games</h3><p>ブラウザで気軽に遊べる、自作ゲームのコレクション。</p></div><div class="tool-card-bottom"><span>ゲーム一覧</span><span class="tool-arrow">↗</span></div></a><a href="/playground/tools/" class="tool-card study-card"><div class="tool-card-top"><span class="tool-category">PRODUCTIVITY</span><span class="tool-card-number">02</span></div><div class="tool-card-content"><span class="tool-icon" aria-hidden="true">▤</span><h3>Tools</h3><p>日常や学習などに役立つ、自作Webツール。</p></div><div class="tool-card-bottom"><span>ツール一覧</span><span class="tool-arrow">↗</span></div></a></div></section><section class="tools-footer-message"><p>MORE IDEAS, MORE CREATIONS.</p><h2>まだまだ、これから。</h2><span>新しいゲームやツールを、少しずつ追加していきます。</span></section></main>` })}`;
}, "/src/pages/playground/index.astro", void 0);
var $$file = "C:/Users/souta/Desktop/jaku-site/src/pages/playground/index.astro";
var $$url = "/playground";
// \0virtual:astro:page:src/pages/playground/index@_@astro
var page = () => playground_exports;
export { page };
