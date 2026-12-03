# D-03: Phased DMD

## Metadata

- **Exact title:** Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals
- **Authors:** Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang
- **Affiliations:** SenseTime Research; Beihang University
- **Venue/status:** CVPR 2026, pp. 41667–41676
- **Date:** arXiv v1 2025-10-31; v3 2026-03-25
- **arXiv:** https://arxiv.org/abs/2510.27684
- **HTML:** https://arxiv.org/html/2510.27684
- **Project:** https://x-niper.github.io/projects/Phased-DMD/
- **CVPR record:** https://openaccess.thecvf.com/content/CVPR2026/html/Fan_Phased_DMD_Few-step_Distribution_Matching_Distillation_via_Score_Matching_within_CVPR_2026_paper.html
- **Associated release:** https://github.com/ModelTC/Wan2.2-Lightning
- **Code caveat:** the release is 4-step inference LoRAs and ComfyUI workflows, not a standalone Phased-DMD training implementation.
- **Source of numbers:** arXiv v3 HTML, Tables 1–3 and 6. The CVPR camera-ready PDF was not line-by-line diffed.

**Terms used here:** SNR = signal-to-noise ratio; SGTS = stochastic gradient truncation strategy; LoRA = low-rank adapter; NFE = network forward evaluations; OF = mean optical-flow magnitude (motion intensity); DD = VBench dynamic degree. “FID-to-base” and “FVD-to-base” mean distance to the base model outputs, not distance to a real test set.

## Thesis

Phased DMD addresses the capacity bottleneck of one-step DMD and the instability of naively unrolled few-step DMD. It splits the SNR range into subintervals and assigns one generator expert to each phase, moving progressively toward cleaner data. Because clean `x_0` is unavailable in all but the final phase, the fake score model cannot use the standard denoising target; the paper derives a score-matching objective inside each subinterval and clamps it for numerical stability. The result is a few-step mixture-of-experts generator that preserves diversity and motion better than a randomly truncated multi-step DMD, at the cost of a more complex multi-phase training system and a teacher-bound, data-free pipeline. On Wan2.2 video, the 4-step 2-phase model improves motion and FID-to-base over a matched DMD2; a 4-phase variant is better still but more complex. The paper does not report a standard image FID, so do not invent one.

## Toy example

Reuse the two-island cloud and add a horizontal time ribbon split into four SNR bands.

- Band 1 (noisiest): a fuzzy blob; an “expert 1” gate owns it.
- Band 2: the blob splits into two lobes.
- Band 3: the lobes sharpen.
- Band 4 (cleanest): fine detail and motion.
- A probe particle crosses the bands; each expert only has to learn one short segment.

The paper's real 1-D toy is a strong inset:

- `x_0` takes four discrete values `{-1, 0, 1, 2}`.
- Train a 4-layer MLP with hidden dimension 512.
- Compare full-interval loss on `(0,1]`, correct subinterval loss on `(0.5,1]`, and the naive target `||psi(x_t,t) - (epsilon - x_s)||^2` on the same subinterval.
- Sample 200 trajectories with a 100-step Euler solver.
- Correct subinterval trajectories overlap the full-interval trajectories; the naive target bends away. This is the paper's Figure 2.

Show, in order:

1. One expert tries the whole jump and blurs or drops a mode.
2. Four experts own four bands; the probe crosses them in order.
3. The fake score in band `k` has no clean `x_0`; the naive target visibly bends the trajectory, while the subinterval target matches the full one.
4. End with four stamps, both islands, and fine detail preserved. Do not show an image FID.

## Three most important equations

**1. Phase-wise generator gradient.**

\[
\nabla_{\phi_k}D_{\mathrm{KL}}
\approx
\mathbb{E}_{z,\,x_{t_k}=\mathrm{pipeline}_k(z),\,t,\,\epsilon,\,x_t}
\left[
w_{t\mid t_k}
\left(
T_{\hat\theta}(x_t,t)
-
F_{\theta_k}(x_t,t)
\right)
\frac{\partial G_{\phi_k}}{\partial\phi_k}
\right],
\]

