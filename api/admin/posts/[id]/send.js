import { supabase } from '../../../_lib/supabase.js';
import { isAuthenticated } from '../../../_lib/auth.js';
import { publishPost } from '../../../_lib/deliver.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  if (!isAuthenticated(req)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { id } = req.query;

  const { data: post, error: postError } = await supabase
    .from('pause_posts')
    .select('*')
    .eq('id', id)
    .single();

  if (postError || !post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  if (post.status === 'sent') {
    return res.status(400).json({ message: 'This newsletter has already been sent' });
  }

  if (post.status === 'sending') {
    return res.status(409).json({ message: 'This newsletter is already being sent' });
  }

  if (!post.title) {
    return res.status(400).json({ message: 'Post must have a subject line' });
  }

  if (!post.cover_image_url) {
    return res.status(400).json({ message: 'Post must have a cover image' });
  }

  const { ok, status, ...result } = await publishPost(post);
  return res.status(status).json(result);
}
