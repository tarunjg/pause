import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { call, startFakes } from './support/fake-services.mjs';
import { SAMPLE_BODY, SAMPLE_ISSUES, SAMPLE_VIDEO_ISSUE } from './support/sample-issues.mjs';

const fakes = await startFakes();
const load = async (path) => (await import(`../api/${path}.js`)).default;
const [posts, rss, subscribe, issue, unsubscribe, connect, send, testSend, cron, legacySend, importContacts, adminPosts, adminPost, sitemap] = await Promise.all([
  'blog/posts', 'blog/rss', 'newsletter/subscribe', 'newsletter/issue', 'unsubscribe', 'connect',
  'admin/posts/[id]/send', 'admin/posts/[id]/test-send', 'cron/send-scheduled', 'send-newsletter',
  'import-contacts', 'admin/posts', 'admin/posts/[id]', 'sitemap',
].map(load));
const { publishPost, sendIssue } = await import('../api/_lib/deliver.js');
const { newsletterEmail, welcomeEmail, newsletterWelcomeEmail, greetingFirstName, welcomeGreeting, inlineBodyStyles } = await import('../api/_lib/emails.js');
const { parseVideo } = await import('../api/_lib/video.js');
const { excerpt, isValidEmail, slugify } = await import('../api/_lib/text.js');
const { setSessionCookie } = await import('../api/_lib/auth.js');

const logged = [];
console.error = (...args) => logged.push(args);

const PLACEHOLDER_ADDRESS = '123 Placeholder Ave, Example City, ST 00000';

beforeEach(() => {
  fakes.reset();
  logged.length = 0;
  process.env.NEWSLETTER_POSTAL_ADDRESS = PLACEHOLDER_ADDRESS;
});
after(() => fakes.close());

const adminHeaders = () => {
  let cookie;
  setSessionCookie({ setHeader: (_, value) => { cookie = value.split(';')[0]; } }, process.env.ADMIN_SECRET);
  return { cookie };
};
const draft = (extra) => fakes.add('pause_posts', {
  title: 'Don’t rush', body_html: '<p>Hi.</p>', body_text: 'Hi.', cover_image_url: 'https://x.test/c.jpg', ...extra,
});
const signup = (body) => call(subscribe, { method: 'POST', body });

test('posts: returns published issues, newest first, without drafts or full bodies', async () => {
  [...SAMPLE_ISSUES].reverse().forEach((row) => fakes.add('pause_posts', row));
  draft();
  draft({ status: 'sent', slug: null });
  const { status, body } = await call(posts);
  assert.equal(status, 200);
  assert.deepEqual(body.map((p) => p.slug), SAMPLE_ISSUES.map((p) => p.slug));
  assert.deepEqual(Object.keys(body[0]).sort(), ['cover_image_url', 'excerpt', 'id', 'sent_at', 'slug', 'title']);
  assert.ok(body[0].excerpt.length <= 181 && body[0].excerpt.endsWith('…'));
});

test('posts: no issues is an empty 200', async () => {
  const { status, body } = await call(posts);
  assert.equal(status, 200);
  assert.deepEqual(body, []);
});

test('posts: a database failure is a logged, uncached 503', async () => {
  fakes.failTables.add('pause_posts');
  const { status, headers, body } = await call(posts);
  assert.equal(status, 503);
  assert.equal(headers['cache-control'], 'no-store');
  assert.ok(body.message);
  assert.equal(logged[0][1].code, 'PGRST205');
});

test('posts: rejects other methods', async () => {
  assert.equal((await call(posts, { method: 'POST' })).status, 405);
});

test('rss: lists published issues with escaped text and public links', async () => {
  fakes.add('pause_posts', { ...SAMPLE_ISSUES[0], title: 'Fear & <calm>', body_text: 'Tom &amp; Jo ]]> end' });
  const { status, headers, body } = await call(rss);
  assert.equal(status, 200);
  assert.match(headers['content-type'], /rss\+xml/);
  assert.match(body, /<title>Fear &amp; &lt;calm&gt;<\/title>/);
  assert.match(body, /<description>Tom &amp; Jo \]\]&gt; end<\/description>/);
  assert.match(body, /<link>https:\/\/www\.pauselab\.org\/newsletter\/the-breath-before-the-meeting<\/link>/);
  assert.match(body, /<pubDate>Tue, 15 Dec 2026 15:00:00 GMT<\/pubDate>/);
});

test('rss: no newsletter issues still lists the first Nugget', async () => {
  const { status, body } = await call(rss);
  assert.equal(status, 200);
  assert.match(body, /<\/channel>/);
  assert.match(body, /<title>When \$hit Hits the Fan<\/title>/);
  assert.match(body, /<link>https:\/\/www\.pauselab\.org\/blog\/when-\$hit-hits-the-fan<\/link>/);
});

test('rss: a database failure is a 503, not an empty feed', async () => {
  fakes.failTables.add('pause_posts');
  const { status, headers, body } = await call(rss);
  assert.equal(status, 503);
  assert.equal(headers['cache-control'], 'no-store');
  assert.doesNotMatch(body, /<rss/);
  assert.equal(logged.length, 1);
});

