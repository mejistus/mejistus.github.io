#!/usr/bin/env node
/* Standalone audit: a page is shippable to another person only if reading it needs
 * no other file and no network. Blocking dependencies fail the audit; ordinary
 * hyperlinks (<a href>) are allowed because the page still renders without them.
 *
 *   node build/standalone.mjs course.html
 *
 * Exports audit(html) for build.mjs, which runs it on every build.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const short = (s) => (s.length > 80 ? s.slice(0, 77) + '…' : s);
const isInline = (v) =>
  /^(data:|blob:|#|about:blank)/i.test(v) || v === '';

/* Blocking subresource tags. <a> is deliberately absent: a hyperlink is navigation,
 * not a dependency — the document still renders with no network. */
const SUBRESOURCE = /<(script|link|iframe|frame|embed|object|video|audio|source|track|img|image|use|base)\b([^>]*)>/gi;
const ATTR = /\b((?:xlink:)?href|src|data|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;

const NETWORK_JS = [
  [/(?<![\w$.}])fetch\s*\(/g, 'fetch()'],
  [/\bXMLHttpRequest\b/g, 'XMLHttpRequest'],
  [/\bWebSocket\s*\(/g, 'WebSocket'],
  [/\bEventSource\s*\(/g, 'EventSource'],
  [/\bimportScripts\s*\(/g, 'importScripts()'],
  [/\bnavigator\s*\.\s*sendBeacon\s*\(/g, 'navigator.sendBeacon()'],
  [/\bnew\s+Worker\s*\(/g, 'new Worker()'],
  [/\bnew\s+SharedWorker\s*\(/g, 'new SharedWorker()']
];

export function audit(html) {
  const blocking = [];
  const notes = [];
  const info = {
    bytes: Buffer.byteLength(html, 'utf8'),
    styles: 0,
    scripts: 0,
    inlineFonts: (html.match(/data:font\//g) || []).length,
    dataUris: (html.match(/data:[a-z]+\/[a-z0-9.+-]+/gi) || []).length,
    anchors: 0,
    anchorHosts: new Set()
  };

  /* Separate the document into: markup, <style> bodies, <script> bodies.
   * Source code strings such as KaTeX's '<img src="'+…'"' or a parser method named
   * fetch() are not markup and not network access, so they must not be scanned as
   * HTML. Script/style tags themselves stay in `markup` so <script src> is caught. */
  const styleBodies = [];
  const scriptBodies = [];
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) styleBodies.push(m[1]);
  for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) scriptBodies.push(m[1]);
  info.styles = styleBodies.length;
  info.scripts = scriptBodies.length;

  const markup = html
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2')
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2');

  /* 1. Subresource tags in the real markup */
  for (const m of markup.matchAll(SUBRESOURCE)) {
    const tag = m[1].toLowerCase();
    const attrs = m[2] || '';
    const a = ATTR.exec(attrs);
    if (tag === 'script') {
      if (a) {
        const v = (a[2] ?? a[3] ?? a[4] ?? '').trim();
        if (!isInline(v)) blocking.push(`<script ${a[1]}="${short(v)}">`);
      }
      continue;
    }
    if (tag === 'link') {
      const rel = /\brel\s*=\s*["']?([^"'\s>]+)/i.exec(attrs);
      if (rel && /stylesheet|preload|modulepreload|prefetch|icon/i.test(rel[1])) {
        const v = a ? (a[2] ?? a[3] ?? a[4] ?? '').trim() : '';
        if (v && !isInline(v)) blocking.push(`<link rel="${rel[1]}" href="${short(v)}">`);
        else if (!v) blocking.push('<link> without inline href');
      }
      continue;
    }
    if (tag === 'base') {
      blocking.push('<base> changes URL resolution');
      continue;
    }
    if (tag === 'img') {
      if (!a) {
        blocking.push('<img> without src');
        continue;
      }
      const v = (a[2] ?? a[3] ?? a[4] ?? '').trim();
      if (!/^data:image\/(?:png|webp|svg\+xml)(?:;|,)/i.test(v)) {
        blocking.push(`<img> non-inline or lossy image: ${short(v)} (use data:image/png|webp|svg+xml)`);
      }
      continue;
    }
    if (!a) {
      continue;
    }
    const v = (a[2] ?? a[3] ?? a[4] ?? '').trim();
    if (isInline(v)) continue;
    blocking.push(`<${tag}> ${a[1]}="${short(v)}"`);
  }

  /* 2. CSS url() and @import — only inside <style> blocks */
  for (const css of styleBodies) {
    for (const m of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)) {
      const v = (m[1] ?? m[2] ?? m[3] ?? '').trim();
      if (isInline(v)) continue;
      blocking.push(`CSS url(${short(v)})`);
    }
    if (/@import\b/i.test(css)) blocking.push('CSS @import');
  }

  /* 3. Inline <script> bodies that reach the network */
  for (const body of scriptBodies) {
    for (const [re, label] of NETWORK_JS) {
      re.lastIndex = 0;
      if (re.test(body)) blocking.push(`inline JS uses ${label}`);
    }
    if (/\bimport\s*\(\s*["'`](?:https?:)?\/\//i.test(body)) {
      blocking.push('inline JS dynamic-imports a remote URL');
    }
  }

  /* 4. Meta refresh to a remote URL */
  for (const m of markup.matchAll(/<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/gi)) {
    if (/url\s*=\s*https?:/i.test(m[0])) blocking.push('<meta http-equiv="refresh"> to a URL');
  }

  /* 5. Anchors: informational, never blocking */
  for (const m of markup.matchAll(/<a\b([^>]*)>/gi)) {
    const a = ATTR.exec(m[1] || '');
    if (!a) continue;
    const v = (a[2] ?? a[3] ?? a[4] ?? '').trim();
    if (!v || v.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(v)) continue;
    info.anchors++;
    try { info.anchorHosts.add(new URL(v, 'http://x/').host || '(relative)'); } catch {}
  }

  /* 6. Sanity */
  if (!styleBodies.length) notes.push('no inline <style> found');
  if (info.inlineFonts === 0) notes.push('no inlined fonts (fine for math-free pages)');

  return {
    blocking,
    notes,
    info: { ...info, anchorHosts: [...info.anchorHosts] }
  };
}

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

export function report(file, result) {
  const { blocking, notes, info } = result;
  console.log(`standalone audit: ${file}`);
  console.log(`  size            ${kb(info.bytes)}`);
  console.log(`  inline styles   ${info.styles}   scripts ${info.scripts}   fonts ${info.inlineFonts}`);
  console.log(`  data: URIs      ${info.dataUris}`);
  console.log(`  anchors         ${info.anchors}${info.anchors ? ' (' + info.anchorHosts.join(', ') + ')' : ''}`);
  if (notes.length) for (const n of notes) console.log(`  note            ${n}`);
  if (blocking.length) {
    console.error(`\nBLOCKING: ${blocking.length} external dependenc${blocking.length === 1 ? 'y' : 'ies'}`);
    for (const b of blocking) console.error(`  - ${b}`);
    console.error('\nThe file would not read correctly on a machine that only has this one file.');
    return 1;
  }
  console.log('\nOK — no external stylesheet, script, font, image or request is required.');
  return 0;
}

/* CLI */
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node build/standalone.mjs <page.html>');
    process.exit(2);
  }
  const html = fs.readFileSync(path.resolve(file), 'utf8');
  process.exit(report(file, audit(html)));
}
