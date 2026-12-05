import { supabase } from "../lib/supabase.js";

const loading = document.querySelector("#profile-loading");
const errorBox = document.querySelector("#profile-error");
const errorMessage = document.querySelector("#profile-error-message");
const content = document.querySelector("#profile-content");

const avatar = document.querySelector("#profile-avatar");
const username = document.querySelector("#profile-username");
const bio = document.querySelector("#profile-bio");
const profileSection = document.querySelector("#profile-section");

function showError(message) {
  loading.hidden = true;
  content.hidden = true;
  errorBox.hidden = false;
  errorMessage.textContent = message;
}

async function loadProfile() {
  const params = new URLSearchParams(window.location.search);
  const userId = params.get("id");

  if (!userId) {
    showError("プロフィールIDが指定されていません。");
    return;
  }

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(userId)) {
    showError("プロフィールIDが正しくありません。");
    return;
  }

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("username, bio, avatar_url, is_deleted")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      showError("このプロフィールは見つかりませんでした。");
      return;
    }

    if (data.is_deleted) {
      username.textContent = "退会したユーザー";
      profileSection.hidden = true;
      avatar.src = "/characters/deleted-user.svg";
      avatar.alt = "退会したユーザーのプロフィール画像";
    } else {
      username.textContent = data.username || "ユーザー";

      const introduction = data.bio?.trim() ?? "";
      bio.textContent = introduction || "自己紹介はまだ設定されていません。";

      profileSection.hidden = false;

      avatar.src = data.avatar_url?.trim() || "/characters/Jaku.svg";
    }

    loading.hidden = true;
    errorBox.hidden = true;
    content.hidden = false;
  } catch (error) {
    console.error("公開プロフィール取得エラー:", error);

    showError(
      "プロフィールの読み込みに失敗しました。時間をおいて再度お試しください。",
    );
  }
}

avatar.addEventListener("error", () => {
  if (avatar.getAttribute("src") !== "/characters/Jaku.svg") {
    avatar.src = "/characters/Jaku.svg";
  }
});

void loadProfile();
