# Ink & Paper Theme

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| paper | `#F3EEE3` | base |
| paper2 | `#EBE4D5` | inset panels |
| ink | `#181812` | primary type |
| ink2 | `#3F3D34` | body |
| muted | `#777163` | captions, notes |
| blue | `#1F3BE0` | primary accent, equations |
| red | `#D8472B` | corrections, failures, warnings |
| green | `#2E6B56` | target/data/success |
| yellow | `#E7B82B` | marker highlight |

Fonts: Noto Serif SC (headlines), Instrument Serif (Latin display/italic), Noto Sans SC (body), IBM Plex Mono (microtype). KaTeX for math.

**Readability floor:** body ≥28px, secondary ≥20–22px, captions ≥18px, HUD ≥12px, equation base ≥32px. See `type-scale.md`. The bundled theme defaults are updated for this floor.

## Layout

- 12-column page; content safe area x=120..1800, y=150..980.
- A blue margin rule at x=104 and a rotated series slug at the far left.
- Top HUD: `DISTILLATION NOTES / D-01` left; chapter + timecode right.
- Footer: hairline progress rule, paper title left, `D-01 · 2′30″` right, page number bottom-right.
- Use margin notes instead of cards; connect them with thin rules or arrows.
- Graph-paper toy frames use a 24px blue grid.

## Components

`src/video-kit/ink/kit.tsx`:

- `InkKicker`, `SectionHead`, `ToyFrame`, `MarginNote`, `InkFormula`, `Stat`, `Stamp`, `Chip`, `Marker`, `InkRule`, `HandArrow`, `PaperCitation`.
- The bundled theme uses larger defaults than the first six finished episodes; inspect template layouts after changing any type size.

## Motion

- Ink strokes: path draw via dash offset; 12–20 frames.
- Marker sweep: clip-path or width 0→100%, mustard at 40% opacity.
- Page motion: slide/parallax 8–18px, never bounce.
- Stamps: scale 1.25→1 with slight rotation; one per act.
- No neon, dark gradients, glowing blobs, or 3D chrome.
- Keep one visual change every 2–4 seconds; no static hold longer than 4s.