test('subscribe: saves a new contact and sends one welcome email', async () => {
  const { status, body } = await signup({ email: '  Maya@Example.com ', firstName: ' Maya ' });
  assert.equal(status, 200);
  assert.equal(body.status, 'subscribed');
  const [contact] = fakes.db.contacts;
  assert.equal(contact.email, 'maya@example.com');
  assert.equal(contact.first_name, 'Maya');
  assert.equal(contact.subscribed, true);
  assert.deepEqual(contact.interests, ['newsletter']);
  assert.equal(fakes.emails.length, 1);
  assert.equal(fakes.emails[0].to, 'maya@example.com');
  assert.equal(fakes.emails[0].from, 'Tarun Galagali <tarun@pauselab.org>');
  assert.equal(fakes.emails[0].reply_to, 'Tarun Galagali <tarun@pauselab.org>');
  assert.equal(fakes.emails[0].subject, 'Welcome to Pause Lab');
  assert.match(fakes.emails[0].text, /^Hey Maya,/);
  assert.match(fakes.emails[0].text, /When \$hit Hits the Fan/);
  assert.doesNotMatch(fakes.emails[0].html, /PAUSE LAB|pause-lab-email/);
  assert.ok(fakes.emails[0].html.includes(`/api/unsubscribe?token=${contact.unsubscribe_token}`));
});

test('subscribe: first name is optional and a blank name greets with Hey,', async () => {
  assert.equal((await signup({ email: 'a@example.com' })).status, 200);
  assert.equal(fakes.db.contacts[0].first_name, null);
  assert.match(fakes.emails[0].text, /^Hey,\n/);
  assert.doesNotMatch(fakes.emails[0].text, /Hey there,/);
});

test('subscribe: a full name greets with the first word only', async () => {
  assert.equal((await signup({ email: 'maya@example.com', firstName: 'Maya Chen' })).status, 200);
  assert.equal(fakes.db.contacts[0].first_name, 'Maya Chen');
  assert.match(fakes.emails[0].text, /^Hey Maya,/);
  assert.doesNotMatch(fakes.emails[0].text, /Hey Maya Chen,/);
});

test('subscribe: rejects invalid emails before touching the database', async () => {
  let queries = 0;
  fakes.onQuery = () => { queries += 1; };
  for (const email of ['', 'nope', 'a@b', 'a b@c.com', `${'x'.repeat(250)}@a.com`, 42, undefined]) {
    const { status, body } = await signup({ email });
    assert.equal(status, 400);
    assert.equal(body.field, 'email');
  }
  assert.equal((await signup(undefined)).status, 400);
  assert.equal((await signup('not json')).status, 400);
  assert.equal(queries, 0);
});

test('subscribe: a duplicate is reported kindly, unchanged, and not emailed again', async () => {
  fakes.add('contacts', { email: 'maya@example.com', first_name: 'Maya', source: 'import' });
  const { status, body } = await signup({ email: 'MAYA@example.com', firstName: 'Other' });
  assert.equal(status, 200);
  assert.deepEqual(body, { status: 'already_subscribed', message: "You're already subscribed." });
  assert.equal(fakes.db.contacts.length, 1);
  assert.equal(fakes.db.contacts[0].first_name, 'Maya');
  assert.equal(fakes.emails.length, 0);
});

test('subscribe: a race lost to the unique index counts as already subscribed', async () => {
  fakes.onQuery = (method) => {
    if (method === 'POST') fakes.add('contacts', { email: 'maya@example.com' });
  };
  const { status, body } = await signup({ email: 'maya@example.com' });
  assert.equal(status, 200);
  assert.equal(body.status, 'already_subscribed');
  assert.equal(fakes.emails.length, 0);
});

test('subscribe: someone who left can come back', async () => {
  fakes.add('contacts', { email: 'maya@example.com', first_name: 'Maya', subscribed: false });
  assert.equal((await signup({ email: 'maya@example.com' })).body.status, 'subscribed');
  assert.equal(fakes.db.contacts[0].subscribed, true);
  assert.equal(fakes.db.contacts[0].first_name, 'Maya');
  assert.equal(fakes.emails.length, 1);
});

test('subscribe: a database failure is a 503 and sends nothing', async () => {
  fakes.failTables.add('contacts');
  const { status, body } = await signup({ email: 'maya@example.com' });
  assert.equal(status, 503);
  assert.match(body.message, /hello@pauselab\.org/);
  assert.equal(fakes.emails.length, 0);
  assert.equal(logged.length, 1);
});

test('subscribe: a failed welcome email does not lose the signup', async () => {
  fakes.resendErrors.push({ statusCode: 422, name: 'validation_error', message: 'no' });
  assert.equal((await signup({ email: 'maya@example.com' })).status, 200);
  assert.equal(fakes.db.contacts.length, 1);
  assert.match(logged[0][0], /Welcome email failed/);
});

test('subscribe: limits repeat attempts and rejects GET', async () => {
  const headers = { ip: 'same-ip', 'x-forwarded-for': 'same-ip' };
  const tries = [];
  for (let i = 0; i < 6; i += 1) tries.push((await call(subscribe, { method: 'POST', headers, body: {} })).status);
  assert.deepEqual(tries, [400, 400, 400, 400, 400, 429]);
  assert.equal((await call(subscribe)).status, 405);
});

