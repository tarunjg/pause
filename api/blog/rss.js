import { supabase } from '../_lib/supabase.js';
import { escapeHtml, excerpt } from '../_lib/text.js';
import { SITE_URL, issueUrl } from '../_lib/site.js';
import { FIRST_POST_META } from '../../src/blog/posts.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { data: posts, error } = await supabase
    .from('pause_posts')
    .select('slug, title, body_text, sent_at')
    .eq('status', 'sent')
    .not('slug', 'is', null)
    .order('sent_at', { ascending: false })
    .limit(20)
    .retry(false);

  // An empty 200 would tell feed readers that every issue was deleted.
  if (error) {
    console.error('RSS query failed:', error);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(503).send('Feed is unavailable right now');
  }

  const storiesQuery = await supabase
    .from('stories')
    .select('slug, title, dek, published_on')
    .eq('status', 'published')
    .order('published_on', { ascending: false })
    .retry(false);

  const publishedStories = storiesQuery.error || !storiesQuery.data?.length
    ? [{ slug: FIRST_POST_META.slug, title: FIRST_POST_META.title, dek: FIRST_POST_META.description, published_on: FIRST_POST_META.date }]
    : storiesQuery.data;

  const nugget = publishedStories.map((story) => {
    const nuggetUrl = escapeHtml(`${SITE_URL}/blog/${story.slug}`);
    return `
    <item>
      <title>${escapeHtml(story.title)}</title>
      <link>${nuggetUrl}</link>
      <guid isPermaLink="true">${nuggetUrl}</guid>
      <pubDate>${new Date(`${story.published_on || FIRST_POST_META.date}T00:00:00.000Z`).toUTCString()}</pubDate>
      <description>${escapeHtml(excerpt(story.slug === FIRST_POST_META.slug ? FIRST_POST_META.description : (story.dek || story.title), 300))}</description>
    </item>`;
  }).join('');

  const items = nugget + posts.map((post) => {
    const url = escapeHtml(issueUrl(post.slug));
    return `
    <item>
      <title>${escapeHtml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>${post.sent_at ? `
      <pubDate>${new Date(post.sent_at).toUTCString()}</pubDate>` : ''}
      <description>${escapeHtml(excerpt(post.body_text, 300))}</description>
    </item>`;
  }).join('');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Pause Lab</title>
    <link>${escapeHtml(SITE_URL)}/blog</link>
    <description>Stories from our lives and the people we meet, written by Tarun Galagali and Dr. Michael Platt.</description>
    <language>en</language>
    <atom:link href="${escapeHtml(SITE_URL)}/blog/rss.xml" rel="self" type="application/rss+xml"/>${items}
  </channel>
</rss>`;

  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600');
  return res.status(200).send(rss);
}
