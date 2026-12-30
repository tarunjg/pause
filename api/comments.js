import { createHmac } from 'node:crypto';
import { supabase } from './_lib/supabase.js';
import { rateLimit } from './_lib/rate-limit.js';

const NAME_MAX = 40;
const BODY_MAX = 2000;
const SLUG_MAX = 120;

function readBody(req) {
  try {
    return req.body && typeof req.body === 'object' ? req.body : {};
  } catch {
    return {};
  }
}

function clean(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function ipHash(ip) {
  const secret = process.env.ADMIN_SECRET || 'pause-comments';
  return createHmac('sha256', secret).update(String(ip)).digest('hex');
}

function publicComment(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    body: row.body,
    createdAt: row.created_at,
  };
}

function commentsUnavailable(error) {
  const message = `${error?.message || ''} ${error?.code || ''}`;
  return /story_comments|PGRST205|schema cache/i.test(message);
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const slug = clean(req.query?.slug, SLUG_MAX);
    if (!slug) return res.status(400).json({ message: 'Missing story.' });
    const { data, error } = await supabase
      .from('story_comments')
      .select('id, first_name, body, created_at')
      .eq('post_slug', slug)
      .order('created_at', { ascending: true });
    if (error) {
      console.error('Comments query failed:', error);
      if (commentsUnavailable(error)) {
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json({ comments: [], available: false });
      }
      return res.status(503).json({ message: 'Comments aren’t loading right now.' });
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ comments: (data || []).map(publicComment), available: true });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const limited = rateLimit(`comment:${ip}`, 4);
  if (!limited.ok) {
    res.setHeader('Retry-After', limited.retryAfter);
    return res.status(429).json({ message: 'Too many comments. Please wait a minute and try again.' });
  }

  const body = readBody(req);
  if (clean(body.website, 80)) {
    return res.status(200).json({ ok: true });
  }

  const slug = clean(body.slug, SLUG_MAX);
  const firstName = clean(body.firstName, NAME_MAX);
  const text = String(body.body ?? '').replace(/\r\n/g, '\n').trim();

  if (!slug) return res.status(400).json({ message: 'Missing story.' });
  if (!firstName) return res.status(400).json({ message: 'Please enter your first name.' });
  if (!text) return res.status(400).json({ message: 'Please write a comment.' });
  if (text.length > BODY_MAX) return res.status(400).json({ message: 'Please keep the comment under 2,000 characters.' });

  const hash = ipHash(ip);
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const recent = await supabase
    .from('story_comments')
    .select('id')
    .eq('ip_hash', hash)
    .gte('created_at', since);
  if (recent.error) {
    console.error('Comment rate check failed:', recent.error);
    if (commentsUnavailable(recent.error)) {
      return res.status(503).json({ message: 'Comments are coming soon.' });
    }
    return res.status(503).json({ message: 'Comments aren’t saving right now.' });
  }
  if ((recent.data || []).length >= 5) {
    return res.status(429).json({ message: 'Too many comments. Please try again later.' });
  }

  const { data, error } = await supabase
    .from('story_comments')
    .insert({ post_slug: slug, first_name: firstName, body: text, ip_hash: hash })
    .select('id, first_name, body, created_at')
    .single();

  if (error) {
    console.error('Comment save failed:', error);
    if (commentsUnavailable(error)) {
      return res.status(503).json({ message: 'Comments are coming soon.' });
    }
    return res.status(503).json({ message: 'Comments aren’t saving right now.' });
  }

  return res.status(201).json({ comment: publicComment(data) });
}