test('issue page: renders a shareable article with a subscribe form', async () => {
  fakes.add('pause_posts', { ...SAMPLE_ISSUES[0], title: 'Calm </script><b>&' });
  const { status, body } = await call(issue, { query: { slug: SAMPLE_ISSUES[0].slug } });
  assert.equal(status, 200);
  assert.match(body, /<h1>Calm &lt;\/script&gt;&lt;b&gt;&amp;<\/h1>/);
  assert.match(body, /<link rel="canonical" href="https:\/\/www\.pauselab\.org\/newsletter\/the-breath-before-the-meeting">/);
  assert.match(body, /property="og:title"/);
  assert.match(body, /name="twitter:title"/);
  assert.match(body, /name="twitter:image"/);
  assert.match(body, /id="subscribe"/);
  assert.match(body, /Leave a comment/);
  assert.equal(body.indexOf('Leave a comment') < body.indexOf('id="subscribe"'), true);
  const [, jsonLd] = /ld\+json">(.*?)<\/script>/s.exec(body);
  assert.equal(JSON.parse(jsonLd).headline, 'Calm </script><b>&');
});

test('sitemap: lists public routes and published issues', async () => {
  fakes.add('pause_posts', SAMPLE_ISSUES[0]);
  draft({ slug: 'secret-draft' });
  const { status, headers, body } = await call(sitemap);
  assert.equal(status, 200);
  assert.match(headers['content-type'], /xml/);
  assert.match(body, /<loc>https:\/\/www\.pauselab\.org\/<\/loc>/);
  assert.match(body, /<loc>https:\/\/www\.pauselab\.org\/connect<\/loc>/);
  assert.match(body, /<loc>https:\/\/www\.pauselab\.org\/newsletter<\/loc>/);
  assert.match(body, /<loc>https:\/\/www\.pauselab\.org\/blog<\/loc>/);
  assert.match(body, /<loc>https:\/\/www\.pauselab\.org\/blog\/when-\$hit-hits-the-fan<\/loc>/);
  assert.match(body, /<loc>https:\/\/www\.pauselab\.org\/newsletter\/the-breath-before-the-meeting<\/loc>/);
  assert.doesNotMatch(body, /secret-draft|\/admin/);
});

test('sitemap: still lists public routes when issues cannot load', async () => {
  fakes.failTables.add('pause_posts');
  const { status, headers, body } = await call(sitemap);
  assert.equal(status, 200);
  assert.equal(headers['cache-control'], 'no-store');
  assert.match(body, /<loc>https:\/\/www\.pauselab\.org\/<\/loc>/);
  assert.equal(logged.length, 1);
});

test('robots.txt disallows admin and points at the sitemap', async () => {
  const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8');
  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /Disallow: \/keystatic/);
  assert.match(robots, /Sitemap: https:\/\/www\.pauselab\.org\/sitemap\.xml/);
});

test('issue page: 404 for drafts and unknown slugs, 503 when the database fails', async () => {
  draft({ slug: 'secret' });
  assert.equal((await call(issue, { query: { slug: 'secret' } })).status, 404);
  const missing = await call(issue, { query: { slug: 'nope' } });
  assert.equal(missing.status, 404);
  assert.match(missing.body, /We can’t find that story/);
  assert.equal(missing.headers['cache-control'], 'no-store');
  fakes.failTables.add('pause_posts');
  assert.equal((await call(issue, { query: { slug: 'nope' } })).status, 503);
});

test('unsubscribe: works by GET and one-click POST, and explains bad links', async () => {
  for (const method of ['GET', 'POST']) {
    const contact = fakes.add('contacts', { email: `${method}@example.com` });
    const { status, body } = await call(unsubscribe, { method, query: { token: contact.unsubscribe_token } });
    assert.equal(status, 200);
    assert.match(body, /You’re unsubscribed/);
    assert.equal(contact.subscribed, false);
  }
  assert.equal((await call(unsubscribe, { query: { token: 'test' } })).status, 400);
  assert.equal((await call(unsubscribe)).status, 400);
  fakes.failTables.add('contacts');
  assert.equal((await call(unsubscribe, { query: { token: 'x' } })).status, 503);
});

test('connect: still saves the inquiry and sends the welcome', async () => {
  const body = { firstName: 'Maya', email: 'maya@example.com', interests: ['org'] };
  assert.equal((await call(connect, { method: 'POST', body })).status, 200);
  assert.deepEqual(fakes.db.contacts[0].interests, ['newsletter', 'org']);
  assert.match(fakes.emails[0].html, /bring Pause to your org/);
});

