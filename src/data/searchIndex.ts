import blogPosts from "./blog.json";
import farceEpisodes from "./farce.json";
import characters from "./characters.json";

export type SearchItem = {
  title: string;
  description: string;
  category: string;
  url: string;
  keywords?: string;
};

// Markdownを検索用のプレーンテキストに変換
function stripMarkdown(content: string | string[]): string {
  const text = Array.isArray(content) ? content.join(" ") : (content ?? "");

  return (
    text
      // 画像・リンクは表示文字列だけ残す
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      // 見出し・引用・リストなどの記号を除去
      .replace(/^\s{0,3}#{1,6}\s+/gm, "")
      .replace(/^\s{0,3}>\s?/gm, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/^\s*\d+\.\s+/gm, "")
      // 太字・斜体・取り消し線・インラインコード
      .replace(/(\*\*|__)(.*?)\1/g, "$2")
      .replace(/(\*|_)(.*?)\1/g, "$2")
      .replace(/~~(.*?)~~/g, "$1")
      .replace(/`{1,3}([^`]+)`{1,3}/g, "$1")
      // HTMLタグを除去
      .replace(/<[^>]*>/g, " ")
      // 余分な空白・改行を整理
      .replace(/\s+/g, " ")
      .trim()
  );
}

const blogItems: SearchItem[] = blogPosts.map((post) => ({
  title: post.title,
  description: post.description,
  category: "ブログ",
  url: `/blog/${post.slug}`,
  keywords: stripMarkdown(post.content),
}));

const farceItems: SearchItem[] = farceEpisodes.map((episode) => ({
  title: episode.title,
  description: episode.description,
  category: "茶番",
  url: `/farce/${episode.slug}/`,
  keywords: [
    `第${episode.episode}話`,
    `EPISODE ${String(episode.episode).padStart(2, "0")}`,
    ...episode.keywords,
  ].join(" "),
}));

const characterItems: SearchItem[] = characters.map((character) => ({
  title: character.name,
  description: character.description,
  category: "キャラクター",
  url: "/characters/",
  keywords: [
    character.role,
    character.quote,
    ...character.details.map((detail) => `${detail.label} ${detail.value}`),
    ...(character.keywords ?? []),
  ].join(" "),
}));

export const searchItems: SearchItem[] = [
  ...blogItems,
  ...farceItems,
  ...characterItems,
];
