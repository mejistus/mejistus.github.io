#!/usr/bin/env node
// Items: every post, paper and deck on this site is one zip in items/, listed
// in items/index.json. This needs Node.js 20.16 and the hatex/core submodule.
//
//   node tools/items.mjs new "My title"          a folder to write in, from templates/post
//   node tools/items.mjs new "My title" paper    … or from templates/paper, templates/slides
//   node tools/items.mjs pack my-title/          the folder → items/<Tag>/<Title>.zip
//   node tools/items.mjs pack 2601.01234.tar.gz --tag ML
//                                                an arXiv source or any other zip works too
//   node tools/items.mjs index                   bring items/index.json up to date
//
// `index` also runs on GitHub when a zip is pushed (.github/workflows/items.yml).
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { open, pack, use } from '../hatex/core/dist/hatex.mjs';

use({ katex: createRequire(import.meta.url)('../hatex/core/python/hatex/katex/katex.min.js') });

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ITEMS = join(ROOT, 'items');
const INDEX = join(ITEMS, 'index.json');
const quiet = { onError() {} };
// What LaTeX leaves next to a paper.
const LEFTOVER = /\.(?:aux|log|out|toc|lof|lot|fls|fdb_latexmk|blg|bcf|run\.xml|synctex\.gz|nav|snm|vrb)$/i;

const today = () => new Date().toLocaleDateString('sv'); // 2026-01-31
// The same names as the editor on the site gives.
const clean = (s, none) => String(s || '').replace(/[/\\:*?"<>|]/g, '').replace(/\s+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || none;
const versionOf = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 10);
const readIndex = () => (existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : []);
const writeIndex = (list) => writeFileSync(INDEX, JSON.stringify(list, null, 2) + '\n');

function walk(dir, from = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    if (e.name.startsWith('.') || e.name === '__MACOSX') return [];
    const path = join(dir, e.name);
    return e.isDirectory() ? walk(path, from) : [relative(from, path).replaceAll('\\', '/')];
  });
}

export async function entryOf(file, bytes) {
  let paper = await open(new Uint8Array(bytes), quiet);
  let head = paper.head;
  // A zip made by another program: lay it out as an item.
  if (!head) {
    const made = await paper.pack();
    bytes = made.bytes;
    head = made.head;
    paper = await open(bytes, quiet);
  }
  const meta = paper.meta();
  const entry = {
    file,
    title: meta.title || basename(file, '.zip').replace(/-/g, ' '),
    date: meta.date && /^\d{4}/.test(meta.date) ? meta.date : today(),
    tag: meta.tag || dirname(file).split('/')[0].replace(/^\.$/, '') || 'Notes',
    excerpt: meta.excerpt || '',
    type: meta.slides ? 'slides' : 'post',
    head,
    size: bytes.length,
    v: versionOf(bytes),
  };
  return { entry, bytes };
}

export async function index() {
  mkdirSync(ITEMS, { recursive: true });
  const old = new Map(readIndex().map(e => [e.file, e]));
  const fresh = [], kept = new Map();
  let failed = 0;
  for (const file of walk(ITEMS).filter(f => /\.zip$/i.test(f)).sort()) {
    const path = join(ITEMS, file), before = readFileSync(path), known = old.get(file);
    if (known && known.v === versionOf(before)) { kept.set(file, known); continue; }
    try {
      const { entry, bytes } = await entryOf(file, before);
      if (known) entry.date = entry.date === today() ? known.date : entry.date;
      if (!Buffer.from(bytes).equals(before)) { writeFileSync(path, bytes); console.log(`laid out  ${file}`); }
      if (known) kept.set(file, entry); else fresh.push(entry);
      console.log(`${known ? 'updated ' : 'added   '}  ${file}: ${entry.title}`);
    } catch (error) {
      failed++;
      if (known) kept.set(file, known);
      console.error(`skipped   ${file}: ${error.message}`);
    }
  }
  for (const file of old.keys()) if (!kept.has(file)) console.log(`removed   ${file}`);
  fresh.sort((a, b) => (a.date < b.date ? 1 : -1));
  writeIndex([...fresh, ...[...old.keys()].filter(f => kept.has(f)).map(f => kept.get(f))]);
  return failed;
}

async function packInto(input, { tag, date, title }) {
  const from = resolve(input);
  const meta = { ...(title && { title }), date: date || today(), tag: tag || undefined };
  let files;
  if (statSync(from).isDirectory()) {
    files = Object.fromEntries(walk(from).filter(f => !LEFTOVER.test(f)).map(f => [f, new Uint8Array(readFileSync(join(from, f)))]));
    // The PDF that LaTeX made of the paper is not one of its figures.
    for (const f of Object.keys(files)) if (/^[^/]+\.pdf$/i.test(f) && files[f.replace(/pdf$/i, 'tex')]) delete files[f];
  } else {
    const paper = await open(from, quiet);
    files = Object.fromEntries(await Promise.all((await paper.files()).map(async f => [f, await paper.bytes(f)])));
  }
  let made = await pack(files, { meta });
  const about = (await open(made.bytes, quiet)).meta();
  const folder = clean(about.tag, 'Papers');
  if (!about.tag) made = await pack(files, { meta: { ...meta, tag: 'Papers' } });
  const file = `${folder}/${clean(about.title, clean(basename(from).replace(/\.(?:zip|tar\.gz|tgz|gz|tar)$/i, ''), 'Untitled'))}.zip`;
  mkdirSync(join(ITEMS, folder), { recursive: true });
  const there = existsSync(join(ITEMS, file));
  writeFileSync(join(ITEMS, file), made.bytes);
  await index();
  console.log(`\nitems/${file} ${there ? 'replaced' : 'written'} (text ${(made.head / 1024).toFixed(0)} KB, in all ${(made.bytes.length / 1048576).toFixed(1)} MB). To publish:\n  git add items && git commit -m ${JSON.stringify(`Post: ${about.title || file}`)} && git push`);
}

function start(title, kind = 'post') {
  const template = join(ROOT, 'templates', kind);
  if (!existsSync(template)) throw new Error(`there is no template "${kind}"; use ${readdirSync(join(ROOT, 'templates')).join(', ')}`);
  const dir = resolve(clean(title, 'untitled').toLowerCase());
  if (existsSync(dir)) throw new Error(`${dir} exists already`);
  cpSync(template, dir, { recursive: true });
  const main = join(dir, 'main.tex');
  writeFileSync(main, readFileSync(main, 'utf8').replace(/^% title: .*$/m, () => `% title: ${title}`).replace(/^% date: .*$/m, `% date: ${today()}`));
  console.log(`${relative(process.cwd(), main)} is ready to write in. Then: node ${relative(process.cwd(), fileURLToPath(import.meta.url))} pack ${relative(process.cwd(), dir)}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, ...rest] = process.argv.slice(2);
  const options = {}, args = [];
  for (let i = 0; i < rest.length; i++) /^--/.test(rest[i]) ? (options[rest[i].slice(2)] = rest[++i]) : args.push(rest[i]);
  try {
    if (command === 'index') process.exitCode = (await index()) ? 1 : 0;
    else if (command === 'pack' && args.length) for (const a of args) await packInto(a, options);
    else if (command === 'new' && args[0]) start(...args);
    else {
      console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 13).map(l => l.slice(3)).join('\n'));
      process.exitCode = command ? 1 : 0;
    }
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
