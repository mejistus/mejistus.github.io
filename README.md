# mejistus.github.io

Notes, papers and slides, written in LaTeX and rendered in the reader's browser by [HaTeX](https://github.com/mejistus/hatex). There is no build step: GitHub Pages serves the files, and the page does the rest.

## Items

Every post, paper and deck is one zip in `items/`, called an *item*:

```
items/Math/What-I-learned.zip
├─ main.tex       the text
├─ sections/…     other text, if any: \input files, .bib, .sty
├─ assets/…       figures: png, jpg, webp, svg, gif, pdf
└─ tikz/…         compiled TikZ pictures
```

The text comes first in the file and the figures after it. `items/index.json` lists all items, with the length of each one's text part. So the page fetches the text with one small request and shows it at once, and fetches a figure when the reader gets near it. The format is described in [HaTeX's manual](https://mejistus.github.io/hatex/docs/items.html).

The first lines of `main.tex` say what the list shows. The tag is also the folder.

```latex
% ---
% title: What I learned
% date: 2026-01-31
% tag: Math
% excerpt: One sentence for the list of posts.
% ---
```

A figure or `\input` file that is missing doesn't stop a post: the figure shows an empty frame, and the `\input` is left out.

## Writing on the site

Writing needs a GitHub token that can write to this repository. **New post** opens the editor, and **Import** next to it starts a post from a zip or an arXiv source.

- **?** has the templates (post, paper, slides) to use or download, and a guide with examples to insert.
- **Files** lists what is in the item. It adds figures and text files, imports a zip or an arXiv source, and downloads the item.
- **Save** packs the item in the browser, and **Publish** pushes all saved items in one commit.

## Writing anywhere else

Any of these works, with your own editor and LaTeX:

- **Without tools.** Zip a folder that has a `.tex` file, and upload it to `items/<Tag>/` on GitHub. An [Action](.github/workflows/items.yml) puts the text first and adds it to the list.
- **With Node.js 20.16 or newer**, in a clone made with `--recurse-submodules`:

  ```sh
  node tools/items.mjs new "What I learned"      # a folder from templates/post
  node tools/items.mjs new "My paper" paper      # or paper, or slides
  node tools/items.mjs pack what-i-learned       # → items/<Tag>/What-I-learned.zip
  node tools/items.mjs pack 2601.01234.tar.gz --tag ML
  git add items && git commit -m "New post" && git push
  ```

To change a post, edit it on the site, or unzip it, edit, and pack or zip it again.

## What is where

| Path | |
| --- | --- |
| `index.html`, `assets/` | The site and the editor |
| `items/` | The posts, and their list `index.json` |
| `templates/` | What a new post, paper or deck starts from |
| `tools/items.mjs` | Makes items and the list |
| `hatex/core`, `hatex/demo` | HaTeX and its demos (submodules) |
| `poems/`, `projects/`, `awards/` | The other sections |
| `notes/` | The posts as they were before items; no longer used |
