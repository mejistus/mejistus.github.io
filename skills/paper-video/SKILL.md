---
name: paper-video
description: Produce a research-grade animated paper explainer or multi-episode paper series in Remotion. Use when the user asks for a paper explainer video, 论文科普视频, 经典论文/专题论文 series, a 2–3 minute research animation, or a continuation of the "Distillation Notes" / Ink & Paper video system. Enforces exact paper verification, intuition-first storytelling, a concrete toy example before equations, shared visual theming, a hard legibility floor for all on-screen type, parallel authoring, and serial low-concurrency rendering.
---

# Paper Video Studio

Create 2–3 minute paper explainers that teach the idea, not just the abstract. The current default visual system is **Ink & Paper**: warm paper, serif display type, ultramarine annotations, graph-paper toy experiments. It is deliberately different from the earlier dark ControlNet series.

## Non-negotiable structure

Every episode must be intelligible to a smart reader who has not read the paper:

1. **Cold open (0–10.1s)** — a concrete failure, loop, or question. No paper title, no abstract language.
2. **Title (10.1–23s)** — name the method, state its one-sentence thesis, and name the one question the episode answers.
3. **Toy example (23–43s)** — one small visible object (2-D particle cloud, 1-D curve, token table, short video clip). Show the problem and the desired outcome without equations.
4. **Motivation, re-explained (43–60s)** — why the previous method fails on this exact toy; what the paper actually changes.
5. **Method I (60–87s)** — define symbols; derive the key equation from the toy; one equation per beat.
6. **Method II (87–105s)** — algorithm/implementation: frozen vs trained, data, losses, stages, the loop, one implementation detail.
7. **Evidence (105–128s)** — exact numbers with exact settings; at least one limitation or negative result.
8. **Synthesis (128–145s)** — what the method changes in the family/timeline; what the next episode inherits.
9. **Citation/end card (145–150s)** — exact paper, authors, venue, source links, schematic disclaimer.

## Before writing a frame

1. **Verify paper identity.** Search official sources (arXiv HTML, venue page, official repo). If a requested name is ambiguous — e.g. "Decoupled DMD" vs DMD2, "2.7-bit" vs BitNet/2-bit — stop and ask. Never invent a paper.
2. **Read the full paper**, not only the abstract. Extract the objective, gradient, training loop, and numbers into a fact sheet:
   `special-topics/<series>/fact-sheet.md`.
3. **Design the toy example first.** The same toy must be reused when the equation appears. If the toy cannot explain the method, the episode is not ready.
4. **Write the series bible** for more than one episode: persistent toy universe, what the viewer knows at the start of each episode, and what each episode inherits/leaves open.
5. **Only then write the 150-second shot list.** Each chapter needs a visual change and a reason to exist.

## Production system

- Bundled style/component library: `.claude/skills/paper-video/theme/` (readability-updated). In a project, install it to `src/video-kit/ink/` with `scripts/install_into_project.sh`.
  - `theme.ts` — color, type, layout tokens.
  - `InkShell.tsx` — paper background, HUD, audio, chapter sweep.
  - `kit.tsx` — SectionHead, ToyFrame, MarginNote, InkFormula, Stat, Stamp, Chip, etc.
  - `InkMath.tsx` — KaTeX equations.
  - `toy.tsx` — shared two-island toy primitives.
  - `loadFonts.ts` — font registration for the Remotion Root.
- Episode code: `src/episodes/special-topics/<series>/<slug>/index.tsx`
  - export `episodeMeta: InkEpisodeMeta` and `Episode: React.FC`.
- Episode docs: `special-topics/<series>/<slug>/README.md` + `script.md`.
- Output: `out/special-topics/<series>/<slug>/<slug>-1080p.mp4`.
- Root registration and output directories are done by the main agent, not individual episode agents.

Each episode is 1920×1080, 30fps, exactly 4500 frames / 150 seconds, unless the user explicitly asks otherwise. One chapter per `Sequence`; all scenes use absolute frames.

## Readability floor (hard)

Designed at 1920×1080. These are floors, not targets. If content does not fit, split the scene, cut words, or redesign the layout; **never shrink the type**.

| Role | Floor |
| --- | ---: |
| Section headline | 48 px |
| Lede / thesis | 26 px |
| Body explanation | 28 px |
| Secondary body / margin note | 20 px |
| Figure caption / table cell | 18 px |
| Table header / small label | 14 px |
| Equation base | 32 px |
| HUD / chapter label | 12 px |

