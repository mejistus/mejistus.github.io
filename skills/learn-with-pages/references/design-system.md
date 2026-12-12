# Design system — paper page

The visual language is deliberately reduced: white paper, black ink, one pale blue tint, one
yellow marker, hairlines. Everything else is typography and spacing. Do not introduce accent
colors (the only exception is the annotation red).

## Tokens (top of `style.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#ffffff` | page |
| `--ink` | `#000000` | text, rules |
| `--ink-2` | `#2b2b2b` | secondary text |
| `--ink-3` | `#5d5d5d` | metadata |
| `--tint` | `#e8f1fb` | definition blocks, tables head, notes |
| `--tint-2` | `#f4f8fc` | examples, code blocks |
| `--mark` | `#fff2a6` | markers, active TOC item |
| `--note` | `#c0392b` | annotation accent |
| `--serif` | Songti SC / Noto Serif CJK / Georgia / Times | body |
| `--mono` | SFMono / Menlo / Consolas | code, textarea |
| `--rail` | `300px` | left TOC |
| `--notes-w` | `336px` | right annotation column |

Body: 17px / 1.92, `text-rendering: optimizeLegibility`, `overflow-x: hidden` (KaTeX internals
otherwise create a horizontal scrollbar on some pages).

## Layout

```
┌──────────┬──────────────────────────────┬──────────────┐
│ rail     │ .page (max 820)              │ notes (336)  │
│ fixed    │ centered in remaining space  │ margin cards │
│ 300px    │ 40px side padding            │ only if any  │
└──────────┴──────────────────────────────┴──────────────┘
```

- `.main { margin-left: var(--rail) }`; when notes exist and `min-width: 1280px`,
  `body.has-notes .main { margin-right: var(--notes-w) }`.
- Under 1280px the notes column becomes a fixed drawer; under 960px the rail becomes a drawer.
- Print: hide rails, progress, notes, floating buttons; each chapter starts a new page;
  force `<details>` open in `beforeprint`, restore after.

## Component catalogue

| Class | Renders as |
| --- | --- |
| `.masthead` `.kicker` `.subtitle` `.meta` | opening block |
| `.rail-filter-row` `.rail-filter` | filter row under the title: “筛选” on the left, the ⋮ menu button right-aligned on the same line, search input below |
| `.abstract` | tinted standfirst |
| `.toc-inline` `.toc-grid` `.tp` | static in-page TOC (grid, part labels span) |
| `.part-head` `.pnum` | part divider with two rules |
| `h2.chapter` `.ch-num` | chapter title, small number above |
| `h3` `.sec-num` | section title, grey number |
| `.chapter-lead` | larger opening paragraph |
| `.obj` | “after this chapter you can” box |
| `.env.def` | tinted definition block |
| `.env.thm/.lem/.prop/.cor` | left 2px black rule |
| `.env.exa` | pale block |
| `.env.rmk` | dashed left rule, grey text |
| `.pf` `.pf-label` `.qed` | proof block, ∎ |
| `.math` | display math, horizontal scroll if too wide |
| `.formula` + `.gloss` | tinted key formula |
| `.note` | tinted sidebar note |
| `.recap` | top+bottom rules, chapter summary |
| `.exer-head` `.exer-item` `.sol` | exercises with collapsible solutions |
| `figure.fig` | top/bottom rules, centered SVG, caption |
| `.table-wrap` | scrollable table |
| `.glossary` | definition list, two columns |
| `.cards` `.card` | formula cards |
| `.note-hl` | yellow annotation highlight |
| `.note-card` | margin annotation card |
| `.note-lines` | SVG connector layer |
| `.note-bubble` | floating “add note” button |
| `.notes-toggle` | narrow-screen drawer button |
| `.rail-more` | three-dot (⋮) menu button in the rail's top-right corner; visible only when notes exist |
| `.notes-menu` | the three actions: annotated HTML, Markdown, print/PDF |

## Typography rules

- Chinese body stacks must lead with a Song-style serif; never fall back to a sans body.
- Headings use `text-wrap: balance`; paragraphs are left-aligned (not justified) at 820px.
- Inline math sits on the baseline; `.katex { font-size: 1.02em }` keeps it from looking small.
- Display math: centered, `\tag` right-aligned, block scrolls horizontally rather than
  widening the page.
- Punctuation after inline math is glued with U+2060 by the build script so a `，` never starts
  a line alone.
- Small caps / letter-spaced labels only for `.kicker`, `.label`, `.toc-part`, `.fig-no`.

## Annotation layer (already implemented in `notes.js`)

- Select text → bubble → editor card with live KaTeX preview.
- Saved note: `<mark class="note-hl" data-note="…">` segments; a card in the margin; a red
  connector from the last highlight rect to the card.
- Cards are absolutely positioned in document coordinates, so scrolling needs no redraw;
  collisions are resolved by pushing down in document order.
- Persistence: `localStorage["mg-notes-v1"]` with `{id, body, ts, segs:[{bid,so,eo,text}]}`
  where offsets are measured over **visible** text nodes (skip `.katex-mathml`). On restore,
  a mismatch triggers an in-block text search; failing that the note is kept and marked
  “原文位置已变化”.
- The editor accepts `$…$`, `$$…$$`, `\(…\)`, `\[…\]`, `**bold**`, `` `code` ``, blank-line
  paragraphs. Export writes Markdown in document order.
- The three actions live in the rail's ⋮ menu (`.rail-more` + `.notes-menu`), not in a floating
  toolbar: the reading column stays clean, and the menu is reachable on wide screens and inside
  the mobile rail drawer. It is hidden in read-only copies.
- “导出 .html” writes a read-only annotated copy: the original source (captured before KaTeX
  renders) plus a JSON block; on open the marks are rebuilt from their text anchors. The copy
  has no editor, no delete, no bubble, and no export buttons; the how-to row is rewritten to
  explain that it is read-only. It stays a single file with no external dependencies.

## Accessibility

- Every SVG has `role="img"` and `aria-label`.
- Focus ring: `:focus-visible { outline: 2px dotted var(--ink) }`.
- The skip-free layout keeps a logical heading order (`h1 → h2 → h3`); the sidebar TOC mirrors
  it.
- Notes are ordinary `article` elements with buttons; the canvas connectors are `aria-hidden`.