test('send: reaches every subscriber past the 1,000-row cap, once each', async () => {
  for (let i = 0; i < 1717; i += 1) fakes.add('contacts', { email: `c${i}@example.com`, created_at: String(1e6 + i) });
  fakes.add('contacts', { email: 'left@example.com', subscribed: false });
  const post = draft();
  const result = await publishPost(post, { pauseMs: 0 });
  assert.deepEqual([result.ok, result.sent, result.failed], [true, 1717, 0]);
  assert.equal(new Set(fakes.emails.map((e) => e.to)).size, 1717);
  assert.ok(!fakes.emails.some((e) => e.to === 'left@example.com'));
  assert.deepEqual(fakes.batchCalls.map((c) => c.size), [...Array(17).fill(100), 17]);
  assert.equal(new Set(fakes.batchCalls.map((c) => c.key)).size, 18);
  assert.equal(post.status, 'sent');
  assert.equal(post.slug, 'dont-rush');
  assert.equal(post.recipients_count, 1717);
  const [email] = fakes.emails;
  assert.ok(email.html.includes('https://www.pauselab.org/newsletter/dont-rush'));
  assert.equal(email.headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
  assert.match(email.html, /You’re getting this because you signed up or Tarun added you\./);
  assert.ok(email.html.includes(PLACEHOLDER_ADDRESS));
  assert.ok(email.text.includes(PLACEHOLDER_ADDRESS));
});

test('send: counts Resend rejections as failures, not deliveries', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  fakes.add('contacts', { email: 'broken' });
  const result = await publishPost(draft(), { pauseMs: 0 });
  assert.deepEqual([result.sent, result.failed], [1, 1]);
});

test('send: retries rate limits with the same idempotency key', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  fakes.resendErrors.push({ statusCode: 429, name: 'rate_limit_exceeded', message: 'slow down' });
  const result = await publishPost(draft(), { pauseMs: 0 });
  assert.equal(result.sent, 1);
  assert.equal(fakes.batchCalls.length, 2);
  assert.equal(fakes.batchCalls[0].key, fakes.batchCalls[1].key);
});

test('send: if nothing goes out, the post stays a draft', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  fakes.resendErrors.push({ statusCode: 403, name: 'invalid_api_key', message: 'bad key' });
  const post = draft();
  const result = await publishPost({ ...post }, { pauseMs: 0 });
  assert.deepEqual([result.ok, result.status, post.status], [false, 502, 'draft']);
  assert.equal(fakes.db.newsletter_sends.length, 0);
});

test('send: two sends at once deliver once', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  const post = draft();
  const snapshot = { ...post };
  const results = await Promise.all([publishPost({ ...snapshot }, { pauseMs: 0 }), publishPost({ ...snapshot }, { pauseMs: 0 })]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  assert.equal(fakes.emails.length, 1);
});

test('admin send and test-send endpoints', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  const post = draft();
  const request = { method: 'POST', query: { id: post.id }, headers: adminHeaders() };
  assert.equal((await call(send, { ...request, headers: {} })).status, 401);

  const preview = await call(testSend, request);
  assert.equal(preview.body.recipient, 'tarun@pauselab.org');
  assert.equal(fakes.emails[0].subject, '[TEST] Don’t rush');
  assert.doesNotMatch(fakes.emails[0].html, /<h1[^>]*>\[TEST\]/);
  assert.ok(fakes.emails[0].html.includes(PLACEHOLDER_ADDRESS));
  assert.ok(fakes.emails[0].text.includes(PLACEHOLDER_ADDRESS));

  fakes.resendErrors.push({ statusCode: 403, name: 'invalid_api_key', message: 'bad key' });
  assert.equal((await call(testSend, request)).status, 502);

  const sent = await call(send, request);
  assert.deepEqual([sent.status, sent.body.sent, sent.body.slug], [200, 1, 'dont-rush']);
  assert.equal((await call(send, request)).status, 400);
});

test('cron sends due posts only', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  const due = draft({ status: 'scheduled', scheduled_at: '2020-01-01T00:00:00.000Z' });
  const later = draft({ title: 'Later', status: 'scheduled', scheduled_at: '2999-01-01T00:00:00.000Z' });
  assert.equal((await call(cron)).status, 401);
  const { body } = await call(cron, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  assert.equal(body.processed, 1);
  assert.deepEqual([due.status, later.status], ['sent', 'scheduled']);
});

