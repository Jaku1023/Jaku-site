const STORAGE_KEY = "jaku-memo-v1";

const $ = (selector) => document.querySelector(selector);

const elements = {
  helpDialog: $("#memo-help-dialog"),
  helpOpen: $("#memo-help-open"),
  saveStatus: $("#memo-save-status"),
  count: $("#memo-count"),
  visibleCount: $("#memo-visible-count"),
  search: $("#memo-search"),
  filter: $("#memo-filter"),
  sort: $("#memo-sort"),
  list: $("#memo-list"),
  newButton: $("#memo-new"),
  welcomeNew: $("#memo-welcome-new"),
  welcome: $("#memo-welcome"),
  editor: $("#memo-editor-content"),
  title: $("#memo-title"),
  category: $("#memo-category"),
  tags: $("#memo-tags"),
  content: $("#memo-content"),
  preview: $("#memo-preview"),
  panels: $("#memo-panels"),
  wordCount: $("#memo-word-count"),
  updatedLabel: $("#memo-updated-label"),
  pin: $("#memo-pin"),
  duplicate: $("#memo-duplicate"),
  delete: $("#memo-delete"),
  download: $("#memo-download"),
  downloadDialog: $("#memo-download-dialog"),
  exportAll: $("#memo-export-all"),
  importTrigger: $("#memo-import-trigger"),
  importFile: $("#memo-import-file"),
};

const categories = {
  general: "一般",
  idea: "アイデア",
  work: "作業",
  study: "学習",
  private: "プライベート",
};

let notes = loadNotes();
let currentId = null;
let saveTimer = null;
let currentView = "edit";

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadNotes() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    if (!Array.isArray(stored)) return [];

    return stored
      .filter((note) => {
        return (
          note &&
          typeof note.id === "string" &&
          typeof note.title === "string" &&
          typeof note.content === "string"
        );
      })
      .map((note) => ({
        id: note.id,
        title: note.title,
        content: note.content,
        category: categories[note.category] ? note.category : "general",
        tags: Array.isArray(note.tags)
          ? note.tags.filter((tag) => typeof tag === "string").slice(0, 20)
          : [],
        pinned: note.pinned === true,
        createdAt: Number(note.createdAt) || Date.now(),
        updatedAt: Number(note.updatedAt) || Date.now(),
      }));
  } catch {
    return [];
  }
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    elements.saveStatus.textContent = "保存済み";
    return true;
  } catch (error) {
    console.error("メモの保存に失敗しました:", error);
    elements.saveStatus.textContent = "保存できませんでした";
    alert("保存に失敗しました。ブラウザの保存容量を確認してください。");
    return false;
  }
}

function getCurrentNote() {
  return notes.find((note) => note.id === currentId) || null;
}

function createNote() {
  const now = Date.now();

  const note = {
    id: createId(),
    title: "",
    content: "",
    category: "general",
    tags: [],
    pinned: false,
    createdAt: now,
    updatedAt: now,
  };

  notes.unshift(note);
  currentId = note.id;

  saveNotes();
  renderAll();
  elements.title.focus();
}

function selectNote(id) {
  currentId = id;
  renderAll();
}

function updateCurrentNote() {
  const note = getCurrentNote();
  if (!note) return;

  note.title = elements.title.value.trim();
  note.content = elements.content.value;
  note.category = elements.category.value;
  note.tags = elements.tags.value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 20);

  note.updatedAt = Date.now();

  elements.updatedLabel.textContent = `更新: ${formatDate(note.updatedAt)}`;
  elements.wordCount.textContent = `${note.content.length.toLocaleString()}文字`;

  renderPreview(note.content);
  renderList();
  renderCount();

  elements.saveStatus.textContent = "保存中...";

  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveNotes();
  }, 500);
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

function renderCount() {
  elements.count.textContent = `${notes.length}件`;
  elements.visibleCount.textContent = String(getFilteredNotes().length);
}