- No necessary information below 18 px. 8–11 px microtype is allowed only for purely decorative ticks or source URLs; it must never carry the argument.
- Body copy: 24–30 Chinese characters per line, max 5 lines.
- Check at 50% scale. If body text disappears, it is too small.
- Run `python3 scripts/audit_font_sizes.py <episode-dir>` and review every hit.
- The six reference episodes under `examples/distillation-to-few-step/` were re-authored in the 2026-12-02 readability pass (HTML ≥14 px, body 16–24 px), but they still sit below this stricter floor. Use them for structure, not as a size target.
- Full rules: `references/type-scale.md`.

## Parallel authoring without conflicts

- Use one research lead for all papers in a series, then one authoring subagent per episode.
- Each authoring agent may touch only its own:
  - `src/episodes/special-topics/<series>/<slug>/`
  - `public/episodes/<slug>/` (if needed)
  - `special-topics/<series>/<slug>/`
- Every agent must read the fact sheet, series bible, this skill, and the shared Ink kit before coding.
- Agents must not edit Root, package.json, shared kit/shell, or another agent's files.
- Agents must not run Remotion renders/Studio, install packages, or do model inference. They may run `npx tsc --noEmit` and filter to their paths.
- The main agent registers compositions after all agents return, then inspects and fixes.

## Rendering safety

- Render **one episode at a time**. Never start several 1080p renders in parallel.
- Use `nice -n 10`, `--concurrency=3` (not the default max), and `caffeinate -i` for long queues.
- Render raw H.264 CRF 15, then two-pass loudness normalization:
  - target **−14 LUFS integrated**, true peak **≤ −1.0 dBTP**, AAC 320 kbps, 48 kHz stereo.
- Verify: 4500 frames, 150.000s, decode clean, HUD/local indices aligned, no unintentional black/empty frames.
- A serial queue is mandatory. `scripts/render_series.sh` uses the bundled master step and is intentionally serial.

## Visual rules (Ink & Paper)

- Warm paper `#F3EEE3`, ink `#181812`, ultramarine `#1F3BE0`, vermilion `#D8472B`, green `#2E6B56`, mustard `#E7B82B`.
- Display: Noto Serif SC for Chinese, Instrument Serif italic for Latin emphasis.
- Body: Noto Sans SC. Labels: IBM Plex Mono.
- Use a page/margin-note editorial layout, not cards on black. Thin rules, graph paper, marginal notes, underlines, hand-drawn arrows, stamps.
- Equations in KaTeX, primarily blue; highlight one term with a yellow marker or ink underline.
- Animations: ink strokes drawing, marker sweeps, page slides, stamps; no purple gradients, neon glow, generic AI cards, or the previous orange/black palette.
- Every episode must feel like a page from the same research notebook, but every chapter needs a distinct composition.

## Quality gate

- Exact title/authors/venue/year.
- Every number traceable to the paper/official page.
- Every schematic figure labelled; no scraped paper figures or unlicensed assets.
- One small example runs through the whole episode.
- The algorithm is actually explained (frozen/trainable, data, loop, stages), not hand-waved.
- The next episode's motivation is set up in this episode's synthesis.

## Bundled package

- `theme/` — self-contained Ink components, motion helpers, 150s timing/beat table, toy primitives, font loader.
- `assets/fonts/` — Noto Sans SC, Noto Serif SC, Instrument Serif, IBM Plex Mono, Archivo + OFL licenses.
- `assets/textures/`, `assets/sfx/ink/` — paper texture and ink sound design.
- `assets/cover/series-cover.png` — 1920×1080 series cover.
- `assets/deliverables.md` — six finished episodes manifest with checksums (MP4s stay in project `out/`).
- `templates/` — episode and series scaffolding with the type floor baked in.
- `examples/distillation-to-few-step/` — six scripts, research fact sheet, series bible, and reference code.
- `scripts/` — serial render, two-pass mastering, font audit, project install, episode scaffold.

**Not included:** BGM. The series used the user-provided “We Never”; put a licensed track at `public/bgm/we-never.mp3` or change `INK_BGM`.

Quick install into a Remotion project:

```bash
scripts/install_into_project.sh /path/to/project
# then: npm install katex @remotion/fonts
# call loadInkFonts() once in the Remotion Root
# add the licensed BGM
```

See:
- `references/episode-blueprint.md`
- `references/ink-theme.md`
- `references/qa-checklist.md`
- `references/research-protocol.md`
- `references/type-scale.md`
- `scripts/render_series.sh`
