import { blocksFromBody, imageFromBlock, quoteFromBlock, splitInline, takeawaysFromBlock } from "./parsePost.js";

function textNodes(text) {
  return splitInline(text).flatMap((part) => {
    if (part.type === "link") {
      return [{ type: "text", text: part.value, marks: [{ type: "link", attrs: { href: part.href } }] }];
    }
    if (part.type === "strong") return [{ type: "text", text: part.value, marks: [{ type: "bold" }] }];
    if (part.type === "em") return [{ type: "text", text: part.value, marks: [{ type: "italic" }] }];
    return part.value ? [{ type: "text", text: part.value }] : [];
  });
}

function paragraph(text) {
  const content = textNodes(text);
  return content.length ? { type: "paragraph", content } : { type: "paragraph" };
}

function listItems(block) {
  const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length && lines.every((line) => /^\d+\.\s+/.test(line))) {
    return { type: "orderedList", items: lines.map((line) => line.replace(/^\d+\.\s+/, "")) };
  }
  if (lines.length && lines.every((line) => /^[-*]\s+/.test(line))) {
    return { type: "bulletList", items: lines.map((line) => line.replace(/^[-*]\s+/, "")) };
  }
  return null;
}

export function bodyToDoc(body) {
  const content = blocksFromBody(body).map((block) => {
    const heading = /^(#{2,3})\s+(.+)$/.exec(block);
    if (heading) {
      return { type: "heading", attrs: { level: heading[1].length }, content: textNodes(heading[2]) };
    }
    const youtube = /\{%\s*youtube\s+url="([^"]+)"\s*\/%\}/.exec(block);
    if (youtube) return { type: "youtube", attrs: { url: youtube[1] } };
    const takeaways = takeawaysFromBlock(block);
    if (takeaways) return { type: "takeaways", attrs: { items: takeaways } };
    if (block === "{% brain /%}") return { type: "brain" };
    const image = imageFromBlock(block);
    if (image) return { type: "storyImage", attrs: { src: image.src, alt: image.alt, caption: image.caption } };
    const quote = quoteFromBlock(block);
    if (quote) return { type: "blockquote", content: [paragraph(quote)] };
    const list = listItems(block);
    if (list) {
      return {
        type: list.type,
        content: list.items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
      };
    }
    return paragraph(block.replace(/\n/g, " "));
  });
  return { type: "doc", content: content.length ? content : [paragraph("")] };
}

function inlineMarkdown(nodes = []) {
  return nodes.map((node) => {
    if (node.type !== "text") return "";
    let text = node.text || "";
    const marks = node.marks || [];
    if (marks.some((mark) => mark.type === "bold")) text = `**${text}**`;
    if (marks.some((mark) => mark.type === "italic")) text = `*${text}*`;
    const link = marks.find((mark) => mark.type === "link");
    if (link) text = `[${text}](${link.attrs.href})`;
    return text;
  }).join("");
}

function nodeMarkdown(node) {
  if (!node) return "";
  if (node.type === "heading") return `${"#".repeat(node.attrs?.level === 3 ? 3 : 2)} ${inlineMarkdown(node.content)}`;
  if (node.type === "paragraph") return inlineMarkdown(node.content);
  if (node.type === "blockquote") return (node.content || []).map((child) => `> ${inlineMarkdown(child.content)}`).join("\n");
  if (node.type === "bulletList" || node.type === "orderedList") {
    return (node.content || []).map((item, index) => {
      const text = (item.content || []).map((child) => inlineMarkdown(child.content)).join(" ");
      return node.type === "orderedList" ? `${index + 1}. ${text}` : `- ${text}`;
    }).join("\n");
  }
  if (node.type === "storyImage") {
    const caption = node.attrs?.caption ? ` "${node.attrs.caption.replace(/"/g, "")}"` : "";
    return `![${node.attrs?.alt || ""}](${node.attrs?.src || ""}${caption})`;
  }
  if (node.type === "youtube") return `{% youtube url="${node.attrs?.url || ""}" /%}`;
  if (node.type === "brain") return "{% brain /%}";
  if (node.type === "takeaways") {
    const items = node.attrs?.items || [];
    const keys = ["one", "two", "three", "four"];
    return `{% takeaways ${keys.map((key, index) => `${key}="${String(items[index] || "").replace(/"/g, "")}"`).join(" ")} /%}`;
  }
  return "";
}

export function docToBody(doc) {
  return (doc?.content || []).map(nodeMarkdown).filter((block) => block !== "").join("\n\n");
}

export function storyFromRecord(row) {
  const body = String(row.body_markdown ?? "");
  return {
    id: row.id,
    title: row.title || "",
    dek: row.dek || "",
    label: row.label || "",
    author: row.author || "Tarun Galagali",
    slug: row.slug,
    cardTitle: row.card_title || row.title || "",
    body,
    blocks: blocksFromBody(body),
    date: row.published_on || String(row.published_at || "").slice(0, 10),
    coverImage: row.cover_image_url || "",
    coverAlt: row.cover_image_alt || "",
    shareImage: row.share_image_url || row.cover_image_url || "",
    status: row.status,
    updatedAt: row.updated_at,
    path: `/blog/${row.slug}`,
  };
}
