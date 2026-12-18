---
name: learn-with-html
description: Build a systematic, single-file offline HTML course that takes a learner from beginner to mastery. Use when the user asks to be taught a subject from scratch (从零 / 入门 / 精通), asks for a complete tutorial, course, lecture notes, or a self-contained HTML study page with math, figures, exercises, runnable code, and persistent annotations. This is the user's sole Learn-with-html course house style: paper-like course visuals, HaTeX-rendered LaTeX body, lossless inline images, persistent annotations. Not for slide decks, videos, short blog posts, or multi-page doc sites.
---

# Learn-with-html

Turn a subject into **one self-contained HTML course** that a reader can open offline and work
through from beginner to mastery.

This is the merged successor to `learn-with-pages` and the earlier `learn-with-html`. There is
no separate `learn-with-pages` skill. The two layers are:

- **Course layer (from Learn-with-pages):** the book-like course structure, paper design
  system, exercises with complete solutions, navigation, persistent Word-style annotations,
  annotation export, and build/QA gates.
- **Rendering layer (from Learn-with-html):** the document body is authored in LaTeX and
  rendered with **HaTeX**; maths is pretypeset with **KaTeX**. Images are inlined as lossless
  Base64 or inline SVG. Everything ships in one offline HTML file.

## What the deliverable must be

- **One self-contained `.html`** — no CDN, no relative or absolute local file path, no external
  stylesheet, script, font, image or data file; no network at read time. Copy the single HTML to
  a machine that has never seen the project, open it offline, and everything renders.
- **A real course, not a summary:** parts → chapters → sections, an abstract and a “how to
  read” block, per-chapter objectives and recaps, exercises with expandable solutions,
  appendices (symbol table, formula cards, runnable experiments, glossary).
- **Paper-style teaching page:** white paper, black ink, one pale blue tint, one yellow marker,
  hairlines, a Song-style serif. The visual language, tokens and component taxonomy are aligned
  with Learn-with-pages (`references/design-system.md` and `assets/style.css`).
- **HaTeX-rendered lesson body:** substantive explanation, definitions, theorem statements,
  proofs, examples, remarks, derivations, tables and captions originate in LaTeX (`.tex`) and
  are rendered by `HaTeX.parse()`; maths is typeset by KaTeX. Thin HTML wrappers/components
  remain for the course shell, collapsible solutions, annotation hooks and figure containers.
- **Persistent annotations:** select text → add a note written in Markdown + LaTeX with live
  preview → the text stays highlighted, a card appears in the right margin, a thin red line
  connects them; notes survive reload. A **⋮ menu in the navigation rail’s corner** holds the
  three actions — export read-only annotated HTML, export Markdown, print/PDF — so the reading
  area stays free of toolbars.
- **Honest boundaries:** say which proofs are complete, which are sketches, which topics are
  out of scope.

Not this skill: slide decks (`paper-ppt`), videos (`paper-video`), multi-page doc sites, short
blog posts, or one-off reports/reviews. It is the course skill.

## Hard rules

1. **One file, no file dependencies.** Do not introduce extra relative or absolute file
   dependencies at read time: no `images/...`, `./...`, `/...`, `file://...`, separate
   stylesheet/script/font, or sidecar JSON/data file. All CSS, JS, fonts, images, diagrams and
   data the reader needs must live inside the one `.html`. Ordinary outbound `http(s)` links are
   optional navigation, not page dependencies.
2. **HaTeX is the body renderer.** Author lesson prose as `.tex`; render with `HaTeX.parse()`
   in Node; pretypeset maths with KaTeX. Never hand-write the substantive lesson prose as raw
   HTML. The HTML shell, component wrappers, annotations and interactive controls are allowed.
3. **Single visual system.** No accent colours beyond the annotation red; no shadows, no
   gradients, no cards-on-cards. If a section needs emphasis, use a box from the catalogue.
4. **Every chapter has** a lead paragraph, 4–6 checkable objectives, 4–6 sections, 1–3 figures,
   a recap, and 5–7 exercises each with a full solution.
5. **Every definition** is followed by a minimal example or a counterexample. **Every theorem**
   has a proof or a clearly labelled proof sketch naming what is omitted.
6. **Freeze notation before parallel writing**, and verify one worked example end to end with
   the chosen sign conventions.
