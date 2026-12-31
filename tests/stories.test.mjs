import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { call, startFakes } from './support/fake-services.mjs';
import { bodyToDoc, docToBody } from '../src/blog/storyDoc.js';
import { storySlug } from '../src/blog/parsePost.js';
import { FIRST_STORY_BODY } from '../src/blog/firstStoryBody.js';

const fakes = await startFakes();
const adminStories = (await import('../api/admin/stories.js')).default;
const adminStory = (await import('../api/admin/stories/[id].js')).default;
const publicStories = (await import('../api/blog/stories.js')).default;
const publicStory = (await import('../api/blog/story.js')).default;
const { setSessionCookie } = await import('../api/_lib/auth.js');

beforeEach(() => fakes.reset());
after(() => fakes.close());

const adminHeaders = () => {
  let cookie;
  setSessionCookie({ setHeader: (_, value) => { cookie = value.split(';')[0]; } }, process.env.ADMIN_SECRET);
  return { cookie };
};

test('story slug keeps the dollar sign', () => {
  assert.equal(storySlug('When $hit Hits the Fan'), 'when-$hit-hits-the-fan');
});

test('story editor: the live post body survives a document round trip', () => {
  assert.equal(docToBody(bodyToDoc(FIRST_STORY_BODY)), FIRST_STORY_BODY);
});

test('stories: drafts stay private, publish shows the story, unpublish hides it', async () => {
  const denied = await call(adminStories);
  assert.equal(denied.status, 401);

  const created = await call(adminStories, {
    method: 'POST',
    headers: adminHeaders(),
    body: { title: 'Throwaway story' },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'draft');
  assert.match(created.body.body_markdown, /^## First section/);

  const hidden = await call(publicStory, { query: { slug: created.body.slug } });
  assert.equal(hidden.status, 404);

  const saved = await call(adminStory, {
    method: 'PUT',
    query: { id: created.body.id },
    headers: adminHeaders(),
    body: { title: 'Throwaway story', slug: 'throwaway-story', body_markdown: '## A start\n\nHello.', dek: 'A short dek.' },
  });
  assert.equal(saved.status, 200);

  const published = await call(adminStory, {
    method: 'PUT',
    query: { id: created.body.id },
    headers: adminHeaders(),
    body: { action: 'publish', published_on: '2026-12-30' },
  });
  assert.equal(published.body.status, 'published');

  const shown = await call(publicStory, { query: { slug: 'throwaway-story' } });
  assert.equal(shown.status, 200);
  assert.equal(shown.body.body, '## A start\n\nHello.');

  const listed = await call(publicStories);
  assert.equal(listed.body.length, 1);

  await call(adminStory, {
    method: 'PUT',
    query: { id: created.body.id },
    headers: adminHeaders(),
    body: { action: 'unpublish' },
  });
  const gone = await call(publicStory, { query: { slug: 'throwaway-story' } });
  assert.equal(gone.status, 404);

  const removed = await call(adminStory, { method: 'DELETE', query: { id: created.body.id }, headers: adminHeaders() });
  assert.equal(removed.status, 200);
  assert.equal(fakes.db.stories.length, 0);
});

test('stories: a missing table stays unavailable so the file fallback can render', async () => {
  fakes.failTables.add('stories');
  const listed = await call(publicStories);
  assert.equal(listed.status, 503);
  const one = await call(publicStory, { query: { slug: 'when-$hit-hits-the-fan' } });
  assert.equal(one.status, 503);
});

test('story editor lives behind the admin password route', async () => {
  const router = await readFile(new URL('../src/router.jsx', import.meta.url), 'utf8');
  assert.match(router, /path: '\/admin\/editor'/);
  const app = await readFile(new URL('../src/admin/editor/StoryEditorApp.jsx', import.meta.url), 'utf8');
  assert.match(app, /AuthGate/);
  assert.match(app, /one key word/);
});
