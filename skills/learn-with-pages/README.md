# learn-with-pages

A skill for producing a **single-file, offline, book-like learning page**: paper typography,
inlined KaTeX, instant TOC, hand-drawn SVG figures, exercises with solutions, runnable code,
and persistent Word-style annotations (three-dot menu in the rail: annotated HTML, Markdown, print).

Start with `SKILL.md`. The reusable resources live in:

- `assets/` — shell, styles, navigation, notes layer, build and QA scripts, a complete chapter
  example, and a tested numerical-experiments template.
- `references/authoring-spec.md` — the contract to copy into a project's `SPEC.md`.
- `references/design-system.md` — tokens, layout, component catalogue, annotation behaviour.
- `references/qa-checklist.md` — ordered gates, browser interaction checks, review protocol.

## Quick start

```bash
mkdir -p src/chapters vendor build
cp assets/{style.css,app.js,notes.js} src/
cp assets/{build.mjs,check.mjs,refs.mjs,qa.mjs,shot.mjs,figs.mjs} build/
cp assets/install-katex.sh .
cp assets/shell.template.html src/shell.html
cp assets/site.example.json site.json
bash install-katex.sh
node build/build.mjs
```

The page is assembled from `src/chapters/*.html`; see `assets/chapter-example.html`.

The build runs a **standalone gate** and exits non-zero if the artifact references any external
stylesheet, script, font, image or URL. Verify a built file independently with
`node build/standalone.mjs course.html`, and prove offline rendering with
`OFFLINE=1 node build/qa.mjs "file://$PWD/course.html"`.

## Validation

The asset set was verified in a fresh project: two chapters built into a 698 KB single file,
`check.mjs` passed on both, `refs.mjs` resolved every reference, `qa.mjs` reported zero KaTeX
errors, zero duplicate ids and no script errors, and the annotation flow (select → edit →
save → reload) worked. The standalone audit passes on the demo and on the 1.4 MB reference
course (0 external subresources, 0 non-`file:` requests even with the network disabled).
Three bugs found during that pass are fixed: reading woff2 fonts as UTF-8 before base64
(`build.mjs`), the audit mistaking KaTeX's parser method `fetch()` for a network call
(`standalone.mjs`), and `qa.mjs` exiting 0 after reporting a failure. `qa.mjs` also gained an
`svgOverflow` gate after a label on a circle's bottom point was silently clipped by the figure
`viewBox`.
