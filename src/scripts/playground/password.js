const $ = (selector) => document.querySelector(selector);

// ========================================
// DOM Elements
// ========================================

const elements = {
  output: $("#password-output"),
  copy: $("#password-copy"),
  length: $("#password-length"),
  lengthValue: $("#password-length-value"),
  lowercase: $("#lowercase"),
  uppercase: $("#uppercase"),
  numbers: $("#numbers"),
  symbols: $("#symbols"),
  excludeDuplicate: $("#exc-duplicate"),
  spaces: $("#spaces"),
  strengthText: $("#password-strength-text"),
  strengthBar: $("#password-strength-bar"),
  generate: $("#password-generate"),
  error: $("#password-error"),
  history: $("#password-history"),
  historyClear: $("#password-history-clear"),
};

// ========================================
// Character Sets
// ========================================

const characters = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!#$%&()*+-./:;=?@[]^_{|}~",
};

// 生成履歴はメモリ上だけで管理する
// ページを閉じると履歴は消える
let passwordHistory = [];

const MAX_HISTORY = 10;

// ========================================
// Cryptographically Secure Random
// ========================================

function randomInt(max) {
  if (!Number.isSafeInteger(max) || max <= 0) {
    throw new Error("乱数の範囲が正しくありません。");
  }

  if (!window.crypto?.getRandomValues) {
    throw new Error("安全な乱数を利用できません。HTTPS環境でお試しください。");
  }

  // 剰余による偏りを避けるための上限
  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;

  const randomValues = new Uint32Array(1);

  let value;

  do {
    crypto.getRandomValues(randomValues);
    value = randomValues[0];
  } while (value >= limit);

  return value % max;
}

// 配列を暗号学的に安全な乱数でシャッフルする
function secureShuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// ========================================
// Selected Character Sets
// ========================================

function getSelectedGroups() {
  const groups = [];

  if (elements.lowercase.checked) {
    groups.push(characters.lowercase);
  }

  if (elements.uppercase.checked) {
    groups.push(characters.uppercase);
  }

  if (elements.numbers.checked) {
    groups.push(characters.numbers);
  }

  if (elements.symbols.checked) {
    groups.push(characters.symbols);
  }

  return groups;
}

// ========================================
// Password Generation
// ========================================

function generatePassword() {
  try {
    elements.error.hidden = true;

    const length = Number(elements.length.value);
    const groups = getSelectedGroups();
    const excludeDuplicate = elements.excludeDuplicate.checked;
    const includeSpaces = elements.spaces.checked;

    // 文字種が選択されているか確認
    if (groups.length === 0) {
      throw new Error("文字の種類を1つ以上選択してください。");
    }

    // 選択された文字をまとめる
    let pool = [...groups.join("")];

    if (includeSpaces) {
      pool.push(" ");
    }

    // 重複を除外する場合
    if (excludeDuplicate) {
      pool = [...new Set(pool)];
    }

    // 重複を除外する場合の生成可能数を確認
    if (excludeDuplicate && length > pool.length) {
      throw new Error(`現在の設定では最大${pool.length}文字まで生成できます。`);
    }

    // 選択した各文字種から最低1文字ずつ取得
    let result = [];

    groups.forEach((group) => {
      const groupCharacters = [...group];

      const selected = groupCharacters[randomInt(groupCharacters.length)];

      result.push(selected);
    });

    // 文字数が足りない場合は残りをランダムに追加
    while (result.length < length) {
      let availablePool = pool;

      if (excludeDuplicate) {
        availablePool = pool.filter((character) => !result.includes(character));
      }

      if (availablePool.length === 0) {
        throw new Error("指定された条件で生成できません。");
      }

      const selected = availablePool[randomInt(availablePool.length)];

      result.push(selected);
    }

    // 順番をシャッフル
    result = secureShuffle(result);

    const password = result.join("");

    elements.output.value = password;

    // 強度を更新
    updateStrength(password);

    // 履歴に追加
    addHistory(password);
  } catch (error) {
    elements.output.value = "";
    updateStrength("");

    elements.error.textContent = error.message;
    elements.error.hidden = false;

    console.error("パスワード生成エラー:", error);
  }
}

