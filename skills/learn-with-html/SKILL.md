---
name: learn-with-html
description: The user's default HTML house style. Use whenever the user asks for an HTML deliverable — paper reviews, reports, notes, learning pages, explainers, dashboards, landing pages, or updates to an existing HTML. Produces a single-file offline, paper-like page (white, black ink, pale blue, yellow marker, Songti serif, left TOC) and MUST render the document body with HaTeX from LaTeX source, with KaTeX maths pretypeset at build time.
---

# Learn-with-html

The user's default style for **any HTML deliverable**. Treat this as a standing preference: when the user asks for HTML, do not invent a new visual system and do not hand-author the document body in HTML.

**Hard rule: the document body is rendered with HaTeX.** Author the body as LaTeX (`.tex`), render it with `HaTeX.parse()` in Node, and pretypeset maths with KaTeX. The surrounding page shell (masthead, left rail, stats, inline SVG, progress bar) may be hand-authored HTML, but substantive prose, sections, lists, quotes, tables and equations must come from the `.tex` source through HaTeX.

## Visual system (Learn-with-html / paper style)

- One self-contained `.html`; no network at read time. Inline theme CSS, `hatex.css`, KaTeX CSS **and its fonts as data URIs**, and the HaTeX runtime if `enhance()` is used. No CDN, no external font/script/image/stylesheet.
- White paper `#ffffff`; black ink `#000`; secondary `#2b2b2b` / `#5d5d5d`; one pale blue `#e8f1fb` and tint `#f4f8fc`; one yellow marker `#fff2a6`; annotation red `#b03a2e` only for critical labels/severity.
- Songti-first body: `"Songti SC","Noto Serif CJK SC","Source Han Serif SC","SimSun",Georgia,serif`. Headings same family. Chinese body is left-aligned, 17px/1.92.
- Fixed left rail (≈286px) with section navigation, reading progress bar, mobile drawer under 980px, print styles. No shadows, gradients, glassmorphism or card-on-card UI. Hairlines and typographic hierarchy do the work.
- Use inline SVG for diagrams; give it `role="img"` and an `aria-label`.
- Preserve the user's content and language; do not replace a review/report with a tutorial.

## Single-file rule and images (hard)

- **Single HTML is the default and non-negotiable.** Do not introduce extra relative or absolute file dependencies at read time: no `images/...`, `./...`, `/...`, `file://...`, separate stylesheet/script/font, or sidecar JSON/data file. All CSS, JS, fonts, images, diagrams and data the reader needs must live inside the one `.html`. Ordinary outbound `http(s)` links are optional navigation, not page dependencies.
- **Actively use images where they materially improve the page** — evidence screenshots, figure crops, examples, visual explanations — rather than defaulting to a text-only wall. Use inline SVG for diagrams; for raster screenshots/photos, embed the image as a **lossless** `data:image/...;base64,...` URI directly in the HTML. Prefer lossless PNG or WebP (or the original lossless source); never transcode to lossy JPEG/WebP merely to reduce size. Base64 is only an encoding wrapper, so the source pixels must remain lossless.
- If HaTeX's `\includegraphics{...}` or a build step emits a local image reference, rewrite it to a `data:` URI before writing the final HTML. Then open the HTML **alone** from an isolated temporary directory and confirm every image still renders.

## HaTeX pipeline

Local checkout: `/Users/eculid/Documents/Github/hatex` (v1.11.2 at time of writing).
KaTeX: `/Users/eculid/Documents/Github/hatex/node_modules/katex`.

