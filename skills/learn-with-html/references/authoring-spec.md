# Authoring spec (copy into `SPEC.md` of the project, fill the blanks)

This file is the contract between the editor and every chapter author. Parallel authors must
read it completely before writing; the two exemplar chapters are the voice and structure
reference. Keep it short enough to be read in one pass.

---

## 1. Deliverable and files

- One HTML fragment per chapter: `src/chapters/chNN.html` (`ch00` … `ch16`), appendices
  `appendix-a.html`, `appendix-b.html`, …
- The fragment contains only the chapter content: no `<html>`, `<head>`, `<body>`, no styles,
  no scripts.
- Part dividers (`<div class="part-head">…`) appear only at the first chapter of each part.
- Final artifact: one self-contained HTML, built by `node build.mjs`.

## 2. Chapter skeleton

```html
<h2 class="chapter" id="ch3"><span class="ch-num">第 3 章</span>Title without the number</h2>

<p class="chapter-lead">One or two sentences: the problem this chapter solves.</p>

<div class="obj">
  <span class="label">读完本章，你应该能</span>
  <ul><li>4–6 checkable goals, verb-first</li></ul>
</div>

<h3 id="s3-1"><span class="sec-num">3.1</span> Section title</h3>
…content…

<div class="recap">
  <span class="label">本章小结</span>
  <ul><li>4–6 conclusions and uses</li></ul>
  <p class="next-ch">One sentence pointing to the real next chapter.</p>
</div>

<h3 class="exer-head" id="ex-ch3">习题 3</h3>
<ol class="exer">…</ol>
```

Rules:

- `h2.chapter` id is `chN`; `h3` ids are `sN-M`; exercise section id is `ex-chN`.
- 4–6 sections per chapter; 3 500–6 000 Chinese characters of body text (or the equivalent in
  the target language), not counting formulas, code, exercises.
- One `recap` and 5–7 exercises per chapter; every exercise has a `<details class="sol">`.
- No `h4` used as a peer of `h3`; a rare `h4` is allowed for a sub-topic.

## 3. Environments and numbering

```html
<div class="env def" id="def3-1">
  <p class="env-head"><span class="nm">定义 3.1</span><span class="tag">（name）</span></p>
  <p>…</p>
</div>
```

| class | style | use |
| --- | --- | --- |
| `def` | tinted block | definitions |
| `thm` `lem` `prop` `cor` | left black rule | results |
| `exa` | light block | examples |
| `rmk` | dashed rule | remarks, pitfalls |

- Number **per type**: 定义 3.1, 3.2…; 定理 3.1…; 例 3.1…  The checker enforces continuity.
- IDs: `def3-1`, `thm3-2`, `exa3-1`, `rmk3-1` (type + chapter + index within type).
- Proofs:

```html
<div class="pf">
  <p><span class="pf-label">证明.</span>First step, with its justification.</p>
  <p>Last step. <span class="qed"></span></p>
</div>
```

- Use “证明思路.” only when a step genuinely needs tools outside the course; name what is
  omitted and where it is proved. Never fake completeness.

## 4. Math

- Inline `\( … \)`, display `\[ … \]` inside `<div class="math">`.
- Number only equations that are referenced later: `\tag{3.4}`.
- Never use `$…$` in the document. Never put TeX in `<h2>`/`<h3>` (the TOC is built from
  `textContent`).
- In HTML text, comparisons use `\lt` / `\gt`; a raw `<` can start a tag.
- Macros stay global and fixed; define them once in `app.js`, list them in the spec.

### Notation and sign conventions

Write the full table into the spec before any chapter is authored. Fix at least:

- what \(R(X,Y)Z\) is, and therefore the sign of the sphere's curvature;
- which indices Ricci contracts;
- whether the metric is \(g_{ij}\) with inverse \(g^{ij}\);
- chart notation, tangent vector components, connection coefficients;
- the model spaces and their curvature normalization.

Parallel authors will otherwise silently mix conventions. Verify one worked example end to
end (e.g. unit sphere: \(K=+1\), \(\Ric=(n-1)g\)) before freezing the table.

### References

