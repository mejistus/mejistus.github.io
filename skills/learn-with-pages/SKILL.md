---
name: learn-with-pages
description: Build a single-file, offline, book-like HTML learning page for a technical subject — from a one-page primer to a multi-chapter zero-to-mastery course. Use when the user asks to be taught a subject from scratch (从零 / 入门 / 精通), asks for a complete tutorial, course, lecture notes, or a self-contained HTML study page with math, diagrams, exercises, and runnable code. Produces paper-style typography with inlined KaTeX, instant table-of-contents navigation, hand-drawn SVG figures, exercises with solutions, and persistent Word-style annotations (yellow highlights, margin cards, red connectors). Not for slide decks, videos, or short blog posts.
---

# Learn with pages

Turn a subject into **one HTML file** a reader can open offline and work through from zero to
mastery. The visual language is a reduced paper page: white paper, black ink, one pale blue
tint, one yellow marker, hairlines, a Song-style serif. Everything else is typography,
spacing, and content discipline.

This skill packages a system that has already produced an 83k-character, 17-chapter,
22-figure, 102-exercise mathematics course in one file (1.2 MB, KaTeX inlined), including a
persistent annotation layer.

## What the deliverable must be

- **One self-contained `.html`** — no CDN, no external stylesheet, script, font, image or
  data file; no network at read time. Double-click opens it; it still works in five years from
  a USB stick, on a laptop with Wi-Fi off, after being mailed as an attachment. This is
  **enforced by the build** (see *Standalone guarantee*), not merely intended.
- **A real course, not a summary**: parts → chapters → sections, an abstract and a “how to
  read” block, per-chapter objectives and recaps, exercises with expandable solutions,
  appendices (symbol table, formula cards, runnable experiments, glossary).
- **Math typeset with KaTeX** (CSS + woff2 fonts + JS inlined), diagrams as **inline SVG**,
  code blocks that actually run and were actually run.
- **Instant navigation**: clicking the table of contents jumps immediately; no smooth
  scrolling, no per-scroll DOM traversal.
- **Persistent annotations**: select text → add a note written in Markdown + LaTeX with live
  preview → the text stays highlighted, a card appears in the right margin, a thin red line
  connects them; notes survive reload. A **⋮ menu in the navigation rail's corner** holds the
  three actions — export read-only annotated HTML, export Markdown, print/PDF — so the reading
  area stays free of toolbars.
- **Honest boundaries**: say which proofs are complete, which are sketches, which topics are
  out of scope.

Not this skill: slide decks (`paper-ppt`), videos (`paper-video`), multi-page doc sites, or a
short blog post.

## Non-negotiables

1. **One file, no network.** KaTeX, CSS, JS and every figure are inlined; the build fails if
   the artifact references anything else.
2. **One visual system.** No accent colors beyond the annotation red; no shadows, no gradients,
   no cards-on-cards. If a section needs emphasis, use a box from the catalogue.
3. **Every chapter has** a lead paragraph, 4–6 checkable objectives, 4–6 sections, 1–3 figures,
   a recap, and 5–7 exercises each with a full solution.
4. **Every definition** is followed by a minimal example or a counterexample. **Every theorem**
   has a proof or a clearly labelled proof sketch naming what is omitted.
5. **Freeze notation before parallel writing**, and verify one worked example end to end with
   the chosen sign conventions.
6. **Navigation is instant** and the scroll spy uses cached offsets, not a per-frame loop.
7. **Annotations persist** with robust anchors, and there is an export path.
8. **Scope statement** in the footer: what is proved, what is sketched, what is excluded.

## Standalone guarantee (hard gate)

A page is only finished when this is true: **copy that one `.html` to a machine that has
never seen the project, open it offline, and everything renders.**

What counts as a dependency (build fails):

- `<script src>`, `<link rel="stylesheet|preload|icon" href>`, `<img src>`, `<iframe src>`,
  `<video|audio|source|track src>`, `<object|embed data>`, `<base href>`;
