import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
// src/pages/api/recaptcha/verify.js
var verify_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var SECRET_KEY = "6LcAikcuAAAAAKG3FTR4zm3OProAGoH7cKyOklXS";
var ALLOWED_HOSTNAMES = ["jaku.runs-at.dev", "localhost"];
var EXPECTED_ACTION = "google_login";
var MINIMUM_SCORE = .5;
function jsonResponse(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "no-store"
		}
	});
}
async function POST({ request }) {
	try {
		const token = (await request.json())?.token;
		if (typeof token !== "string" || token.length === 0 || token.length > 8192) return jsonResponse({
			success: false,
			message: "認証トークンが正しくありません。"
		}, 400);
		const params = new URLSearchParams();
		params.append("secret", SECRET_KEY);
		params.append("response", token);
		const googleResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: params
		});
		if (!googleResponse.ok) throw new Error("Google reCAPTCHA APIへの通信に失敗しました。");
		const result = await googleResponse.json();
		if (result.success !== true) {
			console.warn("[reCAPTCHA] Verification failed.");
			return jsonResponse({
				success: false,
				message: "セキュリティチェックに失敗しました。"
			}, 403);
		}
		if (result.action !== EXPECTED_ACTION) {
			console.warn("[reCAPTCHA] Invalid action.");
			return jsonResponse({
				success: false,
				message: "不正な認証アクションです。"
			}, 403);
		}
		if (!ALLOWED_HOSTNAMES.includes(result.hostname)) {
			console.warn("[reCAPTCHA] Invalid hostname.");
			return jsonResponse({
				success: false,
				message: "許可されていない接続元です。"
			}, 403);
		}
		if (typeof result.score !== "number" || result.score < MINIMUM_SCORE) {
			console.warn("[reCAPTCHA] Score below threshold.");
			return jsonResponse({
				success: false,
				message: "セキュリティチェックの基準を満たしませんでした。"
			}, 403);
		}
		return jsonResponse({ success: true });
	} catch (error) {
		console.error("[reCAPTCHA API]", error);
		return jsonResponse({
			success: false,
			message: "セキュリティチェック中にエラーが発生しました。"
		}, 500);
	}
}
// \0virtual:astro:page:src/pages/api/recaptcha/verify@_@js
var page = () => verify_exports;
export { page };
