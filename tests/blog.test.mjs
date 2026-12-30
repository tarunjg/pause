import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parsePost, splitInline } from '../src/blog/parsePost.js';
import { FIRST_POST_META, YOUTUBE_VIDEO_ID, youtubeEmbedUrl } from '../src/blog/posts.js';
import { pageForPath } from '../src/seo-data.js';

const source = await readFile(new URL('../src/blog/posts/when-shit-hits-the-fan.md', import.meta.url), 'utf8');
const post = parsePost(source);

test('blog post: keeps the approved copy, including the literal $hit', () => {
  assert.equal(post.title, 'When $hit Hits the Fan');
  assert.equal(post.slug, 'when-shit-hits-the-fan');
  assert.equal(post.postNumber, 1);
  assert.equal(post.author, 'Tarun Galagali');
  assert.match(post.body, /Because the truth is, we don't have to pause when life is easy or life is good\. We have to pause when \$hit hits the fan\./);
  assert.match(post.body, /how they handled life when \$hit hit the fan/);
  assert.equal(post.body.includes('When shit Hits'), false);
  assert.match(post.body, /\[Forbes\]\(https:\/\/www\.forbes\.com\/sites\/tarungalagali\/2026\/12\/30\/what-a-cave-diver-does-first-when-something-goes-wrong\/\)/);
  assert.ok(post.blocks.includes('[[YOUTUBE_EMBED: https://www.youtube.com/watch?v=9ZOM0RhBTDw]]'));
  assert.ok(post.blocks.includes('[[SUBSCRIBE_BUTTON]]'));
});

test('blog post: description is the first paragraph and metadata uses the required title', () => {
  assert.equal(FIRST_POST_META.description, post.firstParagraph);
  assert.equal(pageForPath('/blog/when-shit-hits-the-fan').title, 'When $hit Hits the Fan | Pause Lab');
  assert.equal(pageForPath('/blog/when-shit-hits-the-fan').description, post.firstParagraph);
  assert.equal(pageForPath('/blog/when-shit-hits-the-fan').ogType, 'article');
});

test('blog post: YouTube ID lives in one place and embeds through youtube-nocookie', () => {
  assert.equal(YOUTUBE_VIDEO_ID, '9ZOM0RhBTDw');
  assert.equal(youtubeEmbedUrl(), 'https://www.youtube-nocookie.com/embed/9ZOM0RhBTDw?rel=0&playsinline=1');
});

test('blog post: Forbes stays a link and surrounding copy is unchanged', () => {
  const paragraph = post.blocks.find((block) => block.includes('[Forbes]'));
  assert.deepEqual(splitInline(paragraph), [
    { type: 'text', value: 'I thought it was pretty cool, so I reached out to her. I told her story in ' },
    { type: 'link', value: 'Forbes', href: 'https://www.forbes.com/sites/tarungalagali/2026/12/30/what-a-cave-diver-does-first-when-something-goes-wrong/' },
    { type: 'text', value: ', and here she is telling it herself:' },
  ]);
});

test('blog routing: the first post is served at /blog/when-shit-hits-the-fan', async () => {
  const { redirects, rewrites } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url)));
  assert.equal(
    redirects.find((rule) => rule.destination === '/newsletter/:slug').source,
    '/blog/:slug((?!rss\\.xml$|when-shit-hits-the-fan$)[^/]+)',
  );
  const at = (source) => rewrites.findIndex((rule) => rule.source === source);
  assert.equal(rewrites[at('/blog/when-shit-hits-the-fan')].destination, '/when-shit-hits-the-fan.html');
  assert.ok(at('/blog/when-shit-hits-the-fan') < at('/((?!api/).*)'));
});