with

\[
x_t=\alpha_{t\mid t_k}x_{t_k}+\sigma_{t\mid t_k}\epsilon,
\qquad
t\sim\mathcal{T}(t_k,1),
\qquad
w_{t\mid t_k}
=
\frac{\alpha_t\alpha_{t\mid t_k}}{\alpha_t\sigma_t+\sigma_t^2}.
\]

`G_{phi_k}` is the phase-k generator expert; `F_{theta_k}` is the phase-k fake model; `T_hattheta` is the frozen teacher; `pipeline_k(z)` runs the earlier frozen experts. The HTML alttext of Eq. 10 prints `F_{theta_i}`; the surrounding text requires the phase-k fake model. Treat the printed `i` as a typographical inconsistency.

**2. Subinterval score-matching target (flow/epsilon prediction).**

\[
\mathcal{L}_{\mathrm{sub}}
=
\mathbb{E}_{x_s,t,\epsilon,x_t}
\left[
\left\|
\psi(x_t,t)
-
\left(
\frac{\alpha_s^2\sigma_t+\alpha_t\sigma_s^2}{\alpha_s^2\sigma_{t\mid s}}\epsilon
-
\frac{1}{\alpha_s}x_s
\right)
\right\|_2^2
\right],
\]

with `s = t_k`, `t > s`, `x_t = alpha_{t|s} x_s + sigma_{t|s} epsilon`. That objective keeps the fake score unbiased when `x_0` is unavailable.

**3. Clamped numerical form.**

\[
\mathcal{L}_{\mathrm{clamp}}
=
\operatorname{clamp}\!\left(\frac{1}{\sigma_{t\mid s}^2}\right)
\left\|
\sigma_{t\mid s}\psi(x_t,t)
-
\left(
\frac{\alpha_s^2\sigma_t+\alpha_t\sigma_s^2}{\alpha_s^2}\epsilon
-
\frac{\sigma_{t\mid s}}{\alpha_s}x_s
\right)
\right\|_2^2,
\]

with `clamp(1/sigma_{t|s}^2)` in `[0,10]`. The paper also gives an x-prediction variant; this is the flow/epsilon form.

## Key numbers

**Wan2.2 video, 4 NFE, 220 prompts.** Base model 40 steps with CFG 4; distilled models 4 steps with CFG 1. FID/FVD are computed between the distilled model and the base model outputs, not against a held-out real-video set.

| Task | Method | OF ↑ | DD ↑ | FID-to-base ↓ | FVD-to-base ↓ |
|---|---|---:|---:|---:|---:|
| T2V | Base | 10.26 | 79.55% | 0.0 | 0.0 |
| T2V | DMD2 | 3.23 | 65.45% | 55.70 | 763.1 |
| T2V | Phased DMD 4-step, 2-phase | 9.30 | 82.27% | 47.24 | 700.9 |
| I2V | Base | 9.32 | 82.27% | 0.0 | 0.0 |
| I2V | DMD2 | 7.87 | 80.00% | 18.45 | 370.0 |
| I2V | Phased DMD 4-step, 2-phase | 9.84 | 83.64% | 17.47 | 334.7 |

The base row's zero FID/FVD is a self-comparison; do not put “FID 0” on screen as a quality claim.

**4-phase ablation, Wan2.2 T2V:** 4-step 4-phase reaches OF 9.43, DD 83.18%, FID-to-base 45.40, FVD-to-base 578.2, versus 47.24 and 700.9 for the 2-phase model. The 4-phase version is better but more complex; the main table is 2-phase to match Wan2.2's two experts.

**Image diversity, 21 prompts × 8 seeds, 4 steps, CFG 1.** DINOv3 cosine similarity lower is more diverse; LPIPS distance higher is more diverse.

