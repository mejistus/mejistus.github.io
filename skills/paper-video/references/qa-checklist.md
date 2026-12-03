# QA Checklist

## Research
- [ ] Exact title/authors/venue/year.
- [ ] Every number has a setting: dataset, resolution, NFE, model, metric.
- [ ] Paper-reported vs third-party clearly separated.
- [ ] Ambiguous names disambiguated before production.
- [ ] Schematics labelled; no fake model outputs.

## Episode
- [ ] 150.000s / 4500 frames / 30fps / 1920×1080.
- [ ] Cold open has no paper-title/abstract language.
- [ ] Toy appears before the first equation and returns in the method.
- [ ] Motivation is re-explained, not assumed.
- [ ] Implementation details include frozen/trainable, data, loop, stages.
- [ ] Local chapter index matches HUD chapter index.
- [ ] At least one limitation or negative result.
- [ ] Citation scene readable for ≥ 4.5s.
- [ ] Body text is ≥28px, captions ≥18px, essential labels ≥18px, HUD ≥12px.
- [ ] At 50% preview, body text is still recognizable without zooming.
- [ ] No paragraph has been shrunk to fit; scenes were split instead.

## Visual
- [ ] No accidental blank/black frames at chapter boundaries.
- [ ] Type inside safe area; no orphaned Chinese punctuation.
- [ ] Equations base size ≥32px; annotations ≥18px; one equation per idea.
- [ ] No 8–11px text carries meaning; microtype is only ornamental.
- [ ] Light paper background remains legible on a phone.
- [ ] No old orange/black palette leaks into the Ink series.

## Render
- [ ] One episode at a time; nice, concurrency 3.
- [ ] Decode check clean; frame count 4500.
- [ ] −14 LUFS integrated, true peak ≤ −1.0 dBTP.
- [ ] File in correct `out/...` folder; docs/catalog updated.
