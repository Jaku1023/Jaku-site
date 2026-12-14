import { supabase } from "../lib/supabase.js";

// プレイグラウンド配下か判定
const pathname = window.location.pathname;

const isPlayground =
  pathname === "/playground" || pathname.startsWith("/playground/");

// 対象外なら何もしない
if (isPlayground) {
  const currentPath = pathname + window.location.search + window.location.hash;

  const loginUrl = `/login/?next=${encodeURIComponent(currentPath)}`;

  // ログアウトされた場合
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") {
      window.location.replace(loginUrl);
    }
  });

  // 現在のログイン状態を取得
  async function checkAuth() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      console.error("認証状態の確認に失敗しました:", error);
      window.location.replace(loginUrl);
      return;
    }

    // 未ログインならログイン画面へ
    if (!data.session) {
      window.location.replace(loginUrl);
    }
  }

  void checkAuth();
}
