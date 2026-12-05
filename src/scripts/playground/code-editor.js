import * as monaco from "monaco-editor";
import { zipSync, strToU8 } from "fflate";

import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import JsonWorker from "monaco-editor/language/json/json.worker.js?worker";
import CssWorker from "monaco-editor/language/css/css.worker.js?worker";
import HtmlWorker from "monaco-editor/language/html/html.worker.js?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker.js?worker";

/* ========================================
   Monaco Worker
======================================== */

globalThis.MonacoEnvironment = {
  getWorker(_workerId, label) {
    if (label === "json") return new JsonWorker();

    if (["css", "scss", "less"].includes(label)) {
      return new CssWorker();
    }

    if (["html", "handlebars", "razor"].includes(label)) {
      return new HtmlWorker();
    }

    if (["typescript", "javascript"].includes(label)) {
      return new TsWorker();
    }

    return new EditorWorker();
  },
};

/* ========================================
   Elements
======================================== */

const $ = (selector) => document.querySelector(selector);

const elements = {
  container: $("#monaco-container"),
  fileList: $("#file-list"),
  fileAdd: $("#file-add"),
  activeFileName: $("#active-file-name"),
  format: $("#code-format"),
  download: $("#code-download"),
  projectDownload: $("#project-download"),
  copy: $("#code-copy"),
  reset: $("#code-reset"),
  message: $("#code-message"),
  status: $("#code-status"),
  preview: $("#code-preview"),
  previewRefresh: $("#preview-refresh"),
};

/* ========================================
   Settings
======================================== */

const STORAGE_KEY = "jaku-code-editor-project-v2";
const OLD_STORAGE_KEY = "jaku-code-editor-v1";

const languageExtensions = {
  html: "html",
  css: "css",
  javascript: "js",
  json: "json",
  markdown: "md",
  xml: "xml",
  sql: "sql",
  typescript: "ts",
  python: "py",
};

const extensionLanguages = {
  html: "html",
  htm: "html",
  css: "css",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  json: "json",
  md: "markdown",
  markdown: "markdown",
  xml: "xml",
  sql: "sql",
  ts: "typescript",
  py: "python",
};

const languageNames = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
  json: "JSON",
  markdown: "Markdown",
  xml: "XML",
  sql: "SQL",
  typescript: "TypeScript",
  python: "Python",
};

const fileIcons = {
  html: "◇",
  css: "#",
  javascript: "JS",
  json: "{}",
  markdown: "M",
  xml: "◇",
  sql: "DB",
  typescript: "TS",
  python: "Py",
};

const defaultHTML = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Page</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Hello, World!</h1>
  <p>Jaku Code Editor</p>

  <button id="hello-button">クリック</button>

  <script src="script.js"><\/script>
</body>
</html>`;

const defaultCSS = `body {
  font-family: sans-serif;
  text-align: center;
  padding: 40px 20px;
  background: #f5f5f5;
  color: #222;
}

h1 {
  color: royalblue;
}

button {
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  background: royalblue;
  color: white;
  cursor: pointer;
}`;

const defaultJS = `const button = document.querySelector("#hello-button");