7. **Navigation is instant** and the scroll spy uses cached offsets, not a per-frame loop.
8. **Annotations persist** with robust anchors, and there is an export path.
9. **Scope statement** in the footer: what is proved, what is sketched, what is excluded.

## Images and diagrams (hard)

- **Actively use images where they materially improve learning** — a structure that prose cannot
  carry, a worked geometry, an evidence screenshot, a comparison panel. Do not default to a
  text-only wall, and do not add decorative images that teach nothing.
- **SVG is preferred for diagrams.** Hand-drawn inline SVG: thin black strokes, no shadows, no
  gradients, not to scale. Give every `<svg>` `role="img"` and an `aria-label`. No TeX inside
  SVG text; use Unicode or `<tspan>` for sub/superscripts. Keep every glyph and stroke inside
  the `viewBox`.
- **Raster images must be encoded into the HTML itself:** use a **lossless** PNG or lossless
  WebP file, then embed it directly as `data:image/png;base64,...` or
  `data:image/webp;base64,...` in an `<img>` element. Never point to a sibling `.png`, an
  absolute path, a CDN, or a network URL.
- **Base64 is an encoding wrapper, not a licence to lose pixels.** Do not transcode to lossy
  JPEG or lossy WebP merely to reduce size. If the source is a vector diagram, prefer inline
  SVG over rasterising it.
- One-sentence alt text is required. Caption says “what to look at and why”, not a repetition of
  the labels. 1–3 figures per chapter; use more only when each one is doing teaching work.
- If HaTeX's `\includegraphics{...}` or a build step emits a local image reference, rewrite it
  to a `data:` URI before writing the final HTML, or redraw it as inline SVG. Then open the HTML
  **alone** from an isolated temporary directory and confirm every image still renders.

## Layout and typography

- **Rail:** fixed left ≈300px; kicker, title, filter, scrollable chapter TOC. It becomes a
  drawer under 960px. Desktop `.page` is max-width 820px, centered in the remaining width.
- **Tokens:** `--paper #ffffff`, `--ink #000`, `--ink-2 #2b2b2b`, `--ink-3 #5d5d5d`,
  `--tint #e8f1fb`, `--tint-2 #f4f8fc`, `--mark #fff2a6`, `--rule-soft #d9d9d9`,
  `--note #c0392b` (annotation red only). Use the variables in `assets/style.css`; never invent
  a second palette.
- **Body:** Songti-first serif stack — `"Songti SC","Noto Serif CJK SC","Source Han Serif SC",
  "SimSun",Georgia,"Times New Roman",serif`; 17px / 1.92; left-aligned, not justified.
- **Headings:** balanced line wrapping; chapter title has a small number above, not in the
  title text. Section numbers sit in a muted left gutter. Labels/kickers use small caps or
  letter spacing only for the small label, not for body copy.
- **Components:** `.masthead`, `.abstract`, `.note`, `.recap`, `.env.def`, `.env.thm`,
  `.env.exa`, `.env.rmk`, `.pf`, `.formula`, `.cards`, `.table-wrap`, `.ex-tabs`,
  `figure.fig`. See `references/design-system.md` for the catalogue. Use these classes for the
  course shell and interactive blocks; let the HaTeX theme handle the rendered lesson body.
- **Print:** hide rails, progress and floating controls; chapter content avoids bad page breaks;
  force `<details>` open before printing. Keep `@media print` rules in `style.css`.
- **Accessibility:** logical heading order, visible focus rings, button labels, `role="img"` on
  figures, alt text on images, notes as ordinary articles with buttons, connector SVG
  `aria-hidden`.

## HaTeX pipeline

Local checkout: `/Users/eculid/Documents/Github/hatex` (v1.11.2 at time of writing).
KaTeX in that checkout: `/Users/eculid/Documents/Github/hatex/node_modules/katex`.

1. Author the lesson body in `*.tex` (e.g. `course.tex` or per-chapter `chNN.tex`). Use a small
   preamble for `\definecolor{...}{HTML}{...}`. HaTeX reads `\definecolor`; hex directly in
   `\textcolor{#...}` does **not** work — define a named colour first.
