import { PDFDocument, degrees } from "pdf-lib";

/* ========================================
   Jaku PDF Toolkit
======================================== */

const $ = (selector) => document.querySelector(selector);

const elements = {
  mergeInput: $("#pdf-merge-files"),
  mergeList: $("#pdf-merge-list"),
  mergeButton: $("#pdf-merge-button"),
  mergeClear: $("#pdf-merge-clear"),

  editInput: $("#pdf-edit-file"),
  editInfo: $("#pdf-edit-info"),
  editFilename: $("#pdf-edit-filename"),
  editPageCount: $("#pdf-edit-page-count"),
  pageControls: $("#pdf-page-controls"),
  pageList: $("#pdf-page-list"),
  selectAll: $("#pdf-select-all"),
  selectNone: $("#pdf-select-none"),
  extractButton: $("#pdf-extract-button"),
  organizeButton: $("#pdf-organize-button"),

  imageInput: $("#pdf-image-files"),
  imageList: $("#pdf-image-list"),
  imageCreate: $("#pdf-image-create"),
  imageClear: $("#pdf-image-clear"),

  message: $("#pdf-tool-message"),
};

/* ========================================
   Settings
======================================== */

const MAX_PDF_SIZE = 50 * 1024 * 1024;
const MAX_IMAGE_SIZE = 20 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 40_000_000;
const MAX_PDF_FILES = 20;
const MAX_IMAGE_FILES = 30;

const SUPPORTED_IMAGES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const state = {
  mergeFiles: [],

  editFile: null,
  editBytes: null,
  pageItems: [],

  imageFiles: [],

  busy: false,
};

/* ========================================
   Helpers
======================================== */

function setMessage(message) {
  elements.message.textContent = message;
}