- SVG `<image href>` and `<use href="…">` pointing outside the file;
- CSS `url(…)` that is not `data:`, and `@import`;
- inline JS calling `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`,
  `sendBeacon`, `new Worker`, or dynamic-importing a remote URL;
- `<meta http-equiv="refresh">` to a remote URL.

What is allowed:

- `data:` URIs (fonts, tiny images) and `blob:` URLs created at runtime;
- `#fragment` links and ordinary `<a href="https://…">` hyperlinks — they are navigation, not
  dependencies; the page renders without them;
- `xmlns` attributes, which are names, not requests.

Two independent gates:

```bash
node build/build.mjs                 # refuses to pass if audit(html).blocking is non-empty
node build/standalone.mjs course.html # static audit of any built file
OFFLINE=1 node build/qa.mjs "file://$PWD/course.html"  # loads with the network disabled
```

`qa.mjs` also records every request the page makes and fails if any URL is not `file:`,
`data:` or `blob:`. The static audit and the runtime audit catch different mistakes: a
hard-coded CDN link vs. a `fetch()` buried in a script.

Implementation note: the audit masks `<script>` and `<style>` bodies before scanning markup,
because libraries contain strings like `'<img src="…">'` and KaTeX has a parser method called
`fetch()` that has nothing to do with the network. Do not "fix" a false positive by deleting
KaTeX code; fix the scanner.

## Setup (once per project)

```bash
mkdir -p src/chapters vendor build
cp <skill>/assets/{style.css,app.js,notes.js} src/
cp <skill>/assets/{build.mjs,standalone.mjs,check.mjs,refs.mjs,qa.mjs,shot.mjs,figs.mjs} build/
cp <skill>/assets/install-katex.sh .
cp <skill>/assets/shell.template.html src/shell.html
cp <skill>/assets/site.example.json site.json
bash install-katex.sh          # KaTeX 0.16.22 → vendor/ (css, js, fonts)
```

Then:

1. Edit `src/shell.html`: title, kicker, masthead, abstract, “how to read”, footer. Keep the
   placeholder comments and the notes-layer markup intact.
2. Copy `references/authoring-spec.md` to `SPEC.md` and fill it in (chapters, notation, briefs).
3. Decide the chapter list with the user before writing prose.

The build reads `src/chapters/*.html` in order (`ch00…`, then `appendix-a…`), inlines
everything, and writes the output file configured in `site.json` (default `course.html`).

## Workflow

### 0. Scope — ask at most four questions

- **Format**: single long page vs multi-page (default single; the user usually means one page).
- **Orientation**: rigorous math vs intuition-first vs applied bridge.
- **Depth**: which extras (exercises + solutions, SVG figures, runnable code, formula cards).
- **Starting level**: from “no topology, but calculus and linear algebra” to “graduate”.

Turn the answers into a part/chapter/section outline with ids. If the user says “从零到精通”,
assume a 12–17 chapter arc: prerequisites → core → advanced → worked models → appendices.

### 1. Spec before prose

Write `SPEC.md` with:

- chapter → section outline, exact ids (`chN`, `sN-M`, `ex-chN`);
- notation table and **sign conventions**, verified on one example (e.g. unit sphere:
  \(K=+1\), \(\Ric=(n-1)g\)); fix the Ricci contraction explicitly;
- the HTML contract (class names, environments, numbering per type, exercise format);
- figure rules (inline SVG, no TeX inside SVG, class list, viewBox sizes);
- per-chapter briefs: what must be proved, which examples, figure ideas, exercise mix.

The spec is the contract for every parallel author. Ambiguity resolved here is ambiguity not
resolved seventeen times.

### 2. Write the exemplars yourself

Author `ch00` and `ch01` before dispatching anyone. They establish:

- voice (direct, no filler, no “let us dive in”);
- density (3.5k–6k characters per chapter, 4–6 sections);
- box usage (definitions tinted, theorems with a left rule, examples pale, remarks dashed);
- figure style (thin strokes, dashed auxiliaries, pale tint fills);
- exercise depth (complete solutions, not hints).

Every later author reads `ch00`, one more finished chapter, and the spec. Do not skip this;
parallel authors converge on the exemplar, not on the prompt.