“第 3.2 节”, “定理 5.4”, “式 (8.3)”, “习题 2.5”. Cross-chapter references should name
sections or named theorems; `build/refs.mjs` validates every numeric reference against
the built page.

## 5. Figures

Inline SVG, hand-drawn line style: thin black strokes, no shadows, no gradients, not to scale.

```html
<figure class="fig">
  <svg viewBox="0 0 520 300" role="img" aria-label="one-sentence description">
    <circle class="s-line" cx="180" cy="150" r="90"/>
    <path class="s-dash" d="M180,60 L320,150"/>
    <text class="s-text sm" x="190" y="146">p</text>
  </svg>
  <figcaption><span class="fig-no">图 3.1</span>　What to look at and why.</figcaption>
</figure>
```

- **No TeX inside `<svg>`.** KaTeX does not render SVG text. Use Unicode (`θ φ π → ≠ ⊂ ⊥ ∂ ∇`)
  and `<tspan font-size="9" dy="3">` for sub/superscripts.
- Classes: `s-line`, `s-bold`, `s-thin`, `s-soft`, `s-dash`, `s-dots`, `s-tint`, `s-tint-soft`,
  `s-fill`, `s-text` (`.sm`, `.lg`).
- `viewBox` width 480–560, height 220–360; `role` and `aria-label` required.
- Everything you draw — **including the glyph box of every label** — must sit inside the
  `viewBox`. A label placed 10px below a circle whose bottom already touches the edge is
  invisible after `svg{overflow:hidden}`. `qa.mjs` reports these as `svgOverflow`.
- No external images, no `<script>`, no shared `id`s (avoid markers; draw arrowheads as paths).
- 1–3 figures per chapter, only for structures prose cannot carry.

## 5b. Standalone rules

The final page is mailed to readers. A chapter may not reference any external file:

- no `<img>`, `<iframe>`, `<video>`, `<audio>`, no `<script src>`, no `<link>`;
- figures are inline SVG (preferred) or a small `data:` URI image; never a sibling `.png`;
- no web fonts, no icon packs, no CDN snippets;
- if a chapter needs a package to run its code, the code block says `pip install …`; the page
  itself still renders without it.

The build fails on violations; see the Standalone guarantee in `SKILL.md`.

## 6. Tables, notes, cards

- Tables: `<div class="table-wrap"><table>` with `<caption>表 N.k　…</caption>`, `<thead>`,
  `<tbody>`. Keep columns narrow.
- Side remarks: `<div class="note"><p><strong>Lead.</strong> …</p></div>`.
- Formula cards (appendix): `.cards > .card > .card-t` + short formulas.

## 7. Exercises

```html
<li class="exer-item" id="ex3-1">
  <p><span class="exer-no">3.1</span>Question text.</p>
  <details class="sol"><summary>解答</summary><div class="sol-body">
    <p>Complete solution, with intermediate values.</p>
  </div></details>
</li>
```

- Mix: 2 computational, 2 proof, 1 conceptual (“why does the definition need this?”),
  1 harder.
- Solutions must be complete enough to hand in; no “left to the reader”.
- Do not repeat the question inside the solution.

## 8. Voice

- Direct, concrete, no filler. No “obviously”, no “let us dive in”, no exclamation marks.
- Define a term the first time it appears; give the English original once.
- Every definition is followed by an example or counterexample; every theorem by a proof or a
  clearly-labelled proof sketch.
- End each section with one sentence translating the technical result back into a picture.
- Prefer one worked example over five statements.

## 9. Chapter briefs

Fill this table before dispatching authors; it is the only place where the chapter boundary
is decided.

| Ch | Title | Sections | Must prove | Examples / figures | Exercises |
| --- | --- | --- | --- | --- | --- |
| 0 | … | 0.1–0.6 | … | … | 6 |
| 1 | … | … | … | … | 6 |

Ambiguity is resolved here, not in parallel drafts.

## 10. Self-check before returning

```bash
node build/check.mjs src/chapters/chNN.html   # must print 通过 / PASS
```

Manual: numbering continuous; tags unique; every theorem has a proof; every figure has a
caption and no TeX; every exercise has a solution; first paragraph picks up the previous
chapter; last paragraph points to the next one.
