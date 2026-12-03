import { supabase } from "../lib/supabase.js";

const loading = document.querySelector("#settings-loading");
const loggedOut = document.querySelector("#settings-logged-out");
const form = document.querySelector("#profile-form");
const usernameInput = document.querySelector("#username");
const bioInput = document.querySelector("#bio");
const emailInput = document.querySelector("#email");
const avatar = document.querySelector("#profile-avatar");
const previewName = document.querySelector("#profile-preview-name");
const avatarFileInput = document.querySelector("#avatar-file-input");
const changeAvatarButton = document.querySelector("#change-avatar-button");
const resetAvatarButton = document.querySelector("#reset-avatar-button");

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const message = document.querySelector("#settings-message");
const saveButton = document.querySelector("#save-profile");
const publicProfileLink = document.querySelector("#public-profile-link");
const profileCopyButton = document.querySelector("#profile-copy-button");
// セキュリティ設定用の要素
const securityCard = document.querySelector("#security-card");

const passwordForm = document.querySelector("#password-form");
const newAccountPassword = document.querySelector("#new-account-password");
const confirmAccountPassword = document.querySelector(
  "#confirm-account-password",
);
const savePasswordButton = document.querySelector("#save-password");

const emailForm = document.querySelector("#email-form");
const newAccountEmail = document.querySelector("#new-account-email");
const saveEmailButton = document.querySelector("#save-email");
const securityMessage = document.querySelector("#security-message");
// アカウント削除用
const deleteCard = document.querySelector("#account-delete-card");
const deleteButton = document.querySelector("#delete-account-button");
const deleteMessage = document.querySelector("#delete-message");

function showDeleteMessage(text, type = "error") {
  deleteMessage.textContent = text;
  deleteMessage.dataset.type = type;
  deleteMessage.hidden = false;
}

function showSecurityMessage(text, type = "success") {
  securityMessage.textContent = text;
  securityMessage.dataset.type = type;
  securityMessage.hidden = false;
}

function hideSecurityMessage() {
  securityMessage.hidden = true;
  securityMessage.textContent = "";
}
let currentUser = null;

function getDisplayName(user) {
  const metadata = user.user_metadata ?? {};

  return (
    metadata.display_name ??
    metadata.full_name ??
    metadata.name ??
    user.email?.split("@")[0] ??
    "ユーザー"
  );
}

function showMessage(text, type = "success") {
  message.textContent = text;
  message.dataset.type = type;
  message.hidden = false;
}

function hideMessage() {
  message.hidden = true;
  message.textContent = "";
}

function showLoggedOut() {
  loading.hidden = true;
  form.hidden = true;
  loggedOut.hidden = false;
  securityCard.hidden = true;
  deleteCard.hidden = true;
}
publicProfileLink.hidden = true;
profileCopyButton.hidden = true;

function showProfile(user) {
  currentUser = user;
  // 自分の公開プロフィールへのリンクを設定
  publicProfileLink.href = `/profile/?id=${encodeURIComponent(user.id)}`;
  publicProfileLink.hidden = false;
  profileCopyButton.hidden = false;
  securityCard.hidden = false;
  hideSecurityMessage();
  deleteCard.hidden = false;

  const metadata = user.user_metadata ?? {};
  const avatarUrl = metadata.avatar_url ?? metadata.picture;

  usernameInput.value = getDisplayName(user);
  emailInput.value = user.email ?? "";
  bioInput.value = metadata.bio ?? "";
  previewName.textContent = usernameInput.value;

  if (avatarUrl) {
    avatar.src = avatarUrl;
  } else {
    avatar.src = "/characters/Jaku.svg";
  }

  loading.hidden = true;
  loggedOut.hidden = true;
  form.hidden = false;
}

usernameInput.addEventListener("input", () => {
  previewName.textContent = usernameInput.value || "ユーザー";
  hideMessage();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage();

  if (!currentUser) {
    showLoggedOut();
    return;
  }

  const username = usernameInput.value.trim();
  const bio = bioInput.value.trim();

  if (!username || username.length > 24) {
    showMessage("ユーザー名は1〜24文字で入力してください。", "error");
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "保存中...";

  try {
    const { data, error } = await supabase.auth.updateUser({
      data: {
        display_name: username,
        full_name: username,
        name: username,
        bio: bio,
      },
    });

    if (error) {
      throw error;
    }
    if (data.user) {
      // 画面の表示を更新
      showProfile(data.user);

      // 公開プロフィール用テーブルにも保存
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          username,
          bio,
          avatar_url:
            data.user.user_metadata?.avatar_url ??
            data.user.user_metadata?.picture ??
            null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "id",
        },
      );

      if (profileError) {
        console.error("公開プロフィール保存エラー:", profileError);
        showMessage(
          "アカウント情報は保存されましたが、公開プロフィールの保存に失敗しました。もう一度お試しください。",
          "error",
        );
        return;
      }
    }

    showMessage("変更を保存しました。");
  } catch (error) {
    console.error("プロフィール更新エラー:", error);
    showMessage(
      "保存できませんでした。通信状況を確認して、もう一度お試しください。",
      "error",
    );
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "変更を保存";
  }
});
// 画像選択ボタン
changeAvatarButton.addEventListener("click", () => {
  avatarFileInput.click();
});