### 3. Parallel authoring

- One subagent per chapter, 4–5 concurrent (respect the platform’s child limit).
- Each prompt must contain: the chapter’s heading and section ids verbatim; the “must prove”
  list; the number of figures and exercises; the requirement to run
  `node build/check.mjs src/chapters/chNN.html` until it prints PASS; and a one-line report.
- Expect 20–45 minutes per chapter and 4k–8k characters.
- Verify by reading the output, not by trusting the completion message. Check one proof and
  one example per chapter yourself.
- If a model route fails repeatedly, fall back to the default route; keep a status table.

Keep a chapter registry:

| Ch | File | Status | check | words | figures | reviewer |
| --- | --- | --- | --- | --- | --- | --- |

### 4. Assemble and run the gates

```bash
node build/build.mjs                      # chapters → one file
for f in src/chapters/*.html; do node build/check.mjs "$f"; done
node build/refs.mjs course.html           # every 第 N 章 / 定理 N.k resolves
node build/standalone.mjs course.html     # zero external files / requests
node build/qa.mjs "file://$PWD/course.html"
```

Then the visual gates: `shot.mjs` for top / a chapter / print / mobile, and `figs.mjs` plus a
PIL contact sheet for every figure. See `references/qa-checklist.md`.

### 5. Independent review

Assign reviewers disjoint chapter sets. They fix only what is wrong, minimally, and report
`file:line — problem — fix`. They must not restyle or renumber sections. Re-run the gates after
merging; reviewers editing a chapter an author is still polishing is the main source of lost
work, so freeze a chapter before review.

Typical yield on a 17-chapter course: 25–35 substantive corrections, including sign errors,
index-contraction mismatches, false “obvious” steps, and wrong exercise values.

### 6. Annotations

`notes.js` is complete; do not rewrite it. Verify the interaction list in the QA checklist:
select → bubble → editor with preview → save → highlight + card + red line → reload → still
there → edit → delete → open the rail's ⋮ menu → export Markdown → export annotated HTML →
print. If the document uses unusual
blocks (tables, details, code), test a note inside each.

The annotated export is a **source snapshot**, not a clone of the rendered DOM: `notes.js`
captures `document.documentElement.outerHTML` before KaTeX runs, then injects a
`<script type="application/json" id="notes-data">` block. On open, the page renders normally
and `notes.js` restores the marks from the stored text anchors. This keeps the export at the
same size as the original (cloning the rendered DOM inflates a 1.4 MB page to 16 MB). The
snapshot keeps the KaTeX renderer scripts, because math must render again when the copy is
opened; a DOM-clone export could drop them but would be an order of magnitude larger.

### 7. Ship

Present the single HTML plus 2–3 preview screenshots. Keep sources and build scripts in the
project, and a README documenting build, structure, annotation storage, and known limits.

## Page structure that works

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

## Content recipes

- **Definition**: motivate the failure it fixes → definition → minimal example → why each
  technical condition is needed.
- **Theorem**: statement with all hypotheses → one-line strategy → proof → “what it means”.
- **Chapter 0**: only the prerequisites the rest actually uses, each with a sentence on what it
  buys later.
- **Exercises**: 2 computational (with intermediate values), 2 proofs, 1 conceptual (“why must
  the definition say this?”), 1 harder.
- **Figures**: one idea per figure; label objects; caption tells the reader what to look at;
  never decorate.
- **Appendices**: symbol table with “first appearance”, formula cards (condition + formula +
  use), experiments with the actual printed output, glossary with location of the definition.

## Failure modes and fixes

