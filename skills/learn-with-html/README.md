# learn-with-html

A skill for producing a **single-file, offline, systematic HTML course** that takes a learner
from beginner to mastery: paper typography, HaTeX-rendered LaTeX body, inlined KaTeX, instant
TOC, inline SVG and lossless Base64 images, exercises with solutions, runnable code, and
persistent Word-style annotations (three-dot menu in the rail: annotated HTML, Markdown, print).

This is the merged successor to the former `learn-with-pages` and `learn-with-html` skills.
There is no separate `learn-with-pages` skill; the course position, design system, annotation
layer and build gates are all here, with HaTeX as the document-body renderer.

Start with `SKILL.md`. The reusable resources live in:

- `assets/` — course shell, styles, navigation, notes layer, build and QA scripts, a complete
  chapter DOM example, and a tested numerical-experiments template.
- `references/authoring-spec.md` — the contract to copy into a project's `SPEC.md`.
- `references/design-system.md` — tokens, layout, component catalogue, annotation behaviour.
- `references/qa-checklist.md` — ordered gates, browser interaction checks, review protocol.

## Two-layer build

1. **Lesson body:** author the substantive explanation in `.tex`; render it with
   `HaTeX.parse()` in Node using KaTeX. The pages kit's `src/chapters/*.html` are generated
   wrappers around the HaTeX HTML plus thin interactive components (objectives, recaps,
   `<details>` solutions, annotation hooks). Do not hand-author prose in those wrappers.
2. **Course shell:** copy the course assets, set `site.json`, and run the build. It inlines the
   theme, KaTeX fonts, navigation, notes layer and chapter fragments into one HTML.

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

The final artifact is assembled from generated `src/chapters/*.html` fragments; see
`assets/chapter-example.html` for the DOM contract. The build runs a **standalone gate** and
exits non-zero if the artifact references any external stylesheet, script, font, image or URL.
Verify a built file independently with `node build/standalone.mjs course.html`, and prove
offline rendering with `OFFLINE=1 node build/qa.mjs "file://$PWD/course.html"`.

## Single HTML and images

- Single HTML is the default and non-negotiable: no relative/absolute local file dependency, no
  sidecar data, no network at read time.
- Use images when they materially improve learning. Diagrams are inline SVG; raster screenshots
  or photos must be lossless PNG/WebP embedded as `data:image/...;base64,...`. Never transcode to
  lossy JPEG/WebP just to reduce size, and never point to a sibling image file.
- Open the built HTML alone from an isolated temp directory and confirm every image renders.

## Validation

The course kit was verified in a fresh project: two chapters built into a 698 KB single file,
`check.mjs` passed, `refs.mjs` resolved every reference, `qa.mjs` reported zero KaTeX errors,
zero duplicate ids and no script errors, and the annotation flow worked. The standalone audit
passes on the demo and on a 1.4 MB reference course (0 external subresources, 0 non-`file:`
requests with the network disabled). The HaTeX rendering layer is verified on the MatMemVLA
review project, but the HaTeX-to-chapter bridge must be checked in each new course build.
