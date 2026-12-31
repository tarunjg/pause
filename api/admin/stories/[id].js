import { supabase } from '../../_lib/supabase.js';
import { isAuthenticated } from '../../_lib/auth.js';
import { cleanStory } from '../../_lib/stories.js';

export default async function handler(req, res) {
  if (!isAuthenticated(req)) return res.status(401).json({ message: 'Unauthorized' });
  const id = req.query?.id;
  if (!id) return res.status(400).json({ message: 'Missing story' });

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('stories').select('*').eq('id', id).limit(1);
    if (error) return res.status(500).json({ message: 'Story could not be loaded.' });
    if (!data?.[0]) return res.status(404).json({ message: 'Story not found.' });
    return res.status(200).json(data[0]);
  }

  if (req.method === 'DELETE') {
    const { error } = await supabase.from('stories').delete().eq('id', id);
    if (error) return res.status(500).json({ message: 'Story could not be deleted.' });
    return res.status(200).json({ deleted: true });
  }

  if (req.method !== 'PUT') return res.status(405).json({ message: 'Method not allowed' });

  const action = req.body?.action;
  const patch = { updated_at: new Date().toISOString() };

  if (action === 'publish') {
    patch.status = 'published';
    patch.published_at = new Date().toISOString();
    if (req.body?.published_on) patch.published_on = req.body.published_on;
    else patch.published_on = new Date().toISOString().slice(0, 10);
  } else if (action === 'unpublish') {
    patch.status = 'draft';
  } else {
    const cleaned = cleanStory(req.body || {}, { partial: true });
    if (cleaned.error) return res.status(400).json({ message: cleaned.error });
    Object.assign(patch, cleaned.value);
  }

  const { data, error } = await supabase.from('stories').update(patch).eq('id', id).select();
  if (error) {
    console.error('Story save failed:', error);
    const message = error.code === '23505' ? 'That slug is already used.' : 'Story could not be saved.';
    return res.status(error.code === '23505' ? 409 : 500).json({ message });
  }
  if (!data?.[0]) return res.status(404).json({ message: 'Story not found.' });
  return res.status(200).json(data[0]);
}
