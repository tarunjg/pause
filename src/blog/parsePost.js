import { DEFAULT_POST_AUTHOR } from "../repository.js";

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/;
const FIELD = /^([a-z_]+):\s*(.*)$/;

export function parsePost(source) {
  const match = FRONTMATTER.exec(String(source).replace(/\r\n/g, "\n"));
  if (!match) throw new Error("Post is missing frontmatter");

  const meta = {};
  for (const line of match[1].split("\n")) {
    const field = FIELD.exec(line);
    if (!field) throw new Error(`Bad frontmatter line: ${line}`);
    meta[field[1]] = field[2];
  }

  const body = match[2].replace(/\n$/, "");
  const blocks = body.split(/\n\n+/);
  const firstParagraph = blocks.find((block) => (
    block && !block.startsWith("[[YOUTUBE_EMBED:") && block !== "[[SUBSCRIBE_BUTTON]]"
  )) || "";

  return {
    title: meta.title,
    date: meta.date,
    author: String(meta.author ?? "").trim() || DEFAULT_POST_AUTHOR,
    slug: meta.slug,
    postNumber: Number(meta.post_number),
    body,
    blocks,
    firstParagraph,
  };
}

const LINK = /\[([^\]]+)\]\((https?:[^)\s]+)\)/g;

export function splitInline(text) {
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > last) parts.push({ type: "text", value: text.slice(last, match.index) });
    parts.push({ type: "link", value: match[1], href: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}
