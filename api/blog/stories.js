import { supabase } from '../_lib/supabase.js';
import { publicStory } from '../_lib/stories.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });

  const { data, error } = await supabase
    .from('stories')
    .select('slug, title, dek, label, author, card_title, body_markdown, cover_image_url, cover_image_alt, share_image_url, published_on, updated_at')
    .eq('status', 'published')
    .order('published_on', { ascending: false })
    .retry(false);

  if (error) {
    console.error('Public stories query failed:', error);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ message: 'Stories are unavailable right now' });
  }

  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
  return res.status(200).json(data.map(publicStory));
}
