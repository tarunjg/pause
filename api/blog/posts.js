import { supabase } from '../_lib/supabase.js';
import { excerpt } from '../_lib/text.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // supabase-js retries GETs for about 7 seconds; a page is waiting, so fail fast.
  const { data, error } = await supabase
    .from('pause_posts')
    .select('id, slug, title, body_text, cover_image_url, sent_at')
    .eq('status', 'sent')
    .not('slug', 'is', null)
    .order('sent_at', { ascending: false })
    .retry(false);

  if (error) {
    console.error('Public posts query failed:', error);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ message: 'Posts are unavailable right now' });
  }

  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  return res.status(200).json(data.map(({ body_text, ...post }) => ({
    ...post,
    excerpt: excerpt(body_text, 160),
  })));
}