// ========================================
// Password Strength
// ========================================

function updateStrength(password) {
  let score = 0;

  if (password.length === 0) {
    elements.strengthText.textContent = "未生成";
    elements.strengthBar.style.width = "0%";
    elements.strengthBar.style.background = "transparent";
    return;
  }

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;

  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9 ]/.test(password)) score++;

  if (score <= 2) {
    elements.strengthText.textContent = "弱い";
    elements.strengthBar.style.width = "25%";
    elements.strengthBar.style.background = "#e64a4a";
  } else if (score <= 4) {
    elements.strengthText.textContent = "普通";
    elements.strengthBar.style.width = "50%";
    elements.strengthBar.style.background = "#e6a23c";
  } else if (score <= 5) {
    elements.strengthText.textContent = "強い";
    elements.strengthBar.style.width = "75%";
    elements.strengthBar.style.background = "#43a047";
  } else {
    elements.strengthText.textContent = "非常に強い";
    elements.strengthBar.style.width = "100%";
    elements.strengthBar.style.background = "#1687d9";
  }
}

// ========================================
// Slider
// ========================================

function updateLength() {
  elements.lengthValue.textContent = elements.length.value;
}

// ========================================
// Clipboard
// ========================================

async function copyPassword(password) {
  if (!password) {
    elements.error.textContent = "コピーするパスワードがありません。";
    elements.error.hidden = false;
    return;
  }

  try {
    await navigator.clipboard.writeText(password);

    return true;
  } catch (error) {
    console.error("コピーに失敗しました:", error);

    elements.error.textContent =
      "コピーできませんでした。ブラウザの権限を確認してください。";

    elements.error.hidden = false;

    return false;
  }
}

elements.copy.addEventListener("click", async () => {
  const success = await copyPassword(elements.output.value);

  if (!success) return;

  const originalText = elements.copy.textContent;

  elements.copy.textContent = "コピー済み";

  setTimeout(() => {
    elements.copy.textContent = originalText;
  }, 1500);
});

// ========================================
// History
// ========================================

function addHistory(password) {
  passwordHistory.unshift(password);

  passwordHistory = passwordHistory.slice(0, MAX_HISTORY);

  renderHistory();
}

function renderHistory() {
  elements.history.replaceChildren();

  if (passwordHistory.length === 0) {
    const empty = document.createElement("p");

    empty.className = "password-history-empty";
    empty.textContent = "まだ生成履歴はありません。";

    elements.history.appendChild(empty);
    return;
  }

  passwordHistory.forEach((password, index) => {
    const item = document.createElement("div");
    item.className = "password-history-item";

    const value = document.createElement("span");
    value.className = "password-history-value";
    value.textContent = password;

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "password-history-copy";
    copyButton.textContent = "コピー";
    copyButton.dataset.index = String(index);

    item.append(value, copyButton);
    elements.history.appendChild(item);
  });
}

// 履歴からコピー
elements.history.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-index]");

  if (!button) return;

  const index = Number(button.dataset.index);
  const password = passwordHistory[index];

  if (!password) return;

  const success = await copyPassword(password);

  if (!success) return;

  const originalText = button.textContent;

  button.textContent = "コピー済み";

  setTimeout(() => {
    button.textContent = originalText;
  }, 1500);
});

// 履歴を消去
elements.historyClear.addEventListener("click", () => {
  if (passwordHistory.length === 0) return;

  const confirmed = confirm("生成履歴をすべて消去しますか？");

  if (!confirmed) return;

  passwordHistory = [];
  renderHistory();
});

// ========================================
// Event Listeners
// ========================================

elements.length.addEventListener("input", () => {
  updateLength();
  generatePassword();
});

elements.generate.addEventListener("click", generatePassword);

[
  elements.lowercase,
  elements.uppercase,
  elements.numbers,
  elements.symbols,
  elements.excludeDuplicate,
  elements.spaces,
].forEach((checkbox) => {
  checkbox.addEventListener("change", generatePassword);
});

// ========================================
// Initialization
// ========================================

updateLength();
renderHistory();
generatePassword();
