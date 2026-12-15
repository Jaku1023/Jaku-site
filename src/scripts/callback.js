import { supabase } from "../lib/supabase.js";

// HTML要素
const title = document.querySelector("#callback-title");
const status = document.querySelector("#callback-status");
const link = document.querySelector("#callback-link");

const recoveryForm = document.querySelector("#recovery-form");
const newPassword = document.querySelector("#new-password");
const confirmPassword = document.querySelector("#confirm-password");
const recoverySubmit = document.querySelector("#recovery-submit");

// エラー表示用HTML
const authErrorElement = document.querySelector("#auth-error-details");
const authErrorTitle = document.querySelector("#auth-error-title");
const authErrorReason = document.querySelector("#auth-error-reason");
const authErrorCode = document.querySelector("#auth-error-code");
const authErrorId = document.querySelector("#auth-error-id");
const authErrorTime = document.querySelector("#auth-error-time");
const callbackLoading = document.querySelector("#callback-loading");

function hideCallbackLoading() {
  if (callbackLoading) {
    callbackLoading.hidden = true;
  }
}
// 独自エラーコード
const AUTH_ERRORS = {
  otp_expired: {
    code: "AUTH-008",
    title: "認証リンクの有効期限が切れています",
    reason: "新しい確認メールを送信して、もう一度お試しください。",
  },

  weak_password: {
    code: "AUTH-004",
    title: "パスワードが弱すぎます",
    reason: "別のパスワードを設定してください。",
  },

  session_not_found: {
    code: "AUTH-009",
    title: "ログイン状態を確認できません",
    reason: "もう一度ログインしてください。",
  },

  refresh_token_not_found: {
    code: "AUTH-010",
    title: "ログイン情報を更新できません",
    reason: "もう一度ログインしてください。",
  },

  provider_disabled: {
    code: "AUTH-011",
    title: "ログイン方法を利用できません",
    reason: "現在、このログイン方法は無効になっています。",
  },

  access_denied: {
    code: "AUTH-012",
    title: "認証が拒否されました",
    reason: "認証を完了できませんでした。もう一度お試しください。",
  },
};

// エラーIDを生成
function createAuthErrorId() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));

  const hex = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();

  return `ERR-${hex}`;
}

// 認証エラーを表示
function showAuthError(error) {
  // HTML要素の存在確認
  if (
    !authErrorElement ||
    !authErrorTitle ||
    !authErrorReason ||
    !authErrorCode ||
    !authErrorId ||
    !authErrorTime
  ) {
    console.error("認証エラー表示用HTMLが見つかりません。");
    return;
  }

  const supabaseCode = error?.code ?? "";

  let errorInfo = AUTH_ERRORS[supabaseCode];

  // エラーコードが一致しない場合、メッセージから判定
  const message = String(error?.message ?? error ?? "").toLowerCase();

  if (!errorInfo && message.includes("expired")) {
    errorInfo = AUTH_ERRORS.otp_expired;
  }

  if (!errorInfo && message.includes("access_denied")) {
    errorInfo = AUTH_ERRORS.access_denied;
  }

  // 対応するエラーがない場合
  if (!errorInfo) {
    errorInfo = {
      code: "AUTH-999",
      title: "認証に失敗しました",
      reason:
        "予期しないエラーが発生しました。時間をおいて再度お試しください。",
    };
  }

  const errorId = createAuthErrorId();
  const timestamp = new Date();

  // HTMLに表示
  authErrorTitle.textContent = errorInfo.title;
  authErrorReason.textContent = errorInfo.reason;
  authErrorCode.textContent = errorInfo.code;
  authErrorId.textContent = errorId;
  authErrorTime.textContent = timestamp.toLocaleString("ja-JP");

  authErrorElement.hidden = false;

  // 開発者向けログ
  console.error("[AUTH ERROR]", {
    customCode: errorInfo.code,
    errorId,
    supabaseCode,
    message: error?.message ?? String(error),
    timestamp: timestamp.toISOString(),
  });
}

// 認証コールバック処理

async function handleCallback() {
  try {
    const url = new URL(window.location.href);

    const authError =
      url.searchParams.get("error_description") ||
      url.searchParams.get("error");

    if (authError) {
      throw new Error(authError);
    }

    // Google OAuthの認証コードをセッションに交換
    const code = url.searchParams.get("code");

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) throw error;
    }

    // セッションを取得
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    if (!data.session) {
      throw new Error("ログインセッションが見つかりません。");
    }

    // パスワード再設定
    if (url.searchParams.get("type") === "recovery") {
      title.textContent = "新しいパスワードを設定";
      status.textContent = "新しく使用するパスワードを入力してください。";
      recoveryForm.hidden = false;
      hideCallbackLoading();
      return;
    }

    // 認証完了
    title.textContent = "認証が完了しました！";
    status.textContent = "認証が正常に完了しました。";
    link.hidden = false;

    window.setTimeout(() => {
      const next = url.searchParams.get("next");

      const safeNext =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/";

      window.location.replace(safeNext);
    }, 1200);
  } catch (error) {
    title.textContent = "認証に失敗しました";

    status.textContent =
      "認証を完了できませんでした。詳細は以下をご確認ください。";

    showAuthError(error);
    hideCallbackLoading();
    link.hidden = false;
  }
}

// パスワード再設定
recoveryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const password = newPassword.value;
  const confirm = confirmPassword.value;

  if (password.length < 8) {
    status.textContent = "パスワードは8文字以上にしてください。";
    return;
  }

  if (password !== confirm) {
    status.textContent = "パスワードが一致しません。";
    return;
  }

  recoverySubmit.disabled = true;
  status.textContent = "パスワードを変更しています...";

  if (callbackLoading) {
    callbackLoading.hidden = false;
  }

  try {
    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) throw error;

    title.textContent = "変更が完了しました！";

    status.textContent =
      "パスワードを変更しました。新しいパスワードでログインできます。";

    recoveryForm.hidden = true;

    link.href = "/login";
    link.textContent = "ログインページへ";
    link.hidden = false;
  } catch (error) {
    status.textContent =
      "パスワードを変更できませんでした。詳細は以下をご確認ください。";

    showAuthError(error);
  } finally {
    recoverySubmit.disabled = false;
    hideCallbackLoading();
  }
});
// コールバック開始
void handleCallback();
