import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { A as renderTemplate, C as renderComponent, j as maybeRenderHead } from "./sequence_PWk1xyM2.mjs";
import "./compiler_H7auLDz6.mjs";
import { n as renderScript, r as createComponent, t as $$BaseLayout } from "./BaseLayout_CPqlqyXG.mjs";
// src/pages/playground/tools/password/index.astro
var password_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$Index = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "BaseLayout", $$BaseLayout, {
		"title": "Password Generator",
		"description": "安全性を考慮したパスワードを生成できるWebツール。"
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<main class="password-page"><header class="password-header"><a href="/playground/tools/" class="password-back">← Toolsに戻る</a><p class="password-eyebrow">PLAYGROUND / TOOLS</p><h1>Password Generator</h1><p class="password-description">自分だけの安全なパスワードを生成できます。</p></header><section class="password-card"><div class="password-card-heading"><div><p class="password-label">GENERATED PASSWORD</p><h2>パスワード</h2></div><span class="password-secure-label">LOCAL ONLY</span></div><div class="password-result"><input type="text" id="password-output" value="" placeholder="ここに生成されます" readonly autocomplete="off" spellcheck="false" aria-label="生成されたパスワード"><button type="button" id="password-copy" class="password-copy" aria-label="パスワードをコピー" title="コピー">コピー</button></div><div class="password-strength"><div class="password-strength-heading"><span>パスワードの強度</span><strong id="password-strength-text">未生成</strong></div><div class="password-strength-track"><div id="password-strength-bar"></div></div></div><div class="password-length"><div class="password-setting-heading"><label for="password-length">パスワードの長さ</label><strong id="password-length-value">20</strong></div><input type="range" id="password-length" min="1" max="64" value="20"><div class="password-range-labels"><span>1文字</span><span>64文字</span></div></div><div class="password-options"><div class="password-setting-heading"><span>文字の種類</span><span class="password-setting-caption">自由に組み合わせ</span></div><div class="password-option-grid"><label class="password-option"><input type="checkbox" id="lowercase" checked><span><strong>小文字</strong><small>a - z</small></span></label><label class="password-option"><input type="checkbox" id="uppercase" checked><span><strong>大文字</strong><small>A - Z</small></span></label><label class="password-option"><input type="checkbox" id="numbers" checked><span><strong>数字</strong><small>0 - 9</small></span></label><label class="password-option"><input type="checkbox" id="symbols"><span><strong>記号</strong><small>! @ # $ %</small></span></label></div></div><div class="password-extra-options"><label class="password-toggle-option"><input type="checkbox" id="exc-duplicate"><span>同じ文字を重複させない</span></label><label class="password-toggle-option"><input type="checkbox" id="spaces"><span>スペースを含める</span></label></div><p id="password-error" class="password-error" role="alert" hidden></p><button type="button" id="password-generate" class="password-generate">パスワードを生成する</button><p class="password-note">生成されたパスワードはこのブラウザ内で処理されます。 サーバーには送信されません。</p></section><section class="password-history-section"><div class="password-history-heading"><div><p class="password-label">RECENTLY GENERATED</p><h2>生成履歴</h2></div><button type="button" id="password-history-clear">履歴を消去</button></div><div id="password-history" class="password-history"><p class="password-history-empty">まだ生成履歴はありません。</p></div></section></main>${renderScript($$result, "/src/pages/playground/tools/password/index.astro?astro&type=script&index=0&lang.ts")}` })}`;
}, "/src/pages/playground/tools/password/index.astro", void 0);
var $$file = "C:/Users/souta/Desktop/jaku-site/src/pages/playground/tools/password/index.astro";
var $$url = "/playground/tools/password";
// \0virtual:astro:page:src/pages/playground/tools/password/index@_@astro
var page = () => password_exports;
export { page };
