import { DEFAULT_POST_AUTHOR } from "../repository.js";

// Swap this ID when the re-cut widescreen video is ready.
export const YOUTUBE_VIDEO_ID = "ZQVDQr4Pq_s";

export const FIRST_POST_META = {
  title: "When $hit Hits the Fan",
  date: "2026-12-30",
  author: "Tarun Galagali",
  slug: "when-$hit-hits-the-fan",
  legacySlug: "when-shit-hits-the-fan",
  label: "Welcome to Pause Lab",
  path: "/blog/when-$hit-hits-the-fan",
  pageTitle: "When $hit Hits the Fan | Pause Lab",
  description: "2026 has been the most transformative year of my life, and there are a number of reasons for that. Chief among them is that I became a dad. In September, my wife and I welcomed our daughter into the world, and it has been a bundle of every emotion underneath the surface, but mostly abundant and resounding joy. It feels like I get to begin again alongside her.",
};

export function normalizeSlug(slug) {
  let value = String(slug ?? "");
  try { value = decodeURIComponent(value); } catch { /* keep the raw slug */ }
  return value;
}

export function postPath(slug) {
  return `/blog/${slug}`;
}

export function youtubeIdFromUrl(value) {
  const text = String(value ?? "");
  const fromQuery = /[?&]v=([\w-]{11})/.exec(text);
  if (fromQuery) return fromQuery[1];
  const fromPath = /(?:youtu\.be\/|embed\/)([\w-]{11})/.exec(text);
  if (fromPath) return fromPath[1];
  return /^[\w-]{11}$/.test(text) ? text : YOUTUBE_VIDEO_ID;
}

export function youtubeEmbedUrl(id = YOUTUBE_VIDEO_ID) {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`;
}

export function postAuthor(author) {
  return String(author ?? "").trim() || DEFAULT_POST_AUTHOR;
}
