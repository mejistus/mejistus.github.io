# QA checklist

Run in this order. Do not skip the browser pass; structural checks cannot see rendering bugs.

## 1. Per chapter (before assembly)

```bash
node build/check.mjs src/chapters/chNN.html
```

PASS means: delimiters balanced (including one `\[`/`\]` pair per `.math` block), `\tag`
unique, ids unique and correctly named, per-type numbering continuous, every exercise has a
solution, tags balanced, no `<script>`/`<img>`, every `h3` has an id.

Fix errors in the chapter, never in the checker.

## 2. Assembly

```bash
node build/build.mjs
```

Report should show the expected chapter count and a final size. A sudden +300 KB means
double-inlined fonts; a sudden −300 KB means KaTeX CSS/fonts failed to inline.

## 2b. Standalone gate (hard)

```bash
node build/standalone.mjs course.html
OFFLINE=1 node build/qa.mjs "file://$PWD/course.html"
```

The first is static: it fails on `<script src>`, external `<link>`, `<img>`/`<iframe>`/media,
SVG `<image>`/`<use href>`, CSS `url()` other than `data:`, `@import`, network calls inside
inline scripts, and meta refresh to a URL. Ordinary `<a href>` links are reported but allowed.

The second loads the page with the network disabled and records every request; it fails if any
URL is not `file:`, `data:` or `blob:`. Expected: `externalRequests: []`, `failedRequests: []`,
and the same chapter/section counts as the online pass.

If either fails, inline the resource. Do not add an exception to the checker for a real
dependency; only fix scanner false positives (KaTeX's parser method `fetch()`, code samples
inside `<script>` strings).

## 3. Cross references

```bash
node build/refs.mjs course.html
```

Every “第 N 章 / 第 N.M 节 / 定理 N.k / 定义 N.k / 例 N.k” must resolve to an existing id or
environment. Reviewers should also check that the *meaning* matches, not only the number.

## 4. Browser pass

```bash
node build/qa.mjs "file://$PWD/course.html"
```

Expected: `katexErrors: 0`, `dupIds: []`, `brokenAnchors: []`, sensible chapter/section counts,
and `noIdH3: 0`. The script boots Edge/Chrome headless through CDP; set `BROWSER` to another
Chromium binary if needed.

## 5. Visual pass

```bash
node build/shot.mjs "file://$PWD/course.html" shot-top.png --h=900
node build/shot.mjs "file://$PWD/course.html" shot-ch.png "--sel=#ch3" --h=1100
node build/shot.mjs "file://$PWD/course.html" shot-print.png "--sel=#ch3" "--print" --h=1100
node build/shot.mjs "file://$PWD/course.html" shot-mobile.png --w=390 --h=844
```

Look for: the sidebar TOC hierarchy and active item, heading rhythm, definition/theorem boxes,
display equations not clipped, captions, print layout (no rails, chapter breaks), mobile
(no horizontal scroll, readable 16–17px).

`qa.mjs` now also compares every figure's `getBBox()` with its `viewBox`. `svgOverflow: []` is
required: anything outside the box is silently cut off by `svg{overflow:hidden}`, usually a
label at the very top or bottom of a circle. Fix the viewBox or move the label; do not remove
the overflow rule.

## 6. Figures

```bash
node build/figs.mjs "file://$PWD/course.html" /tmp/figs
```

Then stitch the PNGs into a contact sheet (PIL) and inspect them at once. Reject a figure if labels are missing, arrows point nowhere, or
two objects that should touch do not. `qa.mjs` already reports `svgOverflow` for text that
escapes the viewBox; the contact sheet catches the rest. SVG text containing raw TeX is the single most common defect: KaTeX never renders
inside `<svg>`.

## 7. Interaction

Use CDP or a browser:

1. Click 10–20 sidebar TOC links; each must land exactly (no smooth-scroll animation, no
   one-header offset). Confirm the active item updates.
2. Select a paragraph with the mouse → bubble appears → click → editor opens with the
   selection still highlighted → type `$a^2+b^2=c^2$` → preview renders → save.
3. Check the mark, the margin card, and the red connector. Click the mark: the card activates.
4. Reload: mark + card + connector restored from localStorage.
5. Edit, then delete (confirm). Counts and storage decrease.
6. Resize across 1280px: margin column ↔ drawer; no lost cards, no horizontal scroll.
7. With notes present, a ⋮ button appears in the rail's top-right corner. Open it: three items
   (annotated HTML, Markdown, print/PDF), count correct, closes on outside click and Esc.
   Export Markdown, then export annotated HTML. Open the exported file in a **fresh browser
   profile**: highlights, cards and connectors must appear; there must be no textarea, no
   bubble, no export buttons, and `localStorage` must stay empty. Run `standalone.mjs` and
   `OFFLINE=1 qa.mjs` on the exported file.
8. Print preview: notes UI hidden, highlights kept.
8. Expand a `<details>` solution that contains a note: the card should re-anchor because of the
   `toggle` listener.

## 8. Content review

A second pass by someone (or some agent) who did not write the chapter:

- definitions used before being defined; notation drift between chapters;
- formula signs, factors, index positions; Ricci/curvature conventions;
- proofs that use an unproved result as if known;
- numerical examples recomputed by hand or by the experiment script;
- exercise answers that contradict the text.

Record every fix as `file:line — problem — fix`. Re-run sections 1–4 afterwards.

## 9. Ship

- Deliverable is the single HTML plus `preview-*.png` screenshots and the source tree.
- State the honest boundaries (what is only sketched, what is approximated).
- Keep `README.md` with build commands and the data format of annotations.
