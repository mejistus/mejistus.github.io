# Type Scale & Readability Floor

Designed at 1920×1080. The floor is a **hard minimum**, not a target. If content does not fit, split the scene, cut copy, or redesign the layout. Never shrink text below the floor to squeeze it in.

| Role | Floor | Target |
| --- | ---: | ---: |
| Hero wordmark / episode title | 96 px | 150–240 px |
| Section headline | 48 px | 56–90 px |
| Lede / thesis sentence | 26 px | 28–34 px |
| Body explanation | 28 px | 30–36 px |
| Secondary body / margin note | 20 px | 22–26 px |
| Figure caption | 18 px | 20–24 px |
| Table cells | 18 px | 20–24 px |
| Table headers / labels | 14 px | 16–18 px |
| Equation body | 32 px | 36–48 px |
| Equation annotation | 18 px | 20–24 px |
| HUD / chapter label | 12 px | 13–15 px |
| Footer / source line | 11 px | 12–14 px |
| Decorative coordinates only | 11 px | 12–14 px |

## Rules

- **No necessary information below 18 px.** If a viewer needs it to understand the frame, it is not "microtype".
- 8–11 px mono labels are allowed only for non-semantic decoration such as page ticks, axis ticks, or a source URL. They must never carry the argument.
- HUD labels are navigation, not content. Keep them at 12–15 px, not 8–10.
- Body copy should be **24–30 Chinese characters per line**, max 5 lines. If it needs 6, split the beat.
- Use one clear hierarchy per frame: headline → body → caption → HUD. Do not use six competing sizes.
- On a 50% preview (960×540), body text must still be recognizable. If it disappears, it is too small.
- Equations may have smaller subscripts by typographic necessity; the base size must be ≥32 px.
- Never use opacity below ~0.55 for body text; faint microtype is not an excuse for small type.
- When a chart/table has too many rows, show fewer rows and state "representative" rather than shrinking every cell.
- The first three seconds must have a readable headline at ≥48 px; the last five seconds must have a readable citation at ≥18 px.

## Review commands

Run the bundled audit before rendering:

```bash
python3 scripts/audit_font_sizes.py src/episodes/special-topics/<series>
```

It flags numeric font sizes below 20 px (and below 14 px as critical). Review each hit; some may be decorative, but none should be the only carrier of meaning.

## Implementation notes that protect the floor

- **Zero out KaTeX display margins.** `katex/dist/katex.min.css` gives `.katex-display` a 1em top and bottom margin. In a stack of formula beats that invisible margin is the usual cause of collisions, and compensating by shrinking the font makes the problem worse. The bundled `theme/katex-overrides.css` sets `.katex-display { margin: 0 }`; keep it imported after KaTeX.
- **Audit dynamic sizes too.** `scripts/audit_font_sizes.py` reads literal `fontSize` values. Grep for ternaries such as `fontSize: compact ? 7 : 8` — those are easy to miss and are almost always too small.
- **Give `ToyFrame` captions a paper strip.** A transparent caption sitting on the plot grid or a ruled line reads as struck-through. The bundled caption style uses `background: INK.paper` plus padding.
- **One line per caption, if possible.** If a caption wraps inside a 560–680 px panel, cut words rather than lowering the size. A wrapped second line usually lands on the panel border.
- **When a scene is full, split it.** Two beats at 32 px beat one beat at 22 px. The six bundled examples are structural references authored before this floor was finalized; new episodes must meet the table above.
