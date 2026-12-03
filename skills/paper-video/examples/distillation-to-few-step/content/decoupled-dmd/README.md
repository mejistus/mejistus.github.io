# D-02: Decoupled DMD

## Metadata

- **Exact title:** Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield
- **Authors (arXiv v1 order):** Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin, Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi
- **Affiliations:** Tongyi Lab, Alibaba Group; The Chinese University of Hong Kong
- **Venue/status:** ICLR 2026 Poster
- **Date:** arXiv v1 2025-11-27
- **arXiv:** https://arxiv.org/abs/2511.22677
- **HTML:** https://arxiv.org/html/2511.22677
- **OpenReview:** https://openreview.net/forum?id=jBztvOiCKE
- **Official project/repo link from the paper:** https://github.com/Tongyi-MAI/Z-Image
- **Code caveat:** Z-Image is the released 8-step inference project that describes Decoupled-DMD as its core few-step distillation algorithm. It does not contain a standalone Decoupled-DMD training release as of 2026-12-02.
- **Source of numbers:** arXiv v1 HTML, Tables 1–2, Appendix C.

**Terms used here:** CFG = classifier-free guidance; CA = CFG Augmentation; DM = Distribution Matching; NFE = network forward evaluations; FID = Fréchet Inception Distance (lower is better); DPG-Bench and HPS are image-generation benchmarks.

## Thesis

Decoupled DMD challenges the common explanation that DMD works because it matches the student's distribution to the teacher's. In text-to-image practice, DMD's real score is replaced by a classifier-free-guided score while the fake score is not. Algebraically, that substitution splits the update into two terms: a CFG-Augmentation term, which directly bakes the guidance direction into the student's output, and a Distribution-Matching term, which is the theoretically justified part. The paper's experiments indicate that CFG-Augmentation is the main engine of multi-to-few-step conversion, while Distribution-Matching is a strong regularizer that prevents artifacts and collapse. The practical payoff is a decoupled re-noising schedule: the engine sees only the unresolved, noisier part of the current step; the shield sees the full noise range. On a 4-step SDXL recipe that otherwise follows DMD2, this schedule improves FID and several quality metrics, though not every metric.

## Naming disambiguation

This is **not DMD2**.

- **DMD2:** “Improved Distribution Matching Distillation for Fast Image Synthesis,” Tianwei Yin et al., arXiv:2405.14867 (23 May 2024), NeurIPS 2024. It removes DMD's regression loss, adds a two-time-scale update rule and a GAN loss, and supports multi-step sampling.
- **Decoupled DMD:** Dongyang Liu et al., arXiv:2511.22677, ICLR 2026. It analyzes the CFG term and proposes separate re-noising schedules.
- The SDXL table in Decoupled DMD deliberately adopts DMD2's training configuration, including its GAN loss, and changes only the schedule. Do not attribute the full gain to the decomposition, and do not cite DMD2's FID numbers as Decoupled DMD's.

## Toy example

Reuse the two-island cloud and add a quality axis and two clocks.

- **CFG spear:** a strong arrow that pulls particles toward a crisp, high-quality teacher prototype. It can reach both islands quickly but adds red high-frequency noise and over-saturation.
- **DM shield:** a full-range filter that compares the student's own score with the teacher's score and removes artifacts without choosing the destination.
- **Two clocks:** `tau_CA > t` for the engine; `tau_DM` in `[0,1]` for the shield.

Show, in order:

1. CA only: both islands are reached, but red speckle covers the cloud; longer training collapses it.
2. DM only: stable but weak conversion; particles move too slowly toward the crisp few-step target.
3. Combined: the spear supplies the jump; the shield cleans the artifacts.
4. Two clocks: the engine only runs on the unresolved range; the shield runs globally.
5. End with both islands and clean edges.

Do not draw DM as useless. The paper's claim is “CA is the engine, DM is a good regularizer,” not “DM does nothing.”

## Three most important equations

**1. Practical CFG score.**

\[
s^{\mathrm{real}}_{\mathrm{cfg}}
=
s^{\mathrm{real}}_{\mathrm{uncond}}
+
\alpha\left(
s^{\mathrm{real}}_{\mathrm{cond}}
-
s^{\mathrm{real}}_{\mathrm{uncond}}
\right),
\qquad \alpha>1.
\]

`s^real_cond` and `s^real_uncond` are the conditional and unconditional teacher scores; `alpha` is the CFG scale. The fake model is not guided.

