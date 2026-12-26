/**
 * Jaku Typing - Romaji Engine
 *
 * 主要IMEの一般的なローマ字入力パターンに対応する変換・判定エンジン
 *
 * 対応:
 * - 基本ローマ字入力
 * - 複数のヘボン式・訓令式表記
 * - 小書き文字 (x / l)
 * - 拗音・外来音
 * - 促音 (子音重複 / xtu / ltu)
 * - 撥音 (n / nn / n')
 * - ひらがな・カタカナ
 * - 入力途中の判定
 *
 * 注意:
 * IMEの個別設定や独自カスタマイズまで完全再現するものではありません。
 */

// ========================================
// 1. 基本ローマ字テーブル
// ========================================

const ROMAJI_TABLE = {
  あ: ["a"],
  い: ["i"],
  う: ["u", "wu", "whu"],
  え: ["e"],
  お: ["o"],

  か: ["ka", "ca"],
  き: ["ki"],
  く: ["ku", "cu", "qu"],
  け: ["ke"],
  こ: ["ko", "co"],

  さ: ["sa"],
  し: ["shi", "si", "ci"],
  す: ["su"],
  せ: ["se", "ce"],
  そ: ["so"],

  た: ["ta"],
  ち: ["chi", "ti"],
  つ: ["tsu", "tu"],
  て: ["te"],
  と: ["to"],

  な: ["na"],
  に: ["ni"],
  ぬ: ["nu"],
  ね: ["ne"],
  の: ["no"],

  は: ["ha"],
  ひ: ["hi"],
  ふ: ["fu", "hu"],
  へ: ["he"],
  ほ: ["ho"],

  ま: ["ma"],
  み: ["mi"],
  む: ["mu"],
  め: ["me"],
  も: ["mo"],

  や: ["ya"],
  ゆ: ["yu"],
  よ: ["yo"],

  ら: ["ra"],
  り: ["ri"],
  る: ["ru"],
  れ: ["re"],
  ろ: ["ro"],

  わ: ["wa"],
  を: ["wo", "o"],
  ん: ["nn", "n'"],

  が: ["ga"],
  ぎ: ["gi"],
  ぐ: ["gu"],
  げ: ["ge"],
  ご: ["go"],

  ざ: ["za"],
  じ: ["ji", "zi"],
  ず: ["zu"],
  ぜ: ["ze"],
  ぞ: ["zo"],

  だ: ["da"],
  ぢ: ["di", "ji"],
  づ: ["du", "zu"],
  で: ["de"],
  ど: ["do"],

  ば: ["ba"],
  び: ["bi"],
  ぶ: ["bu"],
  べ: ["be"],
  ぼ: ["bo"],

  ぱ: ["pa"],
  ぴ: ["pi"],
  ぷ: ["pu"],
  ぺ: ["pe"],
  ぽ: ["po"],

  ゔ: ["vu"],
};

// ========================================
// 2. 拗音・外来音テーブル
// ========================================

