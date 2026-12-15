import { defineMiddleware } from "astro:middleware";
import { createServerClient, parseCookieHeader } from "@supabase/ssr";

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error("Supabaseの環境変数が設定されていません。");
}

const PROTECTED_PATHS = ["/playground", "/farce"];

function isProtectedPath(pathname) {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export const onRequest = defineMiddleware(async (context, next) => {
  const requestUrl = new URL(context.request.url);

  // 保護対象外のページはそのまま通す
  if (!isProtectedPath(requestUrl.pathname)) {
    return next();
  }

  const responseHeaders = new Headers();

  // Supabaseサーバークライアントを作成
  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        const cookieHeader = context.request.headers.get("Cookie") ?? "";

        return parseCookieHeader(cookieHeader).map(({ name, value }) => ({
          name,
          value: value ?? "",
        }));
      },

      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) => {
          context.cookies.set(name, value, options);
        });

        Object.entries(headers ?? {}).forEach(([key, value]) => {
          responseHeaders.set(key, value);
        });
      },
    },
  });

  let claims = null;

  // ログイン状態を確認
  try {
    const { data, error } = await supabase.auth.getClaims();

    if (error) {
      console.error("[MIDDLEWARE AUTH ERROR]", {
        code: error.code ?? null,
        message: error.message ?? null,
      });
    } else {
      claims = data?.claims ?? null;
    }
  } catch (error) {
    console.error("サーバー側認証チェックに失敗しました:", error);
  }

  const userId = typeof claims?.sub === "string" ? claims.sub : null;

  // 未ログインならログイン画面へ転送
  if (!userId) {
    const loginUrl = new URL("/login/", requestUrl.origin);

    const returnTo = `${requestUrl.pathname}${requestUrl.search}`;

    loginUrl.searchParams.set("next", returnTo);

    const response = context.redirect(
      `${loginUrl.pathname}${loginUrl.search}`,
      302,
    );

    responseHeaders.forEach((value, key) => {
      response.headers.set(key, value);
    });

    return response;
  }

  // 認証済みならページを表示
  const response = await next();

  // Supabaseからのレスポンスヘッダーを反映
  responseHeaders.forEach((value, key) => {
    response.headers.set(key, value);
  });

  return response;
});
