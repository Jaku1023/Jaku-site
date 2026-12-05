import { supabase } from "../lib/supabase.js";

const loading = document.querySelector("#notifications-loading");
const loginRequired = document.querySelector("#notifications-login-required");
const errorSection = document.querySelector("#notifications-error");
const contentSection = document.querySelector("#notifications-content");
const emptySection = document.querySelector("#notifications-empty");

const list = document.querySelector("#notifications-list");
const totalText = document.querySelector("#notifications-total");
const unreadText = document.querySelector("#notifications-unread");

const markAllButton = document.querySelector("#mark-all-read");
const retryButton = document.querySelector("#notifications-retry");

let currentUserId = null;
let notifications = [];
let readIds = new Set();

const notificationTypes = {
  blog: "ブログ",
  tool: "ツール",
  game: "ゲーム",
  policy: "規約",
  site: "サイト",
};

// 表示する画面を切り替える
function showSection(section) {
  loading.hidden = section !== "loading";
  loginRequired.hidden = section !== "login";
  errorSection.hidden = section !== "error";
  contentSection.hidden = section !== "content";
  emptySection.hidden = section !== "empty";
}

// 日付を日本語形式にする
function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

// サイト内リンクだけを許可する
function getSafeInternalHref(href) {
  if (typeof href !== "string") return null;

  const value = href.trim();

  if (!value.startsWith("/") || value.startsWith("//")) {
    return null;
  }

  return value;
}

// ヘッダーの未読件数を更新する
function updateHeaderBadge() {
  const badge = document.querySelector("#header-notification-count");

  if (!badge) return;

  const unreadCount = notifications.filter(
    (notification) => !readIds.has(notification.id),
  ).length;

  if (unreadCount > 0) {
    badge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }
}

// 通知カードを作成する
function createNotificationElement(notification) {
  const isUnread = !readIds.has(notification.id);
  const href = getSafeInternalHref(notification.href);

  const element = document.createElement(href ? "a" : "article");
  element.className = `notification-item${isUnread ? " is-unread" : ""}`;

  if (href) {
    element.href = href;
  }

  element.dataset.notificationId = notification.id;

  const type = document.createElement("span");
  type.className = "notification-type";
  type.textContent = notificationTypes[notification.type] ?? "お知らせ";

  const body = document.createElement("div");
  body.className = "notification-body";

  const title = document.createElement("h2");
  title.className = "notification-title";
  title.textContent = notification.title;

  const message = document.createElement("p");
  message.className = "notification-message";
  message.textContent = notification.message;

  const date = document.createElement("time");
  date.className = "notification-date";
  date.dateTime = notification.published_at ?? notification.created_at;
  date.textContent = formatDate(
    notification.published_at ?? notification.created_at,
  );

  body.append(title, message, date);

  const status = document.createElement("span");
  status.className = "notification-status";
  status.textContent = isUnread ? "未読" : "既読";

  element.append(type, body, status);

  return element;
}

// 通知一覧を画面に描画する
function renderNotifications() {
  list.replaceChildren();

  for (const notification of notifications) {
    list.append(createNotificationElement(notification));
  }

  const unreadCount = notifications.filter(
    (notification) => !readIds.has(notification.id),
  ).length;

  totalText.textContent = `${notifications.length}件のお知らせ`;
  unreadText.textContent = `未読 ${unreadCount}件`;

  markAllButton.disabled = unreadCount === 0;

  updateHeaderBadge();
}

// 通知と既読情報を取得する
async function loadNotifications() {
  showSection("loading");

  try {
    const { data: notificationData, error: notificationError } = await supabase
      .from("notifications")
      .select("id, title, message, type, href, created_at, published_at")
      .eq("is_active", true)
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false });

    if (notificationError) throw notificationError;

    const { data: readData, error: readError } = await supabase
      .from("notification_reads")
      .select("notification_id")
      .eq("user_id", currentUserId);

    if (readError) throw readError;

    notifications = notificationData ?? [];
    readIds = new Set((readData ?? []).map((item) => item.notification_id));

    if (notifications.length === 0) {
      showSection("empty");
      updateHeaderBadge();
      markAllButton.disabled = true;
      return;
    }

    renderNotifications();
    showSection("content");
  } catch (error) {
    console.error("通知の取得に失敗しました:", error);
    showSection("error");
  }
}

// 1件を既読にする
async function markAsRead(notificationId) {
  if (!currentUserId || readIds.has(notificationId)) {
    return;
  }

  const { error } = await supabase.from("notification_reads").upsert(
    {
      notification_id: notificationId,
      user_id: currentUserId,
    },
    {
      onConflict: "notification_id,user_id",
      ignoreDuplicates: true,
    },
  );

  if (error) {
    throw error;
  }

  readIds.add(notificationId);
}

// すべて既読にする
async function markAllAsRead() {
  if (!currentUserId) return;

  const unreadNotifications = notifications.filter(
    (notification) => !readIds.has(notification.id),
  );

  if (unreadNotifications.length === 0) return;

  markAllButton.disabled = true;
  markAllButton.textContent = "処理中...";

  try {
    const rows = unreadNotifications.map((notification) => ({
      notification_id: notification.id,
      user_id: currentUserId,
    }));

    const { error } = await supabase.from("notification_reads").upsert(rows, {
      onConflict: "notification_id,user_id",
      ignoreDuplicates: true,
    });

    if (error) throw error;

    for (const notification of unreadNotifications) {
      readIds.add(notification.id);
    }

    renderNotifications();
  } catch (error) {
    console.error("一括既読に失敗しました:", error);
    alert("既読処理に失敗しました。時間をおいて再度お試しください。");
  } finally {
    markAllButton.textContent = "すべて既読にする";
    markAllButton.disabled = notifications.every((notification) =>
      readIds.has(notification.id),
    );
  }
}

// 通知カードのクリックを処理する
list.addEventListener("click", async (event) => {
  const item = event.target.closest("[data-notification-id]");

  if (!item) return;

  const notificationId = item.dataset.notificationId;

  if (readIds.has(notificationId)) return;

  // リンクの場合は、既読処理が終わってから移動する
  if (item instanceof HTMLAnchorElement) {
    event.preventDefault();

    const destination = item.href;

    try {
      await markAsRead(notificationId);
    } catch (error) {
      console.error("通知の既読処理に失敗しました:", error);
    }

    window.location.assign(destination);
    return;
  }

  try {
    await markAsRead(notificationId);
    renderNotifications();
  } catch (error) {
    console.error("通知の既読処理に失敗しました:", error);
    alert("既読処理に失敗しました。");
  }
});

// 一括既読ボタン
markAllButton.addEventListener("click", markAllAsRead);

// 再読み込みボタン
retryButton.addEventListener("click", loadNotifications);

// 初期化
async function initialize() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("ログイン状態の確認に失敗しました:", error);
    showSection("error");
    return;
  }

  const user = data.user;

  if (!user) {
    currentUserId = null;
    showSection("login");
    return;
  }

  currentUserId = user.id;
  await loadNotifications();
}

initialize();
