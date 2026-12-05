/* ========================================
   Jaku Color Picker
======================================== */

const $ = (selector) => document.querySelector(selector);

const elements = {
  preview: $("#color-preview"),
  previewHex: $("#color-preview-hex"),
  headingHex: $("#color-hex-heading"),

  colorInput: $("#color-input"),
  hexInput: $("#hex-input"),
  applyHex: $("#apply-hex"),

  rgbR: $("#rgb-r"),
  rgbG: $("#rgb-g"),
  rgbB: $("#rgb-b"),
  applyRGB: $("#apply-rgb"),

  hslH: $("#hsl-h"),
  hslS: $("#hsl-s"),
  hslL: $("#hsl-l"),
  applyHSL: $("#apply-hsl"),

  saturationRange: $("#saturation-range"),
  lightnessRange: $("#lightness-range"),
  saturationValue: $("#saturation-value"),
  lightnessValue: $("#lightness-value"),

  random: $("#random-color"),

  copyHex: $("#copy-hex"),
  copyRGB: $("#copy-rgb"),
  copyHSL: $("#copy-hsl"),

  palette: $("#palette-list"),
  history: $("#history-list"),
  clearHistory: $("#clear-history"),

  message: $("#color-message"),
};

const STORAGE_KEY = "jaku-color-picker-history-v1";
const MAX_HISTORY = 12;

let currentColor = "#3B82F6";
let colorHistory = [];

/* ========================================
   Utilities
======================================== */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setMessage(message) {
  elements.message.textContent = message;
}

