import { supabase } from "../lib/supabase.js";

const publicProfileCard = document.querySelector(
  "#account-public-profile-card",
);

const loading = document.querySelector("#account-loading");
const loggedOut = document.querySelector("#account-logged-out");
const content = document.querySelector("#account-content");
const error = document.querySelector("#account-error");

const usernameElement = document.querySelector("#account-username");
const emailElement = document.querySelector("#account-email");
const avatarElement = document.querySelector("#account-avatar");
const profileLink = document.querySelector("#account-profile-link");
const copyButton = document.querySelector("#account-copy-profile");
const copyMessage = document.querySelector("#account-copy-message");

let profileUrl = "";

function showState(state) {
  loading.hidden = state !== "loading";
  loggedOut.hidden = state !== "logged-out";
  content.hidden = state !== "logged-in";
  error.hidden = state !== "error";
}

function getDisplayName(user) {
  const metadata = user.user_metadata ?? {};

  return (
    metadata.username ||
    metadata.full_name ||
    metadata.name ||
    user.email?.split("@")[0] ||
    "ユーザー"
  );
}

function renderUser(user) {
  const displayName = getDisplayName(user);

  usernameElement.textContent = displayName;
  emailElement.textContent = user.email ?? "";

  // ログイン中のユーザーIDを含むプロフィールURLを生成
  profileUrl = `${window.location.origin}/profile/?id=${encodeURIComponent(user.id)}`;

  // プロフィールへのリンクを設定
  if (profileLink) {
    profileLink.href = profileUrl;
  }

  if (publicProfileCard) {
    publicProfileCard.href = profileUrl;
  }

  // アバター画像が登録されている場合だけ表示
  const avatarUrl =
    user.user_metadata?.avatar_url || user.user_metadata?.picture;

  avatarElement.replaceChildren();

  if (avatarUrl) {
    try {
      const url = new URL(avatarUrl);

      if (url.protocol === "https:" || url.protocol === "http:") {
        const image = document.createElement("img");
        image.src = url.href;
        image.alt = "";
        image.referrerPolicy = "no-referrer";
        avatarElement.append(image);
        return;
      }
    } catch {
      // URLが不正な場合は文字のアイコンを表示
    }
  }

  avatarElement.textContent = displayName.charAt(0).toUpperCase();
}

async function checkSession() {
  showState("loading");

  try {
    const { data, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      throw sessionError;
    }

    if (!data.session?.user) {
      showState("logged-out");
      return;
    }

    renderUser(data.session.user);
    showState("logged-in");
  } catch (err) {
    console.error("アカウント情報の取得に失敗しました:", err);
    showState("error");
  }
}

// プロフィールURLをコピー
copyButton.addEventListener("click", async () => {
  if (!profileUrl) return;

  try {
    await navigator.clipboard.writeText(profileUrl);
    copyMessage.textContent = "プロフィールURLをコピーしました。";
  } catch (err) {
    console.error("URLのコピーに失敗しました:", err);
    copyMessage.textContent =
      "コピーできませんでした。ブラウザの権限を確認してください。";
  }
});

// ログイン・ログアウト状態の変化にも対応
supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user) {
    renderUser(session.user);
    showState("logged-in");
  } else {
    profileUrl = "";
    showState("logged-out");
  }
});

// 初回のログイン状態を確認
checkSession();
