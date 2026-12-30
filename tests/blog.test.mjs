import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parsePost, splitInline, takeawaysFromBlock } from '../src/blog/parsePost.js';
import { FIRST_POST_META, YOUTUBE_VIDEO_ID, youtubeEmbedUrl } from '../src/blog/posts.js';
import { pageForPath } from '../src/seo-data.js';
import { DEFAULT_POST_AUTHOR, REPOSITORY_NAME, REPOSITORY_TAGLINE } from '../src/repository.js';

const source = await readFile(new URL('../src/blog/posts/when-$hit-hits-the-fan.md', import.meta.url), 'utf8');
const post = parsePost(source, 'when-$hit-hits-the-fan');

test('blog post: keeps the approved copy, including the literal $hit', () => {
  assert.equal(post.title, 'When $hit Hits the Fan');
  assert.equal(post.slug, 'when-$hit-hits-the-fan');
  assert.equal(post.label, 'Welcome to Pause Lab');
  assert.equal(post.author, 'Tarun Galagali');
  assert.match(post.body, /Because the truth is, we don't have to pause when life is easy or life is good\. We have to pause when \$hit hits the fan\./);
  assert.match(post.body, /consider subscribing\./);
  assert.equal(post.body.includes('Welcome to Pause Lab.'), false);
  assert.equal(post.body.includes('post number one'), false);
  assert.equal(/\bshit\b/i.test(post.body), false);
  assert.match(post.body, /!\[Tarun, Angeli, Gia and Rory in family astronaut costumes\]\(\/stories\/when-\$hit-hits-the-fan\/welcome-family\.jpg\)/);
  assert.ok(post.blocks.includes('{% youtube url="https://www.youtube.com/watch?v=ZQVDQr4Pq_s" /%}'));
  assert.match(post.body, /chattering monkeys/);
  assert.match(post.body, /\[51%\]\(https:\/\/www\.apa\.org\/pubs\/reports\/stress-in-america\/2026\) of U\.S\. adults felt too emotionally drained/);
  assert.match(post.body, /Then you pick up your phone\./);
  assert.match(post.body, /there's always another fight to watch\./);
  assert.match(post.body, /Moral, emotional language/);
  assert.match(post.body, /Brady et al\., PNAS 2017/);
  assert.match(post.body, /Rathje et al\., PNAS 2021/);
  assert.match(post.body, /Milli et al\., 2025/);
  assert.match(post.body, /Satici et al\., 2023/);
  assert.match(post.body, /\{% brain \/%\}/);
  assert.equal(post.body.includes('## Sources'), false);
  assert.deepEqual(
    post.blocks.filter((block) => block.startsWith('## ')),
    [
      '## A year of firsts',
      '## Meeting Jill',
      '## What happened in the cave',
      '## Why overwhelm hits so hard',
      '## What comes next',
    ],
  );
  assert.equal(post.firstParagraph.startsWith('2026 has been the most transformative year'), true);
  assert.equal(post.body.includes('[[SUBSCRIBE_BUTTON]]'), false);
  const links = [...post.body.matchAll(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g)].map((match) => match[1]);
  assert.deepEqual(links, ['Forbes', 'amygdala', 'weakens', 'few', 'spread', 'shared', 'amplified', 'distress', '51%']);
  for (const label of links) {
    assert.ok(label.trim().split(/\s+/).length <= 2, label);
  }
  assert.match(post.body, /\[amygdala\]\(https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/10845062\/\)/);
  assert.match(post.body, /\[weakens\]\(https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC2907136\/\)/);
  assert.match(post.body, /\[few\]\(https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/11515286\/\)/);
  assert.match(post.body, /\[spread\]\(https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/28652356\/\)/);
  assert.match(post.body, /\[shared\]\(https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/34162706\/\)/);
  assert.match(post.body, /\[amplified\]\(https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/40070432\/\)/);
  assert.match(post.body, /\[distress\]\(https:\/\/link\.springer\.com\/article\/10\.1007\/s11482-022-10110-7\)/);
  assert.match(post.body, /\[51%\]\(https:\/\/www\.apa\.org\/pubs\/reports\/stress-in-america\/2026\)/);
});

test('blog post: prerendered HTML includes the article body', async () => {
  const { prerenderPostHtml } = await import('../src/blog/prerender.js');
  const html = prerenderPostHtml(source, 'when-$hit-hits-the-fan');
  assert.match(html, /When \$hit Hits the Fan/);
  assert.match(html, /chattering monkeys/);
  assert.match(html, /brain-stress-1\.png/);
  assert.match(html, /Brady et al\., PNAS 2017/);
  assert.match(html, /<h2>A year of firsts<\/h2>/);
  assert.match(html, /<h2>Meeting Jill<\/h2>/);
  assert.match(html, /<h2>What happened in the cave<\/h2>/);
  assert.match(html, /<h2>Why overwhelm hits so hard<\/h2>/);
  assert.match(html, /<h2>What comes next<\/h2>/);
  assert.match(html, /<h2>My key takeaways<\/h2>/);
  assert.equal(html.includes('<p>## '), false);
  assert.match(html, /<a href="https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/10845062\/">amygdala<\/a>/);
  assert.match(html, /<a href="https:\/\/www\.apa\.org\/pubs\/reports\/stress-in-america\/2026">51%<\/a>/);
  assert.equal(html.includes('>Moral, emotional language</a>'), false);
  assert.equal(html.includes('>American Psychological Association'), false);
});

test('blog post: takeaways sit in their own block after the video', () => {
  const videoAt = post.blocks.findIndex((block) => block.startsWith('{% youtube'));
  const takeaways = takeawaysFromBlock(post.blocks[videoAt + 1]);
  assert.deepEqual(takeaways, [
    'Accept that it happened.',
    'Take a huge breath.',
    'Drop the big picture.',
    'Take it one step at a time and do the next best thing.',
  ]);
});

test('blog post: byline comes from frontmatter and defaults to Tarun Galagali', () => {
  assert.equal(DEFAULT_POST_AUTHOR, 'Tarun Galagali');
  assert.equal(parsePost(source.replace('author: Tarun Galagali\n', '')).author, 'Tarun Galagali');
  assert.equal(parsePost(source.replace('author: Tarun Galagali', 'author: Dr. Michael Platt')).author, 'Dr. Michael Platt');
});

test('blog post: Keystatic asks for section headings on new stories', async () => {
  const config = await readFile(new URL('../keystatic.config.js', import.meta.url), 'utf8');
  assert.match(config, /heading: \[2, 3\]/);
  assert.match(config, /Start each section with a short heading/);
  assert.match(config, /Put each link on one key word/);
  const template = await readFile(new URL('../src/blog/story-template.md', import.meta.url), 'utf8');
  assert.match(template, /^## First section$/m);
  assert.match(template, /Put each link on one key word/);
});

test('blog post: description is the first paragraph and metadata uses the required title', () => {
  assert.equal(FIRST_POST_META.description, post.firstParagraph);
  assert.equal(pageForPath('/blog/when-$hit-hits-the-fan').title, 'When $hit Hits the Fan | Pause Lab');
  assert.equal(pageForPath('/blog/when-%24hit-hits-the-fan').title, 'When $hit Hits the Fan | Pause Lab');
  assert.equal(pageForPath('/keystatic').robots, 'noindex, nofollow');
});

test('blog post: YouTube ID lives in one place and embeds through youtube-nocookie', () => {
  assert.equal(YOUTUBE_VIDEO_ID, 'ZQVDQr4Pq_s');
  assert.equal(youtubeEmbedUrl(), 'https://www.youtube-nocookie.com/embed/ZQVDQr4Pq_s?rel=0&playsinline=1');
});

test('blog post: Forbes stays a link and surrounding copy is unchanged', () => {
  const paragraph = post.blocks.find((block) => block.includes('[Forbes]'));
  assert.deepEqual(splitInline(paragraph), [
    { type: 'text', value: 'I told her story in ' },
    { type: 'link', value: 'Forbes', href: 'https://www.forbes.com/sites/tarungalagali/2026/12/30/what-a-cave-diver-does-first-when-something-goes-wrong/' },
    { type: 'text', value: ', and here she is telling it herself:' },
  ]);
});

test('blog routing: the first story stays public and the old slug redirects', async () => {
  const { redirects, rewrites } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url)));
  assert.deepEqual(
    redirects.find((rule) => rule.source === '/blog/when-shit-hits-the-fan'),
    { source: '/blog/when-shit-hits-the-fan', destination: '/blog/when-$hit-hits-the-fan', permanent: true },
  );
  assert.equal(redirects.some((rule) => rule.destination === '/newsletter/:slug'), false);
  const at = (source) => rewrites.findIndex((rule) => rule.source === source);
  assert.equal(rewrites[at('/blog/when-$hit-hits-the-fan')].destination, '/when-dollar-hit-hits-the-fan.html');
  assert.equal(rewrites[at('/keystatic')].destination, '/index.html');
});

