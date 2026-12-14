import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BASE_SHA = process.env.BASE_SHA;
const HEAD_SHA = process.env.HEAD_SHA;

// 必要な環境変数を確認
if (!SUPABASE_URL || !SUPABASE_KEY || !BASE_SHA || !HEAD_SHA) {
  throw new Error("必要な環境変数が設定されていません。");
}

const ZERO_SHA = "0".repeat(40);

// 監視対象のJSONファイル
const targets = [
  {
    file: "src/data/blog.json",
    type: "blog",
    label: "ブログ",
    key: "slug",
    href: (item) => `/blog/${item.slug}/`,
  },
  {
    file: "src/data/news.json",
    type: "site",
    label: "お知らせ",
    key: "title",
    href: () => "/",
  },
  {
    file: "src/data/blogs.json",
    type: "blog",
    label: "日常ブログ",
    key: "slug",
    href: (item) => `/blogs/${item.slug}/`,
  },
  {
    file: "src/data/farce.json",
    type: "site",
    label: "茶番",
    key: "slug",
    href: (item) => `/farce/${item.slug}/`,
  },
  {
    file: "src/data/tools.json",
    type: "tool",
    label: "ツール",
    key: "id",
    href: (item) => item.href,
  },
  {
    file: "src/data/game.json",
    type: "game",
    label: "ゲーム",
    key: "id",
    href: (item) => item.href,
  },
];

// Gitから指定コミット時点のファイルを取得
function readGitFile(commit, file) {
  try {
    return execFileSync("git", ["show", `${commit}:${file}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null;
  }
}

// JSONを配列として読み込む

function parseJson(content, file) {
  if (content === null || content.trim() === "") {
    console.log(
      `${file}: ファイルが存在しない、または空のため空配列として扱います。`,
    );
    return [];
  }

  try {
    const data = JSON.parse(content);

    if (!Array.isArray(data)) {
      throw new Error("配列形式のJSONではありません。");
    }

    return data;
  } catch (error) {
    throw new Error(`${file} のJSON読み込みに失敗しました: ${error.message}`);
  }
}

// オブジェクトのキー順を統一して比較する
function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value).sort();

    return `{${keys
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
}

// 重複登録を防ぐためのキーを作成
function createDedupeKey(value) {
  return createHash("sha256").update(value).digest("hex");
}

// 通知データを作成
function createNotification({ title, message, type, href, dedupeKey }) {
  return {
    title,
    message,
    type,
    href: href || "/",
    dedupe_key: dedupeKey,
  };
}

// JSONファイルの変更を検知
function detectChanges(target) {
  const previousContent = readGitFile(BASE_SHA, target.file);
  const currentContent = readGitFile(HEAD_SHA, target.file);

  // ファイルが削除された場合は通知しない
  if (currentContent === null) return [];

  // 前回存在しなかったファイルは空配列として扱う
  const previousItems = parseJson(previousContent, target.file);
  const currentItems = parseJson(currentContent, target.file);

  const previousMap = new Map(
    previousItems.map((item) => [item[target.key], item]),
  );

  const notifications = [];

  for (const item of currentItems) {
    const id = item[target.key];

    if (!id) {
      console.warn(
        `${target.file}: 識別用の ${target.key} がない項目をスキップしました。`,
      );
      continue;
    }

    const previousItem = previousMap.get(id);

    const isNew = !previousItem;
    const isUpdated =
      previousItem && stableStringify(previousItem) !== stableStringify(item);

    if (!isNew && !isUpdated) continue;

    const itemTitle = item.title || item.name || "新しいコンテンツ";

    const notificationTitle = isNew
      ? `${target.label}が追加されました`
      : `${target.label}が更新されました`;

    const notificationMessage = isNew
      ? `「${itemTitle}」が追加されました。`
      : `「${itemTitle}」の内容が更新されました。`;

    const dedupeKey = createDedupeKey(
      `${HEAD_SHA}:${target.file}:${id}:${isNew ? "created" : "updated"}`,
    );

    notifications.push(
      createNotification({
        title: notificationTitle,
        message: notificationMessage,
        type: target.type,
        href: target.href(item),
        dedupeKey,
      }),
    );
  }

  return notifications;
}

// fix: から始まるコミットを検知
function detectFixCommits() {
  if (BASE_SHA === ZERO_SHA) return [];

  const log = execFileSync(
    "git",
    ["log", "--format=%H%x09%s", `${BASE_SHA}..${HEAD_SHA}`],
    { encoding: "utf8" },
  );

  return log
    .split("\n")
    .filter(Boolean)
    .flatMap((line) => {
      const [commitHash, ...subjectParts] = line.split("\t");
      const subject = subjectParts.join("\t");

      if (!/^fix(\([^)]*\))?:\s*/i.test(subject)) {
        return [];
      }

      const description = subject.replace(/^fix(\([^)]*\))?:\s*/i, "");

      return [
        createNotification({
          title: "不具合を修正しました",
          message: description || "サイトの不具合を修正しました。",
          type: "site",
          href: "/",
          dedupeKey: createDedupeKey(`fix:${commitHash}`),
        }),
      ];
    });
}

// Supabaseに通知を登録
async function insertNotifications(notifications) {
  if (notifications.length === 0) {
    console.log("新しい通知はありませんでした。");
    return;
  }

  const endpoint = new URL("/rest/v1/notifications", SUPABASE_URL);

  endpoint.searchParams.set("on_conflict", "dedupe_key");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify(notifications),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Supabaseへの通知登録に失敗しました: ${response.status} ${errorText}`,
    );
  }

  console.log(`${notifications.length}件の通知を登録しました。`);
}

// メイン処理
async function main() {
  console.log("Jakuの更新を確認しています...");

  // 初回pushなど、比較元がない場合はスキップ
  if (BASE_SHA === ZERO_SHA) {
    console.log("初回pushのため、変更検知をスキップします。");
    return;
  }

  const notifications = [];

  for (const target of targets) {
    const detected = detectChanges(target);

    notifications.push(...detected);

    console.log(`${target.file}: ${detected.length}件の変更を検知`);
  }

  notifications.push(...detectFixCommits());

  await insertNotifications(notifications);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