button?.addEventListener("click", () => {
  alert("Hello, Jaku!");
});`;

/* ========================================
   State
======================================== */

let files = {};
let models = {};
let activeFile = "index.html";
let editor = null;
let previewTimer = null;
let saveTimer = null;

/* ========================================
   Helpers
======================================== */

function setMessage(message) {
  elements.message.textContent = message;
}

function getExtension(filename) {
  return filename.split(".").pop().toLowerCase();
}

function getLanguage(filename) {
  return extensionLanguages[getExtension(filename)] || "plaintext";
}

function getFileName(filename) {
  return filename.split("/").pop();
}

function isValidFileName(filename) {
  return (
    typeof filename === "string" &&
    filename.trim().length > 0 &&
    filename.length <= 100 &&
    !filename.includes("/") &&
    !filename.includes("\\") &&
    !filename.includes("..") &&
    /^[a-zA-Z0-9_\-. ]+$/.test(filename)
  );
}

/* ========================================
   Default Project
======================================== */

function createDefaultProject() {
  return {
    "index.html": {
      language: "html",
      content: defaultHTML,
    },
    "style.css": {
      language: "css",
      content: defaultCSS,
    },
    "script.js": {
      language: "javascript",
      content: defaultJS,
    },
  };
}

/* ========================================
   Storage Migration
======================================== */

function loadProject() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.files &&
        typeof parsed.files === "object"
      ) {
        for (const [name, file] of Object.entries(parsed.files)) {
          if (
            isValidFileName(name) &&
            file &&
            typeof file.content === "string"
          ) {
            files[name] = {
              language: extensionLanguages[getExtension(name)] || "plaintext",
              content: file.content,
            };
          }
        }

        if (Object.keys(files).length > 0) {
          activeFile =
            typeof parsed.activeFile === "string" && files[parsed.activeFile]
              ? parsed.activeFile
              : Object.keys(files)[0];

          return;
        }
      }
    }

    migrateOldProject();
  } catch (error) {
    console.error("プロジェクトの読み込みに失敗:", error);
    setMessage("保存データを読み込めませんでした。");
    migrateOldProject();
  }
}

function migrateOldProject() {
  try {
    const oldSaved = localStorage.getItem(OLD_STORAGE_KEY);

    if (oldSaved) {
      const oldContents = JSON.parse(oldSaved);

      if (
        oldContents &&
        typeof oldContents === "object" &&
        !Array.isArray(oldContents)
      ) {
        const html =
          typeof oldContents.html === "string" ? oldContents.html : defaultHTML;

        files["index.html"] = {
          language: "html",
          content: html,
        };

        files["style.css"] = {
          language: "css",
          content: typeof oldContents.css === "string" ? oldContents.css : "",
        };

        files["script.js"] = {
          language: "javascript",
          content:
            typeof oldContents.javascript === "string"
              ? oldContents.javascript
              : "",
        };

        for (const [language, content] of Object.entries(oldContents)) {
          if (
            languageExtensions[language] &&
            !["html", "css", "javascript"].includes(language) &&
            typeof content === "string"
          ) {
            const extension = languageExtensions[language];
            const filename = `untitled.${extension}`;

            files[filename] = {
              language,
              content,
            };
          }
        }

        activeFile = "index.html";
        return;
      }
    }
  } catch (error) {
    console.error("旧データの移行に失敗:", error);
  }

  files = createDefaultProject();
  activeFile = "index.html";
}

/* ========================================
   Save Project
======================================== */

function saveProject() {
  clearTimeout(saveTimer);

  saveTimer = setTimeout(() => {
    try {
      for (const [filename, model] of Object.entries(models)) {
        if (files[filename]) {
          files[filename].content = model.getValue();
        }
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 2,
          activeFile,
          files,
        }),
      );

      elements.status.textContent = "保存済み";
    } catch (error) {
      console.error("保存に失敗:", error);
      elements.status.textContent = "保存失敗";
      setMessage("保存できませんでした。容量を確認してください。");
    }
  }, 250);
}

/* ========================================
   Monaco Models
======================================== */

function createModel(filename) {
  if (models[filename]) {
    return models[filename];
  }

  const file = files[filename];

  if (!file) return null;

  const model = monaco.editor.createModel(
    file.content,
    file.language,
    monaco.Uri.parse(`file:///${encodeURIComponent(filename)}`),
  );

  models[filename] = model;

  return model;
}

function initializeEditor() {
  editor = monaco.editor.create(elements.container, {
    value: "",
    language: "html",
    theme: isDarkMode() ? "vs-dark" : "vs",

    automaticLayout: true,
    minimap: {
      enabled: false,
    },

    fontSize: 14,
    lineHeight: 22,
    fontFamily: "Consolas, 'Courier New', monospace",

    tabSize: 2,
    insertSpaces: true,
    wordWrap: "on",
    scrollBeyondLastLine: false,

    formatOnPaste: true,
    formatOnType: true,

    suggestOnTriggerCharacters: true,
    quickSuggestions: true,

    renderLineHighlight: "all",
    roundedSelection: true,

    padding: {
      top: 14,
      bottom: 14,
    },

    scrollbar: {
      verticalScrollbarSize: 8,
      horizontalScrollbarSize: 8,
    },
  });

  editor.onDidChangeModelContent(() => {
    if (!files[activeFile]) return;

    files[activeFile].content = editor.getValue();

    saveProject();

    clearTimeout(previewTimer);

    previewTimer = setTimeout(() => {
      updatePreview();
    }, 500);

    elements.status.textContent = "未保存";
  });
}

/* ========================================
   File Explorer
======================================== */

