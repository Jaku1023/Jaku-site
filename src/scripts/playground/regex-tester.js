import RegexWorker from "./regex-worker.js?worker";
const $ = (selector) => document.querySelector(selector);

const elements = {
  pattern: $("#regex-pattern"),
  preset: $("#regex-preset"),
  testText: $("#regex-test-text"),
  textCount: $("#regex-text-count"),

  flags: {
    g: $("#regex-flag-g"),
    i: $("#regex-flag-i"),
    m: $("#regex-flag-m"),
    s: $("#regex-flag-s"),
    u: $("#regex-flag-u"),
    y: $("#regex-flag-y"),
  },

  run: $("#regex-run"),
  copy: $("#regex-copy-pattern"),
  clear: $("#regex-clear"),

  statusIndicator: $("#regex-status-indicator"),
  statusText: $("#regex-status-text"),

  matchCount: $("#regex-match-count"),
  resultSummary: $("#regex-result-summary"),
  preview: $("#regex-match-preview"),
  matchList: $("#regex-match-list"),
};

const MAX_PATTERN_LENGTH = 500;
const MAX_TEXT_LENGTH = 100000;
const MAX_MATCHES = 500;
const WORKER_TIMEOUT = 1200;

let activeWorker = null;
let workerTimeoutId = null;
let debounceTimer = null;
let requestNumber = 0;

/* ========================================
   Presets
======================================== */

const presets = {
  numbers: {
    pattern: "\\d+",
  },

  email: {
    pattern: "[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}",
    flags: { i: true },
  },

  url: {
    pattern: "https?:\\/\\/[^\\s]+",
  },

  postcode: {
    pattern: "\\b\\d{3}-\\d{4}\\b",
  },

  whitespace: {
    pattern: "\\s+",
  },
};

/* ========================================
   Status
======================================== */

function setStatus(message, state = "neutral") {
  elements.statusText.textContent = message;

  elements.statusIndicator.classList.remove(
    "is-success",
    "is-error",
    "is-warning",
  );

  if (state !== "neutral") {
    elements.statusIndicator.classList.add(`is-${state}`);
  }
}

/* ========================================
   Worker Management
======================================== */

function stopWorker() {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }

  if (workerTimeoutId !== null) {
    clearTimeout(workerTimeoutId);
    workerTimeoutId = null;
  }
}

/* ========================================
   Text Helpers
======================================== */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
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

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

/* ========================================
   Get Flags
======================================== */

function getFlags() {
  return Object.entries(elements.flags)
    .filter(([, checkbox]) => checkbox.checked)
    .map(([flag]) => flag)
    .join("");
}

/* ========================================
   Character Counter
======================================== */

function updateTextCount() {
  const count = Array.from(elements.testText.value).length;

  elements.textCount.textContent = `${count.toLocaleString()}文字`;
}

/* ========================================
   Results Placeholder
======================================== */

function resetResults(message = "テスト結果がここに表示されます。") {
  elements.matchCount.textContent = "0件一致";
  elements.resultSummary.textContent = "0件";

  elements.preview.textContent = message;

  elements.matchList.replaceChildren(
    createElement("p", "regex-empty-message", message),
  );
}

/* ========================================
   Highlight Preview
======================================== */

function renderPreview(text, matches) {
  if (!text) {
    elements.preview.textContent = "テストする文字列を入力してください。";
    return;
  }

  const fragments = [];
  let cursor = 0;

  for (const match of matches) {
    const start = match.index;
    const end = start + match.value.length;

    if (start < cursor || start > text.length) {
      continue;
    }

    fragments.push(escapeHTML(text.slice(cursor, start)));

    if (match.value.length > 0) {
      fragments.push(
        `<mark class="regex-highlight">${escapeHTML(match.value)}</mark>`,
      );
    } else {
      fragments.push(
        '<span class="regex-zero-match" title="0文字一致">│</span>',
      );
    }

    cursor = end;
  }

  fragments.push(escapeHTML(text.slice(cursor)));

  elements.preview.innerHTML = fragments.join("");
}