function getFilteredNotes() {
  const keyword = elements.search.value.trim().toLowerCase();
  const category = elements.filter.value;
  const sort = elements.sort.value;

  let result = notes.filter((note) => {
    const matchesCategory = category === "all" || note.category === category;

    const searchTarget = [note.title, note.content, note.tags.join(" ")]
      .join(" ")
      .toLowerCase();

    return matchesCategory && searchTarget.includes(keyword);
  });

  result.sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return Number(b.pinned) - Number(a.pinned);
    }

    if (sort === "created") return b.createdAt - a.createdAt;
    if (sort === "title") return a.title.localeCompare(b.title, "ja");

    return b.updatedAt - a.updatedAt;
  });

  return result;
}

function renderList() {
  const filtered = getFilteredNotes();

  elements.list.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "memo-empty-small";
    empty.textContent = notes.length
      ? "条件に合うメモがありません。"
      : "メモはまだありません。";

    elements.list.appendChild(empty);
    renderCount();
    return;
  }

  filtered.forEach((note) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "memo-note-button";

    if (note.id === currentId) {
      button.classList.add("active");
    }

    const title = document.createElement("span");
    title.className = "memo-note-title";
    title.textContent = `${note.pinned ? "★ " : ""}${note.title || "無題のメモ"}`;

    const description = document.createElement("span");
    description.className = "memo-note-description";
    description.textContent =
      note.content.replace(/\s+/g, " ").slice(0, 70) || "内容はありません";

    const tags = document.createElement("span");
    tags.className = "memo-note-tags";
    tags.textContent = [categories[note.category], ...note.tags].join(" · ");

    button.append(title, description, tags);
    button.addEventListener("click", () => selectNote(note.id));

    elements.list.appendChild(button);
  });

  renderCount();
}

function renderEditor() {
  const note = getCurrentNote();
  const hasNote = Boolean(note);

  elements.welcome.hidden = hasNote;
  elements.editor.hidden = !hasNote;

  if (!note) return;

  elements.title.value = note.title;
  elements.content.value = note.content;
  elements.category.value = note.category;
  elements.tags.value = note.tags.join(", ");

  elements.pin.textContent = note.pinned ? "★" : "☆";
  elements.pin.classList.toggle("is-pinned", note.pinned);
  elements.pin.title = note.pinned ? "ピン留めを解除" : "ピン留め";

  elements.updatedLabel.textContent = `更新: ${formatDate(note.updatedAt)}`;
  elements.wordCount.textContent = `${note.content.length.toLocaleString()}文字`;

  elements.panels.dataset.view = currentView;

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === currentView);
  });

  renderPreview(note.content);
}