function renderFileList() {
  elements.fileList.replaceChildren();

  const filenames = Object.keys(files).sort((a, b) => {
    const priority = {
      html: 0,
      css: 1,
      js: 2,
    };

    const aExt = getExtension(a);
    const bExt = getExtension(b);

    const aPriority = priority[aExt] ?? 3;
    const bPriority = priority[bExt] ?? 3;

    return aPriority - bPriority || a.localeCompare(b);
  });

  for (const filename of filenames) {
    const file = files[filename];
    const language = file.language;

    const button = document.createElement("button");

    button.type = "button";
    button.className = "editor-file-item";
    button.classList.toggle("active", filename === activeFile);
    button.setAttribute("role", "listitem");
    button.title = `${filename}（ダブルクリックで名前変更）`;

    const icon = document.createElement("span");
    icon.className = "editor-file-icon";
    icon.textContent = fileIcons[language] || "F";

    const name = document.createElement("span");
    name.className = "editor-file-name";
    name.textContent = filename;

    button.append(icon, name);

    button.addEventListener("click", () => {
      switchFile(filename);
    });

    button.addEventListener("dblclick", () => {
      renameFile(filename);
    });

    button.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      deleteFile(filename);
    });

    elements.fileList.appendChild(button);
  }
}

/* ========================================
   Switch File
======================================== */

function switchFile(filename) {
  if (!files[filename]) return;

  activeFile = filename;

  const model = createModel(filename);

  editor.setModel(model);

  elements.activeFileName.textContent = filename;
  elements.status.textContent = `${languageNames[files[filename].language] || "Text"} 編集中`;

  renderFileList();
  saveProject();
  updatePreview();

  setMessage(`${filename} を開きました。`);
}

/* ========================================
   Add File
======================================== */

function addFile() {
  const filename = prompt(
    "追加するファイル名を入力してください。\n例: style.css、data.json",
  );

  if (filename === null) return;

  const name = filename.trim();

  if (!isValidFileName(name)) {
    setMessage("ファイル名が正しくありません。");
    return;
  }

  if (files[name]) {
    setMessage("同じ名前のファイルが既に存在します。");
    return;
  }

  const language = getLanguage(name);

  if (language === "plaintext" && !/\.[a-zA-Z0-9]+$/.test(name)) {
    setMessage("拡張子を付けてください。");
    return;
  }

  files[name] = {
    language,
    content: "",
  };

  createModel(name);

  switchFile(name);

  setMessage(`${name} を追加しました。`);
}

/* ========================================
   Rename File
======================================== */

function renameFile(oldName) {
  const newName = prompt("新しいファイル名を入力してください。", oldName);

  if (newName === null) return;

  const name = newName.trim();

  if (!isValidFileName(name)) {
    setMessage("ファイル名が正しくありません。");
    return;
  }

  if (name === oldName) return;

  if (files[name]) {
    setMessage("同じ名前のファイルが既に存在します。");
    return;
  }

  const content = models[oldName]?.getValue() ?? files[oldName].content;

  const language = getLanguage(name);

  files[name] = {
    language,
    content,
  };

  const oldModel = models[oldName];

  if (oldModel) {
    oldModel.dispose();
    delete models[oldName];
  }

  delete files[oldName];

  createModel(name);

  if (activeFile === oldName) {
    activeFile = name;
    editor.setModel(models[name]);
    elements.activeFileName.textContent = name;
  }

  renderFileList();
  saveProject();
  updatePreview();

  setMessage(`${oldName} を ${name} に変更しました。`);
}

/* ========================================
   Delete File
======================================== */

function deleteFile(filename) {
  if (Object.keys(files).length <= 1) {
    setMessage("最後の1ファイルは削除できません。");
    return;
  }

  const confirmed = confirm(`${filename} を削除しますか？`);

  if (!confirmed) return;

  if (models[filename]) {
    models[filename].dispose();
    delete models[filename];
  }

  delete files[filename];

  if (activeFile === filename) {
    activeFile = Object.keys(files)[0];
    editor.setModel(createModel(activeFile));
    elements.activeFileName.textContent = activeFile;
  }

  renderFileList();
  saveProject();
  updatePreview();

  setMessage(`${filename} を削除しました。`);
}

/* ========================================
   Preview Security
======================================== */

const previewCSP = `
<meta http-equiv="Content-Security-Policy"
content="
  default-src 'none';
  script-src 'unsafe-inline';
  style-src 'unsafe-inline';
  img-src data: blob:;
  font-src data:;
  connect-src 'none';
  form-action 'none';
  frame-src 'none';
  object-src 'none';
  base-uri 'none';
">
`;

function createPreviewFrame(content) {
  elements.preview.replaceChildren();

  const iframe = document.createElement("iframe");

  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.setAttribute("title", "コードプレビュー");

  iframe.srcdoc = content;

  elements.preview.appendChild(iframe);

  return iframe;
}

