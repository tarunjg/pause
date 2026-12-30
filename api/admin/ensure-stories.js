import { isAuthenticated } from '../_lib/auth.js';
import { ensureStories } from '../_lib/ensureStories.js';

export default async function handler(req, res) {
  if (!isAuthenticated(req)) return res.status(401).json({ message: 'Unauthorized' });
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const result = await ensureStories();
  if (!result.ok) return res.status(503).json({ message: result.message });
  return res.status(200).json({ ready: true });
}