**2. Decomposition of the DMD update.**

\[
\nabla_\theta\mathcal{L}_{\mathrm{DMD}}
=
\mathbb{E}
\left[
-\left(
\underbrace{s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{fake}}_{\mathrm{cond}}}_{\Delta^{\mathrm{real-fake}}\;(\mathrm{DM})}
+
(\alpha-1)
\underbrace{\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{real}}_{\mathrm{uncond}}\right)}_{\Delta^{\mathrm{real}}_{\mathrm{cfg}}\;(\mathrm{CA})}
\right)
\frac{\partial G_\theta(z_t)}{\partial\theta}
\right].
\]

The first bracket is Distribution Matching. The second is CFG Augmentation, with the CFG scale `alpha` explicitly controlling its strength.

**3. Decoupled schedules.**

\[
\nabla_\theta\mathcal{L}_{\mathrm{d\text{-}DMD}}
=
\mathbb{E}
\left[
-\left(
\left(s^{\mathrm{real}}_{\mathrm{cond}}(x_{\tau_{\mathrm{DM}}})
-s^{\mathrm{fake}}_{\mathrm{cond}}(x_{\tau_{\mathrm{DM}}})\right)
+
(\alpha-1)
\left(s^{\mathrm{real}}_{\mathrm{cond}}(x_{\tau_{\mathrm{CA}}})
-s^{\mathrm{real}}_{\mathrm{uncond}}(x_{\tau_{\mathrm{CA}}})\right)
\right)
\frac{\partial G_\theta(z_t)}{\partial\theta}
\right],
\]

with

\[
\tau_{\mathrm{CA}}\sim\mathcal{U}(t,1),
\qquad
\tau_{\mathrm{DM}}\sim\mathcal{U}(0,1).
\]

The paper's convention is `tau=0` pure noise and `tau=1` clean data. This is the opposite of MeanFlow's convention; label it in any animation.

## Key numbers

**Schedule ablation, Lumina-Image-2.0, 4-step.** DPG-Bench and HPS are overall scores.

| Configuration | DPG overall | HPS V2.1 | HPS V3 |
|---|---:|---:|---:|
| Original 50-step | 87.20 | 30.20 | 9.62 |
| ① Coupled-Shared (DMD baseline) | 83.90 | 30.61 | 10.34 |
| ② Decoupled-Full | 83.77 | 30.69 | 10.32 |
| ③ Decoupled-Constrained | 85.64 | 31.71 | 11.08 |
| ④ Decoupled-Hybrid | **85.85** | **32.29** | **11.59** |

Mere decoupling without changing the ranges (②) is essentially flat versus ①. The gain comes from constraining the engine and keeping the shield global (④).

**4-step SDXL, 10k COCO2014-val prompts.** This table follows DMD2's training configuration, including its GAN loss, and changes only the re-noising schedule.

| Method | FID ↓ | CLIP-S ↑ | ImageReward ↑ | HPS V2.1 ↑ | HPS V3 ↑ |
|---|---:|---:|---:|---:|---:|
| DMD2 | 18.95 | 33.14 | 71.01 | **30.64** | 9.64 |
| Decoupled | **17.80** | **33.62** | **78.61** | 30.34 | **9.79** |

The Decoupled result is not a clean sweep: HPS V2.1 is slightly lower than DMD2's.

**User study:** 15 annotators. The Decoupled-Hybrid model had a 100% model-level preference rate in the reported four-way comparison; in a three-way image-level ranking it was first in 59.8% of cases, versus 33.8% for the next-best configuration. Small `n`; do not generalize.

**Z-Image:** the paper says Decoupled-DMD was adopted by Z-Image for an 8-step model, and the Z-Image repository describes it as the core few-step algorithm. There is no controlled Decoupled-vs-DMD2 benchmark for Z-Image in the paper. Mark it as qualitative/adoption evidence, not a benchmark win.

## Caveats

- The decomposition is algebraic, not a new estimator. It does not prove that CA is the only possible engine.
- CA alone is unstable: over-saturation, high-frequency noise, eventual collapse. DM is a strong regularizer but not the only one; the paper tests mean/variance KL and a GAN discriminator.
- The paper explicitly leaves unanswered why CA has this conversion ability; the appendix offers a hypothesis, not a proof.
- The SDXL comparison is not a clean schedule-only ablation of the whole method. It inherits DMD2's GAN loss and real data.
- The Lumina experiment has no FID; it reports DPG-Bench and HPS. Do not invent an image FID.
- Its quantitative tables are 4-step. Do not claim arbitrary-step or video results.
- No standalone training code. Z-Image is an inference release.

