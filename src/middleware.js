import { defineMiddleware } from "astro:middleware";
import { createServerClient, parseCookieHeader } from "@supabase/ssr";

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error("Supabaseの環境変数が設定されていません。");
}

export const onRequest = defineMiddleware(async (context, next) => {
  console.log("[MIDDLEWARE ENTRY]", {
    pathname: new URL(context.request.url).pathname,
  });
  const requestUrl = new URL(context.request.url);

  // Playground配下だけを保護
  const protectedPaths = ["/playground", "/farce"];

  const isProtected = protectedPaths.some(
    (path) =>
      requestUrl.pathname === path ||
      requestUrl.pathname.startsWith(`${path}/`),
  );
  // 対象外のページは通常どおり処理
  if (!isProtected) {
    return next();
  }

  // Supabaseが返す追加レスポンスヘッダー
  const responseHeaders = new Headers();

  // リクエストごとにサーバー用クライアントを作成
  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return parseCookieHeader(context.request.headers.get("Cookie") ?? "");
      },

      setAll(cookiesToSet, headers) {
        // Cookieをレスポンスに保存
        cookiesToSet.forEach(({ name, value, options }) => {
          context.cookies.set(name, value, options);
        });

        // Supabaseの追加ヘッダーを保存
        Object.entries(headers ?? {}).forEach(([key, value]) => {
          responseHeaders.set(key, value);
        });
      },
    },
  });

  // JWTの署名を検証してログイン状態を確認
  let claims = null;

  try {
    const { data, error } = await supabase.auth.getClaims();

    console.log("[MIDDLEWARE AUTH DEBUG]", {
      hasCookie: Boolean(context.request.headers.get("Cookie")),
      hasClaims: Boolean(data?.claims),
      hasSub: Boolean(data?.claims?.sub),
      errorCode: error?.code ?? null,
      errorMessage: error?.message ?? null,
    });

    if (error) {
      console.error("[MIDDLEWARE AUTH ERROR]", error);
    } else {
      claims = data?.claims ?? null;
    }
  } catch (error) {
    console.error("サーバー側認証チェックに失敗しました:", error);
  }

  // 未ログイン・認証できない場合
  if (!claims?.sub) {
    const loginUrl = new URL("/login/", requestUrl.origin);

    // ログイン後に元のページへ戻す
    const returnTo = requestUrl.pathname + requestUrl.search;

    loginUrl.searchParams.set("next", returnTo);

    const response = context.redirect(loginUrl.pathname + loginUrl.search, 302);

    responseHeaders.forEach((value, key) => {
      response.headers.set(key, value);
    });

    return response;
  }

  // ログイン済みなら通常どおり表示
  const response = await next();

  responseHeaders.forEach((value, key) => {
    response.headers.set(key, value);
  });

  return response;
});
