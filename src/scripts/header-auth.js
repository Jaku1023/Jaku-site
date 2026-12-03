import { supabase } from "../lib/supabase.js";

// PCアカウント
const accountWrap = document.querySelector("#header-account-wrap");
const accountLink = document.querySelector("#header-account-link");
const accountMenu = document.querySelector("#header-account-menu");
const accountName = document.querySelector("#header-account-name");
const logoutButton = document.querySelector("#header-account-logout");

// サイドバーアカウント
const sidebarAccountLink = document.querySelector("#sidebar-account-link");
const sidebarAvatar = document.querySelector("#sidebar-account-avatar");
const sidebarAccountName = document.querySelector("#sidebar-account-name");
const sidebarAccountStatus = document.querySelector("#sidebar-account-status");
const sidebarSettings = document.querySelector("#sidebar-account-settings");
const sidebarLogout = document.querySelector("#sidebar-account-logout");

let currentUser = null;

function getDisplayName(user) {
  const metadata = user?.user_metadata ?? {};

  return (
    metadata.display_name ??
    metadata.full_name ??
    metadata.name ??
    user?.email ??
    "ユーザー"
  );
}

function closeMenu() {
  if (!accountMenu || !accountLink) return;

  accountMenu.hidden = true;
  accountLink.setAttribute("aria-expanded", "false");
}

function openMenu() {
  if (!currentUser || !accountMenu || !accountLink) return;

  accountMenu.hidden = false;
  accountLink.setAttribute("aria-expanded", "true");
}

function toggleMenu() {
  if (!accountMenu) return;

  if (accountMenu.hidden) {
    openMenu();
  } else {
    closeMenu();
  }
}

// PCとサイドバーのアカウント情報を更新
function updateAccountLink(user) {
  currentUser = user;

  // ログアウト状態
  if (!user) {
    if (accountLink) {
      accountLink.textContent = "ログイン";
      accountLink.href = "/login";
      accountLink.classList.remove("is-logged-in");
      accountLink.setAttribute("aria-label", "Googleログイン");
      accountLink.removeAttribute("title");
      accountLink.removeAttribute("aria-expanded");
    }

    if (accountName) {
      accountName.textContent = "ユーザー";
    }

    if (sidebarAccountLink) {
      sidebarAccountLink.href = "/login/";
    }

    if (sidebarAvatar) {
      sidebarAvatar.hidden = true;
    }

    if (sidebarAccountName) {
      sidebarAccountName.textContent = "ログイン";
    }

    if (sidebarAccountStatus) {
      sidebarAccountStatus.textContent = "ログイン・新規登録";
    }

    if (sidebarSettings) {
      sidebarSettings.hidden = true;
    }

    if (sidebarLogout) {
      sidebarLogout.hidden = true;
    }

    closeMenu();
    return;
  }

  // ログイン状態
  const metadata = user.user_metadata ?? {};
  const avatarUrl = metadata.avatar_url ?? metadata.picture;
  const username = getDisplayName(user);

  // PC側
  if (accountName) {
    accountName.textContent = username;
  }

  if (accountLink) {
    accountLink.href = "/login/";
    accountLink.classList.add("is-logged-in");
    accountLink.setAttribute("aria-label", "アカウントメニュー");
    accountLink.setAttribute("aria-expanded", "false");
    accountLink.title = username;

    if (avatarUrl) {
      const avatar = document.createElement("img");

      avatar.className = "header-account-avatar";
      avatar.src = avatarUrl;
      avatar.alt = "";
      avatar.referrerPolicy = "no-referrer";

      avatar.onerror = () => {
        accountLink.classList.remove("is-logged-in");
        accountLink.textContent = "アカウント";
      };

      accountLink.replaceChildren(avatar);
    } else {
      accountLink.classList.remove("is-logged-in");
      accountLink.textContent = username;
    }
  }

  // サイドバー側
  if (sidebarAccountLink) {
    sidebarAccountLink.href = "/account/likes/";
  }

  if (sidebarAccountName) {
    sidebarAccountName.textContent = username;
  }

  if (sidebarAccountStatus) {
    sidebarAccountStatus.textContent = "ログイン中";
  }

  if (sidebarAvatar) {
    sidebarAvatar.hidden = false;
    sidebarAvatar.src = avatarUrl || "/characters/Jaku.svg";
    sidebarAvatar.referrerPolicy = "no-referrer";

    sidebarAvatar.onerror = () => {
      sidebarAvatar.src = "/characters/Jaku.svg";
    };
  }

  if (sidebarSettings) {
    sidebarSettings.hidden = false;
  }

  if (sidebarLogout) {
    sidebarLogout.hidden = false;
  }
}

// PC：マウスを乗せると開く
if (accountWrap && accountMenu && accountLink) {
  accountWrap.addEventListener("mouseenter", () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      openMenu();
    }
  });

  accountWrap.addEventListener("mouseleave", () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      closeMenu();
    }
  });

  accountLink.addEventListener("click", (event) => {
    if (!currentUser) return;

    event.preventDefault();
    toggleMenu();
  });

  document.addEventListener("click", (event) => {
    if (!accountWrap.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !accountMenu.hidden) {
      closeMenu();
      accountLink.focus();
    }
  });
}

// PC・サイドバー共通ログアウト処理
async function handleLogout(button) {
  if (!button) return;

  button.disabled = true;
  button.textContent = "ログアウト中...";

  try {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    closeMenu();
  } catch (error) {
    console.error("ログアウトに失敗しました:", error);
    alert("ログアウトに失敗しました。もう一度お試しください。");
  } finally {
    button.disabled = false;
    button.textContent = "ログアウト";
  }
}

logoutButton?.addEventListener("click", () => {
  void handleLogout(logoutButton);
});

sidebarLogout?.addEventListener("click", () => {
  void handleLogout(sidebarLogout);
});

// ログイン状態の変更を監視
supabase.auth.onAuthStateChange((_event, session) => {
  updateAccountLink(session?.user ?? null);
});

// 初期ログイン状態を取得
async function initialize() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("ログイン状態の取得に失敗しました:", error);
    return;
  }

  updateAccountLink(data.session?.user ?? null);
}

void initialize();
