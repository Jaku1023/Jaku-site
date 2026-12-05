/* ========================================
   Jaku Image Compressor
======================================== */

const $ = (selector) => document.querySelector(selector);

const elements = {
  file: $("#image-file"),
  editor: $("#image-editor"),
  change: $("#image-change"),

  filename: $("#image-file-name"),
  format: $("#image-format"),
  quality: $("#image-quality"),
  qualityValue: $("#image-quality-value"),
  qualityHelp: $("#image-quality-help"),

  width: $("#image-width"),
  height: $("#image-height"),
  ratio: $("#image-ratio"),
  originalDimensions: $("#image-original-dimensions"),

  compress: $("#image-compress"),
  download: $("#image-download"),
  reset: $("#image-reset"),

  message: $("#image-message"),

  results: $("#image-results"),
  originalPreview: $("#image-original-preview"),
  compressedPreview: $("#image-compressed-preview"),

  originalSize: $("#image-original-size"),
  compressedSize: $("#image-compressed-size"),

  originalDimensionResult: $("#image-original-dimension-result"),
  compressedDimensionResult: $("#image-compressed-dimension-result"),

  summaryOriginal: $("#image-summary-original"),
  summaryCompressed: $("#image-summary-compressed"),
  summarySaved: $("#image-summary-saved"),
  summaryPercent: $("#image-summary-percent"),
};

/* ========================================
   Settings
======================================== */

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_DIMENSION = 8192;
const MAX_PIXELS = 40_000_000;

const SUPPORTED_INPUT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const OUTPUT_FORMATS = {
  "image/webp": {
    extension: "webp",
    name: "WebP",
  },
  "image/jpeg": {
    extension: "jpg",
    name: "JPEG",
  },
  "image/png": {
    extension: "png",
    name: "PNG",
  },
};

const state = {
  file: null,
  source: null,

  originalWidth: 0,
  originalHeight: 0,

  originalURL: null,
  outputURL: null,
  outputBlob: null,

  processing: false,
};

/* ========================================
   Utilities
======================================== */

function setMessage(message) {
  elements.message.textContent = message;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "-";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDimensions(width, height) {
  return `${width.toLocaleString()} × ${height.toLocaleString()} px`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/* ========================================
   Object URL Management
======================================== */

function revokeURL(url) {
  if (url) {
    URL.revokeObjectURL(url);
  }
}

function clearOutput() {
  revokeURL(state.outputURL);

  state.outputURL = null;
  state.outputBlob = null;

  elements.compressedPreview.removeAttribute("src");

  elements.download.disabled = true;
  elements.results.hidden = true;
}

/* ========================================
   Image Source Management
======================================== */

function releaseSource() {
  if (state.source && typeof state.source.close === "function") {
    state.source.close();
  }

  state.source = null;
}

function resetImageState() {
  releaseSource();

  revokeURL(state.originalURL);
  state.originalURL = null;

  clearOutput();

  state.file = null;
  state.originalWidth = 0;
  state.originalHeight = 0;

  elements.originalPreview.removeAttribute("src");
  elements.file.value = "";
}

/* ========================================
   Image Decoding
======================================== */

async function decodeImage(file, previewURL) {
  // Prefer createImageBitmap when available.
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);

      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
      };
    } catch (error) {
      console.warn("createImageBitmap failed. Using Image fallback.", error);
    }
  }

  // Fallback for browsers without createImageBitmap.
  const image = new Image();

  image.src = previewURL;

  await image.decode();

  return {
    source: image,
    width: image.naturalWidth,
    height: image.naturalHeight,
  };
}

/* ========================================
   Load Image
======================================== */

