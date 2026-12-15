import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { A as renderTemplate, C as renderComponent, F as addAttribute, j as maybeRenderHead } from "./sequence_BozpEDbk.mjs";
import "./compiler_CqaPs0Gr.mjs";
import { r as createComponent, t as $$BaseLayout } from "./BaseLayout_DiMxnsKu.mjs";
// src/data/tools.json
var tools_default = [
	{
		"id": "study",
		"name": "Study Manager",
		"description": "やることや目標、進み具合をまとめて管理できるツール。",
		"category": "LEARNING",
		"icon": "▤",
		"href": "/playground/tools/study/",
		"status": "available"
	},
	{
		"id": "memo",
		"name": "Memo",
		"description": "メモを書いて自動保存や検索ができるツール（マークダウン記法にも対応）。",
		"category": "PRODUCTIVITY",
		"icon": "✎",
		"href": "/playground/tools/memo/",
		"status": "available"
	},
	{
		"id": "password",
		"name": "Password Generator",
		"description": "文字数や記号などを選んで、安全なパスワードを作れるツール。",
		"category": "SECURITY",
		"icon": "⌑",
		"href": "/playground/tools/password/",
		"status": "available"
	},
	{
		"id": "code-editor",
		"name": "Code Editor",
		"description": "ブラウザ上でいろいろなプログラミング言語のコードを書けるエディタ。",
		"category": "DEVELOPMENT",
		"icon": "</>",
		"href": "/playground/tools/code-editor/",
		"status": "available"
	},
	{
		"id": "color-picker",
		"name": "Color Picker",
		"description": "色の調整やカラーコードの変換、組み合わせ作りができるツール。",
		"category": "DESIGN",
		"icon": "◉",
		"href": "/playground/tools/color-picker/",
		"status": "available"
	},
	{
		"id": "regex-tester",
		"name": "Regex Tester",
		"description": "検索パターンを試して、当てはまる場所を確認できるツール。",
		"category": "DEVELOPMENT",
		"icon": ".*",
		"href": "/playground/tools/regex-tester/",
		"status": "available"
	},
	{
		"id": "image-compressor",
		"name": "Image Compressor",
		"description": "画像の容量を減らしたり、サイズや形式を変えたりできるツール。",
		"category": "DESIGN",
		"icon": "▧",
		"href": "/playground/tools/image-compressor/",
		"status": "available"
	},
	{
		"id": "pdf-toolkit",
		"name": "PDF Toolkit",
		"description": "PDFの結合やページの入れ替え、画像からのPDF作成ができるツール。",
		"category": "DOCUMENTS",
		"icon": "◫",
		"href": "/playground/tools/pdf-toolkit/",
		"status": "available"
	}
];
// src/pages/playground/tools/index.astro
var tools_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$Index = createComponent(($$result, $$props, $$slots) => {
	const availableTools = tools_default.filter((tool) => tool.status === "available");
	const upcomingTools = tools_default.filter((tool) => tool.status === "coming-soon");
	return renderTemplate`${renderComponent($$result, "BaseLayout", $$BaseLayout, {
		"title": "Tools",
		"description": "Jakuが制作した便利なWebツールを紹介するページです。"
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<main class="tools-page"><section class="tools-hero"><div class="tools-hero-content"><p class="tools-eyebrow">JAKU / PLAYGROUND / TOOLS</p><h1>Tools.</h1><p class="tools-description">日常や学習を、少し便利に。<br>自分で制作したWebツールをまとめています。</p></div></section><section class="tools-collection"><div class="tools-heading"><div><p class="tools-section-label">COLLECTION</p><h2>Explore Tools</h2></div><span class="tools-count">${String(availableTools.length).padStart(2, "0")} TOOLS</span></div><div class="tools-grid">${availableTools.map((tool, index) => renderTemplate`<a${addAttribute(tool.href, "href")} class="tool-card"${addAttribute(tool.id, "key")}><div class="tool-card-top"><span class="tool-icon">${tool.icon}</span><span class="tool-number">${String(index + 1).padStart(2, "0")}</span></div><div class="tool-card-content"><h3>${tool.name}</h3><p>${tool.description}</p></div><div class="tool-card-bottom"><span>${tool.category}</span><span class="tool-arrow">↗</span></div></a>`)}</div></section>${upcomingTools.length > 0 && renderTemplate`<section class="tools-upcoming"><p class="tools-section-label">COMING SOON</p><div class="tools-grid">${upcomingTools.map((tool) => renderTemplate`<div class="tool-card tool-card-disabled"${addAttribute(tool.id, "key")}><div class="tool-card-top"><span class="tool-icon">${tool.icon}</span><span class="tool-status">COMING SOON</span></div><div class="tool-card-content"><h3>${tool.name}</h3><p>${tool.description}</p></div><div class="tool-card-bottom"><span>${tool.category}</span></div></div>`)}</div></section>`}<section class="tools-footer-message"><p>MADE WITH CURIOSITY.</p><h2>More tools, more possibilities.</h2><p>新しいアイデアを、少しずつ形にしていきます。</p></section></main>` })}`;
}, "/src/pages/playground/tools/index.astro", void 0);
var $$file = "C:/Users/souta/Desktop/jaku-site/src/pages/playground/tools/index.astro";
var $$url = "/playground/tools";
// \0virtual:astro:page:src/pages/playground/tools/index@_@astro
var page = () => tools_exports;
export { page };