function formatBytes(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isPdf(file) {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}

function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

function safeFilename(filename) {
  return filename
    .replace(/\.pdf$/i, "")
    .replace(/[\\/:*?"<>|]/g, "_")
    .slice(0, 80);
}

function updateControls() {
  const hasMergeFiles = state.mergeFiles.length >= 2;
  const hasImages = state.imageFiles.length > 0;
  const hasPages = state.pageItems.length > 0;

  elements.mergeInput.disabled = state.busy;
  elements.editInput.disabled = state.busy;
  elements.imageInput.disabled = state.busy;

  elements.mergeButton.disabled = state.busy || !hasMergeFiles;

  elements.mergeClear.disabled = state.busy || state.mergeFiles.length === 0;

  elements.extractButton.disabled =
    state.busy ||
    !state.editFile ||
    !state.pageItems.some((item) => item.selected);

  elements.organizeButton.disabled = state.busy || !state.editFile || !hasPages;

  elements.selectAll.disabled = state.busy || !hasPages;
  elements.selectNone.disabled = state.busy || !hasPages;

  elements.imageCreate.disabled = state.busy || !hasImages;

  elements.imageClear.disabled = state.busy || !hasImages;
}

function setBusy(busy) {
  state.busy = busy;

  for (const button of document.querySelectorAll(
    ".pdf-toolkit-workspace button",
  )) {
    button.disabled = busy;
  }

  updateControls();
}

function downloadPdf(bytes, filename) {
  const blob = new Blob([bytes], {
    type: "application/pdf",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ========================================
   PDF Loading
======================================== */

async function loadPdf(file) {
  if (!isPdf(file)) {
    throw new Error("PDFファイルを選択してください。");
  }

  if (file.size > MAX_PDF_SIZE) {
    throw new Error("PDFは1ファイル50MB以下にしてください。");
  }

  const bytes = await file.arrayBuffer();

  const document = await PDFDocument.load(bytes);

  return {
    document,
    bytes,
  };
}

/* ========================================
   PDF Merge
======================================== */

function renderMergeList() {
  elements.mergeList.replaceChildren();

  if (state.mergeFiles.length === 0) {
    const empty = document.createElement("p");
    empty.className = "pdf-empty";
    empty.textContent = "結合するPDFを追加してください。";

    elements.mergeList.appendChild(empty);
    updateControls();
    return;
  }

  state.mergeFiles.forEach((file, index) => {
    const row = document.createElement("div");
    row.className = "pdf-file-row";

    const information = document.createElement("div");
    information.className = "pdf-file-information";

    const name = document.createElement("strong");
    name.textContent = file.name;

    const size = document.createElement("span");
    size.textContent = formatBytes(file.size);

    information.append(name, size);

    const actions = document.createElement("div");
    actions.className = "pdf-file-actions";

    const up = document.createElement("button");
    up.type = "button";
    up.textContent = "↑";
    up.title = "上へ移動";
    up.disabled = state.busy || index === 0;

    up.addEventListener("click", () => {
      moveMergeFile(index, -1);
    });

    const down = document.createElement("button");
    down.type = "button";
    down.textContent = "↓";
    down.title = "下へ移動";
    down.disabled = state.busy || index === state.mergeFiles.length - 1;

    down.addEventListener("click", () => {
      moveMergeFile(index, 1);
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "削除";
    remove.disabled = state.busy;

    remove.addEventListener("click", () => {
      state.mergeFiles.splice(index, 1);
      renderMergeList();
    });

    actions.append(up, down, remove);
    row.append(information, actions);

    elements.mergeList.appendChild(row);
  });

  updateControls();
}

function moveMergeFile(index, direction) {
  if (state.busy) return;

  const target = index + direction;

  if (target < 0 || target >= state.mergeFiles.length) {
    return;
  }

  const [file] = state.mergeFiles.splice(index, 1);

  state.mergeFiles.splice(target, 0, file);

  renderMergeList();
}

function addMergeFiles(fileList) {
  let added = 0;
  const errors = [];

  for (const file of fileList) {
    if (!isPdf(file)) {
      errors.push(`${file.name}: PDFではありません`);
      continue;
    }

    if (file.size > MAX_PDF_SIZE) {
      errors.push(`${file.name}: 50MBを超えています`);
      continue;
    }

    if (state.mergeFiles.length >= MAX_PDF_FILES) {
      errors.push(`PDFは最大${MAX_PDF_FILES}件までです`);
      break;
    }

    state.mergeFiles.push(file);
    added++;
  }

  renderMergeList();

  if (errors.length > 0) {
    setMessage(errors.join(" / "));
  } else if (added > 0) {
    setMessage(`${added}件のPDFを追加しました。`);
  }
}

async function mergePdfs() {
  if (state.mergeFiles.length < 2 || state.busy) {
    return;
  }

  setBusy(true);

  try {
    setMessage("PDFを結合しています...");

    const mergedPdf = await PDFDocument.create();

    for (const file of state.mergeFiles) {
      setMessage(`${file.name} を読み込んでいます...`);

      const { document } = await loadPdf(file);

      const copiedPages = await mergedPdf.copyPages(
        document,
        document.getPageIndices(),
      );

      copiedPages.forEach((page) => {
        mergedPdf.addPage(page);
      });
    }

    const bytes = await mergedPdf.save();

    downloadPdf(bytes, "jaku-merged.pdf");

    setMessage(`${state.mergeFiles.length}件のPDFを結合しました。`);
  } catch (error) {
    console.error("PDF merge error:", error);

    setMessage(error.message || "PDFの結合に失敗しました。");
  } finally {
    setBusy(false);
    renderMergeList();
  }
}

function clearMergeFiles() {
  if (state.busy) return;

  state.mergeFiles = [];

  renderMergeList();
  setMessage("結合リストをクリアしました。");
}

/* ========================================
   PDF Page Editor
======================================== */

async function loadEditPdf(file) {
  if (!file) return;
  if (state.busy) return;

  setBusy(true);

  try {
    setMessage("PDFのページを読み込んでいます...");

    const { document, bytes } = await loadPdf(file);

    const pages = document.getPages();

    if (pages.length === 0) {
      throw new Error("このPDFにはページがありません。");
    }

    state.editFile = file;
    state.editBytes = bytes;

    state.pageItems = pages.map((page, index) => ({
      originalIndex: index,
      selected: true,
      rotation: normalizeAngle(page.getRotation().angle),
    }));

    elements.editFilename.textContent = file.name;

    elements.editPageCount.textContent = `${pages.length.toLocaleString()}ページ / ${formatBytes(file.size)}`;

    elements.editInfo.hidden = false;
    elements.pageControls.hidden = false;

    renderPages();

    setMessage(`${pages.length}ページを読み込みました。`);
  } catch (error) {
    console.error("PDF load error:", error);

    state.editFile = null;
    state.editBytes = null;
    state.pageItems = [];

    elements.editInfo.hidden = true;
    elements.pageControls.hidden = true;

    renderPages();

    setMessage(
      error.message ||
        "PDFを読み込めませんでした。暗号化されたPDFは対応していません。",
    );
  } finally {
    setBusy(false);
    renderPages();
  }
}

function renderPages() {
  elements.pageList.replaceChildren();

  if (state.pageItems.length === 0) {
    const empty = document.createElement("p");
    empty.className = "pdf-empty";
    empty.textContent = "PDFを選択するとページ一覧が表示されます。";

    elements.pageList.appendChild(empty);
    updateControls();
    return;
  }

  state.pageItems.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "pdf-page-row";

    if (!item.selected) {
      row.classList.add("is-unselected");
    }

    const selection = document.createElement("label");
    selection.className = "pdf-page-selection";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.selected;
    checkbox.disabled = state.busy;

    checkbox.addEventListener("change", () => {
      item.selected = checkbox.checked;
      renderPages();
    });

    const title = document.createElement("span");
    title.textContent = `ページ ${item.originalIndex + 1}`;

    selection.append(checkbox, title);

    const rotation = document.createElement("span");
    rotation.className = "pdf-page-rotation";
    rotation.textContent = `${item.rotation}°`;

    const actions = document.createElement("div");
    actions.className = "pdf-page-actions";

    const up = document.createElement("button");
    up.type = "button";
    up.textContent = "↑";
    up.title = "上へ移動";
    up.disabled = state.busy || index === 0;

    up.addEventListener("click", () => {
      movePage(index, -1);
    });

    const down = document.createElement("button");
    down.type = "button";
    down.textContent = "↓";
    down.title = "下へ移動";
    down.disabled = state.busy || index === state.pageItems.length - 1;

    down.addEventListener("click", () => {
      movePage(index, 1);
    });

    const rotateLeft = document.createElement("button");
    rotateLeft.type = "button";
    rotateLeft.textContent = "↶";
    rotateLeft.title = "反時計回りに90度回転";
    rotateLeft.disabled = state.busy;

    rotateLeft.addEventListener("click", () => {
      rotatePage(index, -90);
    });

    const rotateRight = document.createElement("button");
    rotateRight.type = "button";
    rotateRight.textContent = "↻";
    rotateRight.title = "時計回りに90度回転";
    rotateRight.disabled = state.busy;

    rotateRight.addEventListener("click", () => {
      rotatePage(index, 90);
    });

    actions.append(up, down, rotateLeft, rotateRight);

    row.append(selection, rotation, actions);

    elements.pageList.appendChild(row);
  });

  updateControls();
}

function movePage(index, direction) {
  if (state.busy) return;

  const target = index + direction;

  if (target < 0 || target >= state.pageItems.length) {
    return;
  }

  const [item] = state.pageItems.splice(index, 1);

  state.pageItems.splice(target, 0, item);

  renderPages();
}

function rotatePage(index, direction) {
  if (state.busy) return;

  const item = state.pageItems[index];

  if (!item) return;

  item.rotation = normalizeAngle(item.rotation + direction);

  renderPages();
}

function selectAllPages(selected) {
  if (state.busy) return;

  state.pageItems.forEach((item) => {
    item.selected = selected;
  });

  renderPages();
}

/* ========================================
   Export Selected / Organized Pages
======================================== */

async function exportPages(selectedOnly) {
  if (!state.editBytes || state.busy) return;

  const selectedItems = selectedOnly
    ? state.pageItems.filter((item) => item.selected)
    : state.pageItems;

  if (selectedItems.length === 0) {
    setMessage("保存するページを選択してください。");
    return;
  }

  setBusy(true);

  try {
    setMessage("新しいPDFを作成しています...");

    const sourcePdf = await PDFDocument.load(state.editBytes);
    const outputPdf = await PDFDocument.create();

    const indices = selectedItems.map((item) => item.originalIndex);

    const copiedPages = await outputPdf.copyPages(sourcePdf, indices);

    copiedPages.forEach((page, index) => {
      page.setRotation(degrees(selectedItems[index].rotation));

      outputPdf.addPage(page);
    });

    const bytes = await outputPdf.save();

    const baseName = safeFilename(state.editFile.name);

    const suffix = selectedOnly ? "-extracted" : "-edited";

    downloadPdf(bytes, `${baseName}${suffix}.pdf`);

    setMessage(
      selectedOnly
        ? `${selectedItems.length}ページを抽出しました。`
        : "並び替え・回転を反映したPDFを保存しました。",
    );
  } catch (error) {
    console.error("PDF export error:", error);

    setMessage(error.message || "PDFの書き出しに失敗しました。");
  } finally {
    setBusy(false);
    renderPages();
  }
}

/* ========================================
   Image to PDF
======================================== */

function renderImageList() {
  elements.imageList.replaceChildren();

  if (state.imageFiles.length === 0) {
    const empty = document.createElement("p");
    empty.className = "pdf-empty";
    empty.textContent = "PDFに変換する画像を追加してください。";

    elements.imageList.appendChild(empty);
    updateControls();
    return;
  }

  state.imageFiles.forEach((file, index) => {
    const row = document.createElement("div");
    row.className = "pdf-file-row";

    const information = document.createElement("div");
    information.className = "pdf-file-information";

    const name = document.createElement("strong");
    name.textContent = file.name;

    const size = document.createElement("span");
    size.textContent = formatBytes(file.size);

    information.append(name, size);

    const actions = document.createElement("div");
    actions.className = "pdf-file-actions";

    const up = document.createElement("button");
    up.type = "button";
    up.textContent = "↑";
    up.title = "上へ移動";
    up.disabled = state.busy || index === 0;

    up.addEventListener("click", () => {
      moveImage(index, -1);
    });

    const down = document.createElement("button");
    down.type = "button";
    down.textContent = "↓";
    down.title = "下へ移動";
    down.disabled = state.busy || index === state.imageFiles.length - 1;

    down.addEventListener("click", () => {
      moveImage(index, 1);
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "削除";
    remove.disabled = state.busy;

    remove.addEventListener("click", () => {
      state.imageFiles.splice(index, 1);
      renderImageList();
    });

    actions.append(up, down, remove);
    row.append(information, actions);

    elements.imageList.appendChild(row);
  });

  updateControls();
}

function addImageFiles(fileList) {
  let added = 0;
  const errors = [];

  for (const file of fileList) {
    if (!SUPPORTED_IMAGES.includes(file.type)) {
      errors.push(`${file.name}: 対応していない画像形式です`);
      continue;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      errors.push(`${file.name}: 20MBを超えています`);
      continue;
    }

    if (state.imageFiles.length >= MAX_IMAGE_FILES) {
      errors.push(`画像は最大${MAX_IMAGE_FILES}枚までです`);
      break;
    }

    state.imageFiles.push(file);
    added++;
  }

  renderImageList();

  if (errors.length > 0) {
    setMessage(errors.join(" / "));
  } else if (added > 0) {
    setMessage(`${added}枚の画像を追加しました。`);
  }
}

function moveImage(index, direction) {
  if (state.busy) return;

  const target = index + direction;

  if (target < 0 || target >= state.imageFiles.length) {
    return;
  }

  const [file] = state.imageFiles.splice(index, 1);

  state.imageFiles.splice(target, 0, file);

  renderImageList();
}

/* ========================================
   Decode Image
======================================== */

async function decodeImage(file) {
  if (typeof createImageBitmap === "function") {
    return await createImageBitmap(file);
  }

  const url = URL.createObjectURL(file);
  const image = new Image();

  try {
    image.src = url;
    await image.decode();

    return image;
  } finally {
    // The image has finished decoding before this URL is released.
    URL.revokeObjectURL(url);
  }
}

/* ========================================
   Image -> PDF
======================================== */

function canvasToPNG(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("画像をPNGに変換できませんでした。"));
        return;
      }

      resolve(blob);
    }, "image/png");
  });
}

async function createImagePdf() {
  if (state.imageFiles.length === 0 || state.busy) return;

  setBusy(true);

  try {
    setMessage("画像からPDFを作成しています...");

    const pdf = await PDFDocument.create();

    for (let index = 0; index < state.imageFiles.length; index++) {
      const file = state.imageFiles[index];

      setMessage(`${index + 1}/${state.imageFiles.length}枚目: ${file.name}`);

      let decoded = null;
      let canvas = null;

      try {
        decoded = await decodeImage(file);

        const width = decoded.width;
        const height = decoded.height;

        if (
          !Number.isSafeInteger(width) ||
          !Number.isSafeInteger(height) ||
          width <= 0 ||
          height <= 0 ||
          width * height > MAX_IMAGE_PIXELS
        ) {
          throw new Error(`${file.name}: 画像サイズが大きすぎます。`);
        }

        canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Canvasを利用できません。");
        }

        context.drawImage(decoded, 0, 0, width, height);

        const pngBlob = await canvasToPNG(canvas);
        const imageBytes = await pngBlob.arrayBuffer();

        const embeddedImage = await pdf.embedPng(imageBytes);

        // Landscape images receive landscape A4 pages.
        const landscape = width > height;

        const pageWidth = landscape ? 842 : 595;
        const pageHeight = landscape ? 595 : 842;
        const margin = 28;

        const scale = Math.min(
          (pageWidth - margin * 2) / width,
          (pageHeight - margin * 2) / height,
        );

        const drawWidth = width * scale;
        const drawHeight = height * scale;

        const page = pdf.addPage([pageWidth, pageHeight]);

        page.drawImage(embeddedImage, {
          x: (pageWidth - drawWidth) / 2,
          y: (pageHeight - drawHeight) / 2,
          width: drawWidth,
          height: drawHeight,
        });
      } finally {
        if (decoded && typeof decoded.close === "function") {
          decoded.close();
        }

        if (canvas) {
          canvas.width = 0;
          canvas.height = 0;
        }
      }
    }

    const bytes = await pdf.save();

    downloadPdf(bytes, "jaku-images.pdf");

    setMessage(`${state.imageFiles.length}枚の画像からPDFを作成しました。`);
  } catch (error) {
    console.error("Image to PDF error:", error);

    setMessage(error.message || "画像からPDFを作成できませんでした。");
  } finally {
    setBusy(false);
    renderImageList();
  }
}

function clearImageFiles() {
  if (state.busy) return;

  state.imageFiles = [];

  renderImageList();
  setMessage("画像リストをクリアしました。");
}

/* ========================================
   Events
======================================== */

elements.mergeInput.addEventListener("change", (event) => {
  addMergeFiles(event.target.files);
  event.target.value = "";
});

elements.mergeButton.addEventListener("click", mergePdfs);
elements.mergeClear.addEventListener("click", clearMergeFiles);

elements.editInput.addEventListener("change", (event) => {
  loadEditPdf(event.target.files?.[0]);
});

elements.selectAll.addEventListener("click", () => {
  selectAllPages(true);
});

elements.selectNone.addEventListener("click", () => {
  selectAllPages(false);
});

elements.extractButton.addEventListener("click", () => {
  exportPages(true);
});

elements.organizeButton.addEventListener("click", () => {
  exportPages(false);
});

elements.imageInput.addEventListener("change", (event) => {
  addImageFiles(event.target.files);
  event.target.value = "";
});

elements.imageCreate.addEventListener("click", createImagePdf);
elements.imageClear.addEventListener("click", clearImageFiles);

/* ========================================
   Initialize
======================================== */

renderMergeList();
renderPages();
renderImageList();

setMessage("PDF Toolkitを準備しました。");
