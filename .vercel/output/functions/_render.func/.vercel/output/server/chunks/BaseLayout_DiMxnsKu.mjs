import { A as renderTemplate, C as renderComponent, D as renderSlot, F as addAttribute, M as renderHead, N as createRenderInstruction, Pt as InvalidComponentArgs, en as AstroError } from "./sequence_BozpEDbk.mjs";
import { t as createAstro } from "./compiler_CqaPs0Gr.mjs";
import { useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// node_modules/@astrojs/runtime/dist/internal/server/astro-component.js
function baseCreateComponent(cb, moduleId, propagation) {
	const name = moduleId?.split("/").pop()?.replace(".astro", "") ?? "";
	const fn = function(result, props, slots) {
		if (arguments.length !== 3 || !result || typeof result !== "object") throw new AstroError({
			...InvalidComponentArgs,
			message: InvalidComponentArgs.message(name)
		});
		return cb(result, props, slots);
	};
	Object.defineProperty(fn, "name", {
		value: name,
		writable: false
	});
	fn.isAstroComponentFactory = true;
	fn.moduleId = moduleId;
	fn.propagation = propagation;
	return fn;
}
function createComponentWithOptions(opts) {
	return baseCreateComponent(opts.factory, opts.moduleId, opts.propagation);
}
function createComponent(arg1, moduleId, propagation) {
	if (typeof arg1 === "function") return baseCreateComponent(arg1, moduleId, propagation);
	else return createComponentWithOptions(arg1);
}
// node_modules/@astrojs/runtime/dist/internal/server/render/script.js
/**
* Relies on the `renderScript: true` compiler option
* @experimental
*/
async function renderScript(result, id) {
	const inlined = result.inlinedScripts.get(id);
	let content = "";
	if (inlined != null) {
		if (inlined) content = `<script type="module">${inlined}<\/script>`;
	} else {
		const resolved = await result.resolve(id);
		content = `<script type="module" src="${result.userAssetsBase ? (result.base === "/" ? "" : result.base) + result.userAssetsBase : ""}${resolved}"><\/script>`;
	}
	return createRenderInstruction({
		type: "script",
		id,
		content
	});
}
// src/data/blog.json
var blog_default = [
	{
		"slug": "first-post",
		"title": "開発記録 #1",
		"date": "2026-09-21",
		"description": "Astroを使って個人サイトの制作を始めたときの最初の記録。",
		"content": "# 個人サイトの制作を開始！\n\nAstroを使って個人サイトの制作を始めた。\n\n## 最初に取り組んだこと\n\nまずはGitHubとの連携やダークモード、カードUIの実装などを進めている。\n\n## これからの目標\n\n今後はブログ機能やキャラクター紹介ページも増やして、サイト全体を充実させていきたい。"
	},
	{
		"slug": "second-post",
		"title": "開発記録 #2",
		"date": "2026-09-22",
		"description": "ダークモードの切り替え機能と、設定を保存する仕組みを作った記録。",
		"content": "# ダークモードを実装！\n\n今回はサイトのダークモード実装に取り組んだ。\n\n## テーマ切り替え機能\n\n画面のテーマを切り替えるボタンを作り、ブラウザの `localStorage` を使って選択した状態を保存できるようにした。\n\n## 実装中の問題\n\n途中までは色がうまく切り替わらない問題に悩まされたが、原因を調べて解決できた。"
	},
	{
		"slug": "third-post",
		"title": "開発記録 #3",
		"date": "2026-09-23",
		"description": "制作の進捗まとめと、これから追加したいページ・機能の整理。",
		"content": "# サイト制作の進捗まとめ\n\nサイト制作を始めてから、少しずつ全体の形が整ってきた。\n\n## 現在制作しているページ\n\n- ホーム\n- ブログ\n- キャラクター\n- リンク\n- About\n\nダークモードやカードUI、スマホなど画面幅に合わせたレスポンシブ対応も進めた。\n\n## 開発を通して感じたこと\n\nAstroによるサイト制作やGitHubでの管理にも少しずつ慣れてきた。\n\n最初は分からないことも多かったが、実際に手を動かしながら仕組みを理解できた。\n\n## これからの課題\n\n見た目のデザインはかなり整ってきた一方、読めるコンテンツはまだ少なめ。\n\nこれからはブログ記事やキャラクターの情報をさらに増やしていきたい。\n\n完成まではまだ道のりがあるけれど、少しずつ理想の形に近づいている。\n\n無理のないペースで開発を続けていきたい。"
	},
	{
		"slug": "forth-post",
		"title": "開発記録 #4",
		"date": "2026-09-24",
		"description": "記事の自動生成に挑戦してつまずき、JSONで手動管理する形に切り替えた話。",
		"content": "# ブログ記事の管理方法を変更\n\n制作を始めてから数日経った頃の話。\n\n## 自動生成に挑戦\n\nブログ記事を自動で生成する仕組みを作ろうとしたが、エラーが続いて断念した。\n\n2時間ほど試行錯誤したもののうまくいかず、かなり消耗してしまった。\n\n## シンプルな方法に変更\n\nそこで手間はかかるものの、まずは **JSONファイルを直接編集して記事を追加する** シンプルな方法に変えた。"
	},
	{
		"slug": "fifth-post",
		"title": "開発記録 #5",
		"date": "2026-09-25",
		"description": "ロゴのSVG化や年表ページ「My Story」の追加など、全体の完成度を上げた記録。",
		"content": "# サイト全体の完成度をアップ\n\n前回の記録から数日空いて、この日はサイトの改良を進めた。\n\n## ロゴとAboutページの改良\n\nまずトップページのロゴをSVG画像に差し替え、表示をよりくっきりさせた。\n\nAboutページにも手を加え、見やすさを調整した。\n\n## My Storyを追加！\n\n今回の大きな追加要素が、2019年からのプログラミングの歩みをまとめた年表ページ **「My Story」**。\n\n過去の制作物を見返すと恥ずかしい部分もあったが、成長を実感できて少し安心した。\n\n## 細かな調整\n\nあわせて、ライトモードで表示が崩れていた細かい箇所も直しておいた。\n\n新機能の派手さはないものの、全体の完成度を高める大切な作業になった。\n\n次からは見た目ばかり作り込まず、ページの中身も着実に増やしていきたい。"
	},
	{
		"slug": "sixth-post",
		"title": "開発記録 #6",
		"date": "2026-10-11",
		"description": "会話や演出のある茶番ページの改修と、スタイル・スクリプトの共通化。",
		"content": "# 茶番ページの改修\n\nしばらく間が空いたが、今回は会話や演出を載せる茶番ページの改修に取り組んだ。\n\n## 第一話の調整\n\nまずは第一話のページを見直し、会話文や画像が正しく表示されるよう調整して動かせるようにした。\n\n## CSSとJavaScriptの共通化\n\nさらに、ページごとにバラバラだったCSSとJavaScriptを `farce.css` と `farce.js` にまとめた。\n\n共通化したことで、第二話以降を作るときも同じ見た目や動きを使いやすくなった。\n\n## 次の目標\n\nまだ第一話の対応が終わった段階で、残りの話はこれから順番に移していく予定。\n\n以前のサイトで作っていた茶番を、今のサイトでも楽しめる形にしていきたい。\n\n次は第二話の移植を進める予定で、どんなエラーが出るか少しドキドキしている。"
	},
	{
		"slug": "seventh-post",
		"title": "開発記録 #7",
		"date": "2026-10-12",
		"description": "ひと区切りついてサイトを公開したときの記録と、今後の機能アイデア。",
		"content": "# ついにサイトを公開！\n\nついに今のサイトを公開することができた。\n\n調整や修正を重ねたうえで公開までたどり着けたのは大きな一歩。\n\n## これからも改善を続ける\n\n公開して終わりではなく、これからも少しずつ改善を重ねて使いやすくしていきたい。\n\n将来的にはReactなども活用しながら、ログイン機能のような仕組みにも挑戦してみたい。"
	},
	{
		"slug": "eighth-post",
		"title": "開発記録 #8",
		"date": "2026-10-20",
		"description": "Supabaseを使ったGoogleログインと、データベース連携の「いいね」機能を作った記録。",
		"content": "# ログイン機能に挑戦！\n\n今回はログイン機能の実装に挑戦した。\n\n## Googleログインの実装\n\nSupabaseを使い、Googleアカウントでログインできる仕組みをサイトに追加した。\n\nログイン用ページを作り、実際にGoogleログインが通り、ページを移動しても状態が保たれることを確認した。\n\n## いいね機能の追加\n\nあわせて、記事ごとの「いいね」機能も作り、件数をデータベースに保存できるようにした。\n\nページを再読み込みしても「いいね」の数が残るのを確認できたときは手応えがあった。\n\nヘッダーでも状態がわかるようにし、未ログイン時は「ログイン」、ログイン中は「アカウント」と表示されるようにした。\n\n## 新たな課題\n\n一方で、スマホ表示にしたときに検索アイコンやログインボタンの並びが気になるという課題も見つかった。\n\n画面サイズごとのレイアウト調整の大切さを改めて感じた回になった。\n\n次はアカウントページの改善やお気に入り機能などにも取り組んでみたい。"
	},
	{
		"slug": "ninth-post",
		"title": "開発記録 #9",
		"date": "2026-12-05",
		"description": "セキュリティ面の改善と、Jaku Playgroundの拡張・新ツール開発を進めた記録。",
		"content": "# 久しぶりの開発再開！\n\n前回の記録からしばらく時間が空いたが、久しぶりにサイトの開発を再開した。\n\n## セキュリティ面の改善\n\nまずはアカウント周りのセキュリティを強化し、Cloudflare TurnstileによるBot対策やGoogleログインの設定を見直して、以前より安心して使える形に整えた。\n\n## Jaku Playgroundの拡張\n\n今回の開発で特に力を入れたのが、便利なツールをまとめた **「Jaku Playground」** の拡張。\n\nStudy ManagerやJaku Memo、Password Generatorに加え、Code EditorにはVS Codeの中核にも使われている **Monaco Editor** を導入した。\n\nHTML・CSS・JavaScriptの複数ファイルを同時に編集してプレビューできるほか、自動保存やコード整形、ZIP出力にも対応させ、かなり本格的な開発環境らしくなった。\n\n## 新しいツールの制作\n\nさらに現在は、以下のような新しいツールの制作も進めている。\n\n- Color Picker\n- Iframe Viewer\n- Regex Tester\n- Image Compressor\n- PDF Toolkit\n\n## これからについて\n\n慣れない技術やエラーに悩まされる場面も多かったが、一つずつ解決していくことでWeb開発への理解が深まった。\n\nこれからもスマホでの使いやすさや完成度を高めつつ、自分のペースで楽しい機能を増やしていきたい。"
	}
];
// src/data/farce.json
var farce_default = [
	{
		"slug": "episode-1",
		"title": "第1話：夏だ！",
		"episode": 1,
		"description": "さあ、7月になったということで、いよいよ本格的な夏が始まった！！僕は、ビーチでぐったり中だけど",
		"keywords": [
			"夏",
			"7月",
			"ビーチ"
		]
	},
	{
		"slug": "episode-2",
		"title": "第2話：編集大変！",
		"episode": 2,
		"description": "クソ。うｐ主が体調崩したせいで...なんで僕がこんな目に...",
		"keywords": [
			"編集",
			"第二話",
			"うｐ主",
			"体調"
		]
	},
	{
		"slug": "episode-3",
		"title": "第3話：独りぼっち..?",
		"episode": 3,
		"description": "誰かが私に助けを求めてる...!!早くいかないと！！",
		"keywords": [
			"葵",
			"新キャラ",
			"第三話"
		]
	},
	{
		"slug": "episode-4",
		"title": "第4話：秘密の関係？",
		"episode": 4,
		"description": "あのごめんなさい。全く秘密じゃないです。完全にタイトル詐欺です。ごめんなさい(byうｐ主)",
		"keywords": [
			"葵",
			"喧嘩",
			"第四話",
			"秘密"
		]
	}
];
// src/data/characters.json
var characters_default = [
	{
		"slug": "jaku",
		"name": "Jaku",
		"number": "01",
		"role": "MAIN CHARACTER",
		"image": "/characters/Jaku.svg",
		"description": "高校1年生。アルバイトとWeb制作を両立しながら活動中。",
		"details": [{
			"label": "趣味",
			"value": "ブロスタ、Roblox、タイピング"
		}, {
			"label": "性格",
			"value": "少しひねくれ者"
		}],
		"quote": "今日も開発中！",
		"keywords": [
			"じゃく",
			"Web制作",
			"プログラミング"
		]
	},
	{
		"slug": "kokotu",
		"name": "ココツ",
		"number": "02",
		"role": "PROGRAMMING EXPERT",
		"image": "/characters/kokotu.svg",
		"description": "じゃくの助手。プログラミングに詳しい。",
		"details": [{
			"label": "趣味",
			"value": "ネットサーフィン、ホラーゲーム"
		}, {
			"label": "性格",
			"value": "素直で優しいが少し悪戯好き"
		}],
		"quote": "じゃくくんはおもろいよ",
		"keywords": [
			"プログラミング",
			"助手",
			"ホラーゲーム"
		]
	},
	{
		"slug": "usa",
		"name": "ウサ",
		"number": "03",
		"role": "MYSTERIOUS RABBIT",
		"image": "/characters/usa.svg",
		"description": "ある日じゃくの家に来た謎のうさぎ。",
		"details": [{
			"label": "得意言語",
			"value": "JavaScript、TypeScript"
		}, {
			"label": "性格",
			"value": "負けず嫌いだけど意外とビビり"
		}],
		"quote": "よろしくです！！",
		"keywords": [
			"うさぎ",
			"JavaScript",
			"TypeScript"
		]
	},
	{
		"slug": "upunushi",
		"name": "うｐ主",
		"number": "04",
		"role": "UPLOADER",
		"image": "/characters/upunushi.svg",
		"description": "このサイトのアップロード担当。",
		"details": [{
			"label": "担当",
			"value": "サイトのアップロード"
		}, {
			"label": "性格",
			"value": "気さく"
		}],
		"quote": "気軽に話しかけてね",
		"keywords": [
			"うp主",
			"アップロード",
			"サイト管理"
		]
	},
	{
		"slug": "aoi",
		"name": "葵",
		"number": "05",
		"role": "MYSTERIOUS GIRL",
		"image": "/characters/aoi.svg",
		"description": "なぜかこちらの世界に来てしまった少女。",
		"details": [{
			"label": "特徴",
			"value": "背中に羽がある"
		}, {
			"label": "性格",
			"value": "ドジで優しい、少しツンデレ"
		}],
		"quote": "わ、私は天使じゃないからね！",
		"keywords": [
			"天使",
			"羽",
			"ツンデレ"
		]
	},
	{
		"slug": "mie",
		"name": "ミエ",
		"number": "06",
		"role": "CHEERFUL GIRL",
		"image": "/characters/mie.svg",
		"description": "無邪気で人懐っこい少女。",
		"details": [{
			"label": "特徴",
			"value": "距離感が近すぎる"
		}, {
			"label": "性格",
			"value": "明るく天然"
		}],
		"quote": "みんな可愛い！",
		"keywords": [
			"明るい",
			"天然",
			"人懐っこい"
		]
	}
];
// src/data/searchIndex.ts
function stripMarkdown(content) {
	return (Array.isArray(content) ? content.join(" ") : content ?? "").replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^\s{0,3}#{1,6}\s+/gm, "").replace(/^\s{0,3}>\s?/gm, "").replace(/^\s*[-*+]\s+/gm, "").replace(/^\s*\d+\.\s+/gm, "").replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/(\*|_)(.*?)\1/g, "$2").replace(/~~(.*?)~~/g, "$1").replace(/`{1,3}([^`]+)`{1,3}/g, "$1").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
var blogItems = blog_default.map((post) => ({
	title: post.title,
	description: post.description,
	category: "ブログ",
	url: `/blog/${post.slug}`,
	keywords: stripMarkdown(post.content)
}));
var farceItems = farce_default.map((episode) => ({
	title: episode.title,
	description: episode.description,
	category: "茶番",
	url: `/farce/${episode.slug}/`,
	keywords: [
		`第${episode.episode}話`,
		`EPISODE ${String(episode.episode).padStart(2, "0")}`,
		...episode.keywords
	].join(" ")
}));
var characterItems = characters_default.map((character) => ({
	title: character.name,
	description: character.description,
	category: "キャラクター",
	url: "/characters/",
	keywords: [
		character.role,
		character.quote,
		...character.details.map((detail) => `${detail.label} ${detail.value}`),
		...character.keywords ?? []
	].join(" ")
}));
var searchItems = [
	...blogItems,
	...farceItems,
	...characterItems
];
// src/components/SiteSearch.tsx
function SiteSearch() {
	const [query, setQuery] = useState("");
	const normalizedQuery = query.trim().toLocaleLowerCase();
	const results = normalizedQuery ? searchItems.filter((item) => {
		return [
			item.title,
			item.description,
			item.category,
			item.keywords ?? ""
		].join(" ").toLocaleLowerCase().includes(normalizedQuery);
	}).slice(0, 6) : [];
	function handleSubmit(event) {
		event.preventDefault();
		const searchQuery = query.trim();
		if (!searchQuery) return;
		window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "site-search",
		children: [/* @__PURE__ */ jsxs("form", {
			onSubmit: handleSubmit,
			children: [/* @__PURE__ */ jsx("label", {
				className: "site-search-label",
				htmlFor: "site-search-input",
				children: "サイト内検索"
			}), /* @__PURE__ */ jsx("input", {
				id: "site-search-input",
				type: "search",
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "記事・キャラクターを検索...",
				autoComplete: "off"
			})]
		}), normalizedQuery && /* @__PURE__ */ jsx("div", {
			className: "site-search-results",
			role: "status",
			children: results.length > 0 ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("ul", { children: results.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", {
				href: item.url,
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "site-search-category",
						children: item.category
					}),
					/* @__PURE__ */ jsx("strong", { children: item.title }),
					/* @__PURE__ */ jsx("span", { children: item.description })
				]
			}) }, `${item.category}-${item.url}-${item.title}`)) }), /* @__PURE__ */ jsx("a", {
				className: "site-search-all",
				href: `/search?q=${encodeURIComponent(query.trim())}`,
				children: "すべての検索結果を見る →"
			})] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("p", { children: "候補が見つかりませんでした。" }), /* @__PURE__ */ jsx("a", {
				className: "site-search-all",
				href: `/search?q=${encodeURIComponent(query.trim())}`,
				children: "専用ページで検索する →"
			})] })
		})]
	});
}
// src/layouts/BaseLayout.astro
createAstro("https://jaku.runs-at.dev");
var $$BaseLayout = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$BaseLayout;
	const { title = "Jakuのサイト", description = "Jakuの個人サイト" } = Astro.props;
	return renderTemplate`<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${title}</title><link rel="icon" href="/characters/Jaku.svg"><meta name="description"${addAttribute(description, "content")}><meta name="google-site-verification" content="NWbNGyNv3Gs44SsLOsfA_FMj4IBu4SIdirn_51V7Rlc"><!-- Google tag (gtag.js) --><script async src="https://www.googletagmanager.com/gtag/js?id=G-QEGBZE58NB"><\/script><meta name="google-site-verification" content="r8FqZ5bPy6yVhT83X9NhJVZqlMnSFE1VXcnrIpL5M-w">${renderHead($$result)}</head><body><header><div class="header-inner"><h1><a href="/">Jakuのサイト</a></h1><nav id="site-nav" aria-label="メインメニュー"><a href="/">ホーム</a><a href="/blog">開発ブログ</a><a href="/blogs">日常ブログ</a><a href="/farce">茶番</a><a href="/characters">キャラクター</a><a href="/playground">プレイグラウンド</a><a href="/about">Jakuについて</a></nav>${renderComponent($$result, "SiteSearch", SiteSearch, {
		"client:load": true,
		"client:component-hydration": "load",
		"client:component-path": "/src/components/SiteSearch.tsx",
		"client:component-export": "default"
	})}<div class="header-actions"><div class="header-account-wrap" id="header-account-wrap"><a href="/login" id="header-account-link" class="header-account-link" aria-label="Googleログイン">ログイン</a><div class="header-account-menu" id="header-account-menu" role="menu" aria-label="アカウントメニュー" hidden><div class="header-account-menu-user"><span id="header-account-name">ユーザー</span><span class="header-account-menu-label">ログイン中</span></div><div class="header-account-menu-divider"></div><a href="/account/settings/" class="header-account-menu-item" role="menuitem" id="header-account-settings"><span>設定</span></a><button type="button" class="header-account-menu-item header-account-logout" id="header-account-logout" role="menuitem">ログアウト</button></div></div><a href="/notifications/" id="header-notifications" class="header-notifications" aria-label="通知" title="通知" hidden><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path><path d="M10 21h4"></path></svg><span id="header-notification-count" class="header-notification-count" aria-live="polite" hidden>0</span></a><a href="/search/" class="header-search" aria-label="サイト内検索" title="サイト内検索"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg></a><button id="theme-toggle" type="button" aria-label="テーマを切り替える">🌙</button><button id="sidebar-open" class="sidebar-open-button" type="button" aria-label="メニューを開く" aria-controls="mobile-sidebar" aria-expanded="false"><span></span><span></span><span></span></button></div></div></header><!-- Sidebar Overlay --><div id="sidebar-overlay" class="sidebar-overlay" aria-hidden="true"></div><!-- Mobile Sidebar --><aside id="mobile-sidebar" class="mobile-sidebar" aria-label="モバイルメニュー" aria-hidden="true" inert><!-- Sidebar Header --><div class="sidebar-header sidebar-section"><a href="/" class="sidebar-logo">Jakuのサイト<span>.</span></a><button type="button" id="sidebar-close" class="sidebar-close" aria-label="メニューを閉じる"><span></span><span></span></button></div><!-- Account --><section class="sidebar-account sidebar-section"><a href="/login/" id="sidebar-account-link" class="sidebar-account-link"><img id="sidebar-account-avatar" src="/characters/Jaku.svg" alt=""><span class="sidebar-account-info"><strong id="sidebar-account-name">ログイン</strong><small id="sidebar-account-status">ログイン・新規登録</small></span><span class="sidebar-account-arrow">›</span></a><a href="/account/settings/" id="sidebar-account-settings" class="sidebar-account-settings" hidden>アカウント設定</a><button type="button" id="sidebar-account-logout" class="sidebar-account-logout" hidden>ログアウト</button></section><!-- Navigation --><nav class="sidebar-navigation sidebar-section" aria-label="モバイルナビゲーション"><p class="sidebar-heading">MENU</p><a href="/"><span>ホーム</span></a><a href="/blog/"><span>開発ブログ</span></a><a href="/blogs/"><span>日常ブログ</span></a><a href="/farce/"><span>茶番</span></a><a href="/characters/"><span>キャラクター</span></a><a href="/playground/"><span>プレイグラウンド</span></a><a href="/about/"><span>Jakuについて</span></a></nav><!-- Sidebar Footer --><div class="sidebar-footer sidebar-section"><a href="/search/" class="sidebar-search-link">サイト内検索</a><p>Code, Stories & Characters.</p></div></aside><main>${renderSlot($$result, $$slots["default"])}</main><footer class="site-footer"><div class="footer-inner"><!-- ブランド紹介 --><div class="footer-brand"><a href="/" class="footer-logo">Jakuのサイト<span>.</span></a><p class="footer-description">Jakuの興味・趣味・開発活動をまとめた個人サイト。</p><p class="footer-brand-note">Code, Stories & Characters.</p></div><!-- EXPLORE --><div class="footer-column"><h2>EXPLORE</h2><p class="footer-heading-description">サイトメニュー</p><nav aria-label="サイトメニュー"><a href="/">ホーム</a><a href="/blog/">開発ブログ</a><a href="/blogs/">日常ブログ</a><a href="/farce/">茶番</a><a href="/characters/">キャラクター</a><a href="/playground/">プレイグラウンド</a></nav></div><!-- ABOUT / ACCOUNT --><div class="footer-column"><h2>ABOUT</h2><p class="footer-heading-description">Jakuについて</p><nav aria-label="Jakuについて"><a href="/about/">Jakuについて</a><a href="/links/">リンク集</a></nav><h2 class="footer-subheading">ACCOUNT</h2><p class="footer-heading-description">アカウント関連</p><nav aria-label="アカウント"><a href="/login/">ログイン</a><a href="/account/settings/">アカウント設定</a><a href="/likes/">いいねした記事</a></nav></div><!-- SUPPORT --><div class="footer-column"><h2>SUPPORT</h2><p class="footer-heading-description">サポート・お問い合わせ</p><nav aria-label="サポート"><a href="/help/">ヘルプセンター</a><a href="/contact/">お問い合わせ</a><a href="/bug-report/">バグ報告</a></nav></div><!-- LEGAL / FOLLOW --><div class="footer-column"><h2>LEGAL</h2><nav aria-label="規約"><a href="/terms/">利用規約</a><a href="/privacy/">プライバシーポリシー</a></nav><h2 class="footer-subheading">FOLLOW ME</h2><p class="footer-heading-description">外部サービス</p><div class="footer-socials"><a class="footer-social-link" href="https://x.com/Jaku_1023" target="_blank" rel="noopener noreferrer" aria-label="X（旧Twitter）" title="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zM17.61 20.64h2.04L6.49 3.24H4.3z"></path></svg></a><a class="footer-social-link" href="https://www.youtube.com/@Jaku-1023" target="_blank" rel="noopener noreferrer" aria-label="YouTubeチャンネル" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"></path></svg></a><a class="footer-social-link" href="https://github.com/saijaku1" target="_blank" rel="noopener noreferrer" aria-label="GitHubプロフィール" title="GitHub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.16c-3.22.7-3.9-1.36-3.9-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.57-.29-5.27-1.29-5.27-5.73 0-1.27.45-2.3 1.19-3.12-.12-.29-.52-1.47.11-3.07 0 0 .97-.31 3.16 1.19a10.97 10.97 0 0 1 5.75 0c2.19-1.5 3.15-1.19 3.15-1.19.63 1.6.24 2.78.12 3.07.74.82 1.19 1.85 1.19 3.12 0 4.45-2.71 5.43-5.29 5.72.42.36.78 1.06.78 2.14v3.2c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .8Z"></path></svg></a></div><p class="footer-social-description">X・YouTube・GitHubで活動中</p></div></div><!-- 最下部 --><div class="footer-bottom"><p>© ${(/* @__PURE__ */ new Date()).getFullYear()} Jakuのサイト. All rights reserved.</p><a href="#top" class="footer-top-link">トップページへ戻る ↑</a></div></footer><script src="/google-analytics.js"><\/script>${renderScript($$result, "/src/layouts/BaseLayout.astro?astro&type=script&index=0&lang.ts")}</body></html>`;
}, "/src/layouts/BaseLayout.astro", void 0);
export { renderScript as n, createComponent as r, $$BaseLayout as t };