const COMBINED_TABLE = {
  きゃ: ["kya"],
  きゅ: ["kyu"],
  きょ: ["kyo"],

  しゃ: ["sha", "sya"],
  しゅ: ["shu", "syu"],
  しょ: ["sho", "syo"],

  ちゃ: ["cha", "tya", "cya"],
  ちゅ: ["chu", "tyu", "cyu"],
  ちょ: ["cho", "tyo", "cyo"],

  にゃ: ["nya"],
  にゅ: ["nyu"],
  にょ: ["nyo"],

  ひゃ: ["hya"],
  ひゅ: ["hyu"],
  ひょ: ["hyo"],

  みゃ: ["mya"],
  みゅ: ["myu"],
  みょ: ["myo"],

  りゃ: ["rya"],
  りゅ: ["ryu"],
  りょ: ["ryo"],

  ぎゃ: ["gya"],
  ぎゅ: ["gyu"],
  ぎょ: ["gyo"],

  じゃ: ["ja", "jya", "zya"],
  じゅ: ["ju", "jyu", "zyu"],
  じょ: ["jo", "jyo", "zyo"],

  ぢゃ: ["dya"],
  ぢゅ: ["dyu"],
  ぢょ: ["dyo"],

  びゃ: ["bya"],
  びゅ: ["byu"],
  びょ: ["byo"],

  ぴゃ: ["pya"],
  ぴゅ: ["pyu"],
  ぴょ: ["pyo"],

  うぁ: ["wha"],
  うぃ: ["wi", "whi"],
  うぇ: ["we", "whe"],
  うぉ: ["who"],

  くぁ: ["kwa", "qa"],
  くぃ: ["kwi", "qi"],
  くぇ: ["kwe", "qe"],
  くぉ: ["kwo", "qo"],

  ぐぁ: ["gwa"],
  ぐぃ: ["gwi"],
  ぐぇ: ["gwe"],
  ぐぉ: ["gwo"],

  すぃ: ["swi"],
  ずぃ: ["zwi"],

  つぁ: ["tsa"],
  つぃ: ["tsi"],
  つぇ: ["tse"],
  つぉ: ["tso"],

  てぃ: ["thi", "texi", "teli"],
  てゅ: ["thu", "tyu"],
  てゃ: ["tha"],
  てぇ: ["the"],
  てょ: ["tho"],

  でぃ: ["dhi", "dexi", "deli"],
  でゅ: ["dhu", "dyu"],
  でゃ: ["dha"],
  でぇ: ["dhe"],
  でょ: ["dho"],

  とぅ: ["twu", "tolu"],
  どぅ: ["dwu", "dolu"],

  ふぁ: ["fa", "fwa"],
  ふぃ: ["fi", "fwi"],
  ふぇ: ["fe", "fwe"],
  ふぉ: ["fo", "fwo"],
  ふゅ: ["fyu"],

  う゛ぁ: ["va"],
  う゛ぃ: ["vi"],
  う゛ぇ: ["ve"],
  う゛ぉ: ["vo"],

  ゔぁ: ["va"],
  ゔぃ: ["vi"],
  ゔぇ: ["ve"],
  ゔぉ: ["vo"],
  ゔゅ: ["vyu"],

  いぇ: ["ye"],

  きぇ: ["kye"],
  ぎぇ: ["gye"],

  しぇ: ["she", "sye"],
  じぇ: ["je", "jye", "zye"],
  ちぇ: ["che", "tye", "cye"],

  にぇ: ["nye"],
  ひぇ: ["hye"],
  みぇ: ["mye"],
  りぇ: ["rye"],

  ぴぇ: ["pye"],
  びぇ: ["bye"],
};

// ========================================
// 3. 小書き文字
// ========================================

const SMALL_KANA = {
  ぁ: ["xa", "la"],
  ぃ: ["xi", "li"],
  ぅ: ["xu", "lu"],
  ぇ: ["xe", "le"],
  ぉ: ["xo", "lo"],

  ゃ: ["xya", "lya"],
  ゅ: ["xyu", "lyu"],
  ょ: ["xyo", "lyo"],

  っ: ["xtu", "ltu", "xtsu", "ltsu"],

  ゎ: ["xwa", "lwa"],
  ゕ: ["xka", "lka"],
  ゖ: ["xke", "lke"],

  ゛: ["x゛"],
  ゜: ["x゜"],
};

// ========================================
// 4. 記号
// ========================================

const SYMBOL_TABLE = {
  "。": [".", "。"],
  "、": [",", "、"],
  "！": ["!", "!"],
  "？": ["?", "?"],
  ー: ["-", "-"],
  "・": ["/", "・"],
  "「": ["[", "「"],
  "」": ["]", "」"],
  "（": ["(", "（"],
  "）": [")", "）"],
  "　": [" ", "　"],
  " ": [" "],
};

// ========================================
// 5. 文字列の正規化
// ========================================

export function normalizeKana(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/[ァ-ヶ]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0x60),
    );
}

function unique(values) {
  return [...new Set(values)];
}

// ========================================
// 6. 次の文字の候補を取得
// ========================================

function getKanaOptions(kana) {
  return (
    COMBINED_TABLE[kana] ??
    ROMAJI_TABLE[kana] ??
    SMALL_KANA[kana] ??
    SYMBOL_TABLE[kana] ?? [kana]
  );
}

