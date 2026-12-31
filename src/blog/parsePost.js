import { DEFAULT_POST_AUTHOR } from "../repository.js";

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n+([\s\S]*)$/;
const FIELD = /^([a-z_]+):\s*(.*)$/;
const IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

export function parsePost(source, fallbackSlug = "") {
  const match = FRONTMATTER.exec(String(source).replace(/\r\n/g, "\n"));
  if (!match) throw new Error("Post is missing frontmatter");

  const meta = {};
  for (const line of match[1].split("\n")) {
    if (!line.trim()) continue;
    const field = FIELD.exec(line);
    if (!field) throw new Error(`Bad frontmatter line: ${line}`);
    meta[field[1]] = field[2].replace(/^["']|["']$/g, "");
  }

  const body = match[2].replace(/\n$/, "");
  const blocks = splitBlocks(body);
  const firstParagraph = blocks.find((block) => (
    block
    && !block.startsWith("[[YOUTUBE_EMBED:")
    && !block.startsWith("{% youtube")
    && block !== "[[SUBSCRIBE_BUTTON]]"
    && !block.startsWith("[[TAKEAWAYS]]")
    && !block.startsWith("{% takeaways")
    && !block.startsWith("**My key takeaways**")
    && !IMAGE.test(block)
    && !/^#{1,6}\s/.test(block)
    && block !== "{% brain /%}"
  )) || "";

  return {
    title: meta.title,
    date: meta.date,
    author: String(meta.author ?? "").trim() || DEFAULT_POST_AUTHOR,
    slug: meta.slug || fallbackSlug,
    label: meta.label || "",
    hero: meta.hero || "",
    body,
    blocks,
    firstParagraph,
  };
}

function splitBlocks(body) {
  const blocks = [];
  const parts = body.split(/\n\n+/);
  for (let i = 0; i < parts.length; i += 1) {
    if (parts[i] === "[[TAKEAWAYS]]") {
      const items = [];
      i += 1;
      while (i < parts.length && parts[i] !== "[[/TAKEAWAYS]]") {
        items.push(parts[i]);
        i += 1;
      }
      blocks.push(`[[TAKEAWAYS]]\n${items.join("\n")}`);
      continue;
    }
    blocks.push(parts[i]);
  }
  return blocks;
}

const INLINE = /(\[([^\]]+)\]\((https?:[^)\s]+)\))|(\*\*([^*]+)\*\*)|(\*([^*]+)\*)/g;

export function splitInline(text) {
  const parts = [];
  let last = 0;
  for (const match of String(text).matchAll(INLINE)) {
    if (match.index > last) parts.push({ type: "text", value: text.slice(last, match.index) });
    if (match[2]) parts.push({ type: "link", value: match[2], href: match[3] });
    else if (match[5]) parts.push({ type: "strong", value: match[5] });
    else parts.push({ type: "em", value: match[7] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}

export function imageFromBlock(block) {
  const match = IMAGE.exec(block);
  return match ? { alt: match[1], src: match[2], caption: match[3] || "" } : null;
}

export function quoteFromBlock(block) {
  const lines = String(block).split("\n");
  if (!lines.length || !lines.every((line) => line === ">" || line.startsWith("> "))) return null;
  return lines.map((line) => line.replace(/^>\s?/, "")).join("\n");
}

export function blocksFromBody(body) {
  return splitBlocks(String(body ?? "").replace(/\n+$/, "")).map((block) => block.replace(/\n+$/, ""));
}

export function storySlug(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9$]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function takeawaysFromBlock(block) {
  if (block.startsWith("{% takeaways")) {
    const items = ["one", "two", "three", "four"].map((key) => {
      const match = new RegExp(`${key}="([^"]*)"`).exec(block);
      return match ? match[1] : "";
    }).filter(Boolean);
    return items.length ? items : null;
  }
  if (block.startsWith("**My key takeaways**")) {
    return block
      .split("\n")
      .slice(1)
      .map((line) => line.replace(/^\d+\.\s*/, "").trim())
      .filter(Boolean);
  }
  if (!block.startsWith("[[TAKEAWAYS]]")) return null;
  return block
    .split("\n")
    .slice(1)
    .map((line) => line.replace(/^\d+\.\s*/, "").trim())
    .filter((line) => line && line !== "[[/TAKEAWAYS]]");
}
