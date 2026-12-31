import { supabase } from '../_lib/supabase.js';
import { publicStory } from '../_lib/stories.js';
import { normalizeSlug } from '../../src/blog/posts.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });

  const slug = normalizeSlug(req.query?.slug || '');
  if (!slug) return res.status(400).json({ message: 'Missing slug' });

  const { data, error } = await supabase
    .from('stories')
    .select('slug, title, dek, label, author, card_title, body_markdown, cover_image_url, cover_image_alt, share_image_url, published_on, updated_at, status')
    .eq('slug', slug)
    .eq('status', 'published')
    .limit(1)
    .retry(false);

  if (error) {
    console.error('Public story query failed:', error);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ message: 'Story is unavailable right now' });
  }
  if (!data?.[0]) return res.status(404).json({ message: 'Story not found' });

  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
  return res.status(200).json(publicStory(data[0]));
}
