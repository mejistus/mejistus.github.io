# paper-video

A self-contained skill + production kit for **research-grade paper explainer videos** built with Remotion.

## What it produces

- 2–3 minute episodes (default 150.000s / 4500 frames / 1920×1080 / 30fps)
- Intuition-first: cold open → title → **small toy example** → re-motivated problem → equations → implementation → evidence → synthesis → citation
- Ink & Paper visual style: warm paper, serif display, ultramarine equations, vermilion errors, green targets, margin notes, graph-paper toy experiments
- Serial low-concurrency rendering and two-pass loudness mastering

## Readability

This skill enforces a hard type floor. Body text ≥28px, secondary/margin notes ≥20px, figure captions ≥18px, HUD ≥12px, equations ≥32px. If a block does not fit, split the scene; do not shrink the font. See `references/type-scale.md`.

The six reference episodes in `examples/` were authored before this floor. They are structural references; raise or remove their local microtype when reusing them.

## Contents

| Path | What |
| --- | --- |
| `SKILL.md` | The workflow and rules |
| `references/` | Episode blueprint, Ink theme, type scale, research protocol, QA |
| `theme/` | Self-contained Ink components, timing, toy primitives, font loader |
| `assets/` | Fonts + OFL licenses, paper textures, ink SFX, series cover, delivery manifest |
| `templates/` | Episode series scaffolding |
| `examples/distillation-to-few-step/` | Six scripts, fact sheet, series bible, reference code |
| `scripts/` | Serial render, mastering, font audit, install, scaffold |

## Install into a Remotion project

```bash
.claude/skills/paper-video/scripts/install_into_project.sh /path/to/project
```

Then:

```bash
npm install katex @remotion/fonts
```

Call `loadInkFonts()` once at module scope in the project's Remotion Root. Add your licensed BGM at `public/bgm/we-never.mp3` or change `INK_BGM` in `theme/timing.ts`.

## New episode

```bash
scripts/scaffold_episode.sh <series> <slug> <ComponentName> D-01 "中文标题"
```

Fill `script.md` + `README.md`, replace the template scenes, register the composition in Root, then render one episode at a time:

```bash
scripts/render_series.sh <series> <slug=CompositionId> [...]
```

Check fonts before rendering:

```bash
python3 scripts/audit_font_sizes.py src/episodes/special-topics/<series>
```

## Licensing

Fonts are SIL OFL 1.1; their license files are bundled. Background music is not bundled; the user must supply a licensed track. The series cover and textures are generated for this project.