// ========================================
// 7. 文字列を入力単位に分割
// ========================================

function tokenizeKana(value) {
  const kana = normalizeKana(value);
  const tokens = [];

  for (let i = 0; i < kana.length; i++) {
    const current = kana[i];
    const next = kana[i + 1];

    // 拗音・外来音などの2文字セット
    const combined = current + (next ?? "");

    if (COMBINED_TABLE[combined]) {
      tokens.push({
        type: "normal",
        kana: combined,
        options: getKanaOptions(combined),
      });

      i++;
      continue;
    }

    // 撥音
    if (current === "ん") {
      tokens.push({
        type: "nasal",
        kana: current,
        nextKana: next ?? "",
      });

      continue;
    }

    // 促音
    if (current === "っ") {
      tokens.push({
        type: "small-tsu",
        kana: current,
      });

      continue;
    }

    tokens.push({
      type: "normal",
      kana: current,
      options: getKanaOptions(current),
    });
  }

  return tokens;
}

// ========================================
// 8. 撥音の入力候補
// ========================================

function getNasalOptions(nextKana) {
  const nextOptions = [];

  if (nextKana) {
    const combined = nextKana;

    nextOptions.push(...getKanaOptions(combined));
  }

  const firstChars = nextOptions.map((item) => item[0]);

  // 母音・y・nの前では n 単独を避ける
  const ambiguous = firstChars.some((char) =>
    ["a", "i", "u", "e", "o", "y", "n"].includes(char),
  );

  if (ambiguous) {
    return ["nn", "n'"];
  }

  return ["n", "nn", "n'"];
}

// ========================================
// 9. 促音の入力候補
// ========================================

function getSmallTsuOptions(nextToken) {
  const options = ["xtu", "ltu", "xtsu", "ltsu"];

  if (!nextToken) {
    return options;
  }

  let nextOptions = [];

  if (nextToken.type === "normal") {
    nextOptions = nextToken.options;
  } else if (nextToken.type === "nasal") {
    nextOptions = ["nn", "n'"];
  }

  for (const option of nextOptions) {
    const first = option[0];

    // 子音の重複による促音
    if (/^[bcdfghjklmpqrstvwxyz]$/i.test(first)) {
      options.push(first);
    }
  }

  return unique(options);
}

// ========================================
// 10. トークンを入力候補に変換
// ========================================

function getTokenOptions(tokens, index) {
  const token = tokens[index];

  if (token.type === "nasal") {
    return getNasalOptions(token.nextKana);
  }

  if (token.type === "small-tsu") {
    return getSmallTsuOptions(tokens[index + 1]);
  }

  return token.options;
}

// ========================================
// 11. 入力判定エンジン
// ========================================