2. Use `\section*{00　标题}\label{sec:...}` for section anchors and `\subsection*{...}` for
   subsections. `\label` gives the heading an ID. Use `\begin{quote}` for tinted callouts,
   `\hl{...}` for the yellow marker, `\textcolor{note}{...}` for critical labels, and standard
   `$...$`, `equation`/`align` for maths.
3. Render in Node ESM:

```js
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const HATEX = '/Users/eculid/Documents/Github/hatex';
const KATEX = join(HATEX, 'node_modules/katex');
const katex = (await import(pathToFileURL(join(KATEX, 'dist/katex.mjs')).href)).default;
const HaTeX = (await import(pathToFileURL(join(HATEX, 'dist/hatex.mjs')).href)).default;
HaTeX.use({ katex });
const source = readFileSync('course.tex', 'utf8');
for (const w of HaTeX.lint(source)) console.error(w);
let body = HaTeX.parse(source);
// HaTeX prefixes ids with a random texXXXXXX- prefix. Normalise before linking:
body = body.replace(/(id|href)="(#?)tex[a-z0-9]{6}-(sec|issue|tab):([^"]+)"/g,
  (_m, attr, hash, kind, label) => `${attr}="${hash}${kind}-${label}"`);
```

4. **Bridge to the course shell.** The pages kit builds from `src/chapters/*.html`. Treat those
   files as generated HTML wrappers around the HaTeX-rendered chapter body, not as prose sources:
   the build step writes rendered HaTeX HTML into them (with thin component wrappers for
   objectives, recaps, collapsible exercises and notes). Then run the pages `build.mjs`, which
   inlines `style.css`, `app.js`, `notes.js`, KaTeX and any remaining assets into one `.html`.
   If you use a single `course.tex`, generate the chapter wrappers from its section anchors;
   never duplicate the same prose by hand in both `.tex` and HTML.
5. **Theme the HaTeX output to the pages palette.** Override `--hx-*` variables: ink `#000`,
   text `#000`, muted `#5d5d5d`, accent `#000`, border `#d9d9d9`, marker `#fff2a6`, body/heading
   fonts = the Songti stack. Style `.hatex blockquote` as the pale-blue callout, `.hatex
   table.latex-table` as the paper table, and normalise `.hatex` spacing to the course rhythm.
   Do not edit HaTeX's core CSS.
6. **Inline everything.** `build.mjs` already inlines KaTeX CSS and fonts. When using HaTeX,
   inline `hatex.css` and (if runtime enhancement is needed) `hatex.js` with `</script` escaped
   to `<\/script`; inline KaTeX CSS after replacing every `url(fonts/...)` with a
   `data:font/...;base64,...` URI. The page must make zero network requests.

## Course structure that works

```
masthead        kicker · title · subtitle · meta
abstract        what this is, scope, proof policy, keywords
in-page TOC     parts + chapters (static, built by build.mjs)
how-to          four box types · exercises · figures · notes · navigation
part-head       part number + title + one-line description
  chapter       h2 with number above, lead, objectives
    section     h3, 2–5 paragraphs, 1–3 environments
    figures     1–3 per chapter
  recap         conclusions + pointer to next chapter
  exercises     5–7, each with <details> solution
appendix A      symbol table
appendix B      formula cards
appendix C      runnable experiments (real output pasted in)
appendix D      glossary / index
footer          references · scope · how to self-check
```

## Workflow

### 0. Scope — ask at most four questions

- **Format is fixed:** one self-contained `.html`; never offer or build a multi-page alternative.
- **Orientation:** rigorous math vs intuition-first vs applied bridge.
- **Depth:** which extras (exercises + solutions, SVG/base64 figures, runnable code, formula cards).
- **Starting level:** from “no topology, but calculus and linear algebra” to “graduate”.

Turn the answers into a part/chapter/section outline with ids. If the user says “从零到精通”,
assume a 12–17 chapter arc: prerequisites → core → advanced → worked models → appendices.

### 1. Spec before prose

Write `SPEC.md` with:

- chapter → section outline, exact ids (`chN`, `sN-M`, `ex-chN`);
- notation table and **sign conventions**, verified on one example, with the contraction/index
  convention fixed explicitly;
- the HTML contract (classes, environments, numbering per type, exercise format);
- figure rules (inline SVG, base64-lossless raster allowed, no TeX in SVG, classes, viewBox);
- HaTeX source map (which `.tex` block becomes which chapter/fragment) and the single-file
  rendering plan;