| Base model | Base | DMD2 | Phased DMD |
|---|---:|---:|---:|
| Wan2.1-T2V-14B | 0.708 / 0.607 | 0.826 / 0.521 | **0.782 / 0.544** |
| Wan2.2-T2V-A14B | 0.732 / 0.531 | 0.828 / 0.447 | **0.768 / 0.481** |
| Qwen-Image-20B | 0.907 / 0.483 | **0.941 / 0.309** | 0.958 / **0.322** |

On Qwen-Image, Phased DMD's DINOv3 similarity is worse than DMD2's (0.958 vs 0.941), even though LPIPS is slightly better. The paper calls the Qwen-Image diversity improvement marginal. Do not say it improves every metric on every model.

## Caveats

- **Relative FID/FVD.** The video FID/FVD measure distance from the base outputs, not the usual FID against real data. Label them “FID to base” / “FVD to base.”
- **Different budgets.** Base 40 steps CFG 4; student 4 steps CFG 1. The comparison is intentional, but not an equal sampling-budget comparison.
- **SGTS in the main result.** The 4-step 2-phase model uses SGTS; the 4-phase variant avoids it and is better, but more complex. Do not describe the main result as “no gradient truncation.”
- **No GAN/regression loss.** The method is presented as data-free; it relies on teacher scores and subinterval score matching.
- **Large compute.** 64 GPUs, FSDP, context parallelism, LoRA rank 64. Do not imply a single consumer GPU.
- **No public training code.** ModelTC/Wan2.2-Lightning is inference LoRAs/workflows.
- **No standard image FID.** The paper's image evidence is diversity, not FID. Do not borrow a number.
- **Qwen-Image is not a clean win.** Report the worse DINOv3 value and the paper's “marginal” language.

## Do not claim

- Do not claim a standard image FID for Phased DMD.
- Do not compare relative FID/FVD directly to DMD's COCO FID or MeanFlow's ImageNet FID.
- Do not say it beats the 40-step base on every metric; the paper's own automatic VBench discussion is mixed.
- Do not say the 4-phase variant is the main result.
- Do not say training code is released.
- Do not claim “first” or “largest” without attributing it to the authors and marking it unverified.

## Relationship

Phased DMD inherits DMD's distribution-matching objective and DMD2's multi-step/SGTS machinery. It adds an SNR-phase MoE axis and fixes the one-step capacity and SGTS-degeneration problems. It does not fix critic estimation error, which is PDMD's target. It is not progressive distillation: phases partition SNR, not step count. It remains teacher-bound, unlike MeanFlow.

## Production (D-03 episode)

**Status:** authored and typechecked; not rendered in this pass. The main agent registers the composition and runs the serial render queue.

### Composition contract

- 1920×1080, 30 fps, 150.000 s / 4500 frames.
- Composition export: `src/episodes/special-topics/distillation-to-few-step/phased-dmd/index.tsx` exports `episodeMeta` and `Episode`.
- Meta: id `phased-dmd`, number `D-03`, code `PHASED DMD`, title `PHASED DMD`, titleCn `把时间去分段`, accent `INK.green`.
- Light paper style only: `InkShell`, `kit.tsx`, `toy.tsx`, KaTeX. No audio imports in the episode; the shell owns BGM/SFX.
- All diagrams are schematic redraws. The paper's Figure 2 is redrawn, not copied.

### Chapter map

Chapter metadata uses the exact contractual times. Scene ranges are contiguous integers; the first frame at or after each time is used. This puts the title at frame 304 (10.133 s, one frame after the 10.124 s impact) and Evidence at frame 3161 (105.367 s, one frame after the 105.349 s second drop). No empty frame exists at a chapter boundary.