// 画像を選択したとき
avatarFileInput.addEventListener("change", async () => {
  const file = avatarFileInput.files?.[0];

  if (!file || !currentUser) return;

  // ファイル形式の確認
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    showMessage("JPEG・PNG・WebP形式の画像を選択してください。", "error");
    avatarFileInput.value = "";
    return;
  }

  // ファイルサイズの確認
  if (file.size > MAX_AVATAR_SIZE) {
    showMessage("画像は5MB以内にしてください。", "error");
    avatarFileInput.value = "";
    return;
  }

  // プレビュー表示
  const previewUrl = URL.createObjectURL(file);
  avatar.src = previewUrl;

  // 拡張子を決定
  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const extension = extensions[file.type];

  // ユーザーIDごとの保存先
  const filePath = `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

  changeAvatarButton.disabled = true;
  resetAvatarButton.disabled = true;
  changeAvatarButton.textContent = "アップロード中...";

  try {
    // Supabase Storageに画像をアップロード
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // 公開URLを取得
    const { data: publicData } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    const publicUrl = publicData.publicUrl;

    // Supabase Authのプロフィール情報を更新
    const { data, error: authError } = await supabase.auth.updateUser({
      data: {
        avatar_url: publicUrl,
      },
    });

    if (authError) throw authError;

    // profilesテーブルも更新
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: currentUser.id,
        username: usernameInput.value.trim(),
        bio: bioInput.value.trim(),
        avatar_url: publicUrl,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "id",
      },
    );

    if (profileError) throw profileError;

    // 最新のユーザー情報を保存
    currentUser = data.user;

    avatar.src = publicUrl;

    showMessage("プロフィール画像を更新しました。");
  } catch (error) {
    console.error("Avatar upload error:", error);

    showMessage(
      "画像のアップロードに失敗しました。設定や通信状況を確認してください。",
      "error",
    );
  } finally {
    URL.revokeObjectURL(previewUrl);

    avatarFileInput.value = "";
    changeAvatarButton.disabled = false;
    resetAvatarButton.disabled = false;
    changeAvatarButton.textContent = "画像を変更";
  }
});

// 初期画像に戻す
resetAvatarButton.addEventListener("click", async () => {
  if (!currentUser) return;

  const confirmed = confirm("プロフィール画像を初期画像に戻しますか？");

  if (!confirmed) return;

  changeAvatarButton.disabled = true;
  resetAvatarButton.disabled = true;

  try {
    // Authの画像情報をリセット
    const { data, error: authError } = await supabase.auth.updateUser({
      data: {
        avatar_url: null,
        picture: null,
      },
    });

    if (authError) throw authError;

    // profilesテーブルもリセット
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: currentUser.id,
        username: usernameInput.value.trim(),
        bio: bioInput.value.trim(),
        avatar_url: null,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "id",
      },
    );

    if (profileError) throw profileError;

    currentUser = data.user;

    avatar.src = "/characters/Jaku.svg";

    showMessage("プロフィール画像を初期画像に戻しました。");
  } catch (error) {
    console.error("Avatar reset error:", error);

    showMessage("画像のリセットに失敗しました。", "error");
  } finally {
    changeAvatarButton.disabled = false;
    resetAvatarButton.disabled = false;
  }
});
// パスワード設定・変更
passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideSecurityMessage();

  if (!currentUser) {
    showSecurityMessage("ログインしてください。", "error");
    return;
  }

  const password = newAccountPassword.value;
  const confirmPassword = confirmAccountPassword.value;

  if (password.length < 8) {
    showSecurityMessage("パスワードは8文字以上で入力してください。", "error");
    return;
  }

  if (password !== confirmPassword) {
    showSecurityMessage("パスワードが一致しません。", "error");
    return;
  }

  savePasswordButton.disabled = true;
  savePasswordButton.textContent = "変更中...";

  try {
    const { data, error } = await supabase.auth.updateUser({
      password,
    });

    if (error) throw error;

    if (data.user) {
      currentUser = data.user;
    }

    passwordForm.reset();

    showSecurityMessage(
      "パスワードを設定・変更しました。次回からメールアドレスとパスワードでもログインできます。",
    );
  } catch (error) {
    console.error("パスワード更新エラー:", error);

    showSecurityMessage(
      error.message ||
        "パスワードを変更できませんでした。もう一度お試しください。",
      "error",
    );
  } finally {
    savePasswordButton.disabled = false;
    savePasswordButton.textContent = "パスワードを設定・変更";
  }
});
// メールアドレス変更
emailForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideSecurityMessage();

  if (!currentUser) {
    showSecurityMessage("ログインしてください。", "error");
    return;
  }

  const newEmail = newAccountEmail.value.trim();

  if (!newEmail) {
    showSecurityMessage("新しいメールアドレスを入力してください。", "error");
    return;
  }

  if (newEmail.toLowerCase() === currentUser.email?.toLowerCase()) {
    showSecurityMessage("現在と同じメールアドレスです。", "error");
    return;
  }

  saveEmailButton.disabled = true;
  saveEmailButton.textContent = "送信中...";

  try {
    const { error } = await supabase.auth.updateUser(
      {
        email: newEmail,
      },
      {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    );

    if (error) throw error;

    emailForm.reset();

    showSecurityMessage(
      "確認メールを送信しました。メール内のリンクから変更を完了してください。",
    );
  } catch (error) {
    console.error("メールアドレス変更エラー:", error);

    showSecurityMessage(
      error.message ||
        "確認メールを送信できませんでした。入力内容を確認してください。",
      "error",
    );
  } finally {
    saveEmailButton.disabled = false;
    saveEmailButton.textContent = "確認メールを送信";
  }
});

// アカウント削除
deleteButton.addEventListener("click", async () => {
  if (!currentUser) {
    showDeleteMessage("ログインしてください。");
    return;
  }

  // 第1段階：確認
  const confirmed = window.confirm(
    "本当にアカウントを削除しますか？\n\n" +
      "ログイン用アカウントは削除されます。\n" +
      "この操作は取り消せません。",
  );

  if (!confirmed) return;

  // 第2段階：文字入力による最終確認
  const confirmation = window.prompt(
    "本当に削除する場合は「退会する」と入力してください。",
  );

  if (confirmation !== "退会する") {
    showDeleteMessage("入力が一致しないため、削除をキャンセルしました。");
    return;
  }

  deleteButton.disabled = true;
  deleteButton.textContent = "削除処理中...";

  deleteMessage.hidden = true;

  try {
    // Edge Functionを呼び出す
    const { data, error } = await supabase.functions.invoke("delete-account", {
      method: "POST",
    });

    if (error) {
      console.error("Edge Functionエラー:", error);
      throw new Error(
        "アカウントを削除できませんでした。時間をおいて再度お試しください。",
      );
    }

    if (!data?.success) {
      throw new Error(data?.error || "アカウントの削除に失敗しました。");
    }

    // 削除成功後、ローカルのログイン状態を解除
    await supabase.auth.signOut();

    // トップページへ移動
    window.location.replace("/");
  } catch (error) {
    console.error("アカウント削除エラー:", error);

    showDeleteMessage(error.message || "削除処理中にエラーが発生しました。");

    deleteButton.disabled = false;
    deleteButton.textContent = "アカウントを削除する";
  }
});

async function initializeSettings() {
  try {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw error;
    }

    if (!data.session?.user) {
      showLoggedOut();
      return;
    }

    showProfile(data.session.user);
  } catch (error) {
    console.error("アカウント情報の取得エラー:", error);
    loading.textContent =
      "アカウント情報を読み込めませんでした。ページを再読み込みしてください。";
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

void initializeSettings();
// 公開プロフィールURLをコピー
profileCopyButton.addEventListener("click", async () => {
  if (!currentUser) return;

  const profileUrl = new URL(
    `/profile/?id=${encodeURIComponent(currentUser.id)}`,
    window.location.origin,
  ).toString();

  try {
    await navigator.clipboard.writeText(profileUrl);

    const title = profileCopyButton.querySelector("strong");
    title.textContent = "コピーしました！";

    setTimeout(() => {
      title.textContent = "プロフィールURLをコピー";
    }, 2000);
  } catch (error) {
    console.error("URLコピーエラー:", error);
    showMessage(
      "コピーできませんでした。ブラウザの権限を確認してください。",
      "error",
    );
  }
});
