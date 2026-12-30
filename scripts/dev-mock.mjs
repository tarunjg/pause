#!/usr/bin/env node
// Runs the whole site locally, API included, against in-memory Supabase and Resend.
// Real credentials are never read, and emails are kept in memory:
//   npm run dev:mock                 sample issues
//   npm run dev:mock -- --empty      no issues published
//   npm run dev:mock -- --db-down    every query fails
// http://localhost:4173/__email previews the newsletter, /__email/video one with a video,
// and /__email/welcome the welcome.
import { existsSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { startFakes } from '../tests/support/fake-services.mjs';
import { SAMPLE_ISSUES, SAMPLE_VIDEO_ISSUE } from '../tests/support/sample-issues.mjs';

const flags = new Set(process.argv.slice(2));
const port = Number(process.env.PORT || 4173);
const root = new URL('..', import.meta.url).pathname;

const fakes = await startFakes();
process.env.SITE_URL = `http://localhost:${port}`;
if (!flags.has('--empty')) [SAMPLE_VIDEO_ISSUE, ...SAMPLE_ISSUES].forEach((issue) => fakes.add('pause_posts', issue));
fakes.add('contacts', { email: 'already@example.com', first_name: 'Sam' });
if (flags.has('--db-down')) ['contacts', 'pause_posts'].forEach((table) => fakes.failTables.add(table));

const { newsletterEmail, welcomeEmail } = await import('../api/_lib/emails.js');
const { newsletterPostalAddress } = await import('../api/_lib/postal.js');
const vite = await createViteServer({ root, server: { middlewareMode: true }, appType: 'spa' });

// Mirrors the redirects and rewrites in vercel.json.
function route(url) {
  const { pathname, searchParams } = url;
  const issue = /^\/newsletter\/([^/]+)$/.exec(pathname);
  if (pathname === '/blog/rss.xml') return { file: 'api/blog/rss.js', query: {} };
  if (issue) return { file: 'api/newsletter/issue.js', query: { slug: decodeURIComponent(issue[1]) } };
  if (!pathname.startsWith('/api/') || pathname.includes('_lib')) return null;
  const query = Object.fromEntries(searchParams);
  const direct = `${pathname.slice(1)}.js`;
  if (existsSync(root + direct)) return { file: direct, query };
  const [, base, id, action] = /^(\/api\/admin\/\w+)\/([^/]+)(\/[\w-]+)?$/.exec(pathname) || [];
  const dynamic = base && `${base.slice(1)}/[id]${action || ''}.js`;
  return dynamic && existsSync(root + dynamic) ? { file: dynamic, query: { ...query, id } } : { missing: true };
}

// Emails load the logo from production; show the local file instead.
const localLogo = (html) => html.replaceAll('https://www.pauselab.org/brand/', '/brand/');

function emailPreview(pathname) {
  const unsubscribeUrl = `${process.env.SITE_URL}/api/unsubscribe?token=preview`;
  if (pathname === '/__email/welcome') return welcomeEmail('Maya', ['newsletter'], unsubscribeUrl).html;
  const issue = pathname === '/__email/video' ? SAMPLE_VIDEO_ISSUE : SAMPLE_ISSUES[0];
  return newsletterEmail({
    subject: issue.title,
    bodyHtml: issue.body_html,
    firstName: 'Maya',
    coverImageUrl: issue.cover_image_url,
    videoUrl: issue.video_url,
    videoCaption: issue.video_caption,
    issueUrl: `${process.env.SITE_URL}/newsletter/${issue.slug}`,
    sentAt: issue.sent_at,
    unsubscribeUrl,
    postalAddress: newsletterPostalAddress(),
  }).html;
}

createHttpServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname.startsWith('/__email')) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(localLogo(emailPreview(url.pathname)));
  }
  if (url.pathname === '/blog/when-shit-hits-the-fan') {
    return res.writeHead(308, { Location: '/blog/when-$hit-hits-the-fan' }).end();
  }
  const oldIssue = /^\/blog\/(?!rss\.xml$|when-shit-hits-the-fan$|when-\$hit-hits-the-fan$|when-%24hit-hits-the-fan$)([^/]+)$/.exec(url.pathname);
  if (oldIssue) return res.writeHead(308, { Location: `/newsletter/${oldIssue[1]}` }).end();
  if (url.pathname === '/one-hour') return res.writeHead(308, { Location: '/overview' }).end();

  const match = route(url);
  if (!match) return vite.middlewares(req, res);
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (value) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(value)); return res; };
  res.send = (value) => { res.end(value); return res; };
  if (match.missing) return res.status(404).send('Not found');

  let raw = '';
  for await (const chunk of req) raw += chunk;
  try { req.body = JSON.parse(raw); } catch { req.body = raw; }
  req.query = match.query;
  const { default: handler } = await import(pathToFileURL(root + match.file));
  return handler(req, res);
}).listen(port, () => console.log(`Mock site on http://localhost:${port} (no real data, no real email)`));