/* ========================================
   Match List
======================================== */

function renderMatchList(matches) {
  elements.matchList.replaceChildren();

  if (matches.length === 0) {
    elements.matchList.appendChild(
      createElement(
        "p",
        "regex-empty-message",
        "一致する文字列は見つかりませんでした。",
      ),
    );

    return;
  }

  matches.forEach((match, index) => {
    const item = createElement("article", "regex-match-item");

    const heading = createElement("div", "regex-match-item-heading");

    const number = createElement(
      "span",
      "regex-match-number",
      `MATCH ${index + 1}`,
    );

    const position = createElement(
      "span",
      "regex-match-position",
      `開始位置: ${match.index}`,
    );

    heading.append(number, position);

    const value = createElement("code", "regex-match-value");

    value.textContent = match.value === "" ? "(空文字列に一致)" : match.value;

    item.append(heading, value);

    // Numbered capture groups
    if (match.groups?.length) {
      const groupContainer = createElement("div", "regex-capture-groups");

      const groupHeading = createElement(
        "span",
        "regex-capture-heading",
        "CAPTURE GROUPS",
      );

      groupContainer.appendChild(groupHeading);

      match.groups.forEach((group, groupIndex) => {
        const row = createElement("div", "regex-capture-row");

        row.append(
          createElement(
            "span",
            "regex-capture-name",
            `グループ ${groupIndex + 1}`,
          ),
          createElement(
            "code",
            "regex-capture-value",
            group === undefined ? "undefined" : group,
          ),
        );

        groupContainer.appendChild(row);
      });

      item.appendChild(groupContainer);
    }

    // Named capture groups
    if (match.namedGroups && Object.keys(match.namedGroups).length > 0) {
      const namedContainer = createElement("div", "regex-capture-groups");

      namedContainer.appendChild(
        createElement("span", "regex-capture-heading", "NAMED GROUPS"),
      );

      for (const [name, value] of Object.entries(match.namedGroups)) {
        const row = createElement("div", "regex-capture-row");

        row.append(
          createElement("span", "regex-capture-name", name),
          createElement(
            "code",
            "regex-capture-value",
            value === undefined ? "undefined" : value,
          ),
        );

        namedContainer.appendChild(row);
      }

      item.appendChild(namedContainer);
    }

    elements.matchList.appendChild(item);
  });
}

/* ========================================
   Render Results
======================================== */

function renderResults(data, duration) {
  const matches = data.matches;
  const countText = data.truncated
    ? `${matches.length}+件一致`
    : `${matches.length}件一致`;

  elements.matchCount.textContent = countText;
  elements.resultSummary.textContent = countText;

  renderPreview(elements.testText.value, matches);
  renderMatchList(matches);

  if (data.error) {
    setStatus(data.error, "error");
    return;
  }

  if (data.truncated) {
    setStatus(
      `${MAX_MATCHES}件に達したため、表示を打ち切りました。`,
      "warning",
    );
    return;
  }

  if (matches.length > 0) {
    setStatus(
      `${matches.length}件一致しました（${duration.toFixed(1)} ms）`,
      "success",
    );
  } else {
    setStatus(
      `一致する文字列はありませんでした（${duration.toFixed(1)} ms）`,
      "neutral",
    );
  }
}

/* ========================================
   Run Regex
======================================== */

