import { supabase } from "../lib/supabase.js";

const notificationLink = document.querySelector("#header-notifications");

const notificationCount = document.querySelector("#header-notification-count");

// 未読件数を表示
function updateBadge(count) {
  if (!notificationLink || !notificationCount) return;

  if (count > 0) {
    notificationCount.textContent = count > 99 ? "99+" : String(count);
    notificationCount.hidden = false;
  } else {
    notificationCount.hidden = true;
  }
}

// 通知を取得して未読件数を計算
async function loadNotificationCount(userId) {
  if (!notificationLink) return;

  try {
    // 公開中の通知を取得
    const { data: notifications, error: notificationError } = await supabase
      .from("notifications")
      .select("id")
      .eq("is_active", true)
      .lte("published_at", new Date().toISOString());

    if (notificationError) throw notificationError;

    // 自分の既読情報を取得
    const { data: reads, error: readsError } = await supabase
      .from("notification_reads")
      .select("notification_id")
      .eq("user_id", userId);

    if (readsError) throw readsError;

    const readIds = new Set((reads ?? []).map((read) => read.notification_id));

    const unreadCount = (notifications ?? []).filter(
      (notification) => !readIds.has(notification.id),
    ).length;

    updateBadge(unreadCount);
  } catch (error) {
    console.error("通知件数の取得に失敗しました:", error);
    updateBadge(0);
  }
}

// ログイン状態に応じて通知ベルを表示
async function updateNotificationUI(session) {
  if (!notificationLink) return;

  if (!session?.user) {
    notificationLink.hidden = true;
    updateBadge(0);
    return;
  }

  notificationLink.hidden = false;

  await loadNotificationCount(session.user.id);
}

// 初期状態を確認
async function initializeNotifications() {
  if (!notificationLink) return;

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("ログイン状態の取得に失敗しました:", error);
    return;
  }

  await updateNotificationUI(data.session);
}

// ログイン・ログアウトを監視
supabase.auth.onAuthStateChange((_event, session) => {
  void updateNotificationUI(session);
});

initializeNotifications();