1. Author `*.tex` with a small preamble (`\definecolor{...}{HTML}{...}`) and body only. HaTeX reads `\definecolor`; hex in `\textcolor{#...}` does **not** work — define a named colour first.
2. Use `\section*{00　先看结论}\label{sec:verdict}` for unnumbered section labels and `\subsection*{01　...}\label{issue:1}` for issue headings. `\label` gives the heading an anchor.
3. Build with Node ESM:

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const HATEX = '/Users/eculid/Documents/Github/hatex';
const KATEX = join(HATEX, 'node_modules/katex');
const katex = (await import(pathToFileURL(join(KATEX, 'dist/katex.mjs')).href)).default;
const HaTeX = (await import(pathToFileURL(join(HATEX, 'dist/hatex.mjs')).href)).default;
HaTeX.use({ katex });
const source = readFileSync('review.tex', 'utf8');
for (const w of HaTeX.lint(source)) console.error(w);
let body = HaTeX.parse(source);
// HaTeX prefixes ids with a random texXXXXXX- prefix. Normalise before linking:
body = body.replace(/(id|href)="(#?)tex[a-z0-9]{6}-(sec|issue|tab):([^"]+)"/g,
  (_m, attr, hash, kind, label) => `${attr}="${hash}${kind}-${label}"`);
```

4. Wrap `body` in a shell: `<div class="hatex" id="doc">…</div>`. Generate the rail TOC from the rendered `<h2 id="sec-…">` headings so it cannot drift from the source.
5. Inline `dist/hatex.css`; inline `katex.min.css` after replacing every `url(fonts/…)` with a `data:font/…;base64,…` URI. Inline `dist/hatex.js` (escape `</script` to `<\/script`) and call `HaTeX.enhance(document.querySelector('.hatex'), {animate:false})` only if runtime behaviour is needed. Math is already static HTML after `parse()`; KaTeX JS is not required at read time.
6. Theme `.hatex` by overriding `--hx-*` variables and a few rules. Do not edit HaTeX's core CSS. A working theme and shell live in `assets/` next to this skill; copy them as a starting point, not as immutable content.

## Authoring in LaTeX under HaTeX

- Use `\begin{quote}...\end{quote}` for pale-blue callout boxes; style `.hatex blockquote` in the theme.
- Use `\hl{...}` for the yellow marker; set `--hx-mark-bg:#fff2a6`.
- Use `\textcolor{note}{...}` for critical labels after `\definecolor{note}{HTML}{B03A2E}`.
- Use `$...$` inline and `equation`/`align` for display maths; HaTeX+KaTeX produces accessible static KaTeX HTML.
- Tables: use `booktabs` (`\toprule/\midrule/\bottomrule`) inside `table` or plain `tabular`. HaTeX ignores `p{…}` widths and does not wrap long cell prose; keep numeric tables in `.tex` and convert long claim/evidence matrices to `itemize` paragraphs. Style `.hatex .latex-table-wrap` and `.hatex table.latex-table`.
- Do not rely on `\hspace` inside `\underline` for fill-in blanks; it collapses. Use `\_\_\_\_` or a styled span in the shell.
- Avoid duplicating the masthead verdict in the `.tex` body; the shell carries the masthead, the body starts with the first section.
- HaTeX may put random prefixes on footnote ids; normalise them too if footnotes are used, or avoid footnotes.

## Build and QA checklist

- `node build-review.mjs` succeeds; HaTeX `lint` reports 0 issues.
- Static audit: no external or relative/absolute local file dependencies in `src`/`href`/`data`/`@import`/CSS `url(...)`; every raster `<img>` is an inline `data:` URI; all `#` anchors resolve; no duplicate ids; no `{{PLACEHOLDER}}` left.
- `document.documentElement.scrollWidth === clientWidth` on desktop and mobile.
- Playwright screenshot at 1440px and 390px; inspect top, a math-heavy issue, a table, the last section. Mobile tables may scroll inside `.latex-table-wrap`, but the page itself must not overflow.
- Test rail toggle, TOC jump, progress bar and print CSS.
- Confirm the output is one file; remove QA screenshots afterwards.

## Reference implementation

The first build of this style is in the workspace:

- `修改意见-仇谷皓/审稿意见-MatMemVLA.tex` — LaTeX source (content)
- `修改意见-仇谷皓/review-theme.css` — shell + `.hatex` overrides
- `修改意见-仇谷皓/review-shell.html` — HTML shell with placeholders
- `修改意见-仇谷皓/build-review.mjs` — HaTeX → single-file HTML build
- `修改意见-仇谷皓/审稿意见-MatMemVLA.html` — rendered deliverable

Keep the `.tex` source beside the HTML so a later edit is a re-render, not a hand-edit of generated HTML.
