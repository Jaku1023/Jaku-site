import { supabase } from "../lib/supabase.js";

const loading = document.querySelector("#profile-loading");
const loggedOut = document.querySelector("#profile-logged-out");
const content = document.querySelector("#profile-content");
const avatar = document.querySelector("#profile-avatar");
const name = document.querySelector("#profile-name");
const email = document.querySelector("#profile-email");
const bio = document.querySelector("#profile-bio");

function showLoggedOut() {
  loading.hidden = true;
  content.hidden = true;
  loggedOut.hidden = false;
}

function showProfile(user) {
  const metadata = user.user_metadata ?? {};

  name.textContent =
    metadata.display_name ??
    metadata.full_name ??
    metadata.name ??
    user.email?.split("@")[0] ??
    "ユーザー";

  email.textContent = user.email ?? "";

  const introduction = metadata.bio?.trim() ?? "";
  bio.textContent = introduction || "自己紹介はまだ設定されていません。";

  avatar.src =
    metadata.avatar_url ?? metadata.picture ?? "/characters/Jaku.svg";

  loading.hidden = true;
  loggedOut.hidden = true;
  content.hidden = false;
}

async function initializeProfile() {
  try {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    if (!data.session?.user) {
      showLoggedOut();
      return;
    }

    showProfile(data.session.user);
  } catch (error) {
    console.error("プロフィール取得エラー:", error);

    loading.textContent =
      "プロフィールを読み込めませんでした。ページを再読み込みしてください。";
  }
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT" || !session?.user) {
    showLoggedOut();
    return;
  }

  if (event === "USER_UPDATED") {
    showProfile(session.user);
  }
});

void initializeProfile();