async function loadImage(file) {
  if (!file) return;

  if (!SUPPORTED_INPUT_TYPES.includes(file.type)) {
    setMessage("JPEG・PNG・WebP・GIF形式の画像を選択してください。");

    elements.file.value = "";
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    setMessage("ファイルサイズは20MB以下にしてください。");
    elements.file.value = "";
    return;
  }

  resetImageState();

  setMessage("画像を読み込んでいます...");

  const previewURL = URL.createObjectURL(file);
  state.originalURL = previewURL;

  try {
    const decoded = await decodeImage(file, previewURL);

    if (
      !Number.isSafeInteger(decoded.width) ||
      !Number.isSafeInteger(decoded.height) ||
      decoded.width <= 0 ||
      decoded.height <= 0
    ) {
      decoded.source.close?.();
      throw new Error("画像のサイズを取得できませんでした。");
    }

    if (decoded.width * decoded.height > MAX_PIXELS) {
      decoded.source.close?.();

      revokeURL(state.originalURL);
      state.originalURL = null;

      elements.file.value = "";

      throw new Error(
        "画像の画素数が上限を超えています。4,000万画素以下の画像を使用してください。",
      );
    }

    state.file = file;
    state.source = decoded.source;

    state.originalWidth = decoded.width;
    state.originalHeight = decoded.height;

    elements.filename.textContent = file.name;
    elements.originalPreview.src = previewURL;

    // Prevent dimensions exceeding the supported maximum.
    const scale = Math.min(
      1,
      MAX_DIMENSION / decoded.width,
      MAX_DIMENSION / decoded.height,
    );

    const targetWidth = Math.max(1, Math.round(decoded.width * scale));

    const targetHeight = Math.max(1, Math.round(decoded.height * scale));

    elements.width.value = targetWidth;
    elements.height.value = targetHeight;

    elements.originalDimensions.textContent = `元のサイズ：${formatDimensions(decoded.width, decoded.height)}`;

    elements.originalSize.textContent = formatBytes(file.size);

    elements.originalDimensionResult.textContent = formatDimensions(
      decoded.width,
      decoded.height,
    );

    elements.editor.hidden = false;
    elements.results.hidden = true;

    updateQualityUI();

    setMessage("画像を読み込みました。設定を調整して圧縮してください。");
  } catch (error) {
    console.error("Image loading error:", error);

    if (state.source !== null) {
      releaseSource();
    }

    revokeURL(state.originalURL);
    state.originalURL = null;

    state.file = null;

    elements.file.value = "";

    setMessage(error.message || "画像を読み込めませんでした。");
  }
}

/* ========================================
   Quality UI
======================================== */

function updateQualityUI() {
  const isPNG = elements.format.value === "image/png";

  elements.quality.disabled = isPNG;

  elements.qualityValue.textContent = `${elements.quality.value}%`;

  elements.qualityHelp.textContent = isPNG
    ? "PNG形式では品質スライダーは適用されません。"
    : "数値を下げるとファイルサイズが小さくなる傾向があります。";
}

/* ========================================
   Aspect Ratio
======================================== */

function updateDimensions(changed) {
  if (!state.originalWidth || !state.originalHeight) {
    return;
  }

  if (!elements.ratio.checked) return;

  const aspectRatio = state.originalWidth / state.originalHeight;

  if (changed === "width") {
    const width = Number(elements.width.value);

    if (!Number.isFinite(width) || width <= 0) return;

    const safeWidth = clamp(Math.round(width), 1, MAX_DIMENSION);

    elements.width.value = safeWidth;

    elements.height.value = clamp(
      Math.round(safeWidth / aspectRatio),
      1,
      MAX_DIMENSION,
    );
  }

  if (changed === "height") {
    const height = Number(elements.height.value);

    if (!Number.isFinite(height) || height <= 0) return;

    const safeHeight = clamp(Math.round(height), 1, MAX_DIMENSION);

    elements.height.value = safeHeight;

    elements.width.value = clamp(
      Math.round(safeHeight * aspectRatio),
      1,
      MAX_DIMENSION,
    );
  }
}

/* ========================================
   Validate Dimensions
======================================== */

function getOutputDimensions() {
  const width = Number(elements.width.value);
  const height = Number(elements.height.value);

  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > MAX_DIMENSION ||
    height > MAX_DIMENSION
  ) {
    throw new Error(
      `幅と高さは1〜${MAX_DIMENSION}pxの整数で指定してください。`,
    );
  }

  if (width * height > MAX_PIXELS) {
    throw new Error(
      "出力画像が4,000万画素を超えています。サイズを小さくしてください。",
    );
  }

  return {
    width,
    height,
  };
}

/* ========================================
   Canvas Blob
======================================== */

function canvasToBlob(canvas, format, quality) {
  return new Promise((resolve, reject) => {
    const callback = (blob) => {
      if (!blob) {
        reject(new Error("画像の書き出しに失敗しました。"));
        return;
      }

      resolve(blob);
    };

    if (format === "image/png") {
      canvas.toBlob(callback, format);
    } else {
      canvas.toBlob(callback, format, quality);
    }
  });
}

/* ========================================
   Processing State
======================================== */

function setProcessing(processing) {
  state.processing = processing;

  elements.compress.disabled = processing;
  elements.file.disabled = processing;
  elements.change.disabled = processing;
  elements.reset.disabled = processing;

  elements.format.disabled = processing;
  elements.quality.disabled =
    processing || elements.format.value === "image/png";

  elements.width.disabled = processing;
  elements.height.disabled = processing;
  elements.ratio.disabled = processing;

  elements.compress.textContent = processing ? "圧縮中..." : "圧縮する";
}

