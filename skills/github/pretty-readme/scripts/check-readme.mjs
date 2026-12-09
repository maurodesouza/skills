#!/usr/bin/env node
// Check a README written by pretty-readme:
// - every href="#anchor" and (#anchor) matches a heading slug or an id="..."
// - every relative link or image points to a file that exists
// - no {{placeholder}} or <placeholder> from the template is left
// Usage: node check-readme.mjs <README.md>
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const file = process.argv[2];
if (!file || !existsSync(file)) {
  console.error('usage: node check-readme.mjs <README.md>');
  process.exit(2);
}

const root = dirname(resolve(file));
const text = readFileSync(file, 'utf8');
const withoutCode = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
const errors = [];

// GitHub heading slugs (github-slugger rules), with -1, -2 for duplicates.
const anchors = new Set();
const seen = new Map();
const slug = (heading) =>
  heading
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

for (const line of withoutCode.split('\n')) {
  const md = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
  const html = line.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
  const heading = md?.[1] ?? html?.[1];
  if (heading === undefined) continue;
  const base = slug(heading);
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  anchors.add(count ? `${base}-${count}` : base);
}
for (const [, id] of withoutCode.matchAll(/\b(?:id|name)="([^"]+)"/g)) anchors.add(id);

const links = [
  ...withoutCode.matchAll(/\b(?:href|src)="([^"]+)"/g),
  ...withoutCode.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g),
].map((match) => match[1]);

for (const link of links) {
  if (link.startsWith('#')) {
    if (!anchors.has(decodeURIComponent(link.slice(1)))) errors.push(`broken anchor: ${link}`);
  } else if (!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(link)) {
    const path = decodeURIComponent(link.split(/[?#]/)[0]);
    if (path && !existsSync(resolve(root, path))) errors.push(`missing file: ${link}`);
  }
}

const htmlTags = new Set(
  'a abbr b blockquote br center code dd details div dl dt em h1 h2 h3 h4 h5 h6 hr i img kbd li ol p picture pre q s samp small source span strong sub summary sup table tbody td th thead tr u ul video'.split(' '),
);
for (const [placeholder] of withoutCode.matchAll(/\{\{[^}]+\}\}/g)) errors.push(`placeholder left: ${placeholder}`);
for (const [tag, name] of withoutCode.matchAll(/<([a-zA-Z][\w -]*)>/g)) {
  if (!htmlTags.has(name)) errors.push(`placeholder left: ${tag}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`ok: ${links.length} links, ${anchors.size} anchors`);