function normalizeHex(value) {
  let hex = value.trim().replace(/^#/, "");

  if (/^[0-9a-f]{3}$/i.test(hex)) {
    hex = hex
      .split("")
      .map((character) => character + character)
      .join("");
  }

  if (!/^[0-9a-f]{6}$/i.test(hex)) {
    return null;
  }

  return `#${hex.toUpperCase()}`;
}

/* ========================================
   HEX -> RGB
======================================== */

function hexToRGB(hex) {
  const normalized = normalizeHex(hex);

  if (!normalized) return null;

  const value = normalized.slice(1);

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

/* ========================================
   RGB -> HEX
======================================== */

function rgbToHex(r, g, b) {
  const toHex = (value) => Math.round(value).toString(16).padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/* ========================================
   RGB -> HSL
======================================== */

function rgbToHSL({ r, g, b }) {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const delta = max - min;

    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case r:
        h = (g - b) / delta + (g < b ? 6 : 0);
        break;

      case g:
        h = (b - r) / delta + 2;
        break;

      default:
        h = (r - g) / delta + 4;
        break;
    }

    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/* ========================================
   HSL -> RGB
======================================== */

function hslToRGB(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = clamp(s, 0, 100) / 100;
  l = clamp(l, 0, 100) / 100;

  h /= 360;

  let r;
  let g;
  let b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hueToRGB = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;

      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;

      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;

    const p = 2 * l - q;

    r = hueToRGB(p, q, h + 1 / 3);
    g = hueToRGB(p, q, h);
    b = hueToRGB(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

/* ========================================
   HSL -> HEX
======================================== */

function hslToHex(h, s, l) {
  const rgb = hslToRGB(h, s, l);

  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

/* ========================================
   Color Formatting
======================================== */

function getRGBString(color) {
  const { r, g, b } = hexToRGB(color);

  return `rgb(${r}, ${g}, ${b})`;
}

function getHSLString(color) {
  const { h, s, l } = rgbToHSL(hexToRGB(color));

  return `hsl(${h}, ${s}%, ${l}%)`;
}

function getContrastColor(hex) {
  const { r, g, b } = hexToRGB(hex);

  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness >= 150 ? "#172033" : "#FFFFFF";
}

/* ========================================
   Update Color
======================================== */

function setColor(value, options = {}) {
  const { record = false } = options;
  const normalized = normalizeHex(value);

  if (!normalized) {
    setMessage("正しいカラーコードを入力してください。");
    return false;
  }

  currentColor = normalized;

  updateDisplay();

  if (record) {
    addHistory(currentColor);
  }

  setMessage(`${currentColor} を選択しました。`);

  return true;
}

/* ========================================
   Update Display
======================================== */

function updateDisplay() {
  const rgb = hexToRGB(currentColor);
  const hsl = rgbToHSL(rgb);
  const contrast = getContrastColor(currentColor);

  elements.colorInput.value = currentColor.toLowerCase();

  elements.hexInput.value = currentColor;
  elements.headingHex.textContent = currentColor;
  elements.previewHex.textContent = currentColor;

  elements.preview.style.backgroundColor = currentColor;
  elements.preview.style.color = contrast;

  elements.rgbR.value = rgb.r;
  elements.rgbG.value = rgb.g;
  elements.rgbB.value = rgb.b;

  elements.hslH.value = hsl.h;
  elements.hslS.value = hsl.s;
  elements.hslL.value = hsl.l;

  elements.saturationRange.value = hsl.s;
  elements.lightnessRange.value = hsl.l;

  elements.saturationValue.textContent = `${hsl.s}%`;
  elements.lightnessValue.textContent = `${hsl.l}%`;

  renderPalette();
}

/* ========================================
   Apply HEX
======================================== */

function applyHEX() {
  const success = setColor(elements.hexInput.value, {
    record: true,
  });

  if (!success) {
    elements.hexInput.focus();
  }
}

/* ========================================
   Apply RGB
======================================== */

function applyRGB() {
  const values = [
    elements.rgbR.value,
    elements.rgbG.value,
    elements.rgbB.value,
  ];

  if (values.some((value) => value.trim() === "")) {
    setMessage("RGBの各値を入力してください。");
    return;
  }

  const [r, g, b] = values.map(Number);

  const valid = [r, g, b].every(
    (value) => Number.isInteger(value) && value >= 0 && value <= 255,
  );

  if (!valid) {
    setMessage("RGB値は整数で0〜255の範囲にしてください。");
    return;
  }

  setColor(rgbToHex(r, g, b), {
    record: true,
  });
}

/* ========================================
   Apply HSL
======================================== */

function applyHSL() {
  const values = [
    elements.hslH.value,
    elements.hslS.value,
    elements.hslL.value,
  ];

  if (values.some((value) => value.trim() === "")) {
    setMessage("HSLの各値を入力してください。");
    return;
  }

  const [h, s, l] = values.map(Number);

  const valid =
    Number.isInteger(h) &&
    Number.isInteger(s) &&
    Number.isInteger(l) &&
    h >= 0 &&
    h <= 360 &&
    s >= 0 &&
    s <= 100 &&
    l >= 0 &&
    l <= 100;

  if (!valid) {
    setMessage("Hは0〜360、SとLは0〜100の整数で指定してください。");
    return;
  }

  setColor(hslToHex(h, s, l), {
    record: true,
  });
}

/* ========================================
   Adjust Saturation / Lightness
======================================== */

function adjustColor() {
  const currentHSL = rgbToHSL(hexToRGB(currentColor));

  const saturation = Number(elements.saturationRange.value);
  const lightness = Number(elements.lightnessRange.value);

  elements.saturationValue.textContent = `${saturation}%`;
  elements.lightnessValue.textContent = `${lightness}%`;

  setColor(hslToHex(currentHSL.h, saturation, lightness));
}

/* ========================================
   Random Color
======================================== */

function generateRandomColor() {
  const random = Math.floor(Math.random() * 0x1000000);

  const hex = `#${random.toString(16).padStart(6, "0")}`;

  setColor(hex, {
    record: true,
  });
}

/* ========================================
   Palette
======================================== */

function renderPalette() {
  const { h, s, l } = rgbToHSL(hexToRGB(currentColor));

  const palette = [
    {
      name: "Base",
      color: currentColor,
    },
    {
      name: "Lighter",
      color: hslToHex(h, s, clamp(l + 20, 0, 100)),
    },
    {
      name: "Darker",
      color: hslToHex(h, s, clamp(l - 20, 0, 100)),
    },
    {
      name: "Analogous",
      color: hslToHex(h - 30, s, l),
    },
    {
      name: "Complementary",
      color: hslToHex(h + 180, s, l),
    },
    {
      name: "Triadic",
      color: hslToHex(h + 120, s, l),
    },
  ];

  elements.palette.replaceChildren();

  for (const item of palette) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "color-palette-item";
    button.setAttribute("aria-label", `${item.name}: ${item.color}`);

    const swatch = document.createElement("span");
    swatch.className = "color-palette-swatch";
    swatch.style.backgroundColor = item.color;

    const name = document.createElement("span");
    name.className = "color-palette-name";
    name.textContent = item.name;

    const hex = document.createElement("strong");
    hex.className = "color-palette-hex";
    hex.textContent = item.color;

    button.append(swatch, name, hex);

    button.addEventListener("click", () => {
      setColor(item.color, {
        record: true,
      });
    });

    elements.palette.appendChild(button);
  }
}

/* ========================================
   History Storage
======================================== */

function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return;

    colorHistory = parsed
      .filter((item) => typeof item === "string")
      .map(normalizeHex)
      .filter(Boolean)
      .filter((item, index, array) => array.indexOf(item) === index)
      .slice(0, MAX_HISTORY);
  } catch (error) {
    console.error("カラー履歴の読み込みに失敗:", error);
    colorHistory = [];
  }

  renderHistory();
}

/* ========================================
   Add History
======================================== */

function addHistory(color) {
  colorHistory = [
    color,
    ...colorHistory.filter((item) => item !== color),
  ].slice(0, MAX_HISTORY);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(colorHistory));
  } catch (error) {
    console.error("カラー履歴の保存に失敗:", error);
  }

  renderHistory();
}

/* ========================================
   Render History
======================================== */

function renderHistory() {
  elements.history.replaceChildren();

  if (colorHistory.length === 0) {
    const empty = document.createElement("p");

    empty.className = "color-empty-message";
    empty.textContent = "まだ色の履歴はありません。";

    elements.history.appendChild(empty);
    return;
  }

  for (const color of colorHistory) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "color-history-item";
    button.setAttribute("aria-label", `${color} を選択`);
    button.title = color;

    const swatch = document.createElement("span");
    swatch.className = "color-history-swatch";
    swatch.style.backgroundColor = color;

    const text = document.createElement("span");
    text.textContent = color;

    button.append(swatch, text);

    button.addEventListener("click", () => {
      setColor(color, {
        record: true,
      });
    });

    elements.history.appendChild(button);
  }
}