test('repository list: Our Nuggets shows only the first on-site nugget', async () => {
  const { NOTES, NOTES_HEADING } = await import('../src/newsletter/notes.js');
  assert.equal(NOTES_HEADING, 'Our Nuggets');
  assert.equal(NOTES.length, 1);
  assert.equal(NOTES[0].title, 'Nugget Number 1: When $hit Hits the Fan');
  assert.equal(NOTES[0].href, '/blog/when-$hit-hits-the-fan');
  assert.equal(NOTES[0].image, '/stories/when-$hit-hits-the-fan/jill-card.jpg');
  assert.equal(NOTES[0].imageAlt, 'Jill Heinerth smiling at the camera, wearing glasses and a black Suunto beanie in front of a brick wall.');
  assert.equal(NOTES[0].preview, 'The year I became a dad, life kept throwing curveballs. Then at 2 AM I found Jill Heinerth, a cave diver whose safety line snapped deep underwater, and what she did next.');
  assert.equal(NOTES[0].external, undefined);
});

test('Nuggets of Wisdom links open the on-site list at /blog', async () => {
  const files = [
    'src/SiteChrome.jsx',
    'src/App.jsx',
    'api/_lib/page.js',
    'api/newsletter/issue.js',
  ];
  for (const file of files) {
    const source = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /href="\/newsletter"[^>]*>\s*(?:\{REPOSITORY_NAME\}|Nuggets of Wisdom|See \{REPOSITORY_NAME\}|See Nuggets of Wisdom)/);
  }
  const chrome = await readFile(new URL('../src/SiteChrome.jsx', import.meta.url), 'utf8');
  assert.match(chrome, /href="\/blog"[^>]*>\{REPOSITORY_NAME\}/);
  const home = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(home, /href="\/blog"/);
  assert.doesNotMatch(home, /Stories, kept/);
});

test('repository: public pages use the Nuggets of Wisdom name and tagline', () => {
  assert.equal(REPOSITORY_NAME, 'Nuggets of Wisdom');
  assert.equal(REPOSITORY_TAGLINE, 'Stories from our lives and the people we meet, written by Tarun Galagali and Dr. Michael Platt.');
  assert.equal(pageForPath('/newsletter').title, 'Nuggets of Wisdom — Pause Lab');
  assert.equal(pageForPath('/blog').title, 'Nuggets of Wisdom — Pause Lab');
  assert.equal(pageForPath('/blog').description, REPOSITORY_TAGLINE);
});

test('public story pages do not use the word issue', async () => {
  const files = [
    'api/newsletter/issue.js',
    'api/_lib/page.js',
    'src/newsletter/NewsletterPage.jsx',
    'src/newsletter/NotesList.jsx',
    'src/newsletter/notes.js',
    'src/blog/BlogIndexPage.jsx',
    'src/blog/BlogPostPage.jsx',
  ];
  for (const file of files) {
    const text = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.equal(/We can’t find that issue|Past issues|All issues|This issue|Issue #|post number/i.test(text), false, file);
  }
});
