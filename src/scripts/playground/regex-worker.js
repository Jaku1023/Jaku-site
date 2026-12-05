/* ========================================
   Regex Worker
======================================== */

const MAX_MATCHES = 500;

self.addEventListener("message", (event) => {
  const { requestId, pattern, flags, text } = event.data;

  try {
    const regex = new RegExp(pattern, flags);

    const matches = [];

    const repeat = flags.includes("g") || flags.includes("y");

    let truncated = false;

    while (true) {
      const match = regex.exec(text);

      if (!match) {
        break;
      }

      matches.push({
        index: match.index,
        value: match[0],
        groups: match.slice(1),
        namedGroups: match.groups ? { ...match.groups } : null,
      });

      if (matches.length >= MAX_MATCHES) {
        truncated = true;
        break;
      }

      if (!repeat) {
        break;
      }

      // 0文字一致による無限ループを防止
      if (match[0] === "") {
        const lastIndex = regex.lastIndex;

        if (lastIndex >= text.length) {
          break;
        }

        const codePoint = text.codePointAt(lastIndex);

        regex.lastIndex += flags.includes("u") && codePoint > 0xffff ? 2 : 1;
      }
    }

    self.postMessage({
      requestId,
      matches,
      truncated,
      error: null,
    });
  } catch (error) {
    self.postMessage({
      requestId,
      matches: [],
      truncated: false,
      error: error.message,
    });
  }
});
