import { parsePost } from "./parsePost.js";
import { FIRST_POST_META, normalizeSlug } from "./posts.js";

const modules = import.meta.glob("./posts/*.md", { query: "?raw", import: "default", eager: true });

export const STORIES = Object.entries(modules)
  .map(([path, source]) => {
    const filename = path.split("/").pop().replace(/\.md$/, "");
    const story = parsePost(source, filename);
    return {
      ...story,
      path: `/blog/${story.slug}`,
      description: story.firstParagraph,
      legacySlug: story.slug === FIRST_POST_META.slug ? FIRST_POST_META.legacySlug : "",
    };
  })
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

export function storyForSlug(slug) {
  const normalized = normalizeSlug(slug);
  return STORIES.find((story) => story.slug === normalized || story.legacySlug === normalized) || null;
}