function renderAll() {
  renderList();
  renderEditor();
  renderCount();
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function renderInline(text) {
  let html = escapeHTML(text);

  // インラインコード
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // リンク
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    (match, label, url) => {
      try {
        const parsed = new URL(url);

        if (!["http:", "https:"].includes(parsed.protocol)) {
          return label;
        }

        return `<a href="${escapeHTML(parsed.href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      } catch {
        return label;
      }
    },
  );

  // 太字・斜体・取り消し線
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/~~(.+?)~~/g, "<del>$1</del>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

  return html;
}

function markdownToHTML(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const output = [];

  let inCodeBlock = false;
  let codeLines = [];
  let listType = null;

  function closeList() {
    if (listType) {
      output.push(`</${listType}>`);
      listType = null;
    }
  }

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      closeList();

      if (inCodeBlock) {
        output.push(
          `<pre><code>${escapeHTML(codeLines.join("\n"))}</code></pre>`,
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }

      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    if (!line.trim()) {
      closeList();
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);

    if (heading) {
      closeList();
      const level = heading[1].length;
      output.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }

    const unordered = line.match(/^\s*[-*]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+\.\s+(.+)$/);

    if (unordered || ordered) {
      const nextType = unordered ? "ul" : "ol";

      if (listType !== nextType) {
        closeList();
        listType = nextType;
        output.push(`<${listType}>`);
      }

      output.push(`<li>${renderInline((unordered || ordered)[1])}</li>`);
      continue;
    }

    const quote = line.match(/^>\s?(.*)$/);

    if (quote) {
      closeList();
      output.push(`<blockquote>${renderInline(quote[1])}</blockquote>`);
      continue;
    }

    closeList();
    output.push(`<p>${renderInline(line)}</p>`);
  }

  if (inCodeBlock) {
    output.push(`<pre><code>${escapeHTML(codeLines.join("\n"))}</code></pre>`);
  }

  closeList();

  return output.join("\n");
}

function renderPreview(content) {
  if (!content.trim()) {
    elements.preview.innerHTML =
      '<p class="memo-preview-placeholder">プレビューがここに表示されます。</p>';
    return;
  }

  elements.preview.innerHTML = markdownToHTML(content);
}

function deleteCurrentNote() {
  const note = getCurrentNote();
  if (!note) return;

  const title = note.title || "無題のメモ";

  if (!confirm(`「${title}」を削除しますか？\nこの操作は取り消せません。`)) {
    return;
  }

  notes = notes.filter((item) => item.id !== currentId);
  currentId = null;

  clearTimeout(saveTimer);
  saveNotes();
  renderAll();
}

function duplicateCurrentNote() {
  const note = getCurrentNote();
  if (!note) return;

  const copy = {
    ...note,
    id: createId(),
    title: `${note.title || "無題のメモ"}（コピー）`,
    tags: [...note.tags],
    pinned: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  notes.unshift(copy);
  currentId = copy.id;

  saveNotes();
  renderAll();
}

function togglePin() {
  const note = getCurrentNote();
  if (!note) return;

  note.pinned = !note.pinned;
  note.updatedAt = Date.now();

  saveNotes();
  renderAll();
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], {
    type: `${mimeType};charset=utf-8`,
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function safeFilename(title) {
  return (title || "無題のメモ").replace(/[\\/:*?"<>|]/g, "_").slice(0, 80);
}

function exportCurrentNote(format) {
  const note = getCurrentNote();
  if (!note) return;

  const filename = safeFilename(note.title);

  if (format === "md") {
    const content = [
      `# ${note.title || "無題のメモ"}`,
      "",
      `カテゴリー: ${categories[note.category]}`,
      `タグ: ${note.tags.join(", ") || "なし"}`,
      `作成日時: ${formatDate(note.createdAt)}`,
      `更新日時: ${formatDate(note.updatedAt)}`,
      "",
      "---",
      "",
      note.content,
    ].join("\n");

    downloadFile(`${filename}.md`, content, "text/markdown");
  }

  if (format === "txt") {
    const content = [
      note.title || "無題のメモ",
      `カテゴリー: ${categories[note.category]}`,
      `タグ: ${note.tags.join(", ") || "なし"}`,
      `作成日時: ${formatDate(note.createdAt)}`,
      `更新日時: ${formatDate(note.updatedAt)}`,
      "",
      note.content,
    ].join("\n");

    downloadFile(`${filename}.txt`, content, "text/plain");
  }

  if (format === "json") {
    downloadFile(
      `${filename}.json`,
      JSON.stringify(note, null, 2),
      "application/json",
    );
  }

  elements.downloadDialog.hidden = true;
}

function exportAllNotes() {
  if (notes.length === 0) {
    alert("バックアップするメモがありません。");
    return;
  }

  const backup = {
    app: "Jaku Memo",
    version: 1,
    exportedAt: new Date().toISOString(),
    notes,
  };

  downloadFile(
    `jaku-memo-backup-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(backup, null, 2),
    "application/json",
  );
}

async function importNotes(file) {
  try {
    const text = await file.text();
    const data = JSON.parse(text);

    // 個別メモ・配列・バックアップ形式のすべてに対応
    let imported;

    if (Array.isArray(data)) {
      imported = data;
    } else if (data && Array.isArray(data.notes)) {
      imported = data.notes;
    } else if (
      data &&
      typeof data.title === "string" &&
      typeof data.content === "string"
    ) {
      imported = [data];
    } else {
      throw new Error("バックアップ形式が正しくありません。");
    }

    const validNotes = imported.filter((note) => {
      return (
        note &&
        typeof note.title === "string" &&
        typeof note.content === "string"
      );
    });

    if (validNotes.length === 0) {
      throw new Error("読み込めるメモがありません。");
    }

    const shouldReplace = confirm(
      `${validNotes.length}件のメモを読み込みます。\n\nOK：既存のメモに追加\nキャンセル：読み込みを中止`,
    );

    if (!shouldReplace) return;

    const existingIds = new Set(notes.map((note) => note.id));

    const additions = validNotes.map((note) => {
      let id = typeof note.id === "string" ? note.id : createId();

      if (existingIds.has(id)) {
        id = createId();
      }

      existingIds.add(id);

      return {
        id,
        title: note.title.slice(0, 120),
        content: note.content,
        category: categories[note.category] ? note.category : "general",
        tags: Array.isArray(note.tags)
          ? note.tags.filter((tag) => typeof tag === "string").slice(0, 20)
          : [],
        pinned: note.pinned === true,
        createdAt: Number(note.createdAt) || Date.now(),
        updatedAt: Number(note.updatedAt) || Date.now(),
      };
    });

    notes = [...additions, ...notes];

    if (saveNotes()) {
      currentId = additions[0].id;
      renderAll();
      alert(`${additions.length}件のメモを読み込みました。`);
    }
  } catch (error) {
    console.error("バックアップの読み込みに失敗しました:", error);
    alert(
      "バックアップを読み込めませんでした。\nJSONファイルを確認してください。",
    );
  } finally {
    elements.importFile.value = "";
  }
}

// イベント設定

elements.newButton.addEventListener("click", createNote);
elements.welcomeNew.addEventListener("click", createNote);

elements.title.addEventListener("input", updateCurrentNote);
elements.content.addEventListener("input", updateCurrentNote);
elements.category.addEventListener("change", updateCurrentNote);
elements.tags.addEventListener("input", updateCurrentNote);

elements.search.addEventListener("input", renderList);
elements.filter.addEventListener("change", renderList);
elements.sort.addEventListener("change", renderList);

elements.delete.addEventListener("click", deleteCurrentNote);
elements.duplicate.addEventListener("click", duplicateCurrentNote);
elements.pin.addEventListener("click", togglePin);

elements.download.addEventListener("click", () => {
  if (!getCurrentNote()) return;
  elements.downloadDialog.hidden = false;
});

elements.downloadDialog.addEventListener("click", (event) => {
  const closeButton = event.target.closest("[data-close-dialog]");

  if (closeButton) {
    elements.downloadDialog.hidden = true;
    return;
  }

  const formatButton = event.target.closest("[data-format]");

  if (formatButton) {
    exportCurrentNote(formatButton.dataset.format);
  }
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    renderEditor();
  });
});

elements.exportAll.addEventListener("click", exportAllNotes);

elements.importTrigger.addEventListener("click", () => {
  elements.importFile.click();
});

elements.importFile.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) importNotes(file);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    elements.downloadDialog.hidden = true;
    elements.helpDialog.hidden = true;
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();

    clearTimeout(saveTimer);

    if (getCurrentNote()) {
      updateCurrentNote();
      clearTimeout(saveTimer);
      saveNotes();
    }
  }
});
// Markdownガイド

elements.helpOpen.addEventListener("click", () => {
  elements.helpDialog.hidden = false;
});

elements.helpDialog.addEventListener("click", async (event) => {
  if (event.target.closest("[data-close-help]")) {
    elements.helpDialog.hidden = true;
    return;
  }

  const copyButton = event.target.closest("[data-copy]");

  if (!copyButton) return;

  const text = copyButton.dataset.copy;

  try {
    await navigator.clipboard.writeText(text);

    const originalText = copyButton.textContent;
    copyButton.textContent = "コピーしました！";

    setTimeout(() => {
      copyButton.textContent = originalText;
    }, 1500);
  } catch (error) {
    console.error("コピーに失敗しました:", error);
    alert("コピーできませんでした。ブラウザの権限を確認してください。");
  }
});

// 初期化
renderAll();
