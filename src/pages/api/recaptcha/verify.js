export const prerender = false;

// ========================================
// Google reCAPTCHA v3 設定
// ========================================

const SECRET_KEY = import.meta.env.RECAPTCHA_SECRET_KEY;

const ALLOWED_HOSTNAMES = ["jaku.runs-at.dev", "localhost"];

const EXPECTED_ACTION = "google_login";
const MINIMUM_SCORE = 0.5;

// ========================================
// JSONレスポンス
// ========================================

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

// ========================================
// POST：reCAPTCHAトークン検証
// ========================================

export async function POST({ request }) {
  try {
    // Secret Keyの確認
    if (!SECRET_KEY) {
      console.error("[reCAPTCHA] Secret Key is missing.");

      return jsonResponse(
        {
          success: false,
          message: "サーバーの設定に問題があります。",
        },
        500,
      );
    }

    // JSONを取得
    const body = await request.json();
    const token = body?.token;

    // トークンの入力チェック
    if (
      typeof token !== "string" ||
      token.length === 0 ||
      token.length > 8192
    ) {
      return jsonResponse(
        {
          success: false,
          message: "認証トークンが正しくありません。",
        },
        400,
      );
    }

    // Googleへ検証リクエスト
    const params = new URLSearchParams();

    params.append("secret", SECRET_KEY);
    params.append("response", token);

    const googleResponse = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
      },
    );

    if (!googleResponse.ok) {
      throw new Error("Google reCAPTCHA APIへの通信に失敗しました。");
    }

    const result = await googleResponse.json();

    // Google側の検証結果
    if (result.success !== true) {
      console.warn("[reCAPTCHA] Verification failed.");

      return jsonResponse(
        {
          success: false,
          message: "セキュリティチェックに失敗しました。",
        },
        403,
      );
    }

    // アクション名の検証
    if (result.action !== EXPECTED_ACTION) {
      console.warn("[reCAPTCHA] Invalid action.");

      return jsonResponse(
        {
          success: false,
          message: "不正な認証アクションです。",
        },
        403,
      );
    }

    // ホスト名の検証
    if (!ALLOWED_HOSTNAMES.includes(result.hostname)) {
      console.warn("[reCAPTCHA] Invalid hostname.");

      return jsonResponse(
        {
          success: false,
          message: "許可されていない接続元です。",
        },
        403,
      );
    }

    // スコアの検証
    if (typeof result.score !== "number" || result.score < MINIMUM_SCORE) {
      console.warn("[reCAPTCHA] Score below threshold.");

      return jsonResponse(
        {
          success: false,
          message: "セキュリティチェックの基準を満たしませんでした。",
        },
        403,
      );
    }

    // すべての検証に成功
    return jsonResponse({
      success: true,
    });
  } catch (error) {
    console.error("[reCAPTCHA API]", error);

    return jsonResponse(
      {
        success: false,
        message: "セキュリティチェック中にエラーが発生しました。",
      },
      500,
    );
  }
}
