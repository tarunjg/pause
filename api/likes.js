import { createHmac } from 'node:crypto';
import { supabase } from './_lib/supabase.js';
import { rateLimit } from './_lib/rate-limit.js';

const SLUG_MAX = 120;
const VISITOR_MAX = 80;
const COOKIE_NAME = 'pause_visitor';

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

function readSlug(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  let slug = String(raw ?? '');
  if (/%[0-9A-Fa-f]{2}/.test(slug)) {
    try { slug = decodeURIComponent(slug); } catch { /* keep the raw slug */ }
  }
  return clean(slug, SLUG_MAX);
}

function parseCookies(header) {
  const cookies = {};
  String(header || '').split(';').forEach((pair) => {
    const index = pair.indexOf('=');
    if (index === -1) return;
    const key = pair.slice(0, index).trim();
    const value = pair.slice(index + 1).trim();
    if (key) cookies[key] = value;
  });
  return cookies;
}

function visitorIdFrom(req, body = {}) {
  const header = clean(req.headers?.['x-pause-visitor'], VISITOR_MAX);
  const cookie = clean(parseCookies(req.headers?.cookie)[COOKIE_NAME], VISITOR_MAX);
  const posted = clean(body.visitorId, VISITOR_MAX);
  const id = header || posted || cookie;
  return /^[A-Za-z0-9_-]{8,80}$/.test(id) ? id : '';
}

function visitorHash(ip, visitorId) {
  const secret = process.env.ADMIN_SECRET || 'pause-comments';
  return createHmac('sha256', secret).update(`${ip}:${visitorId || ''}`).digest('hex');
}

function clientIp(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
}

function likesUnavailable(error) {
  const message = `${error?.message || ''} ${error?.code || ''}`;
  return /post_likes|PGRST205|schema cache/i.test(message);
}

function setVisitorCookie(res, visitorId) {
  if (!visitorId) return;
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${visitorId}; Path=/; Max-Age=31536000; SameSite=Lax`);
}

async function countForSlug(slug) {
  const { data, error } = await supabase
    .from('post_likes')
    .select('id')
    .eq('slug', slug);
  return { count: (data || []).length, error };
}

async function likedByVisitor(slug, hash) {
  const { data, error } = await supabase
    .from('post_likes')
    .select('id')
    .eq('slug', slug)
    .eq('visitor_hash', hash);
  return { liked: (data || []).length > 0, error };
}

async function allCounts() {
  const { data, error } = await supabase
    .from('post_likes')
    .select('slug');
  const counts = {};
  for (const row of data || []) {
    counts[row.slug] = (counts[row.slug] || 0) + 1;
  }
  return { counts, error };
}

export default async function handler(req, res) {
  const ip = clientIp(req);

  if (req.method === 'GET') {
    const limited = rateLimit(`like-get:${ip}`, 60);
    if (!limited.ok) {
      res.setHeader('Retry-After', limited.retryAfter);
      return res.status(429).json({ message: 'Too many requests. Please wait a minute and try again.' });
    }

    const visitorId = visitorIdFrom(req);
    setVisitorCookie(res, visitorId);
    const hash = visitorHash(ip, visitorId);
    const slug = readSlug(req.query?.slug);

    if (!slug) {
      const { counts, error } = await allCounts();
      if (error) {
        console.error('Likes query failed:', error);
        if (likesUnavailable(error)) {
          res.setHeader('Cache-Control', 'no-store');
          return res.status(200).json({ counts: {}, available: false });
        }
        return res.status(503).json({ message: 'Likes aren’t loading right now.' });
      }
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ counts, available: true });
    }

    const counted = await countForSlug(slug);
    if (counted.error) {
      console.error('Likes query failed:', counted.error);
      if (likesUnavailable(counted.error)) {
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json({ count: 0, liked: false, available: false });
      }
      return res.status(503).json({ message: 'Likes aren’t loading right now.' });
    }

    const mine = await likedByVisitor(slug, hash);
    if (mine.error) {
      console.error('Likes visitor query failed:', mine.error);
      if (likesUnavailable(mine.error)) {
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json({ count: 0, liked: false, available: false });
      }
      return res.status(503).json({ message: 'Likes aren’t loading right now.' });
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ count: counted.count, liked: mine.liked, available: true });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const limited = rateLimit(`like:${ip}`, 12);
  if (!limited.ok) {
    res.setHeader('Retry-After', limited.retryAfter);
    return res.status(429).json({ message: 'Too many likes. Please wait a minute and try again.' });
  }

  const body = readBody(req);
  const slug = readSlug(body.slug);
  if (!slug) return res.status(400).json({ message: 'Missing story.' });

  const visitorId = visitorIdFrom(req, body);
  setVisitorCookie(res, visitorId);
  const hash = visitorHash(ip, visitorId);

  const mine = await likedByVisitor(slug, hash);
  if (mine.error) {
    console.error('Like lookup failed:', mine.error);
    if (likesUnavailable(mine.error)) {
      return res.status(503).json({ message: 'Likes are coming soon.' });
    }
    return res.status(503).json({ message: 'Likes aren’t saving right now.' });
  }

  if (mine.liked) {
    const removed = await supabase
      .from('post_likes')
      .delete()
      .eq('slug', slug)
      .eq('visitor_hash', hash);
    if (removed.error) {
      console.error('Unlike failed:', removed.error);
      if (likesUnavailable(removed.error)) {
        return res.status(503).json({ message: 'Likes are coming soon.' });
      }
      return res.status(503).json({ message: 'Likes aren’t saving right now.' });
    }
  } else {
    const inserted = await supabase
      .from('post_likes')
      .insert({ slug, visitor_hash: hash });
    if (inserted.error) {
      const duplicate = inserted.error.code === '23505' || /duplicate key/i.test(inserted.error.message || '');
      if (!duplicate) {
        console.error('Like save failed:', inserted.error);
        if (likesUnavailable(inserted.error)) {
          return res.status(503).json({ message: 'Likes are coming soon.' });
        }
        return res.status(503).json({ message: 'Likes aren’t saving right now.' });
      }
    }
  }

  const counted = await countForSlug(slug);
  if (counted.error) {
    console.error('Like count failed:', counted.error);
    return res.status(503).json({ message: 'Likes aren’t saving right now.' });
  }
  const after = await likedByVisitor(slug, hash);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    count: counted.count,
    liked: after.error ? !mine.liked : after.liked,
    available: true,
  });
}
