import { OG_IMAGE, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, canonicalUrl, pageForPath } from "./seo-data";

function pageImage(page) {
  return {
    src: page.image || OG_IMAGE,
    width: page.imageWidth || OG_IMAGE_WIDTH,
    height: page.imageHeight || OG_IMAGE_HEIGHT,
    alt: page.imageAlt || "Pause Lab — Better leaders start with a pause.",
  };
}

function upsertMeta(selector, attributes) {
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement("meta");
    document.head.appendChild(node);
  }
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
}

function upsertLink(rel, href) {
  let node = document.head.querySelector(`link[rel="${rel}"]`);
  if (!node) {
    node = document.createElement("link");
    node.setAttribute("rel", rel);
    document.head.appendChild(node);
  }
  node.setAttribute("href", href);
}

function upsertJsonLd(data) {
  const id = "pause-jsonld";
  let node = document.getElementById(id);
  if (!data) {
    node?.remove();
    return;
  }
  if (!node) {
    node = document.createElement("script");
    node.type = "application/ld+json";
    node.id = id;
    document.head.appendChild(node);
  }
  node.textContent = JSON.stringify(data);
}

export function applyPageSeo(pathname) {
  const page = pageForPath(pathname);
  const url = canonicalUrl(page.path.startsWith("/admin") ? pathname : page.path);
  const robots = page.robots || "index, follow";

  document.title = page.title;
  upsertMeta('meta[name="description"]', { name: "description", content: page.description });
  upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
  upsertLink("canonical", url);

  upsertMeta('meta[property="og:type"]', { property: "og:type", content: page.ogType || "website" });
  if (page.publishedTime) {
    upsertMeta('meta[property="article:published_time"]', { property: "article:published_time", content: page.publishedTime });
  }
  if (page.author) {
    upsertMeta('meta[property="article:author"]', { property: "article:author", content: page.author });
  }
  upsertMeta('meta[property="og:site_name"]', { property: "og:site_name", content: "Pause Lab" });
  upsertMeta('meta[property="og:locale"]', { property: "og:locale", content: "en_US" });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: page.title });
  upsertMeta('meta[property="og:description"]', { property: "og:description", content: page.description });
  const image = pageImage(page);
  upsertMeta('meta[property="og:image"]', { property: "og:image", content: image.src });
  upsertMeta('meta[property="og:image:width"]', { property: "og:image:width", content: String(image.width) });
  upsertMeta('meta[property="og:image:height"]', { property: "og:image:height", content: String(image.height) });
  upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt", content: image.alt });

  upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: page.title });
  upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: page.description });
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image.src });
  upsertMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt", content: image.alt });

  upsertJsonLd(page.jsonLd);
}