| # | Chapter | Meta start | Scene start frame | Scene | Function |
|---|---|---|---:|---|---|
| 01 | COLD OPEN | 0 | 0 | `ColdOpen.tsx` | One expert over four bands fails; unrolled chain vs random truncation. |
| 02 | TITLE | 10.124 | 304 | `TitleCard.tsx` | Exact method name, thesis, question, four-band layer, progressive-distillation disambiguation. |
| 03 | TOY | 23 | 690 | `ToyScene.tsx` | Single-expert capacity wall, then four experts; probe crosses four bands; 1-D setup inset. |
| 04 | MOTIVE | 43 | 1290 | `Motivation.tsx` | SGTS one-step degeneration and memory; phase partition as the alternative. |
| 05 | METHOD I | 60 | 1800 | `MethodOne.tsx` | Subinterval transition, phase-wise DMD gradient, subinterval score target, clamped form, 1-D comparison. |
| 06 | METHOD II | 87 | 2610 | `MethodTwo.tsx` | K-phase pipeline, frozen/trained map, 5:1 updates, data-free training, hard SNR routing. |
| 07 | EVIDENCE | 105.349 | 3161 | `Evidence.tsx` | Wan2.2 T2V/I2V numbers, motion, 4-phase ablation, image diversity negative result. |
| 08 | SYNTHESIS | 128 | 3840 | `Synthesis.tsx` | Capacity across SNR, family position, caveats, critic-error handoff to D-04. |
| 09 | CITATION | 145.2 | 4356 | `EndCard.tsx` | Exact title, authors, CVPR 2026, links, relative-metric note, schematic disclaimer. |

### Local files

- `constants.ts` — meta, exact chapters, contiguous scene ranges.
- `visuals.tsx` — `FourBandToy`, `BandRibbon`, `SubintervalAxis`, `OneDInset`, `ClampCurve`, `SGTSChain`, `PhasePartition`, `PhasePipeline`, `ScoreCompassMini`, shared headings.
- `ColdOpen.tsx`, `TitleCard.tsx`, `ToyScene.tsx`, `Motivation.tsx`, `MethodOne.tsx`, `MethodTwo.tsx`, `Evidence.tsx`, `Synthesis.tsx`, `EndCard.tsx`.
- `script.md` — shot-by-shot VO and on-screen text.

### Toy flow

The shared two-island universe is unchanged: target islands `A=(-2,0)`, `B=(+2,0)`, `sigma=0.35`, grey prior at the origin, orange student, blue probe `P`. The new layer is a horizontal cleanliness ribbon with four SNR bands.

1. **Cold open / Toy, failure:** one expert spans all four bands. The orange cloud stays blurry between the islands; island B loses detail; a red bracket marks capacity overflow. The ribbon is in `mode="single"`.
2. **Toy, fix:** four experts own one band each. The probe crosses bands 1→4; the cloud crossfades from a fuzzy blob to split lobes, sharp lobes, and finally both islands plus small motion arrows. Four expert seals and four stamps land. The ribbon is in `mode="four"`.
3. **Return in Method I:** the same toy and ribbon stay on the left. A subinterval axis highlights phase `k=2`, the clean boundary `s=t_2`, and the reverse-nested re-noising interval `t in (t_2,1)`.
4. **Paper's 1-D inset:** introduced in the Toy as the four-point setup `x0 in {-1,0,1,2}`. It returns in Method I as the three-target comparison: full interval (blue), correct subinterval (green dashed, overlapping), naive target (red, bending away). Caption: 4-layer MLP, width 512, 200 trajectories, 100-step Euler. Marked `SCHEMATIC REDRAW`.

### Equations used on screen

All are from arXiv v3 / fact-sheet section 6. KaTeX strings were parse-checked.

**Subinterval transition.**

```tex
x_t=\alpha_{t\mid s}x_s+\sigma_{t\mid s}\epsilon,\qquad s=t_k
```

```tex
\alpha_{t\mid s}=\frac{\alpha_t}{\alpha_s},\qquad
\sigma_{t\mid s}^2=\sigma_t^2-\alpha_{t\mid s}^2\sigma_s^2
```

