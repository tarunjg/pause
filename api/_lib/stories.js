import { storySlug } from '../../src/blog/parsePost.js';

const SLUG = /^[a-z0-9$]+(?:-[a-z0-9$]+)*$/;

export function cleanStory(input = {}, { partial = false } = {}) {
  const next = {};
  const set = (key, value) => { next[key] = value; };

  if (!partial || input.title !== undefined) set('title', String(input.title ?? '').trim().slice(0, 180));
  if (!partial || input.dek !== undefined) set('dek', String(input.dek ?? '').trim().slice(0, 400));
  if (!partial || input.label !== undefined) set('label', String(input.label ?? '').trim().slice(0, 80));
  if (!partial || input.author !== undefined) set('author', String(input.author ?? '').trim().slice(0, 80) || 'Tarun Galagali');
  if (!partial || input.card_title !== undefined) set('card_title', String(input.card_title ?? '').trim().slice(0, 180));
  if (!partial || input.body_markdown !== undefined) set('body_markdown', String(input.body_markdown ?? '').slice(0, 80000));
  if (!partial || input.cover_image_url !== undefined) set('cover_image_url', String(input.cover_image_url ?? '').trim().slice(0, 500) || null);
  if (!partial || input.cover_image_alt !== undefined) set('cover_image_alt', String(input.cover_image_alt ?? '').trim().slice(0, 240));
  if (!partial || input.share_image_url !== undefined) set('share_image_url', String(input.share_image_url ?? '').trim().slice(0, 500) || null);

  if (!partial || input.slug !== undefined || input.title !== undefined) {
    const slug = storySlug(input.slug || input.title || '');
    if (!slug || !SLUG.test(slug)) return { error: 'Add a slug with letters, numbers, or $.' };
    set('slug', slug);
  }

  if (!partial && !next.title) return { error: 'Add a headline.' };
  if (!partial && !next.card_title) next.card_title = next.title;
  return { value: next };
}

export function publicStory(row) {
  return {
    slug: row.slug,
    title: row.title,
    dek: row.dek,
    label: row.label,
    author: row.author,
    cardTitle: row.card_title || row.title,
    body: row.body_markdown,
    date: row.published_on,
    coverImage: row.cover_image_url,
    coverAlt: row.cover_image_alt,
    shareImage: row.share_image_url || row.cover_image_url,
    updatedAt: row.updated_at,
  };
}
