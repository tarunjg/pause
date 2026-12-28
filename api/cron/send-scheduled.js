/**
 * Vercel Cron handler. Runs every 5 minutes (see vercel.json).
 * Finds posts where status='scheduled' AND scheduled_at <= now() and sends them.
 *
 * Security: Vercel cron requests include the header `x-vercel-cron` and an
 * Authorization Bearer token matching CRON_SECRET if set. We accept either.
 */

import { supabase } from '../_lib/supabase.js';
import { publishPost } from '../_lib/deliver.js';

export default async function handler(req, res) {
  // Verify the request is from Vercel cron (or has the cron secret)
  const isVercelCron = req.headers['x-vercel-cron'] === '1';
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.authorization || '';
  const hasValidSecret = cronSecret && authHeader === `Bearer ${cronSecret}`;

  if (!isVercelCron && !hasValidSecret) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    // Find posts due for sending
    const { data: duePosts, error: queryError } = await supabase
      .from('pause_posts')
      .select('*')
      .eq('status', 'scheduled')
      .lte('scheduled_at', new Date().toISOString())
      .limit(5);

    if (queryError) {
      console.error('Query error:', queryError);
      return res.status(500).json({ message: 'Query failed' });
    }

    if (!duePosts || duePosts.length === 0) {
      return res.status(200).json({ processed: 0, message: 'No scheduled posts due' });
    }

    const results = [];

    for (const post of duePosts) {
      const { status, ...result } = await publishPost(post);
      results.push({ id: post.id, ...result });
    }

    return res.status(200).json({ processed: results.length, results });
  } catch (error) {
    console.error('Cron error:', error);
    return res.status(500).json({ message: 'Cron failed: ' + error.message });
  }
}
