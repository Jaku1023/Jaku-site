// ========================================
// Jaku Christmas Settings
// ========================================

const root = document.documentElement;

const snowContainer = document.querySelector("#christmas-snow");
const snowToggle = document.querySelector("#christmas-snow-toggle");
const lightsToggle = document.querySelector("#christmas-lights-toggle");

const STORAGE_KEY = "jaku-christmas-settings";

// 初期設定
const defaultSettings = {
  snow: true,
  lights: "gold",
};

// 設定を読み込む
function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return { ...defaultSettings };
    }

    const parsed = JSON.parse(saved);

    return {
      snow:
        typeof parsed.snow === "boolean" ? parsed.snow : defaultSettings.snow,

      lights: ["gold", "colorful", "off"].includes(parsed.lights)
        ? parsed.lights
        : defaultSettings.lights,
    };
  } catch (error) {
    console.warn("Christmas settings could not be loaded:", error);
    return { ...defaultSettings };
  }
}

let settings = loadSettings();

// 設定を保存する
function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.warn("Christmas settings could not be saved:", error);
  }
}

// ========================================
// Snowfall
// ========================================

function createSnow() {
  if (!snowContainer) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reduceMotion) return;

  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const snowCount = isMobile ? 15 : 42;

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < snowCount; i++) {
    const snowflake = document.createElement("span");

    snowflake.className = "christmas-snowflake";

    snowflake.style.setProperty("--snow-left", `${Math.random() * 100}%`);

    snowflake.style.setProperty("--snow-size", `${2 + Math.random() * 4}px`);

    snowflake.style.setProperty(
      "--snow-duration",
      `${10 + Math.random() * 12}s`,
    );

    snowflake.style.setProperty("--snow-delay", `${-Math.random() * 20}s`);

    snowflake.style.setProperty(
      "--snow-opacity",
      `${0.25 + Math.random() * 0.55}`,
    );

    snowflake.style.setProperty(
      "--snow-drift",
      `${-40 + Math.random() * 80}px`,
    );

    fragment.appendChild(snowflake);
  }

  snowContainer.appendChild(fragment);
}

// ========================================
// Apply Settings
// ========================================

function applySnow() {
  root.classList.toggle("christmas-snow-off", !settings.snow);

  if (snowToggle) {
    snowToggle.setAttribute("aria-pressed", String(settings.snow));

    snowToggle.setAttribute(
      "aria-label",
      settings.snow ? "雪を停止する" : "雪を降らせる",
    );

    snowToggle.title = settings.snow ? "雪：ON" : "雪：OFF";
  }
}

function applyLights() {
  root.classList.toggle("christmas-lights-off", settings.lights === "off");

  root.classList.toggle(
    "christmas-lights-colorful",
    settings.lights === "colorful",
  );

  if (lightsToggle) {
    const labels = {
      gold: "イルミネーションをカラフルにする",
      colorful: "イルミネーションを消灯する",
      off: "イルミネーションを点灯する",
    };

    lightsToggle.setAttribute("aria-label", labels[settings.lights]);

    lightsToggle.setAttribute(
      "aria-pressed",
      String(settings.lights !== "off"),
    );

    lightsToggle.title = {
      gold: "電飾：ゴールド",
      colorful: "電飾：カラフル",
      off: "電飾：OFF",
    }[settings.lights];
  }
}

// ========================================
// Event Listeners
// ========================================

// 雪のON/OFF
snowToggle?.addEventListener("click", () => {
  settings.snow = !settings.snow;

  applySnow();
  saveSettings();
});

// 電飾の切り替え
lightsToggle?.addEventListener("click", () => {
  const modes = ["gold", "colorful", "off"];

  const currentIndex = modes.indexOf(settings.lights);
  settings.lights = modes[(currentIndex + 1) % modes.length];

  applyLights();
  saveSettings();
});

// ========================================
// Initialization
// ========================================

createSnow();

applySnow();
applyLights();
