# 150-Second Episode Blueprint

All times are video time. The series BGM starts at 9.543s of the supplied track; the title lands on the first impact at 10.124s. Use `inkBeatFrame()` for beat-locked cuts.

| Beat | Time | Purpose | Must show | Must not show |
| --- | --- | --- | --- | --- |
| 01 Cold open | 0–10.1 | A visible failure or question | The toy object, or a loop that visibly wastes work | Paper title, abstract, author list |
| 02 Title | 10.1–23 | Name + thesis + open question | Exact method name, one-line claim, a small "what you will see" hint | Full history of the field |
| 03 Toy | 23–43 | Make the problem tactile | A 2-D/1-D object that changes, with a before/after target | Equations |
| 04 Re-motivate | 43–60 | Why prior work fails here | Prior mechanism on the same toy; exact failure mode | Strawman claims |
| 05 Method I | 60–87 | The idea as math | Definitions and one core equation derived from the toy | Full benchmark table |
| 06 Method II | 87–105 | The machinery | Networks frozen/trained, data, losses, stages, loop, one implementation detail | Repeating the abstract |
| 07 Evidence | 105–128 | Does it work? | Exact numbers with setting; one negative result/limitation | Unverified "SOTA" claims |
| 08 Synthesis | 128–145 | What it means | Position in the family, what the next episode inherits | New unverified claims |
| 09 Citation | 145–150 | Traceability | Exact paper, venue/year, official links, schematic disclaimer | Calls to action |

## The toy rule

The toy is a **single visual object** with state the audience can remember:

- a 2-D particle cloud and a target cloud;
- one curved trajectory with instantaneous vs average velocity;
- a short sequence of frames with a measurable artifact;
- a small table of tokens/candidates with scores.

Show it first as a concrete story. In the method act, show the *same object* with the new variables overlaid. Never switch to a different toy just to make the math easier.

## Copy rules

- Headline: ≤ 18 Chinese characters, one idea.
- Body: ≤ 28 characters per line; **≥28px**, target 30–34px; generous line height.
- Captions/margin notes: **≥18–20px**. Never reduce below 14px for essential text.
- If a block requires more than 5 lines, split the scene; do not shrink the type.
- Never put an equation and a paragraph of explanation on screen at once without a visual anchor.
- Chinese for the argument, English for technical labels. Avoid Chinglish.
- Replace jargon on first use, e.g. "教师模型（原本要跑几十步的模型）".
- Use `references/type-scale.md` as the hard floor. If a layout cannot fit at the floor, cut copy or split the page.
- Each chapter gets one sentence that is the takeaway; don't paraphrase it three times.

## Chapter timing

Pick chapter starts on actual beats, not round seconds. The title must land at 10.124s. The BGM breakdown is at 86.355s — use it for the cost/caveat turn. The second drop is at 105.349s — use it for the main evidence/payoff. Adjust if the story truly needs it, but keep both musical landmarks meaningful.

## End card

Include exact paper title, authors, venue/year, arXiv/DOI; series code and page number; a schematic disclaimer when any diagram is illustrative; asset credits and BGM if required.
