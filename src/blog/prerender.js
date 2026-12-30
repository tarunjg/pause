import { imageFromBlock, parsePost, quoteFromBlock, splitInline, takeawaysFromBlock } from "./parsePost.js";

const escapeHtml = (value) => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

function inlineHtml(text) {
  return splitInline(text).map((part) => {
    if (part.type === "link") return `<a href="${escapeHtml(part.href)}">${escapeHtml(part.value)}</a>`;
    if (part.type === "strong") return `<strong>${escapeHtml(part.value)}</strong>`;
    if (part.type === "em") return `<em>${escapeHtml(part.value)}</em>`;
    return escapeHtml(part.value);
  }).join("");
}

function youtubeUrl(block) {
  const tag = /\{%\s*youtube\s+url="([^"]+)"\s*\/%\}/.exec(block);
  return tag ? tag[1] : "";
}

function listItems(block) {
  const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length && lines.every((line) => /^\d+\.\s+/.test(line))) {
    return { ordered: true, items: lines.map((line) => line.replace(/^\d+\.\s+/, "")) };
  }
  if (lines.length && lines.every((line) => /^[-*]\s+/.test(line))) {
    return { ordered: false, items: lines.map((line) => line.replace(/^[-*]\s+/, "")) };
  }
  return null;
}

function blockHtml(block) {
  if (block === "{% brain /%}") {
    return `<figure class="post__diagram"><img src="/stories/when-$hit-hits-the-fan/brain-stress-1.png" alt="Three-step blue-and-white diagram showing the amygdala detecting a threat, stress spreading while the prefrontal cortex weakens, and a pause helping the prefrontal cortex come back online." width="1600" height="1067"><figcaption>Under stress, the amygdala helps trigger the stress response and the prefrontal cortex weakens; a pause can help the planner come back online.</figcaption></figure>`;
  }
  const heading = /^(#{2,3})\s+(.+)$/.exec(block);
  if (heading) {
    const Tag = heading[1].length === 2 ? "h2" : "h3";
    return `<${Tag}>${inlineHtml(heading[2])}</${Tag}>`;
  }
  const video = youtubeUrl(block);
  if (video) return `<p><a href="${escapeHtml(video)}">Watch the video</a></p>`;
  const takeaways = takeawaysFromBlock(block);
  if (takeaways) {
    return `<aside class="post__takeaways"><h2>My key takeaways</h2><ol>${takeaways.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</ol></aside>`;
  }
  const image = imageFromBlock(block);
  if (image) {
    const photo = `<img class="post__photo" src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}">`;
    return image.caption ? `<figure class="post__figure">${photo}<figcaption>${escapeHtml(image.caption)}</figcaption></figure>` : photo;
  }
  const quote = quoteFromBlock(block);
  if (quote) return `<blockquote>${inlineHtml(quote)}</blockquote>`;
  const list = listItems(block);
  if (list) {
    const tag = list.ordered ? "ol" : "ul";
    return `<${tag}>${list.items.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</${tag}>`;
  }
  return `<p>${inlineHtml(block)}</p>`;
}

export function prerenderPostHtml(source, slug) {
  const post = parsePost(source, slug);
  const blocks = post.blocks.map(blockHtml).join("\n");
  return `<div class="site"><main class="post"><article class="wrap post__article"><p class="label">${escapeHtml(post.label)}</p><h1 class="h1">${escapeHtml(post.title)}</h1><p class="post__meta">${escapeHtml(post.author)}</p><div class="post__body">${blocks}</div></article></main></div>`;
}