- per-chapter briefs: what must be proved, which examples, figure ideas, exercise mix.

The spec is the contract for every parallel author. Ambiguity resolved here is ambiguity not
resolved later.

### 2. Write the exemplars yourself

Author `ch00` and `ch01` before dispatching anyone. They establish the voice (direct, concrete,
no filler), density (3.5k–6k characters per chapter, 4–6 sections), box usage, figure style,
and exercise depth (complete solutions, not hints). Every later author reads the exemplar and
the spec; do not skip this.

### 3. Parallel authoring

- One subagent per chapter, 4–5 concurrent (respect the platform child limit).
- Each prompt contains the chapter heading and section ids verbatim, the must-prove list,
  required figures/exercises, the HaTeX source location, and the requirement to pass the chapter
  check and build.
- Expect 20–45 minutes per chapter and 4k–8k characters.
- Verify by reading the output, not by trusting the completion message. Check one proof and one
  example per chapter yourself.
- Keep a chapter registry (chapter, file, status, check, words, figures, reviewer).

### 4. Assemble and run the gates

```bash
node build/build.mjs                      # chapters → one file
for f in src/chapters/*.html; do node build/check.mjs "$f"; done
node build/refs.mjs course.html           # every 第 N 章 / 定理 N.k resolves
node build/standalone.mjs course.html     # zero external files / requests
node build/qa.mjs "file://$PWD/course.html"
```

Then visual gates: `shot.mjs` for top / a chapter / print / mobile; `figs.mjs` plus a contact
sheet for every figure. See `references/qa-checklist.md`. For the HaTeX path, also run
`HaTeX.lint` on the `.tex` source and the static/runtime offline audit described below.

### 5. Independent review

Assign reviewers disjoint chapter sets. They fix only what is wrong, minimally, and report
`file:line — problem — fix`. They must not restyle or renumber sections. Re-run the gates after
merging; freeze a chapter before review.

### 6. Annotations

`notes.js` is complete; do not rewrite it. Verify the interaction list in the QA checklist:
select → bubble → editor with preview → save → highlight + card + red line → reload → still
there → edit → delete → open the rail's ⋮ menu → export Markdown → export annotated HTML →
print. If the document uses unusual blocks (tables, details, code), test a note inside each.

The annotated export is a **source snapshot**, not a clone of the rendered DOM: `notes.js`
captures `document.documentElement.outerHTML` before KaTeX runs, then injects a
`<script type="application/json" id="notes-data">` block. On open, the page renders normally
and `notes.js` restores marks from stored text anchors. This keeps the export at the same size
as the original; a DOM-clone export would inflate it by an order of magnitude. The snapshot
keeps the renderer scripts, because maths must render again when the copy is opened.

### 7. Ship

Present the single HTML plus 2–3 preview screenshots. Keep sources and build scripts in the
project, and a README documenting build, structure, annotation storage, and known limits.

## Standalone guarantee (hard gate)

A page is only finished when this is true: **copy that one `.html` to a machine that has never
seen the project, open it offline, and everything renders.**

What counts as a dependency (build fails):

- `<script src>`, `<link rel="stylesheet|preload|icon" href>`, non-`data:` `<img src>`,
  `<iframe src>`, `<video|audio|source|track src>`, `<object|embed data>`, `<base href>`;
- SVG `<image href>` and `<use href="…">` pointing outside the file;
- CSS `url(…)` that is not `data:`, and `@import`;
- inline JS calling `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`,
  `sendBeacon`, `new Worker`, or dynamic-importing a remote URL;
- `<meta http-equiv="refresh">` to a remote URL.

What is allowed:

- `data:` URIs (fonts, lossless Base64 PNG/WebP images), inline SVG, and `blob:` URLs created
  at runtime;
- `#fragment` links and ordinary `<a href="https://…">` hyperlinks — navigation, not page
  dependencies; the page renders without them;
- `xmlns` attributes, which are names, not requests.

Two independent gates:

```bash
node build/build.mjs                 # refuses to pass if audit(html).blocking is non-empty
node build/standalone.mjs course.html # static audit of any built file
OFFLINE=1 node build/qa.mjs "file://$PWD/course.html"  # loads with the network disabled
```