/* ========================================
   Clear History
======================================== */

function clearHistory() {
  if (colorHistory.length === 0) {
    setMessage("消去する履歴がありません。");
    return;
  }

  const confirmed = confirm("カラー履歴をすべて消去しますか？");

  if (!confirmed) return;

  colorHistory = [];

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("履歴の消去に失敗:", error);
  }

  renderHistory();

  setMessage("カラー履歴を消去しました。");
}

/* ========================================
   Copy
======================================== */

async function copyText(value, label) {
  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error("Clipboard APIを利用できません。");
    }

    await navigator.clipboard.writeText(value);

    setMessage(`${label}をコピーしました。`);
  } catch (error) {
    console.error("コピーに失敗:", error);
    setMessage("コピーできませんでした。HTTPS環境でお試しください。");
  }
}

/* ========================================
   Event Listeners
======================================== */

elements.colorInput.addEventListener("input", () => {
  setColor(elements.colorInput.value);
});

elements.colorInput.addEventListener("change", () => {
  addHistory(currentColor);
});

elements.applyHex.addEventListener("click", applyHEX);

elements.hexInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    applyHEX();
  }
});

elements.applyRGB.addEventListener("click", applyRGB);
elements.applyHSL.addEventListener("click", applyHSL);

elements.random.addEventListener("click", generateRandomColor);

elements.saturationRange.addEventListener("input", adjustColor);
elements.lightnessRange.addEventListener("input", adjustColor);

elements.saturationRange.addEventListener("change", () => {
  addHistory(currentColor);
});

elements.lightnessRange.addEventListener("change", () => {
  addHistory(currentColor);
});

elements.copyHex.addEventListener("click", () => {
  copyText(currentColor, "HEX");
});

elements.copyRGB.addEventListener("click", () => {
  copyText(getRGBString(currentColor), "RGB");
});

elements.copyHSL.addEventListener("click", () => {
  copyText(getHSLString(currentColor), "HSL");
});

elements.clearHistory.addEventListener("click", clearHistory);

/* ========================================
   Initialize
======================================== */

loadHistory();
setColor(currentColor);

setMessage("カラーピッカーを準備しました。");
