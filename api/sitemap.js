import { supabase } from './_lib/supabase.js';
import { SITE_URL, issueUrl } from './_lib/site.js';

const STATIC_PATHS = ['/', '/connect', '/newsletter', '/blog', '/blog/when-$hit-hits-the-fan'];

const escapeXml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const urlEntry = (loc, lastmod) => `  <url>
    <loc>${escapeXml(loc)}</loc>${lastmod ? `
    <lastmod>${escapeXml(lastmod)}</lastmod>` : ''}
  </url>`;

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const urls = STATIC_PATHS.map((path) => urlEntry(path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`));

  const { data, error } = await supabase
    .from('pause_posts')
    .select('slug, sent_at')
    .eq('status', 'sent')
    .not('slug', 'is', null)
    .order('sent_at', { ascending: false })
    .retry(false);

  if (error) {
    console.error('Sitemap query failed:', error);
  } else {
    data.forEach((post) => {
      const lastmod = post.sent_at ? new Date(post.sent_at).toISOString().slice(0, 10) : '';
      urls.push(urlEntry(issueUrl(post.slug), lastmod));
    });
  }

  const stories = await supabase
    .from('stories')
    .select('slug, published_on')
    .eq('status', 'published')
    .retry(false);
  if (!stories.error) {
    stories.data.forEach((story) => {
      const path = `${SITE_URL}/blog/${story.slug}`;
      if (!urls.some((entry) => entry.includes(path))) urls.push(urlEntry(path, story.published_on || ''));
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', error ? 'no-store' : 'public, s-maxage=300, stale-while-revalidate=600');
  return res.status(200).send(xml);
}
