import { supabase } from '../_lib/supabase.js';
import { isAuthenticated } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (!isAuthenticated(req)) return res.status(401).json({ message: 'Unauthorized' });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('story_comments')
      .select('id, post_slug, first_name, body, created_at')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Admin comments query failed:', error);
      return res.status(500).json({ message: 'Failed to fetch comments' });
    }
    return res.status(200).json(data || []);
  }

  if (req.method === 'DELETE') {
    const id = String(req.query?.id || '').trim();
    if (!id) return res.status(400).json({ message: 'Missing comment.' });
    const { error } = await supabase.from('story_comments').delete().eq('id', id);
    if (error) {
      console.error('Admin comment delete failed:', error);
      return res.status(500).json({ message: 'Failed to delete comment' });
    }
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, DELETE');
  return res.status(405).json({ message: 'Method not allowed' });
}
