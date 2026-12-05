import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

// Markdownの基本設定
marked.setOptions({
  gfm: true,
  breaks: false,
});

// MarkdownをHTMLに変換し、安全なHTMLだけを残す
export function renderMarkdown(content) {
  if (typeof content !== "string") {
    return "";
  }

  const html = marked.parse(content, {
    async: false,
  });

  return sanitizeHtml(html, {
    allowedTags: [
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "br",
      "hr",
      "strong",
      "b",
      "em",
      "i",
      "del",
      "blockquote",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "pre",
      "code",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "sup",
      "sub",
    ],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "title", "width", "height"],
      code: ["class"],
      th: ["align"],
      td: ["align"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
  });
}