**Phase-wise generator gradient.**

```tex
\nabla_{\phi_k}D_{\mathrm{KL}}\approx
\mathbb{E}_{z,\,x_{t_k}=\mathrm{pipeline}_k(z),\,t,\,\epsilon,\,x_t}
\left[
w_{t\mid t_k}
\left(T_{\hat\theta}(x_t,t)-F_{\theta_k}(x_t,t)\right)
\frac{\partial G_{\phi_k}}{\partial\phi_k}
\right]
```

```tex
x_t=\alpha_{t\mid t_k}x_{t_k}+\sigma_{t\mid t_k}\epsilon,\qquad
t\sim\mathcal{T}(t_k,1),\qquad
w_{t\mid t_k}=\frac{\alpha_t\alpha_{t\mid t_k}}{\alpha_t\sigma_t+\sigma_t^2}
```

The HTML alttext of the paper's Eq. 10 prints `F_{\theta_i}`; the surrounding text and algorithm require the phase-`k` fake model. The episode uses `F_{\theta_k}` and calls it out as the phase's own fake, not a shared `F`.

**Subinterval score-matching target (flow/epsilon form).**

```tex
\mathcal{L}_{\mathrm{sub}}=
\mathbb{E}_{x_s,t,\epsilon,x_t}
\left[
\left\|
\psi(x_t,t)-
\left(
\frac{\alpha_s^2\sigma_t+\alpha_t\sigma_s^2}{\alpha_s^2\sigma_{t\mid s}}\epsilon
-\frac{1}{\alpha_s}x_s
\right)
\right\|_2^2
\right]
```

**Clamped numerical form.**

```tex
\mathcal{L}_{\mathrm{clamp}}=
\operatorname{clamp}\!\left(\frac{1}{\sigma_{t\mid s}^2}\right)
\left\|
\sigma_{t\mid s}\psi(x_t,t)-
\left(
\frac{\alpha_s^2\sigma_t+\alpha_t\sigma_s^2}{\alpha_s^2}\epsilon
-\frac{\sigma_{t\mid s}}{\alpha_s}x_s
\right)
\right\|_2^2
```

`clamp(1/sigma_{t|s}^2)` is restricted to `[0,10]`. The naive target shown in red is `||psi(x_t,t) - (epsilon - x_s)||^2`; it ignores the conditional transition and biases the score.

### Training and routing facts on screen

- One trainable generator expert `G_k` per phase, initialized from the teacher and trained with LoRA; earlier generator experts are frozen; the teacher is frozen. `F_k` is initialized from the pretrained teacher at the start of each phase, not from the previous phase's fake model.
- In the paper's general description, phase `k` has `k` trainable fake models. In the Wan2.2 phase-2 recipe, both the high-noise and low-noise fakes are trainable; the phase-1 generator is frozen.
- Five fake updates per generator update.
- Generator: LoRA rank 64, alpha 8, learning rate `5e-5`. Fake: full-parameter, learning rate `4e-7`. AdamW, beta1=0, beta2=0.999, batch 64, 64 GPUs, FSDP, context parallelism.
- Re-noising `t` is clamped to `(0.875,1)` for T2V and `(0.9,1)` for I2V in the Wan2.2 recipe.
- Data-free distillation: text prompts plus frozen teacher scores; no real videos in the objective.
- Inference is a few-step MoE with deterministic routing by SNR. The 4-step 2-phase main result uses the high-noise expert for the first two steps and the low-noise expert for the last two; the 4-step 4-phase ablation uses one expert per step. There is no learned gate.
- Main result is 4-step / 2-phase and still uses SGTS. The 4-phase ablation avoids SGTS and is better, but adds system complexity; it is not the main result.

### Numbers ledger (paper-reported, arXiv v3)

