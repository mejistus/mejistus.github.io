#!/usr/bin/env node
/* Assemble a single-file learning page.
 *
 *   node build.mjs [site.json]
 *
 * Expects (relative to the project root):
 *   src/shell.html          page shell with placeholders
 *   src/style.css           site styles
 *   src/app.js              TOC / scroll spy / progress / KaTeX render
 *   src/notes.js            persistent annotations
 *   src/chapters/*.html     one file per chapter: ch00.html, ch01.html, …,
 *                           appendix-a.html, appendix-b.html, …
 *   vendor/katex.min.css    KaTeX 0.16.x (+ vendor/fonts/*.woff2)
 *   vendor/katex.min.js
 *   vendor/auto-render.min.js
 *
 * Placeholders replaced in shell.html:
 *   /*__SITE_CSS__* /   /*__KATEX_CSS__* /   /*__APP_JS__* /   /*__NOTES_JS__* /
 *   /*__KATEX_JS__* /   /*__AUTORENDER_JS__* /
 *   <!--__CHAPTERS__-->   <!--__INPAGE_TOC__-->
 */
import fs from 'node:fs';
import path from 'node:path';
import { audit, report } from './standalone.mjs';

const root = process.cwd();
const cfgFile = process.argv[2] || path.join(root, 'site.json');
const cfg = fs.existsSync(cfgFile) ? JSON.parse(fs.readFileSync(cfgFile, 'utf8')) : {};
const src = path.join(root, cfg.src || 'src');
const vendor = path.join(root, cfg.vendor || 'vendor');
const out = path.join(root, cfg.out || 'page.html');
const read = (p) => fs.readFileSync(p, 'utf8');
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

/* 1. KaTeX CSS with woff2 inlined (drop woff/ttf sources) */
let katexCss = read(path.join(vendor, 'katex.min.css'));
const fontCache = new Map();
katexCss = katexCss.replace(
  /src:url\(fonts\/([^)]+?)\.woff2\)[^;}]*/g,
  (_m, name) => {
    const file = path.join(vendor, 'fonts', `${name}.woff2`);
    if (!fontCache.has(file)) fontCache.set(file, fs.readFileSync(file).toString('base64'));
    return `src:url(data:font/woff2;base64,${fontCache.get(file)}) format("woff2")`;
  }
);

/* 2. Chapter files: ch## first (numeric), then appendices (alphabetical) */
const dir = path.join(src, 'chapters');
const order = (f) => {
  const m = /^ch(\d+)/.exec(f);
  if (m) return [0, Number(m[1]), f];
  const a = /^appendix-([a-z])/.exec(f);
  if (a) return [1, a[1].charCodeAt(0), f];
  return [2, 0, f];
};
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort((a, b) => {
  const ka = order(a), kb = order(b);
  for (let i = 0; i < 2; i++) if (ka[i] !== kb[i]) return ka[i] - kb[i];
  return ka[2] < kb[2] ? -1 : 1;
});
const chapters = files.map((f) => `<!-- ${f} -->\n${read(path.join(dir, f)).trim()}`);
const body = chapters.join('\n\n');

/* 3. In-page table of contents */
const stripTags = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const scan = /<div class="part-head"[\s\S]*?<span class="pnum">([^<]*)<\/span>[\s\S]*?<h2>([\s\S]*?)<\/h2>|<h2 class="chapter" id="(ch\d+)">\s*<span class="ch-num">([^<]*)<\/span>\s*([\s\S]*?)<\/h2>/g;
let toc = '', m;
while ((m = scan.exec(body))) {
  if (m[1] !== undefined) {
    toc += `<p class="tp">${stripTags(m[1])}　${stripTags(m[2])}</p>\n`;
  } else {
    toc += `<a href="#${m[3]}"><span class="n">${m[4].replace(/[^\d]/g, '')}</span><span class="t">${stripTags(m[5])}</span></a>\n`;
  }
}
if (!toc) toc = '<p class="small">（尚无章节）</p>';
toc = `<div class="toc-grid">\n${toc}</div>`;

/* 4. Keep Chinese punctuation from starting a line after inline math */
const bodyFixed = body.replace(/(\\\))([，。；：、？！）」』】,.;:?!])/g, '$1\u2060$2');

/* 5. Assemble */
const shell = read(path.join(src, 'shell.html'));
const replaceAll = (str, needle, value) => str.split(needle).join(value);

let html = shell;
html = replaceAll(html, '/*__SITE_CSS__*/', read(path.join(src, 'style.css')));
html = replaceAll(html, '/*__KATEX_CSS__*/', katexCss);
html = replaceAll(html, '<!--__INPAGE_TOC__-->', toc);
html = replaceAll(html, '<!--__CHAPTERS__-->', bodyFixed);
html = replaceAll(html, '/*__KATEX_JS__*/', read(path.join(vendor, 'katex.min.js')));
html = replaceAll(html, '/*__AUTORENDER_JS__*/', read(path.join(vendor, 'auto-render.min.js')));
html = replaceAll(html, '/*__APP_JS__*/', read(path.join(src, 'app.js')));
html = replaceAll(html, '/*__NOTES_JS__*/', fs.existsSync(path.join(src, 'notes.js'))
  ? read(path.join(src, 'notes.js')) : '');

fs.writeFileSync(out, html);
console.log(`chapters: ${files.length} (${files.join(', ')})`);
console.log(`katex fonts: ${fontCache.size}   css: ${kb(katexCss.length)}`);
console.log(`written: ${out}  ${kb(Buffer.byteLength(html))}`);

/* Hard gate: the artifact must need no other file and no network. */
const verdict = report(out, audit(html));
if (verdict !== 0) {
  console.error('\nbuild failed the standalone gate; fix the chapter or asset that references an external file.');
  process.exitCode = 1;
}
