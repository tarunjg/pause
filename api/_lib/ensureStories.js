import { readFileSync } from 'fs';
import { supabase } from './supabase.js';
import { FIRST_STORY_BODY } from '../../src/blog/firstStoryBody.js';

const MIGRATION = new URL('../../supabase/migrations/20261230234500_stories.sql', import.meta.url);

async function runSql(sql) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { ok: false, message: 'Supabase is not configured.' };

  const endpoints = [
    `${url}/pg/query`,
    `${url}/postgres/v1/query`,
  ];
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: sql }),
      });
      if (response.ok) return { ok: true };
    } catch (error) {
      console.error('Story SQL attempt failed:', error);
    }
  }
  return { ok: false, message: 'Could not run the stories migration with the current database access.' };
}

export async function ensureStories() {
  const probe = await supabase.from('stories').select('id').limit(1);
  if (probe.error) {
    let sql = '';
    try { sql = readFileSync(MIGRATION, 'utf8'); } catch { sql = ''; }
    if (!sql) return { ok: false, message: 'Stories table is missing.' };
    const migrated = await runSql(sql);
    if (!migrated.ok) return migrated;
  }

  const existing = await supabase.from('stories').select('id').eq('slug', 'when-$hit-hits-the-fan').limit(1);
  if (existing.error) return { ok: false, message: 'Stories table is not ready.' };
  if (!existing.data?.length) {
    const inserted = await supabase.from('stories').insert({
      slug: 'when-$hit-hits-the-fan',
      title: 'When $hit Hits the Fan',
      dek: 'The year I became a dad, life kept throwing curveballs. Then at 2 AM I found Jill Heinerth, a cave diver whose safety line snapped deep underwater, and what she did next.',
      label: 'Welcome to Pause Lab',
      author: 'Tarun Galagali',
      card_title: 'Nugget Number 1: When $hit Hits the Fan',
      body_markdown: FIRST_STORY_BODY,
      cover_image_url: '/stories/when-$hit-hits-the-fan/jill-card.jpg',
      cover_image_alt: 'Jill Heinerth smiling at the camera, wearing glasses and a black Suunto beanie in front of a brick wall.',
      share_image_url: '/stories/when-$hit-hits-the-fan/welcome-family.jpg',
      status: 'published',
      published_on: '2026-12-30',
      published_at: '2026-12-30T00:00:00Z',
    });
    if (inserted.error) return { ok: false, message: 'The first story could not be saved.' };
  }

  const bucket = await supabase.storage.getBucket('pause-story-images');
  if (bucket.error) {
    const created = await supabase.storage.createBucket('pause-story-images', { public: true, fileSizeLimit: 10485760 });
    if (created.error && !/already exists/i.test(created.error.message || '')) {
      console.error('Story image bucket failed:', created.error);
    }
  }
  return { ok: true };
}