## Do not claim

- Do not call Decoupled DMD “DMD2.”
- Do not say “distribution matching is useless”; the paper says it is an effective regularizer.
- Do not say the SDXL gain comes only from the schedule; the table includes DMD2's GAN loss.
- Do not claim Z-Image's 8-step quality as an independently verified benchmark.
- Do not claim all metrics beat DMD2; HPS V2.1 is lower.
- Do not turn the 15-annotator study into a population-level preference claim.

## Relationship

Decoupled DMD inherits DMD's teacher–fake–generator triangle and uses DMD2's practical training recipe for its SDXL comparison. It explains the CFG asymmetry that DMD leaves implicit, and it leaves open the multi-step capacity problem that Phased DMD addresses, the critic-error problem that PDMD addresses, and the teacher-free question that MeanFlow asks. It is not a variant of MeanFlow.

---

# Production

**Status:** implemented, typechecked, not rendered. Only this folder, this README, `script.md`, and (if needed) `public/episodes/decoupled-dmd/` were touched. No Root, package.json, shared `src/video-kit`, fact sheet, series bible, or sibling episode was edited. No Remotion render/Studio run, no install, no model inference, no audio import, no remote asset.

**Terms:** DMD = distribution matching distillation; CFG = classifier-free guidance; CA = CFG augmentation; DM = distribution matching; NFE = network forward evaluation; re-noising schedule = the distribution of noise level `τ` used to re-noise a generated sample before scoring it; score = `∇x log p(x)`; teacher = the frozen pretrained score model; fake model = the online score model trained on generated samples.  
**Production terms:** DMD2 = the 2024 Tianwei Yin et al. paper whose training recipe is the comparator for the SDXL run; HUD = the shell's top chapter/timecode overlay; InkShell = the shared paper/HUD/audio wrapper; Root = the Remotion composition registry.

## Composition

- Component file: `src/episodes/special-topics/distillation-to-few-step/decoupled-dmd/index.tsx`
- Exports: `episodeMeta` (type `InkEpisodeMeta`) and `Episode` (`React.FC`).
- Suggested registration id (main agent owns Root): `DecoupledDMD`.
- Format: 1920×1080, 30 fps, 150.000 s, 4500 frames.
- `4 NFE` means four network forward evaluations at inference; the paper's quantitative tables are 4-step.
- Meta: id `decoupled-dmd`, number `D-02`, code `DECOUPLED DMD`, title `DECOUPLED DMD`, titleCn `谁在真正做蒸馏`, accent `INK.red`, venue `ICLR 2026 Poster`.
- Shell: `InkShell` supplies paper, HUD, chapter sweep, BGM and SFX. The episode imports no audio and no images; all graphics are inline SVG/CSS.
- Every scene runs in its own `Sequence` with an absolute `from`; each scene receives its absolute chapter frame and adds `useCurrentFrame()` to animate against global time.

## Chapter and sequence map

| Beat | Start (s) | Sequence from | Frames | Scene |
|---|---:|---:|---:|---|
| 01 Cold open | 0 | 0 | 304 | `ColdOpen` |
| 02 Title | 10.124 | 304 | 386 | `TitleScene` |
| 03 Toy | 23 | 690 | 600 | `ToyScene` |
| 04 Re-motivate | 43 | 1290 | 510 | `RemotivateScene` |
| 05 Method I | 60 | 1800 | 810 | `MethodOneScene` |
| 06 Method II | 87 | 2610 | 551 | `MethodTwoScene` |
| 07 Evidence | 105.349 | 3161 | 679 | `EvidenceScene` |
| 08 Synthesis | 128 | 3840 | 516 | `SynthesisScene` |
| 09 Citation | 145.2 | 4356 | 144 | `EndCard` |

Sum: 4500 frames. The sequence starts use `ceil` at 10.124 s and 105.349 s, so each scene switch matches the HUD, which compares chapter starts as floating-point seconds. The second musical drop is 105.349 s, exactly the evidence chapter.

## Visual layer added in D-02

The episode uses the series' two-island universe: A = (−2, 0), B = (+2, 0), green target islands, gray prior, orange student, blue teacher, red failure/artifacts, probe P. D-02 adds:

