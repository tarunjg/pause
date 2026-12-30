import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { call, startFakes } from './support/fake-services.mjs';

const fakes = await startFakes();
const comments = (await import('../api/comments.js')).default;
const adminComments = (await import('../api/admin/comments.js')).default;
const { setSessionCookie } = await import('../api/_lib/auth.js');

beforeEach(() => fakes.reset());
after(() => fakes.close());

const adminHeaders = () => {
  let cookie;
  setSessionCookie({ setHeader: (_, value) => { cookie = value.split(';')[0]; } }, process.env.ADMIN_SECRET);
  return { cookie };
};

test('comments: stores a first name and comment, newest last, and hides the IP hash', async () => {
  const slug = 'when-$hit-hits-the-fan';
  const first = await call(comments, {
    method: 'POST',
    headers: { ip: '203.0.113.10' },
    body: { slug, firstName: 'Maya', body: 'This helped.' },
  });
  assert.equal(first.status, 201);
  assert.equal(first.body.comment.firstName, 'Maya');
  assert.equal(first.body.comment.body, 'This helped.');
  assert.equal(first.body.comment.ip_hash, undefined);

  await call(comments, {
    method: 'POST',
    headers: { ip: '203.0.113.11' },
    body: { slug, firstName: 'Ken', body: '<script>alert(1)</script>' },
  });

  const listed = await call(comments, { query: { slug } });
  assert.equal(listed.status, 200);
  assert.deepEqual(listed.body.comments.map((comment) => comment.firstName), ['Maya', 'Ken']);
  assert.equal(listed.body.comments[1].body, '<script>alert(1)</script>');
  assert.equal(JSON.stringify(listed.body).includes('ip_hash'), false);
});

test('comments: rejects missing name, long comments, and the honeypot', async () => {
  const slug = 'when-$hit-hits-the-fan';
  assert.equal((await call(comments, { method: 'POST', body: { slug, firstName: '', body: 'Hi' } })).status, 400);
  assert.equal((await call(comments, { method: 'POST', body: { slug, firstName: 'Maya', body: 'x'.repeat(2001) } })).status, 400);
  const trapped = await call(comments, {
    method: 'POST',
    headers: { ip: '203.0.113.12' },
    body: { slug, firstName: 'Bot', body: 'Buy now', website: 'https://spam.test' },
  });
  assert.equal(trapped.status, 200);
  assert.equal(fakes.db.story_comments.length, 0);
});

test('comments: admin can delete a comment and strangers cannot', async () => {
  const created = await call(comments, {
    method: 'POST',
    headers: { ip: '203.0.113.13' },
    body: { slug: 'when-$hit-hits-the-fan', firstName: 'Maya', body: 'Please remove me.' },
  });
  const id = created.body.comment.id;
  assert.equal((await call(adminComments, { method: 'DELETE', query: { id } })).status, 401);
  const removed = await call(adminComments, { method: 'DELETE', query: { id }, headers: adminHeaders() });
  assert.equal(removed.status, 200);
  const listed = await call(comments, { query: { slug: 'when-$hit-hits-the-fan' } });
  assert.equal(listed.body.comments.length, 0);
});

test('comments: a missing table stays quiet and reports that comments are not available', async () => {
  fakes.failTables.add('story_comments');
  const listed = await call(comments, { query: { slug: 'when-$hit-hits-the-fan' } });
  assert.equal(listed.status, 200);
  assert.equal(listed.body.available, false);
  assert.deepEqual(listed.body.comments, []);
});

test('comments: public renderers write comment text as text, not HTML', async () => {
  const react = await readFile(new URL('../src/blog/Comments.jsx', import.meta.url), 'utf8');
  const page = await readFile(new URL('../api/newsletter/issue.js', import.meta.url), 'utf8');
  assert.equal(react.includes('dangerouslySetInnerHTML'), false);
  assert.match(react, /\{comment\.body\}/);
  assert.match(page, /text\.textContent = comment\.body/);
  assert.match(page, /Leave a comment/);
  assert.match(react, /Comments are coming soon/);
  assert.match(page, /Comments are coming soon/);
});

test('titles: Tarun and Michael are both Co-author', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const seo = await readFile(new URL('../src/seo-data.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  for (const text of [app, seo, html]) {
    assert.equal(text.includes('CEO'), false);
    assert.equal(text.includes('Co-author of Pause'), false);
    assert.equal(text.includes('Co-author with Dr. Michael Platt'), false);
    assert.equal(text.includes('Chief Science Officer'), false);
  }
  assert.match(app, /Tarun Galagali[\s\S]*Co-author/);
  assert.match(app, /Dr\. Michael Platt[\s\S]*Co-author/);
});