Video: Wan2.2-T2V-A14B and Wan2.2-I2V-A14B, 4 NFE, CFG 1, 220 prompts, seed 42; base 40 steps, CFG 4.

| Setting | OF | DD | FID-to-base | FVD-to-base |
|---|---:|---:|---:|---:|
| T2V DMD2 | 3.23 | 65.45% | 55.70 | 763.1 |
| T2V Phased 4-step / 2-phase | 9.30 | 82.27% | **47.24** | **700.9** |
| I2V DMD2 | 7.87 | 80.00% | 18.45 | 370.0 |
| I2V Phased 4-step / 2-phase | 9.84 | 83.64% | **17.47** | **334.7** |
| T2V Phased 4-step / 4-phase (ablation) | 9.43 | 83.18% | 45.40 | 578.2 |

Base T2V: OF 10.26, DD 79.55%. Base I2V: OF 9.32, DD 82.27%. The base FID/FVD rows are 0 by self-comparison and are never shown as a quality claim.

Image diversity: 21 prompts x 8 seeds, 4 steps, CFG 1. DINOv3 cosine similarity lower is more diverse; LPIPS distance higher is more diverse.

| Base model | DMD2 DINOv3 / LPIPS | Phased DINOv3 / LPIPS | Reading |
|---|---|---|---|
| Wan2.1-T2V-14B | 0.826 / 0.521 | 0.782 / 0.544 | better on both |
| Wan2.2-T2V-A14B | 0.828 / 0.447 | 0.768 / 0.481 | better on both |
| Qwen-Image-20B | 0.941 / 0.309 | 0.958 / 0.322 | DINOv3 worse; LPIPS slightly better; paper calls marginal |

Base references: Wan2.1 0.708 / 0.607; Wan2.2 0.732 / 0.531; Qwen 0.907 / 0.483.

### Caveats and do-not-claim

- `FID-to-base` and `FVD-to-base` are distances to the base model outputs, not standard dataset FID/FVD. The episode labels them this way on every evidence panel and on the end card.
- Do not compare these numbers with DMD's COCO FID or MeanFlow's ImageNet FID.
- Do not show the base model's 0.0 FID/FVD as a quality achievement.
- The comparison uses different budgets: base 40 steps CFG 4; student 4 steps CFG 1.
- The 2-phase main result still uses SGTS. Only the 4-phase variant avoids it.
- Qwen-Image is not a clean sweep: DINOv3 0.958 is worse than DMD2's 0.941; the paper calls the improvement marginal.
- Phase count and boundaries are new hyperparameters; experts add deployment memory; multi-stage training is serial and complex.
- The evidence is concentrated on Wan/Qwen video and diversity; no standard image FID is reported.
- Training code is not released. ModelTC/Wan2.2-Lightning provides inference LoRAs/workflows, not a standalone Phased-DMD training implementation.

### Render checks for the main agent

- Composition duration exactly 4500 frames; HUD chapter changes at frames 304, 690, 1290, 1800, 2610, 3161, 3840, 4356.
- Check scene boundaries for empty frames: the ranges are contiguous by construction.
- Check that the three equations fit inside the 1120 px right column at 1080p; KaTeX parse is clean but render width should be inspected at 100% and at phone scale.
- Check the 1-D inset labels and the clamp curve at 1080p; they are the densest small type in the episode.
- Check that no emoji or old dark/orange palette leaked in.
- Check the end card is readable for at least 4.5 s and that the authors line does not clip.
- Audio is owned by `InkShell`; do not add audio imports to the episode.


## 成片

- 文件：`out/special-topics/distillation-to-few-step/phased-dmd/phased-dmd-1080p.mp4`
- 规格：1920×1080 / 30fps / 150.000s / 4500 帧 / H.264 / AAC 320kbps
- 响度：−14.0 LUFS integrated；True Peak −4.07 dBTP
- 视觉系统：Ink & Paper；共享 `InkShell`、双岛纸面 toy universe、KaTeX 公式