1. **CFG spear (red):** a long diagonal stroke with an arrowhead and a small diamond at the crisp conditional prototype. It is the visual for the CFG-Augmentation term.
2. **DM shield (blue):** a dashed shield outline with a scanning line. It is the visual for the distribution-matching term; it filters, it does not choose an island.
3. **Two clocks:** a red engine bracket `τ_CA > t` over the unresolved part of the cleanliness range, and a blue shield bracket `τ_DM ∈ [0, 1]` over the full range. The paper's convention is labeled everywhere: `τ = 0` noise, `τ = 1` clean.
4. **Quality gauge:** a schematic needle used only to distinguish CA-only artifacts, DM-only weak conversion, and the combined clean state.

All particle positions are deterministic (`rand` from `src/anim.ts`; no `Math.random`). Each mode in the toy chapter is a separate didactic run, and the caption says so. No paper figure is reproduced.

## Exact equations shown

The `DDMD-n` labels are equation numbers in the series fact sheet, included for traceability. `z_t` is the generator input at step `t`. `x_τ` is the generated sample re-noised to level `τ`. The paper uses one convention for both: `0` is pure noise and `1` is clean data. `sg` is stop-gradient. `t` is the current few-step generation step.

Practical teacher score (DDMD-4):

\[
s^{\mathrm{real}}_{\mathrm{cfg}}
=
s^{\mathrm{real}}_{\mathrm{uncond}}
+
\alpha\left(
s^{\mathrm{real}}_{\mathrm{cond}}
-
s^{\mathrm{real}}_{\mathrm{uncond}}
\right),
\qquad \alpha>1 .
\]

One algebra line:

\[
s^{\mathrm{real}}_{\mathrm{cfg}}-s^{\mathrm{fake}}_{\mathrm{cond}}
=
\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{fake}}_{\mathrm{cond}}\right)
+
(\alpha-1)\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{real}}_{\mathrm{uncond}}\right).
\]

Decomposition (DDMD-5):

\[
\nabla_\theta\mathcal{L}_{\mathrm{DMD}}
=
\mathbb{E}\left[-\left(
\underbrace{s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{fake}}_{\mathrm{cond}}}_{\Delta^{\mathrm{real-fake}}\;(\mathrm{DM})}
+
(\alpha-1)
\underbrace{\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{real}}_{\mathrm{uncond}}\right)}_{\Delta^{\mathrm{real}}_{\mathrm{cfg}}\;(\mathrm{CA})}
\right)\frac{\partial G_\theta(z_t)}{\partial\theta}\right].
\]

Decoupled schedules (DDMD-6/7), shown as two deltas plus the compact gradient:

\[
\Delta_{\mathrm{DM}}
=
s^{\mathrm{real}}_{\mathrm{cond}}(x_{\tau_{\mathrm{DM}}})
-
s^{\mathrm{fake}}_{\mathrm{cond}}(x_{\tau_{\mathrm{DM}}}),
\]

\[
\Delta_{\mathrm{CA}}
=
(\alpha-1)\left(
s^{\mathrm{real}}_{\mathrm{cond}}(x_{\tau_{\mathrm{CA}}})
-
s^{\mathrm{real}}_{\mathrm{uncond}}(x_{\tau_{\mathrm{CA}}})
\right),
\]

\[
\nabla_\theta\mathcal{L}_{\mathrm{d\text{-}DMD}}
=
\mathbb{E}\left[-\left(\Delta_{\mathrm{DM}}+\Delta_{\mathrm{CA}}\right)\frac{\partial G_\theta(z_t)}{\partial\theta}\right],
\]

\[
\tau_{\mathrm{CA}}\sim\mathcal{U}(t,1),
\qquad
\tau_{\mathrm{DM}}\sim\mathcal{U}(0,1).
\]

Proxy loss in the algorithm box (DDMD-8): `L_proxy = || x − sg(x + λΔ_total) ||²`, where `x = Gθ(z_t)`.

## Implementation facts on screen

- Frozen: conditional/unconditional teacher `s_real`.
- Trainable: generator `Gθ` and fake score model `s_fake`.
- Data in the core loop: online generated samples. The SDXL comparison additionally inherits DMD2's real-data GAN recipe.
- Sample a generation step `t`; if it is not the first step, build `z_t` by backward simulation (re-running the earlier student steps).
- One generated sample is re-noised twice: once at `τ_CA`, once at `τ_DM`.
- Teacher scores are evaluated without gradient; the fake model is updated on stop-gradient (detached) samples and can take multiple updates per generator step.
- One stage; no extra model. The only structural change is the two schedules.
- DM is a stabilizer, not the driver. The paper also tests mean/variance KL and a GAN discriminator as substitutes; they stabilize to different degrees. The episode shows this as a chip row, not as a claim that all substitutes are equal.
- Why CA converts a multi-step model is explicitly left open in the paper; the synthesis scene says it is a hypothesis, not a proof.