test('the ADMIN_SECRET endpoint still sends, without a public link', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  const { body } = await call(legacySend, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.ADMIN_SECRET}` },
    body: { subject: 'Hello', bodyHtml: '<p>Hi</p>' },
  });
  assert.equal(body.sent, 1);
  assert.doesNotMatch(fakes.emails[0].html, /Read on pauselab/);
});

test('newsletter email: has every part and escapes personal data', () => {
  const { subject, html, text } = newsletterEmail({
    subject: 'Calm & clear',
    bodyHtml: SAMPLE_BODY,
    firstName: '<img src=x>',
    coverImageUrl: 'https://x.test/c.jpg?a=1&b=2',
    issueUrl: 'https://www.pauselab.org/newsletter/calm',
    sentAt: '2026-12-15T15:00:00Z',
    unsubscribeUrl: 'https://www.pauselab.org/api/unsubscribe?token=abc',
  });
  assert.equal(subject, 'Calm & clear');
  assert.match(html, /PAUSE LAB/);
  assert.match(html, /<h1[^>]*>Calm &amp; clear<\/h1>/);
  assert.match(html, /December 15, 2026/);
  assert.match(html, /Hey &lt;img src=x&gt;,/);
  assert.match(html, /c\.jpg\?a=1&amp;b=2/);
  assert.match(html, /href="https:\/\/www\.pauselab\.org\/newsletter\/calm"[^>]*>Read on pauselab\.org</);
  assert.match(html, /href="https:\/\/www\.pauselab\.org\/api\/unsubscribe\?token=abc"[^>]*>Unsubscribe</);
  assert.match(html, /You’re getting this because you signed up or Tarun added you\./);
  assert.doesNotMatch(html, /subscribed at pauselab\.org/);
  assert.doesNotMatch(html, /undefined|null|\{\{/);
  assert.match(text, /- One long exhale before I join a call\./);
  assert.match(text, /You’re getting this because you signed up or Tarun added you\. Unsubscribe: https:\/\/www\.pauselab\.org\/api\/unsubscribe\?token=abc/);
  assert.doesNotMatch(text, /You subscribed at pauselab\.org/);
  assert.doesNotMatch(text, /<(p|a|h2|ul|li|blockquote)\b/);
});

test('newsletter email: prints an escaped postal address under unsubscribe', () => {
  const postalAddress = '123 Placeholder Ave, Example City <b>& ST 00000';
  const { html, text } = newsletterEmail({
    subject: 'Hi', bodyHtml: '<p>Hi.</p>', unsubscribeUrl: 'https://x.test/u', postalAddress,
  });
  assert.match(html, /Unsubscribe<\/a>[\s\S]*123 Placeholder Ave, Example City &lt;b&gt;&amp; ST 00000/);
  assert.doesNotMatch(html, /<b>& ST 00000/);
  assert.match(text, /Unsubscribe: https:\/\/x\.test\/u\n\n123 Placeholder Ave, Example City <b>& ST 00000$/);
});

test('newsletter email: omits the postal address line when none is given', () => {
  const { html, text } = newsletterEmail({
    subject: 'Hi', bodyHtml: '<p>Hi.</p>', unsubscribeUrl: 'https://x.test/u',
  });
  assert.match(html, />Unsubscribe<\/a>/);
  assert.doesNotMatch(html, /Placeholder Ave/);
  assert.doesNotMatch(text, /Placeholder Ave/);
  assert.match(text, /Unsubscribe: https:\/\/x\.test\/u$/);
});

test('newsletter email: styles every editor element inline', () => {
  const html = inlineBodyStyles('<h2>a</h2><ul><li><p>b</p></li></ul><p>c <a target="_blank" href="u?a>b">d</a></p><blockquote><p>e</p></blockquote><img src="i.png"/><hr><pre>x</pre>');
  for (const tag of ['h2', 'ul', 'li', 'a', 'blockquote', 'img', 'hr']) assert.match(html, new RegExp(`<${tag}[^]*?style="`));
  assert.match(html, /<li style="[^"]*"><p style="margin:0;/);
  assert.match(html, /<blockquote style="[^"]*"><p style="[^"]*font-style:italic/);
  assert.match(html, /<a target="_blank" href="u\?a>b" style="/);
  assert.match(html, /<pre>x<\/pre>/);
  assert.match(inlineBodyStyles('<p style="text-align:center">x</p>'), /<p style="margin[^"]*text-align:center">/);
});