/* ========================================
   Compress Image
======================================== */

async function compressImage() {
  if (!state.file || !state.source || state.processing) {
    setMessage("先に画像を選択してください。");
    return;
  }

  let canvas = null;

  try {
    clearOutput();

    const { width, height } = getOutputDimensions();

    const format = elements.format.value;
    const quality = Number(elements.quality.value) / 100;

    const formatInfo = OUTPUT_FORMATS[format];

    if (!formatInfo) {
      throw new Error("出力形式が正しくありません。");
    }

    setProcessing(true);

    setMessage("画像を圧縮しています...");

    canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Canvasを利用できません。");
    }

    // JPEG does not support transparency.
    if (format === "image/jpeg") {
      context.fillStyle = "#FFFFFF";
      context.fillRect(0, 0, width, height);
    }

    context.drawImage(state.source, 0, 0, width, height);

    const blob = await canvasToBlob(canvas, format, quality);

    if (blob.type !== format) {
      throw new Error(
        `${formatInfo.name}形式の出力に対応していない可能性があります。`,
      );
    }

    state.outputBlob = blob;
    state.outputURL = URL.createObjectURL(blob);

    elements.compressedPreview.src = state.outputURL;

    elements.compressedSize.textContent = formatBytes(blob.size);

    elements.compressedDimensionResult.textContent = formatDimensions(
      width,
      height,
    );

    updateSummary(state.file.size, blob.size);

    elements.results.hidden = false;
    elements.download.disabled = false;

    const difference = state.file.size - blob.size;

    if (difference >= 0) {
      setMessage(
        `圧縮が完了しました。${formatBytes(difference)}削減しました。`,
      );
    } else {
      setMessage(
        `変換が完了しました。元画像より${formatBytes(Math.abs(difference))}大きくなりました。`,
      );
    }
  } catch (error) {
    console.error("Compression error:", error);
    setMessage(error.message || "画像の圧縮に失敗しました。");
  } finally {
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }

    setProcessing(false);
  }
}

/* ========================================
   Summary
======================================== */

function updateSummary(originalSize, compressedSize) {
  const difference = originalSize - compressedSize;

  const reduction = originalSize > 0 ? (difference / originalSize) * 100 : 0;

  const savedLabel = elements.summarySaved.parentElement.querySelector("span");

  const percentLabel =
    elements.summaryPercent.parentElement.querySelector("span");

  elements.summaryOriginal.textContent = formatBytes(originalSize);

  elements.summaryCompressed.textContent = formatBytes(compressedSize);

  savedLabel.textContent = difference >= 0 ? "削減量" : "増加量";

  percentLabel.textContent = difference >= 0 ? "削減率" : "増加率";

  elements.summarySaved.textContent = formatBytes(Math.abs(difference));

  elements.summaryPercent.textContent = `${Math.abs(reduction).toFixed(1)}%`;
}

/* ========================================
   Download
======================================== */

function downloadImage() {
  if (!state.outputURL || !state.file || !state.outputBlob) {
    setMessage("ダウンロードできる画像がありません。");
    return;
  }

  const format = OUTPUT_FORMATS[elements.format.value];

  const originalName = state.file.name.replace(/\.[^.]+$/, "");
  const filename = `${originalName}-compressed.${format.extension}`;

  const link = document.createElement("a");

  link.href = state.outputURL;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setMessage(`${filename} をダウンロードしました。`);
}

/* ========================================
   Reset
======================================== */

function resetEditor() {
  if (state.processing) return;

  resetImageState();

  elements.editor.hidden = true;

  elements.width.value = "";
  elements.height.value = "";

  setMessage("画像を選択してください。");
}

/* ========================================
   Events
======================================== */

elements.file.addEventListener("change", (event) => {
  loadImage(event.target.files?.[0]);
});

elements.change.addEventListener("click", () => {
  elements.file.click();
});

elements.format.addEventListener("change", updateQualityUI);

elements.quality.addEventListener("input", () => {
  elements.qualityValue.textContent = `${elements.quality.value}%`;
});

elements.width.addEventListener("input", () => {
  updateDimensions("width");
});

elements.height.addEventListener("input", () => {
  updateDimensions("height");
});

elements.compress.addEventListener("click", compressImage);

elements.download.addEventListener("click", downloadImage);

elements.reset.addEventListener("click", resetEditor);

/* ========================================
   Initialize
======================================== */

updateQualityUI();
setMessage("画像を選択してください。");

// Release resources when leaving the page.
window.addEventListener("pagehide", () => {
  releaseSource();

  revokeURL(state.originalURL);
  revokeURL(state.outputURL);
});
