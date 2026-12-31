import { supabase } from '../_lib/supabase.js';
import { isAuthenticated } from '../_lib/auth.js';
import { cleanStory } from '../_lib/stories.js';

export default async function handler(req, res) {
  if (!isAuthenticated(req)) return res.status(401).json({ message: 'Unauthorized' });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('stories')
      .select('id, slug, title, status, updated_at, published_on')
      .order('updated_at', { ascending: false });
    if (error) {
      console.error('Story list failed:', error);
      return res.status(500).json({ message: 'Stories could not be loaded.' });
    }
    return res.status(200).json(data);
  }

  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  const cleaned = cleanStory({
    title: req.body?.title || 'Untitled story',
    slug: req.body?.slug || req.body?.title || 'untitled-story',
    author: 'Tarun Galagali',
    body_markdown: req.body?.body_markdown || '## First section\n\n',
    dek: '',
    label: '',
    card_title: req.body?.title || 'Untitled story',
  });
  if (cleaned.error) return res.status(400).json({ message: cleaned.error });

  const { data, error } = await supabase
    .from('stories')
    .insert({ ...cleaned.value, status: 'draft' })
    .select()
    .single();

  if (error) {
    console.error('Story create failed:', error);
    const message = error.code === '23505' ? 'That slug is already used.' : 'Story could not be created.';
    return res.status(error.code === '23505' ? 409 : 500).json({ message });
  }
  return res.status(201).json(data);
}