test('newsletter welcome: uses the first word, the approved copy, and no banner', () => {
  assert.equal(greetingFirstName('  Maya Chen '), 'Maya');
  assert.equal(greetingFirstName(''), '');
  assert.equal(greetingFirstName(null), '');
  assert.equal(welcomeGreeting('Maya Chen'), 'Hey Maya,');
  assert.equal(welcomeGreeting(''), 'Hey,');
  assert.equal(newsletterWelcomeEmail('', 'https://x.test/u').text.startsWith('Hey,\n'), true);
  const { subject, html, text } = newsletterWelcomeEmail('Maya Chen', 'https://www.pauselab.org/api/unsubscribe?token=abc');
  assert.equal(subject, 'Welcome to Pause Lab');
  assert.doesNotMatch(text, /Welcome to Nuggets of Wisdom/);
  assert.doesNotMatch(html, /Welcome to Nuggets of Wisdom/);
  assert.match(text, /^Hey Maya,\n\nThanks for subscribing\./);
  assert.match(text, /I hope you'll enjoy following the journey\./);
  assert.match(text, /When \$hit Hits the Fan \(https:\/\/www\.pauselab\.org\/blog\/when-\$hit-hits-the-fan\)/);
  assert.match(text, /It comes straight to me\.\n\nTarun\n\nUnsubscribe: https:\/\/www\.pauselab\.org\/api\/unsubscribe\?token=abc$/);
  assert.match(html, /<a href="https:\/\/www\.pauselab\.org\/blog\/when-\$hit-hits-the-fan">When \$hit Hits the Fan<\/a>/);
  assert.doesNotMatch(html, /<img\b|PAUSE LAB/);
  assert.doesNotMatch(text, /Pause movement/);
});

test('welcome email: greets by name and links to unsubscribe', () => {
  const { html, text } = welcomeEmail('Maya', ['newsletter'], 'https://www.pauselab.org/api/unsubscribe?token=abc');
  assert.match(html, /Hey Maya,/);
  assert.match(html, /token=abc"/);
  assert.match(text, /token=abc/);
  assert.match(html, /You’re getting this because you signed up at pauselab\.org\./);
  assert.doesNotMatch(html, new RegExp(PLACEHOLDER_ADDRESS));
  assert.doesNotMatch(text, new RegExp(PLACEHOLDER_ADDRESS));
});

// Emails and function-rendered pages reference these by URL, so the build can't catch a missing one.
test('branding: emails and pages show the logo, and every brand file they use exists', async () => {
  const newsletter = newsletterEmail({ subject: 'Hi', bodyHtml: '<p>Hi.</p>', unsubscribeUrl: 'https://x.test/u' }).html;
  const welcome = welcomeEmail('Maya', [], 'https://x.test/u').html;
  for (const html of [newsletter, welcome]) {
    assert.match(html, /<img src="https:\/\/www\.pauselab\.org\/brand\/[\w-]+\.png" alt="PAUSE LAB" width="\d+" height="\d+"/);
  }

  fakes.add('pause_posts', SAMPLE_ISSUES[0]);
  const { body } = await call(issue, { query: { slug: SAMPLE_ISSUES[0].slug } });
  assert.match(body, /<a class="logo" href="\/"><img [^>]*alt="Pause Lab"/);
  assert.match(body, /rel="apple-touch-icon"/);

  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const used = [newsletter, welcome, body, home].join().match(/\/(?:brand\/[\w-]+\.png|favicon\.\w+|apple-touch-icon\.png)/g);
  for (const path of new Set(used)) await access(new URL(`../public${path}`, import.meta.url));
});

test('text helpers', () => {
  assert.equal(excerpt('one two three four', 9), 'one two…');
  assert.equal(excerpt('Tom &amp; Jo&#39;s'), "Tom & Jo's");
  assert.equal(slugify('  Why “calm” isn’t slow!  '), 'why-calm-isnt-slow');
  assert.ok(isValidEmail('a.b+c@d.co'));
  assert.ok(!isValidEmail('a@b'));
});

test('sendIssue with no contacts sends nothing', async () => {
  assert.deepEqual(await sendIssue({ issue: {}, contacts: [], key: 'k' }), { sent: 0, failed: 0 });
});

test('issue emails include the postal address; public pages, APIs, RSS, and the welcome email do not', async () => {
  fakes.add('pause_posts', SAMPLE_ISSUES[0]);
  const pages = await Promise.all([
    call(posts),
    call(rss),
    call(issue, { query: { slug: SAMPLE_ISSUES[0].slug } }),
    call(sitemap),
  ]);
  for (const { status, body } of pages) {
    assert.equal(status, 200);
    assert.doesNotMatch(JSON.stringify(body), /Placeholder Ave/);
  }

  assert.equal((await signup({ email: 'maya@example.com', firstName: 'Maya' })).status, 200);
  assert.equal(fakes.emails.length, 1);
  assert.doesNotMatch(fakes.emails[0].html, /Placeholder Ave/);
  assert.doesNotMatch(fakes.emails[0].text, /Placeholder Ave/);
});

test('real sends stop with a clear admin error when the postal address is empty', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  const post = draft();
  const due = draft({ title: 'Due', status: 'scheduled', scheduled_at: '2020-01-01T00:00:00.000Z' });
  const request = { method: 'POST', query: { id: post.id }, headers: adminHeaders() };

  for (const value of [undefined, '', '   ']) {
    if (value === undefined) delete process.env.NEWSLETTER_POSTAL_ADDRESS;
    else process.env.NEWSLETTER_POSTAL_ADDRESS = value;

    const sent = await call(send, request);
    assert.equal(sent.status, 400);
    assert.match(sent.body.message, /NEWSLETTER_POSTAL_ADDRESS/);
    assert.equal(post.status, 'draft');

    const cronResult = await call(cron, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
    assert.equal(cronResult.status, 200);
    assert.equal(cronResult.body.results[0].ok, false);
    assert.match(cronResult.body.results[0].message, /NEWSLETTER_POSTAL_ADDRESS/);
    assert.equal(due.status, 'scheduled');

    const legacy = await call(legacySend, {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.ADMIN_SECRET}` },
      body: { subject: 'Hello', bodyHtml: '<p>Hi</p>' },
    });
    assert.equal(legacy.status, 400);
    assert.match(legacy.body.message, /NEWSLETTER_POSTAL_ADDRESS/);

    const result = await publishPost({ ...post }, { pauseMs: 0 });
    assert.deepEqual([result.ok, result.status], [false, 400]);
    assert.match(result.message, /NEWSLETTER_POSTAL_ADDRESS/);
    await assert.rejects(
      () => sendIssue({ issue: { subject: 'Hi', bodyHtml: '<p>Hi.</p>' }, contacts: fakes.db.contacts, key: 'k', pauseMs: 0 }),
      /NEWSLETTER_POSTAL_ADDRESS/,
    );
  }

  assert.equal(fakes.emails.length, 0);
  assert.equal(fakes.db.newsletter_sends.length, 0);
});

test('test sends may go out without a postal address, and include it when set', async () => {
  const post = draft();
  const request = { method: 'POST', query: { id: post.id }, headers: adminHeaders() };

  delete process.env.NEWSLETTER_POSTAL_ADDRESS;
  const without = await call(testSend, request);
  assert.equal(without.status, 200);
  assert.equal(fakes.emails.length, 1);
  assert.doesNotMatch(fakes.emails[0].html, /Placeholder Ave/);
  assert.match(fakes.emails[0].html, />Unsubscribe<\/a>/);
  assert.match(fakes.emails[0].text, /Unsubscribe: /);

  process.env.NEWSLETTER_POSTAL_ADDRESS = PLACEHOLDER_ADDRESS;
  const withAddress = await call(testSend, request);
  assert.equal(withAddress.status, 200);
  assert.equal(fakes.emails.length, 2);
  assert.ok(fakes.emails[1].html.includes(PLACEHOLDER_ADDRESS));
  assert.ok(fakes.emails[1].text.includes(PLACEHOLDER_ADDRESS));
});

const FILE_URL = 'https://abc.supabase.co/storage/v1/object/public/videos/arrive.mp4';

test('video links: recognizes each provider and file type', () => {
  const embed = (url) => parseVideo(url)?.embedUrl;
  const yt = 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0&playsinline=1';
  for (const url of [
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ&list=x', ' https://youtu.be/aqz-KE-bpKQ?si=abc ',
    'https://m.youtube.com/watch?v=aqz-KE-bpKQ', 'https://www.youtube.com/embed/aqz-KE-bpKQ', 'https://youtube.com/live/aqz-KE-bpKQ',
  ]) assert.equal(embed(url), yt, url);
  assert.equal(embed('https://youtu.be/aqz-KE-bpKQ?t=42s'), `${yt}&start=42`);
  assert.equal(parseVideo('https://youtube.com/shorts/aqz-KE-bpKQ').portrait, true);

  assert.equal(embed('https://vimeo.com/76979871'), 'https://player.vimeo.com/video/76979871?dnt=1');
  assert.equal(embed('https://vimeo.com/channels/staffpicks/76979871'), 'https://player.vimeo.com/video/76979871?dnt=1');
  for (const url of ['https://vimeo.com/76979871/8272103f6e', 'https://player.vimeo.com/video/76979871?h=8272103f6e']) {
    assert.equal(embed(url), 'https://player.vimeo.com/video/76979871?dnt=1&h=8272103f6e', url);
  }

  const id = '0123456789abcdef0123456789abcdef';
  for (const kind of ['share', 'embed']) assert.equal(embed(`https://www.loom.com/${kind}/${id}?sid=1`), `https://www.loom.com/embed/${id}`);

  assert.deepEqual(parseVideo(FILE_URL), { provider: 'File', src: FILE_URL, type: 'video/mp4' });
  assert.equal(parseVideo('https://x.test/a.WEBM?token=1').type, 'video/webm');
});

test('video links: refuses anything that would not play', () => {
  for (const url of [
    '', null, undefined, 'nope', 'javascript:alert(1)//a.mp4', 'http://x.test/a.mp4', 'https://x.test/a.mov', 'https://x.test/page',
    'https://youtube.com/@pauselab', 'https://youtube.com.evil.test/watch?v=aqz-KE-bpKQ', 'https://vimeo.com/about',
    'https://loom.com/share/short', 'https://youtu.be/aqz-KE-bpKQ"onload="x',
  ]) assert.equal(parseVideo(url), null, String(url));
});

const issueHtml = async (extra) => {
  fakes.add('pause_posts', { ...SAMPLE_VIDEO_ISSUE, ...extra });
  const { status, body } = await call(issue, { query: { slug: SAMPLE_VIDEO_ISSUE.slug } });
  assert.equal(status, 200);
  return body;
};

test('issue page: embeds a hosted video with its caption in place of the cover', async () => {
  const body = await issueHtml({ video_caption: 'Calm "<b>&' });
  assert.match(body, /<iframe src="https:\/\/www\.youtube-nocookie\.com\/embed\/aqz-KE-bpKQ\?rel=0&amp;playsinline=1" title="Calm &quot;&lt;b&gt;&amp;"/);
  assert.match(body, /referrerpolicy="strict-origin-when-cross-origin"/);
  assert.match(body, /<figcaption>Calm &quot;&lt;b&gt;&amp;<\/figcaption>/);
  assert.doesNotMatch(body, /<img class="cover"|<video/);
});

test('issue page: plays a video file natively, with the poster or else the cover', async () => {
  const body = await issueHtml({ video_url: FILE_URL, video_caption: null });
  assert.match(body, /<video controls playsinline preload="metadata"[^>]* poster="\/art\/ink\/pause-breath\.jpg" aria-label="Video">/);
  assert.ok(body.includes(`<source src="${FILE_URL}" type="video/mp4">`));
  assert.doesNotMatch(body, /<iframe|<figcaption>/);

  fakes.reset();
  assert.match(await issueHtml({ video_url: FILE_URL, video_poster_url: 'https://x.test/p.jpg?a=1&b=2' }), /poster="https:\/\/x\.test\/p\.jpg\?a=1&amp;b=2"/);
});

test('issue page: without a usable video it shows the cover', async () => {
  const body = await issueHtml({ video_url: 'https://x.test/page' });
  assert.match(body, /<img class="cover"/);
  assert.doesNotMatch(body, /<figure|<iframe|<video/);
});

const videoEmail = (extra) => newsletterEmail({
  subject: 'Arrive', bodyHtml: '<p>Hi.</p>', issueUrl: 'https://www.pauselab.org/newsletter/arrive', unsubscribeUrl: 'https://x.test/u',
  coverImageUrl: 'https://x.test/cover.jpg', videoUrl: FILE_URL, videoCaption: 'Calm <b>&', ...extra,
});

test('video email: links a thumbnail card to the issue page and embeds nothing', () => {
  const { html, text } = videoEmail({ videoPosterUrl: 'https://x.test/poster.jpg' });
  assert.match(html, /<a href="https:\/\/www\.pauselab\.org\/newsletter\/arrive"><img src="https:\/\/x\.test\/poster\.jpg" alt="Watch the video"/);
  assert.match(html, /<a href="https:\/\/www\.pauselab\.org\/newsletter\/arrive"[^>]*>.*&#9658;.*Watch the video<\/a>/);
  assert.match(html, />Calm &lt;b&gt;&amp;<\/p>/);
  assert.doesNotMatch(html, /<video|<iframe|arrive\.mp4|cover\.jpg/);
  assert.match(text, /Watch the video: https:\/\/www\.pauselab\.org\/newsletter\/arrive\nCalm <b>&\n/);
});

test('video email: falls back to the cover, then to a card with no image', () => {
  assert.match(videoEmail().html, /<img src="https:\/\/x\.test\/cover\.jpg" alt="Watch the video"/);
  const bare = videoEmail({ coverImageUrl: null, videoCaption: null }).html;
  assert.equal(bare.match(/<img/g).length, 1, 'only the logo');
  assert.doesNotMatch(bare, /undefined|null/);
  assert.match(bare, /&#9658;.*Watch the video<\/a>/);
});

test('video email: no card without a playable video or a page to link to', () => {
  for (const extra of [{ videoUrl: 'nope' }, { videoUrl: null }, { issueUrl: undefined }]) {
    const { html, text } = videoEmail(extra);
    assert.doesNotMatch(html + text, /Watch the video/);
    assert.match(html, /cover\.jpg/);
  }
});

test('admin: saves, clears and validates the video, and the send includes it', async () => {
  fakes.add('contacts', { email: 'ok@example.com' });
  const headers = adminHeaders();
  const fields = { title: 'Arrive', body_html: '<p>Hi.</p>', cover_image_url: 'https://x.test/c.jpg' };
  const refused = await call(adminPosts, { method: 'POST', headers, body: { ...fields, video_url: 'https://x.test/page' } });
  assert.equal(refused.status, 400);
  assert.match(refused.body.message, /YouTube, Vimeo or Loom/);
  assert.equal(fakes.db.pause_posts.length, 0);

  const { status, body: post } = await call(adminPosts, { method: 'POST', headers, body: { ...fields, video_url: ` ${FILE_URL} `, video_caption: '', video_poster_url: '' } });
  assert.equal(status, 201);
  assert.deepEqual([post.video_url, post.video_caption, post.video_poster_url], [FILE_URL, null, null]);

  const save = (body) => call(adminPost, { method: 'PUT', query: { id: post.id }, headers, body });
  assert.equal((await save({ video_url: 'nope' })).status, 400);
  assert.equal((await save({ title: 'Arrive now' })).body.video_url, FILE_URL);
  assert.equal((await save({ video_url: '' })).body.video_url, null);
  await save({ video_url: FILE_URL, video_caption: 'One minute.' });

  const request = { method: 'POST', query: { id: post.id }, headers };
  assert.equal((await call(testSend, request)).status, 200);
  assert.equal((await call(send, request)).status, 200);
  assert.equal(fakes.emails.length, 2);
  for (const { html } of fakes.emails) assert.match(html, /Watch the video[^]*One minute\./);
});

const runImport = (contacts) => call(importContacts, {
  method: 'POST', headers: { authorization: `Bearer ${process.env.ADMIN_SECRET}` }, body: { contacts },
});

test('import: never re-subscribes someone who opted out', async () => {
  const left = fakes.add('contacts', { email: 'left@example.com', subscribed: false });
  const here = fakes.add('contacts', { email: 'here@example.com' });
  const { status, body } = await runImport([
    { email: ' LEFT@example.com ', firstName: 'Lee' }, { email: 'here@example.com', org: 'Pause' }, { email: 'new@example.com' },
  ]);
  assert.equal(status, 200);
  assert.deepEqual([body.count, body.optedOut], [3, 1]);
  assert.match(body.message, /1 had unsubscribed/);
  assert.deepEqual([left.subscribed, left.first_name], [false, 'Lee']);
  assert.deepEqual([here.subscribed, here.org], [true, 'Pause']);
  assert.equal(fakes.db.contacts.find((c) => c.email === 'new@example.com').subscribed, true);

  await publishPost(draft(), { pauseMs: 0 });
  assert.deepEqual(fakes.emails.map((e) => e.to).sort(), ['here@example.com', 'new@example.com']);
});

test('import: an opt-out that lands during the import is kept', async () => {
  const contact = fakes.add('contacts', { email: 'maya@example.com' });
  fakes.onQuery = () => { contact.subscribed = false; };
  await runImport([{ email: 'maya@example.com' }]);
  assert.equal(contact.subscribed, false);
});

test('import: requires the admin secret and at least one contact', async () => {
  assert.equal((await call(importContacts, { method: 'POST', body: { contacts: [{ email: 'a@b.co' }] } })).status, 401);
  assert.equal((await runImport([])).status, 400);
  assert.equal(fakes.db.contacts.length, 0);
});
