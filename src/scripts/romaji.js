/**
 * Jaku Typing - Romaji Engine
 *
 * 複数のローマ字入力方式に対応する判定エンジン
 * - 通常のローマ字入力
 * - x / l による小書き文字
 * - 拗音
 * - 促音
 * - 撥音
 * - 外来音
 * - 入力途中の判定
 */

const ROMAJI_TABLE = {
  あ: ["a"],
  い: ["i"],
  う: ["u", "wu", "whu"],
  え: ["e"],
  お: ["o"],

  か: ["ka"],
  き: ["ki"],
  く: ["ku"],
  け: ["ke"],
  こ: ["ko"],

  さ: ["sa"],
  し: ["shi", "si", "ci"],
  す: ["su"],
  せ: ["se"],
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
  を: ["wo"],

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
  ぢ: ["di"],
  づ: ["du"],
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

  ぁ: ["xa", "la"],
  ぃ: ["xi", "li"],
  ぅ: ["xu", "lu"],
  ぇ: ["xe", "le"],
  ぉ: ["xo", "lo"],

  ゃ: ["xya", "lya"],
  ゅ: ["xyu", "lyu"],
  ょ: ["xyo", "lyo"],

  ゎ: ["xwa", "lwa"],

  ゔ: ["vu"],
  ゕ: ["xka", "lka"],
  ゖ: ["xke", "lke"],
};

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

  びゃ: ["bya"],
  びゅ: ["byu"],
  びょ: ["byo"],

  ぴゃ: ["pya"],
  ぴゅ: ["pyu"],
  ぴょ: ["pyo"],

  うぃ: ["wi", "whi"],
  うぇ: ["we", "whe"],
  うぉ: ["who"],

  ふぁ: ["fa", "fwa"],
  ふぃ: ["fi", "fyi", "fwi"],
  ふぇ: ["fe", "fye", "fwe"],
  ふぉ: ["fo", "fwo"],

  てぃ: ["thi", "texi", "teli"],
  でぃ: ["dhi", "dexi", "deli"],

  とぅ: ["twu", "tolu", "toxu"],
  どぅ: ["dwu", "dolu", "doxu"],

  しぇ: ["she", "sye"],
  じぇ: ["je", "jye", "zye"],

  ちぇ: ["che", "tye", "cye"],

  つぁ: ["tsa"],
  つぃ: ["tsi"],
  つぇ: ["tse"],
  つぉ: ["tso"],

  くぁ: ["qa", "kwa"],
  くぃ: ["qi", "kwi"],
  くぇ: ["qe", "kwe"],
  くぉ: ["qo", "kwo"],

  ぐぁ: ["gwa"],
  ぐぃ: ["gwi"],
  ぐぇ: ["gwe"],
  ぐぉ: ["gwo"],

  ゔぁ: ["va"],
  ゔぃ: ["vi"],
  ゔぇ: ["ve"],
  ゔぉ: ["vo"],

  ゔゃ: ["vya"],
  ゔゅ: ["vyu"],
  ゔょ: ["vyo"],
};

const SMALL_KANA = {
  ぁ: ["xa", "la"],
  ぃ: ["xi", "li"],
  ぅ: ["xu", "lu"],
  ぇ: ["xe", "le"],
  ぉ: ["xo", "lo"],
  ゃ: ["xya", "lya"],
  ゅ: ["xyu", "lyu"],
  ょ: ["xyo", "lyo"],
  ゎ: ["xwa", "lwa"],
};

const PUNCTUATION = {
  "。": ["."],
  "、": [","],
  "！": ["!"],
  "？": ["?"],
  ー: ["-"],
};

const CONSONANTS = "bcdfghjklmpqrstvwxyz";
const VOWELS = "aiueo";

/**
 * 文字列を正規化する
 */
function normalizeKana(text) {
  return text
    .normalize("NFKC")
    .replace(/[\u30a1-\u30f6]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0x60),
    )
    .replace(/　/g, " ");
}

/**
 * 撥音「ん」の入力候補
 */
function getNOptions(nextKana) {
  const options = ["nn", "n'"];

  if (nextKana && !/[あいうえおやゆよなにぬねの]/.test(nextKana)) {
    options.push("n");
  }

  return options;
}

/**
 * お題を複数のローマ字候補に変換する
 */