function runRegex() {
  stopWorker();

  const pattern = elements.pattern.value;
  const text = elements.testText.value;
  const flags = getFlags();

  if (!pattern) {
    setStatus("正規表現を入力してください。", "error");
    resetResults("正規表現を入力してください。");
    return;
  }

  if (pattern.length > MAX_PATTERN_LENGTH) {
    setStatus("正規表現は500文字以内で入力してください。", "error");
    return;
  }

  if (text.length > MAX_TEXT_LENGTH) {
    setStatus("テスト文字列が長すぎます。", "error");
    return;
  }

  if (!text) {
    setStatus("テストする文字列を入力してください。", "neutral");
    resetResults("テストする文字列を入力してください。");
    return;
  }

  const currentRequest = ++requestNumber;
  const startedAt = performance.now();

  setStatus("正規表現をテストしています...");
  elements.run.disabled = true;

  let worker;

  try {
    worker = new RegexWorker();
  } catch (error) {
    elements.run.disabled = false;
    setStatus("Workerを起動できませんでした。", "error");
    console.error("Worker initialization error:", error);
    return;
  }

  activeWorker = worker;

  worker.onmessage = (event) => {
    if (activeWorker !== worker || event.data.requestId !== currentRequest) {
      return;
    }

    const duration = performance.now() - startedAt;

    stopWorker();
    elements.run.disabled = false;

    renderResults(event.data, duration);
  };

  worker.onerror = (event) => {
    if (activeWorker !== worker) return;

    console.error("Regex Worker Error:", {
      message: event.message,
      filename: event.filename,
      line: event.lineno,
      column: event.colno,
      event,
    });

    stopWorker();
    elements.run.disabled = false;

    const errorMessage =
      event.message || event.type || "Workerの読み込みに失敗しました。";

    setStatus(`Workerエラー: ${errorMessage}`, "error");
  };

  workerTimeoutId = setTimeout(() => {
    if (activeWorker !== worker) return;

    stopWorker();
    elements.run.disabled = false;

    setStatus(
      "処理時間が長すぎるため、実行を中止しました。正規表現や文字列を見直してください。",
      "warning",
    );
  }, WORKER_TIMEOUT);

  worker.postMessage({
    requestId: currentRequest,
    pattern,
    flags,
    text,
  });
}

/* ========================================
   Schedule
======================================== */

function scheduleTest() {
  clearTimeout(debounceTimer);

  updateTextCount();

  debounceTimer = setTimeout(() => {
    runRegex();
  }, 250);
}

/* ========================================
   Copy Pattern
======================================== */

async function copyPattern() {
  const pattern = elements.pattern.value;
  const flags = getFlags();

  if (!pattern) {
    setStatus("コピーする正規表現がありません。", "warning");
    return;
  }

  try {
    await navigator.clipboard.writeText(`/${pattern}/${flags}`);

    setStatus("正規表現をコピーしました。", "success");
  } catch (error) {
    console.error("Copy Error:", error);
    setStatus("コピーできませんでした。", "error");
  }
}

/* ========================================
   Clear
======================================== */

function clearTest() {
  clearTimeout(debounceTimer);
  stopWorker();

  elements.testText.value = "";

  updateTextCount();
  resetResults("テストする文字列を入力してください。");

  elements.run.disabled = false;

  setStatus("テスト文字列をクリアしました。");
}

/* ========================================
   Preset
======================================== */

function applyPreset() {
  const preset = presets[elements.preset.value];

  if (!preset) return;

  elements.pattern.value = preset.pattern;

  if (preset.flags) {
    for (const [flag, enabled] of Object.entries(preset.flags)) {
      elements.flags[flag].checked = enabled;
    }
  }

  runRegex();
}

/* ========================================
   Event Listeners
======================================== */

elements.pattern.addEventListener("input", scheduleTest);
elements.testText.addEventListener("input", scheduleTest);

Object.values(elements.flags).forEach((checkbox) => {
  checkbox.addEventListener("change", scheduleTest);
});

elements.run.addEventListener("click", runRegex);
elements.copy.addEventListener("click", copyPattern);
elements.clear.addEventListener("click", clearTest);

elements.preset.addEventListener("change", applyPreset);

elements.pattern.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    runRegex();
  }
});

/* ========================================
   Initialize
======================================== */

updateTextCount();
runRegex();