/* ========================================
   Build HTML Preview
======================================== */

function buildHTMLPreview() {
  const htmlFile = files["index.html"]
    ? "index.html"
    : Object.keys(files).find((name) => getExtension(name) === "html");

  if (!htmlFile) return null;

  let html = files[htmlFile].content;

  const cssFiles = Object.entries(files).filter(
    ([name]) => getExtension(name) === "css",
  );

  const jsFiles = Object.entries(files).filter(
    ([name]) => getExtension(name) === "js",
  );

  // LinkタグのCSS参照を置き換える
  html = html.replace(
    /<link\b([^>]*?)href=["']([^"']+\.css(?:\?[^"']*)?)["']([^>]*)>/gi,
    (original, before, href, after) => {
      const target = getFileName(href.split("?")[0]);

      const css = cssFiles.find(([name]) => getFileName(name) === target);

      if (!css) return original;

      const safeCSS = css[1].content.replace(/<\/style/gi, "<\\/style");

      return `<style>${safeCSS}</style>`;
    },
  );

  // ScriptタグのJS参照を置き換える
  html = html.replace(
    /<script\b([^>]*?)src=["']([^"']+\.js(?:\?[^"']*)?)["']([^>]*)>\s*<\/script>/gi,
    (original, before, src, after) => {
      const target = getFileName(src.split("?")[0]);

      const js = jsFiles.find(([name]) => getFileName(name) === target);

      if (!js) return original;

      const safeJS = js[1].content.replace(/<\/script/gi, "<\\/script");

      return `<script>${safeJS}<\/script>`;
    },
  );

  // HTMLのheadにCSPを追加
  if (/<head[\s>]/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, `<head$1>${previewCSP}`);
  } else if (/<html[\s>]/i.test(html)) {
    html = html.replace(/<html([^>]*)>/i, `<html$1><head>${previewCSP}</head>`);
  } else {
    html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
${previewCSP}
</head>
<body>
${html}
</body>
</html>`;
  }

  return html;
}

/* ========================================
   Markdown Preview
======================================== */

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

function renderMarkdown(markdown) {
  const lines = escapeHTML(markdown).split("\n");

  const output = [];

  let inList = false;
  let inCode = false;
  let codeLines = [];

  function closeList() {
    if (inList) {
      output.push("</ul>");
      inList = false;
    }
  }

  for (const line of lines) {
    if (line.startsWith("```")) {
      closeList();

      if (inCode) {
        output.push(`<pre><code>${codeLines.join("\n")}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }

      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);

    if (heading) {
      closeList();

      const level = heading[1].length;

      output.push(`<h${level}>${heading[2]}</h${level}>`);
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      if (!inList) {
        output.push("<ul>");
        inList = true;
      }

      output.push(`<li>${line.replace(/^[-*]\s+/, "")}</li>`);
      continue;
    }

    closeList();

    if (/^&gt;\s?/.test(line)) {
      output.push(`<blockquote>${line.replace(/^&gt;\s?/, "")}</blockquote>`);
      continue;
    }

    if (!line.trim()) continue;

    const formatted = line
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/~~(.+?)~~/g, "<del>$1</del>");

    output.push(`<p>${formatted}</p>`);
  }

  closeList();

  if (inCode) {
    output.push(`<pre><code>${codeLines.join("\n")}</code></pre>`);
  }

  return output.join("\n");
}

function showMarkdownPreview(code) {
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${previewCSP}
<style>
body {
  padding: 20px;
  font-family: Arial, sans-serif;
  line-height: 1.8;
  color: #222;
  overflow-wrap: anywhere;
}
h1, h2, h3 {
  line-height: 1.4;
  margin-top: 1.4em;
}
blockquote {
  margin-left: 0;
  padding-left: 15px;
  border-left: 3px solid #0071e3;
  color: #666;
}
pre {
  padding: 14px;
  overflow-x: auto;
  background: #f1f1f1;
  border-radius: 8px;
}
code {
  padding: 2px 5px;
  background: #eee;
  border-radius: 4px;
  font-family: monospace;
}
pre code {
  padding: 0;
  background: transparent;
}
</style>
</head>
<body>
${renderMarkdown(code)}
</body>
</html>`;

  createPreviewFrame(html);
}

/* ========================================
   Preview Controller
======================================== */

function showPlaceholder(message) {
  elements.preview.replaceChildren();

  const placeholder = document.createElement("div");
  placeholder.className = "code-preview-placeholder";

  const title = document.createElement("span");
  title.textContent = "PREVIEW";

  const description = document.createElement("p");
  description.textContent = message;

  placeholder.append(title, description);
  elements.preview.appendChild(placeholder);
}

function updatePreview() {
  if (!editor) return;

  const filename = activeFile;
  const language = files[filename]?.language;

  // HTML・CSS・JavaScriptは同じWebページとしてプレビュー
  if (["html", "css", "javascript"].includes(language)) {
    const html = buildHTMLPreview();

    if (html) {
      createPreviewFrame(html);
      return;
    }

    showPlaceholder("HTMLファイルが見つかりません。");
    return;
  }

  // MarkdownはMarkdown専用プレビュー
  if (language === "markdown") {
    showMarkdownPreview(editor.getValue());
    return;
  }

  // その他の言語
  showPlaceholder(
    `${languageNames[language] || "この言語"} は編集・整形に対応しています。`,
  );
}

/* ========================================
   Format
======================================== */

async function formatCode() {
  const language = files[activeFile]?.language;
  const code = editor.getValue();

  try {
    if (language === "json") {
      const parsed = JSON.parse(code);
      editor.setValue(JSON.stringify(parsed, null, 2));
      setMessage("JSONを整形しました。");
      return;
    }

    await editor.getAction("editor.action.formatDocument")?.run();

    setMessage("コードの整形を実行しました。");
  } catch (error) {
    console.error("整形エラー:", error);

    setMessage(
      language === "json"
        ? `JSONエラー: ${error.message}`
        : "整形できませんでした。",
    );
  }
}

/* ========================================
   Copy
======================================== */

async function copyCode() {
  const code = editor.getValue();

  if (!code) {
    setMessage("コピーするコードがありません。");
    return;
  }

  try {
    await navigator.clipboard.writeText(code);
    setMessage("コードをコピーしました。");
  } catch (error) {
    console.error("コピーエラー:", error);
    setMessage("コピーできませんでした。");
  }
}

/* ========================================
   Download Single File
======================================== */

function downloadCode() {
  const code = editor.getValue();

  const blob = new Blob([code], {
    type: "text/plain;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = getFileName(activeFile);

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  setMessage(`${activeFile} をダウンロードしました。`);
}

/* ========================================
   Download ZIP
======================================== */

function downloadProject() {
  try {
    const projectFiles = {};

    for (const [filename, file] of Object.entries(files)) {
      const content = models[filename]?.getValue() ?? file.content;

      projectFiles[filename] = strToU8(content);
    }

    const zipped = zipSync(projectFiles, {
      level: 6,
    });

    const blob = new Blob([zipped], {
      type: "application/zip",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "jaku-project.zip";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setMessage("プロジェクトをZIP形式で出力しました。");
  } catch (error) {
    console.error("ZIP出力エラー:", error);
    setMessage("ZIPファイルを作成できませんでした。");
  }
}

/* ========================================
   Reset
======================================== */

function resetProject() {
  const confirmed = confirm(
    "プロジェクト内のすべてのファイルを初期状態に戻しますか？",
  );

  if (!confirmed) return;

  for (const model of Object.values(models)) {
    model.dispose();
  }

  models = {};
  files = createDefaultProject();
  activeFile = "index.html";

  for (const filename of Object.keys(files)) {
    createModel(filename);
  }

  editor.setModel(models[activeFile]);

  elements.activeFileName.textContent = activeFile;

  renderFileList();
  saveProject();
  updatePreview();

  setMessage("プロジェクトを初期状態に戻しました。");
}

/* ========================================
   Theme
======================================== */

function isDarkMode() {
  return document.documentElement.classList.contains("dark");
}

function updateTheme() {
  if (!editor) return;

  monaco.editor.setTheme(isDarkMode() ? "vs-dark" : "vs");
}

const themeObserver = new MutationObserver(updateTheme);

themeObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class"],
});

/* ========================================
   Events
======================================== */

elements.fileAdd.addEventListener("click", addFile);
elements.format.addEventListener("click", formatCode);
elements.copy.addEventListener("click", copyCode);
elements.download.addEventListener("click", downloadCode);
elements.projectDownload.addEventListener("click", downloadProject);
elements.reset.addEventListener("click", resetProject);

elements.previewRefresh.addEventListener("click", () => {
  updatePreview();
  setMessage("プレビューを更新しました。");
});

/* ========================================
   Initialize
======================================== */

loadProject();

initializeEditor();

for (const filename of Object.keys(files)) {
  createModel(filename);
}

renderFileList();
switchFile(activeFile);

setMessage("Jaku Code Editorを準備しました。");