## Numbers used (all paper-reported)

FID is lower-is-better. CLIP-S, ImageReward, HPS, and DPG are higher-is-better. DPG-Bench and HPS are overall image-generation scores reported by the papers.

**4-NFE SDXL, 10k COCO2014-val prompts.** The Decoupled run follows DMD2's training configuration, including its GAN loss and real data, and changes only the re-noising schedule. DMD2 is a different paper (2024, arXiv:2405.14867).

| Method | FID ↓ | CLIP-S ↑ | ImageReward ↑ | HPS V2.1 ↑ | HPS V3 ↑ |
|---|---:|---:|---:|---:|---:|
| DMD2 (comparator) | 18.95 | 33.14 | 71.01 | **30.64** | 9.64 |
| Decoupled (this paper) | **17.80** | **33.62** | **78.61** | 30.34 | **9.79** |

The episode reports the HPS V2.1 regression (30.34 < 30.64) as the negative result. It does not claim a clean sweep.

**Lumina-Image-2.0, 4-step schedule ablation.** DPG overall / HPS V2.1:

| Configuration | DPG overall | HPS V2.1 | HPS V3 |
|---|---:|---:|---:|
| ① Coupled-Shared (DMD baseline) | 83.90 | 30.61 | 10.34 |
| ② Decoupled-Full | 83.77 | 30.69 | 10.32 |
| ③ Decoupled-Constrained | 85.64 | 31.71 | 11.08 |
| ④ Decoupled-Hybrid | **85.85** | **32.29** | **11.59** |

The episode's key reading: ② is essentially flat versus ①; mere decoupling is not enough. The gain comes from constraining the engine to `τ_CA > t` while keeping the shield global.

**User study:** 15 annotators; not generalized. **Z-Image:** adopted the method for an 8-step model; deployment/adoption signal, not a controlled benchmark; no standalone training release.

## Naming disambiguation on screen

The note appears at the title, re-motivation, evidence (column header), and end card:

- **DMD2** = *Improved Distribution Matching Distillation for Fast Image Synthesis*, Tianwei Yin et al., NeurIPS 2024, arXiv:2405.14867.
- **This paper** = *Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield*, Dongyang Liu et al., 2025, arXiv:2511.22677, ICLR 2026 Poster.
- The SDXL table uses DMD2's recipe as a comparator; DMD2's numbers are never labeled as this paper's.
- The end card repeats `NOT DMD2` and the schematic disclaimer.

## Files

- `src/episodes/special-topics/distillation-to-few-step/decoupled-dmd/index.tsx`: meta, sequences, exports.
- `src/episodes/special-topics/distillation-to-few-step/decoupled-dmd/scenes.tsx`: nine scenes.
- `src/episodes/special-topics/distillation-to-few-step/decoupled-dmd/components.tsx`: deterministic particles, spear/shield, clocks, quality gauge, naming note, force and re-noising diagrams.
- `special-topics/distillation-to-few-step/decoupled-dmd/script.md`: timed script.
- No `public/episodes/decoupled-dmd/` assets are required.

## Verification performed

```
npx tsc --noEmit 2>&1 | grep "decoupled-dmd"
```

Result: zero errors in this episode's files. At the final check the full tree also passed; if a later sibling edit breaks it, those errors are outside this episode's paths.

Not performed (per contract): Remotion render, Studio, stills, installs, model inference. Future render checks (main agent): 4500 frames, 150.000 s, decode clean, HUD chapter index matches local scene index, no black/empty frames at 304 / 690 / 1290 / 1800 / 2610 / 3161 / 3840 / 4356, end card readable for at least 4.5 s.


## 成片

- 文件：`out/special-topics/distillation-to-few-step/decoupled-dmd/decoupled-dmd-1080p.mp4`
- 规格：1920×1080 / 30fps / 150.000s / 4500 帧 / H.264 / AAC 320kbps
- 响度：−14.0 LUFS integrated；True Peak −4.07 dBTP
- 视觉系统：Ink & Paper；共享 `InkShell`、双岛纸面 toy universe、KaTeX 公式
