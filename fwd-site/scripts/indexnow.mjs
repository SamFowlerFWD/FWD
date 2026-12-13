// Tells Bing (and the other IndexNow search engines) which pages changed in the
// last deploy, so new and updated pages are picked up within hours, not weeks.
// ChatGPT's web search leans on Bing, so this matters for showing up there too.
//
// Runs after `npm run deploy`. It compares each built page with what was sent
// last time (kept in .indexnow-sent.json, not committed) and sends only the
// pages that are new or changed. `npm run indexnow -- --all` sends every page.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const HOST = 'f-w-d.co.uk';
const KEY = '73f0a4c2034d2cf15fd1e3a4250d9d22'; // public on purpose: public/<KEY>.txt proves the site is ours
const DIST = new URL('../dist/', import.meta.url).pathname;
const SENT = new URL('../.indexnow-sent.json', import.meta.url).pathname;
const sendAll = process.argv.includes('--all');

const sitemap = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

function builtFile(url) {
  const path = new URL(url).pathname.replace(/\/$/, '');
  return join(DIST, path === '' ? 'index.html' : `${path}.html`);
}

const sent = existsSync(SENT) ? JSON.parse(readFileSync(SENT, 'utf8')) : {};
const hashes = {};
const changed = [];
for (const url of urls) {
  const file = builtFile(url);
  if (!existsSync(file)) continue;
  hashes[url] = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (sendAll || sent[url] !== hashes[url]) changed.push(url);
}

if (changed.length === 0) {
  console.log('IndexNow: no pages changed, nothing sent.');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: changed,
  }),
});

if (res.status === 200 || res.status === 202) {
  writeFileSync(SENT, JSON.stringify({ ...sent, ...hashes }, null, 2));
  console.log(`IndexNow: sent ${changed.length} page(s) to Bing (${res.status}).`);
  for (const url of changed) console.log(`  ${url}`);
} else {
  console.error(`IndexNow: Bing said ${res.status}. ${await res.text()}`);
  console.error('Nothing was marked as sent, so the next deploy will try these pages again.');
  process.exitCode = 1;
}