export function createRomajiMatcher(value) {
  const kana = normalizeKana(value);
  const tokens = tokenizeKana(kana);

  /**
   * 入力文字列が正しい途中経過かを判定する。
   *
   * 全パターンを生成せず、
   * トークンと入力位置を使って探索する。
   */
  function match(inputValue) {
    const input = String(inputValue ?? "").toLowerCase();

    if (!/^[a-z0-9'.,!?()[\] /・ー]*$/i.test(input)) {
      return {
        isValid: false,
        isComplete: false,
        progress: 0,
      };
    }

    const memo = new Map();

    function search(tokenIndex, inputIndex) {
      const key = `${tokenIndex}:${inputIndex}`;

      if (memo.has(key)) {
        return memo.get(key);
      }

      // 全トークンを処理した
      if (tokenIndex >= tokens.length) {
        const result = {
          valid: inputIndex === input.length,
          complete: inputIndex === input.length,
          progress: inputIndex,
        };

        memo.set(key, result);
        return result;
      }

      const options = getTokenOptions(tokens, tokenIndex);

      let best = {
        valid: false,
        complete: false,
        progress: inputIndex,
      };

      for (const option of options) {
        const remaining = input.slice(inputIndex);

        // 入力途中の候補か確認
        if (option.startsWith(remaining)) {
          const result = {
            valid: true,
            complete: false,
            progress: input.length,
          };

          if (result.progress > best.progress) {
            best = result;
          }

          if (remaining === option) {
            const next = search(tokenIndex + 1, input.length);

            if (next.valid) {
              best = {
                valid: true,
                complete: next.complete,
                progress: next.progress,
              };
            }
          }

          continue;
        }

        // 候補が入力文字列の先頭と一致する場合
        if (remaining.startsWith(option)) {
          const next = search(tokenIndex + 1, inputIndex + option.length);

          if (next.valid) {
            best = {
              valid: true,
              complete: next.complete,
              progress: next.progress,
            };
          }
        }
      }

      memo.set(key, best);
      return best;
    }

    const result = search(0, 0);

    return {
      isValid: result.valid,
      isComplete: result.complete,
      progress: result.progress,
    };
  }

  return {
    kana,
    tokens,
    match,
  };
}

// ========================================
// 12. 複数のお題をまとめて判定
// ========================================

export function createTypingMatcher(kanaList) {
  const matchers = kanaList.map((kana) => createRomajiMatcher(kana));

  let currentIndex = 0;
  let currentInput = "";

  function input(char) {
    if (currentIndex >= matchers.length) {
      return {
        isComplete: true,
        isValid: false,
        index: currentIndex,
      };
    }

    currentInput += String(char).toLowerCase();

    const result = matchers[currentIndex].match(currentInput);

    if (!result.isValid) {
      currentInput = currentInput.slice(0, -1);

      return {
        isValid: false,
        isComplete: false,
        index: currentIndex,
        input: currentInput,
      };
    }

    if (result.isComplete) {
      currentIndex++;
      currentInput = "";
    }

    return {
      isValid: true,
      isComplete: currentIndex >= matchers.length,
      index: currentIndex,
      input: currentInput,
    };
  }

  function backspace() {
    if (currentInput.length > 0) {
      currentInput = currentInput.slice(0, -1);
      return;
    }

    if (currentIndex > 0) {
      currentIndex--;
      currentInput = "";
    }
  }

  function reset() {
    currentIndex = 0;
    currentInput = "";
  }

  return {
    input,
    backspace,
    reset,

    get index() {
      return currentIndex;
    },

    get currentInput() {
      return currentInput;
    },

    get isComplete() {
      return currentIndex >= matchers.length;
    },
  };
}

// ========================================
// 13. テスト用関数
// ========================================

export function testRomajiMatcher() {
  const tests = [
    ["あ", "a", true],
    ["し", "shi", true],
    ["し", "si", true],
    ["し", "ci", true],

    ["ち", "chi", true],
    ["ち", "ti", true],

    ["つ", "tsu", true],
    ["つ", "tu", true],

    ["ふ", "fu", true],
    ["ふ", "hu", true],

    ["じ", "ji", true],
    ["じ", "zi", true],

    ["う", "whu", true],

    ["きゃ", "kya", true],
    ["しゃ", "sha", true],
    ["しゃ", "sya", true],

    ["ちゃ", "cha", true],
    ["ちゃ", "tya", true],
    ["ちゃ", "cya", true],

    ["ゃ", "xya", true],
    ["ゃ", "lya", true],
    ["ゅ", "xyu", true],
    ["ゅ", "lyu", true],
    ["ょ", "xyo", true],
    ["ょ", "lyo", true],

    ["っか", "kka", true],
    ["っか", "xtuka", true],
    ["っか", "ltuka", true],

    ["んあ", "nna", true],
    ["んあ", "n'a", true],

    ["てぃ", "thi", true],
    ["ふぁ", "fa", true],
    ["ゔぁ", "va", true],

    ["か", "ki", false],
  ];

  const results = tests.map(([kana, input, expected]) => {
    const matcher = createRomajiMatcher(kana);
    const actual = matcher.match(input).isComplete;

    return {
      kana,
      input,
      expected,
      actual,
      passed: actual === expected,
    };
  });

  console.table(results);

  const passed = results.filter((item) => item.passed).length;

  console.log(`Romaji tests: ${passed}/${results.length} passed`);

  return results;
}
