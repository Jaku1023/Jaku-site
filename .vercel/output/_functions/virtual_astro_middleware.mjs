import { ot as defineMiddleware, t as sequence } from "./chunks/sequence_CZ9ZNu9Y.mjs";
import { createServerClient, parseCookieHeader } from "@supabase/ssr";
// src/middleware.js
var supabaseUrl = "https://zrebnrelnijtkxbsnlny.supabase.co";
var supabasePublishableKey = "sb_publishable_KWDlsrZnJKH-suGqlHGZ3A_SPEIw60g";
var onRequest$1 = defineMiddleware(async (context, next) => {
	const requestUrl = new URL(context.request.url);
	if (!["/playground", "/farce"].some((path) => requestUrl.pathname === path || requestUrl.pathname.startsWith(`${path}/`))) return next();
	const responseHeaders = new Headers();
	const supabase = createServerClient(supabaseUrl, supabasePublishableKey, { cookies: {
		getAll() {
			return parseCookieHeader(context.request.headers.get("Cookie") ?? "");
		},
		setAll(cookiesToSet, headers) {
			cookiesToSet.forEach(({ name, value, options }) => {
				context.cookies.set(name, value, options);
			});
			Object.entries(headers ?? {}).forEach(([key, value]) => {
				responseHeaders.set(key, value);
			});
		}
	} });
	let claims = null;
	try {
		const { data, error } = await supabase.auth.getClaims();
		if (!error) claims = data?.claims ?? null;
	} catch (error) {
		console.error("サーバー側認証チェックに失敗しました:", error);
	}
	if (!claims?.sub) {
		const loginUrl = new URL("/login/", requestUrl.origin);
		const returnTo = requestUrl.pathname + requestUrl.search;
		loginUrl.searchParams.set("next", returnTo);
		const response = context.redirect(loginUrl.pathname + loginUrl.search, 302);
		responseHeaders.forEach((value, key) => {
			response.headers.set(key, value);
		});
		return response;
	}
	const response = await next();
	responseHeaders.forEach((value, key) => {
		response.headers.set(key, value);
	});
	return response;
});
// \0virtual:astro:middleware
var onRequest = sequence(onRequest$1);
export { onRequest };
