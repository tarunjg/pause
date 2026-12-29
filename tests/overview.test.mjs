import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pageForPath } from '../src/seo-data.js';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url));
const PDF = '/pause-lab-one-hour-session.pdf';

test('overview: the page links to a PDF that exists at its public path', async () => {
  assert.ok((await read('src/OverviewPage.jsx')).includes(`const PDF = "${PDF}"`));
  assert.equal((await read(`public${PDF}`)).subarray(0, 5).toString(), '%PDF-');
});

test('overview: /overview has its own head and /one-hour redirects to it', async () => {
  const { redirects, rewrites, headers } = JSON.parse(await read('vercel.json'));
  assert.deepEqual(redirects.find((r) => r.source === '/one-hour'), { source: '/one-hour', destination: '/overview', permanent: true });
  const at = (source) => rewrites.findIndex((r) => r.source === source);
  assert.equal(rewrites[at('/overview')].destination, '/overview.html');
  assert.equal(pageForPath('/overview').path, '/overview');
  assert.ok(at('/overview') < at('/((?!api/).*)'));
  assert.match(headers.find((h) => h.source === PDF).headers[0].value, /^public, max-age=/);
});