`qa.mjs` records every request and fails if any URL is not `file:`, `data:` or `blob:`. Static
and runtime audits catch different mistakes: a hard-coded CDN link vs. a `fetch()` buried in a
script. If the audit flags KaTeX's parser method `fetch()`, mask `<script>`/`<style>` bodies
before scanning; do not delete KaTeX code.

For HaTeX, the same gates apply after inline `hatex.css`/`hatex.js` and KaTeX fonts. A page
that loads any file besides itself — relative, absolute, or network — is not done.

## Verification commands

```bash
node build/check.mjs src/chapters/ch08.html          # one chapter
node build/build.mjs                                 # assemble
node build/refs.mjs course.html                      # cross references
node build/qa.mjs "file://$PWD/course.html"          # KaTeX errors, ids, anchors
node build/standalone.mjs course.html                  # static: no external deps
OFFLINE=1 node build/qa.mjs "file://$PWD/course.html"  # runtime: no requests
node build/shot.mjs "file://$PWD/course.html" top.png --h=900
node build/figs.mjs "file://$PWD/course.html" /tmp/figs   # figure audit
```

`shot.mjs`, `qa.mjs`, `figs.mjs` drive headless Chromium through CDP (Edge by default; set
`BROWSER=/path/to/chromium`). They are development tools, not part of the deliverable.

## File map

```
assets/
  shell.template.html   page shell; placeholders: chapters, TOC, CSS, JS, KaTeX
  style.css             the whole design system (paper + notes layer + print)
  app.js                TOC build, cached scroll spy, progress, KaTeX render, instant jumps
  notes.js              selection anchoring, highlights, editor, margin cards, red lines, storage
  build.mjs             inlines KaTeX CSS/fonts/JS + CSS + JS + chapters; builds the static TOC;
                        fails the build if the artifact is not standalone
  standalone.mjs        static audit: subresource tags, CSS url()/@import, network JS, meta refresh
  check.mjs             one-chapter structural check
  refs.mjs              cross-reference check against the built page
  qa.mjs                browser audit (KaTeX errors, duplicate ids, broken anchors)
  shot.mjs              CDP screenshot at a selector, viewport size, or print media
  figs.mjs              captures every figure for a contact sheet
  install-katex.sh      pinned KaTeX 0.16.22 → vendor/
  site.example.json     build config
  chapter-example.html  a complete chapter fragment / DOM reference to copy
  experiments.py        tested numerical experiments template
references/
  authoring-spec.md     the contract to copy into SPEC.md
  design-system.md      tokens, layout, component catalogue, notes behaviour
  qa-checklist.md       ordered gates, interaction checks, review protocol
```

## Adapting and failure modes

- **No math:** keep or drop KaTeX depending on the content; if dropping, remove the render call
  and inlined KaTeX assets so the file stays small.
- **Very long works:** never split into multiple files. If the file grows beyond ~3 MB,
  optimise images to lossless Base64/WebP or redraw them as inline SVG and trim unused CSS/JS;
  the deliverable remains one `.html`.
- **Images:** redraw diagrams as inline SVG; raster evidence must be lossless Base64. An image
  that works in the repo but breaks when mailed is a failed deliverable.
- **KaTeX unstyled for the recipient:** `katex.min.css` loaded from a CDN or sibling folder —
  inline CSS and fonts.
- **Blank elsewhere:** a stylesheet/script/font/image linked instead of inlined — run the
  standalone gate.
- **Parallel reviewers overwrite each other:** disjoint file sets; freeze chapters before review.
- **Page needs a network:** not done.

## Quality bar

A reader opens the file, scrolls from the first line to the last without opening another tab,
can do the exercises, and ends able to explain the subject's main objects and theorems. If a
chapter reads like a search-result summary, it is not done. If the page needs a network or a
sibling file, it is not done. If the reader cannot annotate it, the job is unfinished.

## Reference implementation

The unified skill assets are in this folder:

- `assets/` — course shell, styles, navigation, notes layer, build/QA scripts, chapter example
- `references/authoring-spec.md` — contract to copy into a project's `SPEC.md`
- `references/design-system.md` — tokens, layout, components, annotation behaviour
- `references/qa-checklist.md` — ordered gates and review protocol

The earlier MatMemVLA review source is no longer part of this skill; it remains in its project
folder if needed. Use the course kit here for new teaching deliverables.
