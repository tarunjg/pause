import { supabase } from './supabase.js';
import { FIRST_STORY_BODY } from '../../src/blog/firstStoryBody.js';

export async function ensureStories() {
  const probe = await supabase.from('stories').select('id').limit(1);
  if (probe.error) return { ok: false, message: 'Stories table is not ready.' };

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

  return { ok: true };
}
