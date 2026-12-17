#!/usr/bin/env node
// Build the MatMemVLA review page with HaTeX (static render) + KaTeX (pretypeset maths).
// The output is a single offline HTML file: theme CSS, hatex.css, KaTeX CSS/fonts,
// HaTeX runtime and page chrome are all inlined.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const HATEX_ROOT = '/Users/eculid/Documents/Github/hatex';
const KATEX_ROOT = join(HATEX_ROOT, 'node_modules/katex');

const katex = (await import(pathToFileURL(join(KATEX_ROOT, 'dist/katex.mjs')).href)).default;
const HaTeX = (await import(pathToFileURL(join(HATEX_ROOT, 'dist/hatex.mjs')).href)).default;
HaTeX.use({ katex });

const texPath = join(here, '审稿意见-MatMemVLA.tex');
const shellPath = join(here, 'review-shell.html');
const themePath = join(here, 'review-theme.css');
const figurePath = join(here, 'review-figure.html');
const outPath = join(here, '审稿意见-MatMemVLA.html');

const source = readFileSync(texPath, 'utf8');
const issues = HaTeX.lint(source);
if (issues.length) {
  for (const w of issues) console.error(`HaTeX lint ${w.line}: ${w.severity}: ${w.message}`);
  throw new Error(`HaTeX lint reported ${issues.length} issue(s)`);
}

let body = HaTeX.parse(source, {});
// Stable ids for the rail and for cross references: texXXXXXX-sec:foo -> sec-foo.
body = body.replace(/(id|href)="(#?)tex[a-z0-9]{6}-(sec|issue|tab):([^"]+)"/g,
  (_all, attr, hash, kind, label) => `${attr}="${hash}${kind}-${label}"`);

// Build the rail from HaTeX's rendered section headings, so the TOC cannot drift
// from the source. The full-width space in \section*{00　先看结论} separates number/title.
const headings = [...body.matchAll(/<h2\b[^>]*\bid="(sec-[^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)];
if (headings.length !== 6) throw new Error(`expected 6 section headings, got ${headings.length}`);
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
const toc = headings.map((m) => {
  const text = strip(m[2]);
  const mm = /^(\d+)[　\s]+(.*)$/.exec(text);
  if (!mm) throw new Error(`section heading without number: ${text}`);
  return `<a href="#${m[1]}"><span class="n">${mm[1]}</span>${mm[2]}</a>`;
}).join('\n    ');

// Inline KaTeX fonts as data: URIs; the page must render offline from a single file.
let katexCSS = readFileSync(join(KATEX_ROOT, 'dist/katex.min.css'), 'utf8');
katexCSS = katexCSS.replace(/url\(fonts\/([^)]+)\)/g, (_all, name) => {
  const ext = name.split('.').pop();
  const mime = ext === 'woff2' ? 'font/woff2' : ext === 'woff' ? 'font/woff' : 'font/ttf';
  const b64 = readFileSync(join(KATEX_ROOT, 'dist/fonts', name)).toString('base64');
  return `url(data:${mime};base64,${b64})`;
});

const themeCSS = readFileSync(themePath, 'utf8');
const hatexCSS = readFileSync(join(HATEX_ROOT, 'dist/hatex.css'), 'utf8');
const hatexJS = readFileSync(join(HATEX_ROOT, 'dist/hatex.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const figure = readFileSync(figurePath, 'utf8').trim();

const pageJS = `
(function(){
  var rail=document.getElementById('rail');
  var toggle=document.getElementById('rail-toggle');
  if(toggle&&rail){
    toggle.addEventListener('click',function(){
      var open=rail.classList.toggle('open');
      toggle.setAttribute('aria-expanded',open?'true':'false');
    });
    rail.addEventListener('click',function(e){
      var a=e.target.closest('a');
      if(a&&window.innerWidth<=980){rail.classList.remove('open');toggle.setAttribute('aria-expanded','false');}
    });
  }
  var topBtn=document.getElementById('to-top');
  if(topBtn){topBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'auto'});});}
  var bar=document.getElementById('progress-bar');
  var links=Array.prototype.slice.call(document.querySelectorAll('#toc a'));
  var tocPositions=[];
  function measureToc(){
    tocPositions=links.map(function(a){
      var el=document.getElementById(a.getAttribute('href').slice(1));
      return {a:a,top:el?el.getBoundingClientRect().top+window.scrollY:Infinity};
    });
  }
  function updateActive(){
    var y=window.scrollY+150;
    var current=null;
    for(var i=0;i<tocPositions.length;i++){
      if(tocPositions[i].top<=y) current=tocPositions[i].a; else break;
    }
    if(!current&&tocPositions.length) current=tocPositions[0].a;
    links.forEach(function(a){a.classList.remove('active');});
    if(current) current.classList.add('active');
  }
  var ticking=false;
  function progress(){
    ticking=false;
    var doc=document.documentElement;
    var max=doc.scrollHeight-window.innerHeight;
    var p=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0;
    if(bar) bar.style.transform='scaleX('+p+')';
    updateActive();
  }
  window.addEventListener('scroll',function(){
    if(!ticking){ticking=true;window.requestAnimationFrame(progress);}
  },{passive:true});
  window.addEventListener('resize',function(){measureToc();progress();});
  measureToc();
  progress();
  if(window.HaTeX&&window.HaTeX.enhance){
    var root=document.querySelector('.hatex');
    if(root) window.HaTeX.enhance(root,{animate:false});
  }
})();
`;

let html = readFileSync(shellPath, 'utf8');
const replacements = {
  '{{THEME_CSS}}': themeCSS,
  '{{KATEX_CSS}}': katexCSS,
  '{{HATEX_CSS}}': hatexCSS,
  '{{TOC}}': toc,
  '{{FIGURE}}': figure,
  '{{BODY}}': body,
  '{{HATEX_JS}}': hatexJS,
  '{{PAGE_JS}}': pageJS,
};
for (const [key, value] of Object.entries(replacements)) {
  if (!html.includes(key)) throw new Error(`shell placeholder missing: ${key}`);
  html = html.replace(key, () => value);
}
if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error('unreplaced shell placeholder');
writeFileSync(outPath, html);
console.log(`HaTeX ${HaTeX.version} · ${source.length} chars LaTeX · ${headings.length} sections · ${body.length} chars HTML`);
console.log(`wrote ${outPath} (${Buffer.byteLength(html)} bytes)`);