function buildPatterns(kana) {
  const chars = [...normalizeKana(kana)];
  const results = new Set();

  function search(index, current) {
    if (index >= chars.length) {
      results.add(current);
      return;
    }

    const char = chars[index];
    const next = chars[index + 1] ?? "";
    const combined = char + next;

    // 空白
    if (char === " ") {
      search(index + 1, current + " ");
      return;
    }

    // 句読点
    if (PUNCTUATION[char]) {
      for (const option of PUNCTUATION[char]) {
        search(index + 1, current + option);
      }
      return;
    }

    // 促音「っ」
    if (char === "っ") {
      // 次の文字が拗音の場合も考慮
      const nextOptions = getKanaOptions(chars, index + 1);

      for (const option of nextOptions) {
        const first = option[0];

        if (first && CONSONANTS.includes(first) && first !== "n") {
          search(index + 1, current + first);
        }
      }

      // xtu / ltu / xtsu / ltsu
      for (const option of ["xtu", "ltu", "xtsu", "ltsu"]) {
        search(index + 1, current + option);
      }

      return;
    }

    // 撥音「ん」
    if (char === "ん") {
      for (const option of getNOptions(next)) {
        search(index + 1, current + option);
      }
      return;
    }

    // 拗音・外来音
    if (COMBINED_TABLE[combined]) {
      for (const option of COMBINED_TABLE[combined]) {
        search(index + 2, current + option);
      }

      // 小書き文字を x / l で独立入力
      if (SMALL_KANA[next]) {
        const baseOptions = ROMAJI_TABLE[char] ?? [];

        for (const base of baseOptions) {
          for (const small of SMALL_KANA[next]) {
            search(index + 2, current + base + small);
          }
        }
      }

      return;
    }

    // 通常の文字
    if (ROMAJI_TABLE[char]) {
      for (const option of ROMAJI_TABLE[char]) {
        search(index + 1, current + option);
      }
      return;
    }

    // 対応表にない文字はそのまま扱う
    search(index + 1, current + char);
  }

  search(0, "");

  return [...results];
}

/**
 * 次のかなの入力候補を取得
 */
function getKanaOptions(chars, index) {
  const char = chars[index];

  if (!char) return [];

  const next = chars[index + 1] ?? "";
  const combined = char + next;

  if (COMBINED_TABLE[combined]) {
    return COMBINED_TABLE[combined];
  }

  return ROMAJI_TABLE[char] ?? [];
}

/**
 * ローマ字判定エンジンを作成
 *
 * @param {string} kana 判定対象のひらがな
 */
export function createRomajiMatcher(kana) {
  if (typeof kana !== "string" || !kana.length) {
    throw new Error("お題には文字列を指定してください。");
  }

  const normalizedKana = normalizeKana(kana);
  const patterns = buildPatterns(normalizedKana);

  /**
   * 入力を判定
   */
  function match(input) {
    const normalizedInput = input.toLowerCase();

    const validPatterns = patterns.filter((pattern) =>
      pattern.startsWith(normalizedInput),
    );

    const completedPatterns = patterns.filter(
      (pattern) => pattern === normalizedInput,
    );

    return {
      input: normalizedInput,
      isValid: validPatterns.length > 0,
      isComplete: completedPatterns.length > 0,
      remainingPatterns: validPatterns,
    };
  }

  return {
    kana: normalizedKana,
    patterns,
    match,
  };
}

/**
 * 複数のお題を順番に判定するための補助関数
 */
export function createTypingMatcher(kanaList) {
  if (!Array.isArray(kanaList)) {
    throw new Error("お題は配列で指定してください。");
  }

  const matchers = kanaList.map((kana) => createRomajiMatcher(kana));

  let currentIndex = 0;
  let currentInput = "";

  function getCurrent() {
    return matchers[currentIndex] ?? null;
  }

  function input(character) {
    const matcher = getCurrent();

    if (!matcher) {
      return {
        isComplete: true,
        isValid: false,
        currentIndex,
      };
    }

    const nextInput = currentInput + character;
    const result = matcher.match(nextInput);

    if (!result.isValid) {
      return {
        isValid: false,
        isComplete: false,
        currentIndex,
        input: currentInput,
      };
    }

    currentInput = nextInput;

    if (result.isComplete) {
      currentIndex++;
      currentInput = "";

      return {
        isValid: true,
        isComplete: true,
        currentIndex,
      };
    }

    return {
      isValid: true,
      isComplete: false,
      currentIndex,
      input: currentInput,
    };
  }

  function reset() {
    currentIndex = 0;
    currentInput = "";
  }

  return {
    input,
    reset,
    getCurrent,
    get currentIndex() {
      return currentIndex;
    },
  };
}