| Symptom | Cause | Fix |
| --- | --- | --- |
| TOC click animates through the document | global `scroll-behavior: smooth` | remove it; `scrollTo({behavior:'auto'})` in the click handler |
| Scrolling janks on long pages | scroll spy loops over every heading per frame | cache heading offsets; binary search on scroll; remeasure on resize/layout |
| Clicking “add note” jumps to the top | focusing an absolutely-positioned editor scrolls it into view | `textarea.focus({preventScroll:true})` |
| Formula text inside a figure is invisible | KaTeX never renders inside `<svg>` | use Unicode + `<tspan>`; keep TeX only in HTML |
| Checker reports unbalanced `\[` | `\\[2pt]` inside `cases` | delimiter regex with a negative lookbehind for `\\` |
| Captions contain control characters / missing letters | HTML generated from a non-raw Python string (`\a`, `\b`, `\t`…) | write raw strings, or scan for `[\x00-\x08\x0b\x0c\x0e-\x1f]` before shipping |
| TOC entries show raw `\(…\)` | TOC built from `textContent` | forbid TeX in headings |
| Page has a horizontal scrollbar | KaTeX internal SVG overflows | `html, body { overflow-x: hidden }`; give `.math` its own `overflow-x:auto` |
| Definition numbers restart wrongly | mixed per-type and global counters | one counter per type, enforced by the checker |
| Cross-chapter references rot | section renumbering after drafting | `refs.mjs` gate; reviewers check meaning, not just existence |
| Annotated export is 10× the page size | cloning the rendered DOM (every formula becomes MathML + HTML spans) | snapshot the source before KaTeX runs; inject notes JSON and re-apply anchors on open |
| Exported copy shows duplicated TOC | `app.js` appends to an already-built `#toc` | `toc.innerHTML = ''` before rebuilding (the template does) |
| Exported copy has no notes | anchors missing from the JSON, or restore ran before blocks were indexed | include `segs` + `text`; call `indexBlocks()` then `restore()` |
| A label on a figure is cut off | the drawing (usually a text bbox) sticks out of the `viewBox`, and `svg{overflow:hidden}` clips it | widen/reposition the viewBox or the label; `qa.mjs` reports `svgOverflow` with the figure number |
| Notes vanish after rebuild | offsets anchored to a changed document | anchors store the segment text; restore searches the block; keep unanchored notes with a warning |
| Notes cards overlap | no collision resolution | sort by anchor y, push each card below the previous; remeasure after layout changes |
| Parallel reviewers overwrite each other | overlapping file sets | disjoint assignments; freeze chapters before review |
| `localStorage` throws on `file://` | browser privacy policy | wrap in try/catch; offer Markdown export; mention it |
| Page looks fine locally, blank elsewhere | a stylesheet, script, font or image was linked instead of inlined | run the standalone gate; inline it as `data:` or code |
| An image works in the repo but breaks when mailed | relative `src` | embed as `data:` URI or redraw as inline SVG |
| KaTeX renders unstyled for the recipient | `katex.min.css` loaded from a CDN or a sibling folder | inline the CSS and fonts (the build does this) |
| Audit flags KaTeX's `fetch()` parser method | scanning script source as markup | mask `<script>`/`<style>` bodies before scanning |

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

`shot.mjs`, `qa.mjs`, `figs.mjs` drive a headless Chromium through CDP (Edge by default; set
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
  chapter-example.html  a complete chapter fragment to copy
  experiments.py        tested numerical experiments (metrics, curvature, geodesics)
references/
  authoring-spec.md     the contract to copy into SPEC.md
  design-system.md      tokens, layout, component catalogue, notes behaviour
  qa-checklist.md       ordered gates, interaction checks, review protocol
```

## Adapting

- **Language**: change `lang`, rail labels, and the punctuation-glue regex if the script is not
  CJK. Keep the serif body.
- **No math**: KaTeX costs ~1.2 MB inlined and is harmless; or drop the KaTeX blocks and remove
  the render call to halve the file.
- **Very long works**: stay single-file up to ~3 MB. Beyond that, split by part, keep one shared
  `assets/` folder, and keep the same build.
- **Different visual reference**: change the five palette tokens and the two font stacks; keep
  the spacing and the box taxonomy. The system tolerates color changes, not layout chaos.

## Quality bar

A reader opens the file, scrolls from the first line to the last without opening another tab,
can do the exercises, and ends able to explain the subject's main objects and theorems. If a
chapter reads like a search-result summary, it is not done. If the page needs a network, it is
not done. If the reader cannot annotate it, the job is unfinished.
