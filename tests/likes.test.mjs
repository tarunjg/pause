import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { call, startFakes } from './support/fake-services.mjs';

const fakes = await startFakes();
const likes = (await import('../api/likes.js')).default;

beforeEach(() => fakes.reset());
after(() => fakes.close());

const slug = 'when-$hit-hits-the-fan';
const visitor = { ip: '203.0.113.40', 'x-pause-visitor': 'visitor-aaa-111' };

test('likes: toggles one like per visitor and keeps the dollar slug', async () => {
  const empty = await call(likes, { query: { slug }, headers: visitor });
  assert.equal(empty.status, 200);
  assert.equal(empty.body.count, 0);
  assert.equal(empty.body.liked, false);

  const liked = await call(likes, {
    method: 'POST',
    headers: visitor,
    body: { slug, visitorId: visitor['x-pause-visitor'] },
  });
  assert.equal(liked.status, 200);
  assert.equal(liked.body.count, 1);
  assert.equal(liked.body.liked, true);
  assert.equal(fakes.db.post_likes.length, 1);
  assert.equal(fakes.db.post_likes[0].slug, slug);
  assert.equal(JSON.stringify(liked.body).includes('visitor_hash'), false);

  const again = await call(likes, { query: { slug: 'when-%24hit-hits-the-fan' }, headers: visitor });
  assert.equal(again.body.count, 1);
  assert.equal(again.body.liked, true);

  const other = await call(likes, {
    method: 'POST',
    headers: { ip: '203.0.113.41', 'x-pause-visitor': 'visitor-bbb-222' },
    body: { slug },
  });
  assert.equal(other.body.count, 2);

  const unliked = await call(likes, {
    method: 'POST',
    headers: visitor,
    body: { slug, visitorId: visitor['x-pause-visitor'] },
  });
  assert.equal(unliked.body.count, 1);
  assert.equal(unliked.body.liked, false);

  const listed = await call(likes, { headers: visitor });
  assert.equal(listed.status, 200);
  assert.equal(listed.body.counts[slug], 1);
});

test('likes: rejects a missing slug and stays quiet when the table is missing', async () => {
  assert.equal((await call(likes, { method: 'POST', body: {} })).status, 400);
  fakes.failTables.add('post_likes');
  const listed = await call(likes, { query: { slug } });
  assert.equal(listed.status, 200);
  assert.equal(listed.body.available, false);
  assert.equal(listed.body.count, 0);
  const all = await call(likes);
  assert.equal(all.body.available, false);
  assert.deepEqual(all.body.counts, {});
});

test('likes: public pages encode the slug and keep the most-loved section optional', async () => {
  const button = await readFile(new URL('../src/blog/LikeButton.jsx', import.meta.url), 'utf8');
  const list = await readFile(new URL('../src/blog/MostLoved.jsx', import.meta.url), 'utf8');
  const page = await readFile(new URL('../src/blog/BlogPostPage.jsx', import.meta.url), 'utf8');
  const cards = await readFile(new URL('../src/newsletter/NotesList.jsx', import.meta.url), 'utf8');
  assert.match(button, /encodeURIComponent\(slug\)/);
  assert.match(page, /<LikeButton slug=\{post\.slug\} \/>/);
  assert.match(page, /<MostLoved slug=\{post\.slug\} \/>/);
  assert.match(page, /<Comments slug=\{post\.slug\} \/>/);
  assert.match(list, /if \(!items\.length\) return null/);
  assert.match(cards, /note-card__likes/);
  assert.match(cards, /Most loved/);
});
