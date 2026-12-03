# D-01: DMD

## Metadata

- **Exact title:** One-step Diffusion with Distribution Matching Distillation
- **Authors:** Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman, Taesung Park
- **Venue/status:** CVPR 2024, pp. 6613–6623
- **Date:** arXiv v1 2023-11-30; v4 2024-10-04
- **arXiv:** https://arxiv.org/abs/2311.18828
- **HTML:** https://arxiv.org/html/2311.18828
- **Project:** https://tianweiy.github.io/dmd/
- **CVPR record:** https://openaccess.thecvf.com/content/CVPR2024/html/Yin_One-step_Diffusion_with_Distribution_Matching_Distillation_CVPR_2024_paper.html
- **Source of numbers:** arXiv v4 HTML, Tables 1–4, Appendix I.
- **Code note:** no standalone DMD-v1 repository is linked from the project page. DMD2 is a separate paper and repository.

**Terms used here:** NFE = network forward evaluations; FID = Fréchet Inception Distance (lower is better); LPIPS = learned perceptual image patch similarity (lower is better); CFG = classifier-free guidance.

## Thesis

DMD turns a pretrained diffusion model into a one-step generator by matching the student's output distribution to the teacher's distribution, not by forcing the student to reproduce a particular denoising trajectory. The matching gradient is the difference between the frozen teacher score and an online fake score model, evaluated on re-noised student outputs. Because a pure score-difference objective can drop modes, DMD adds an LPIPS regression loss on a precomputed set of teacher noise–image pairs. The result is a 1-NFE generator that is close to the teacher on ImageNet-64 and substantially faster than Stable Diffusion on text-to-image, with a visible memory cost from training two diffusion models.

## Toy example

Two-island cloud on graph paper:

- Target: `0.5 N((-2,0), 0.35^2 I) + 0.5 N((+2,0), 0.35^2 I)`.
- Prior: `N(0, 1.1^2 I)`.
- Student: a one-step orange map.

Show, in order:

1. The one-step student collapses onto island A.
2. Add the score compass: blue teacher score pulls toward both islands; vermilion fake score pushes away from the student's over-produced region. The difference moves mass toward B, but the student still drops B.
3. Add the regression anchor: faint teacher endpoints on both islands; the orange particles follow paired endpoints rather than collapsing to the nearest mode.
4. End with both islands covered.

This is an explanatory schematic. The paper's Figure 3 has a two-mode illustration but does not state these exact mixture parameters.

## Three most important equations

**1. Reverse KL objective.**

\[
D_{\mathrm{KL}}(p_{\mathrm{fake}}\|p_{\mathrm{real}})
=
\mathbb{E}_{x\sim p_{\mathrm{fake}}}
\left[\log\frac{p_{\mathrm{fake}}(x)}{p_{\mathrm{real}}(x)}\right].
\]

`p_fake` is the distribution of `G_theta(z)`; `p_real` is the base model's data distribution.

**2. Approximate gradient used to train the generator.**

\[
\nabla_\theta D_{\mathrm{KL}}
\simeq
\mathbb{E}_{z,t,x,x_t}
\left[
w_t\,\alpha_t\,
\left(s_{\mathrm{fake}}(x_t,t)-s_{\mathrm{real}}(x_t,t)\right)
\frac{\partial G_\theta(z)}{\partial\theta}
\right],
\]

with

\[
s_{\mathrm{real}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{base}}(x_t,t)}{\sigma_t^2},
\qquad
s_{\mathrm{fake}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{fake}}^\phi(x_t,t)}{\sigma_t^2}.
\]

`mu_base` is the frozen pretrained mean predictor; `mu_fake^phi` is the online fake model; `w_t` is the timestep weight; `x_t = alpha_t x + sigma_t epsilon` and `x = G_theta(z)`.

**3. Final generator objective.**

\[
\mathcal{L}_G
=
D_{\mathrm{KL}}
+
\lambda_{\mathrm{reg}}
\mathbb{E}_{(z,y)\sim\mathcal{D}}
\left[
\mathrm{LPIPS}(G_\theta(z),y)
\right],
\qquad
\lambda_{\mathrm{reg}}=0.25.
\]

`D` is the precomputed teacher noise–image pair set; `y` is the deterministic teacher ODE output for noise `z`.

## Key numbers

| Setting | NFE | Metric | DMD | Comparator |
|---|---:|---|---:|---|
| ImageNet-64×64, class-conditional | 1 | FID-50K | 2.62 | EDM teacher 2.32 at 512 NFE |
| CIFAR-10, class-conditional | 1 | FID-50K | 2.66 | no-DM 3.82; no-regression 5.58 |
| ImageNet-64×64, class-conditional | 1 | FID-50K | 2.62 | no-DM 9.21; no-regression 5.61 |
| MS COCO-30k, 512², guidance 3 | 1 | FID | 11.49 | SD1.5 teacher 8.78 |
| MS COCO-30k, 512², guidance 8 | 1 | FID / CLIP | 14.93 / 0.320 | SD1.5 teacher 13.45 / 0.322 |
| 512² text-to-image, FP16 | 1 | throughput | 20 FPS | hardware not specified |

- ImageNet-64: 512 teacher evaluations reduced to 1; the paper calls this a 512-fold speed increase. This is an NFE reduction, not a measured latency benchmark.
- Text-to-image: 0.09 s vs 2.59 s in Table 3, about 30× lower latency. The abstract's “100× reduction in neural network evaluations” is not the measured latency.
- Text training: about 36 hours on 72 A100 GPUs, LAION-Aesthetics-6.25+ for guidance 3; a second model on LAION-Aesthetics-6+ for guidance 8.
- Regression is required in the reported recipe. Removing it gives 5.61 on ImageNet-64 and 5.58 on CIFAR.
- LPIPS vs L2 regression on CIFAR: 2.66 vs 2.78. The method is not fragile to the metric, but LPIPS is the default.

## Caveats

- **Memory:** the fake score model and generator are both fine-tuned. The paper lists this as a limitation.
- **Not data-free in the strict sense:** the regression loss uses precomputed noise–teacher-output pairs. It avoids fresh real images in the distillation loop, not all teacher computation.
- **Fixed guidance:** text-to-image models are trained at a fixed CFG scale and do not expose a free inference knob.
- **Quality gap:** the paper acknowledges a gap to finer diffusion discretizations.
- **One-step only:** DMD itself is 1 NFE; DMD2 later adds multi-step support. Do not attribute that to DMD.
- **20 FPS:** FP16 and hardware-unspecified. Do not use it as a universal latency claim.
- **Naming:** DMD2 is not Decoupled DMD. DMD2 is “Improved Distribution Matching Distillation for Fast Image Synthesis,” arXiv:2405.14867, NeurIPS 2024.

## Do not claim

- Do not call DMD “pure distribution matching”; it needs the regression term.
- Do not say “data-free” without the precomputed teacher-pair caveat.
- Do not say “100× faster” as latency; use NFE or the measured 30×.
- Do not say it reaches teacher quality; it is close on ImageNet-64 but behind on COCO FID.
- Do not conflate DMD, DMD2, and Decoupled DMD.

## Relationship

DMD is the ancestor of the DMD-family episodes. Decoupled DMD asks which term in DMD's practical gradient does the work; Phased DMD adds multi-step capacity; PDMD filters the critic error that DMD's update inherits. MeanFlow and Decoupled MeanFlow are the teacher-free alternative branch.

## Production (D-01)

**Status:** `implemented` in the shared Ink & Paper kit. Typecheck passes for this episode’s path. No Remotion render, still, or Studio run was performed by the episode author.

### Composition

- **Composition id:** `DMD` (main agent registers it in `Root.tsx`).
- **Format:** 1920×1080, 30 fps, 4500 frames, 150.000 s.
- **Meta:** `id: dmd`, `number: D-01`, `code: DMD`, `title: DMD`, `titleCn: 一步生成，怎么学会分布`, accent `INK.blue`.
- **Audio:** none added locally. `InkShell` owns BGM and SFX.

### Files

- `src/episodes/special-topics/distillation-to-few-step/dmd/index.tsx` — `episodeMeta`, `Episode`, nine absolute-frame `Sequence`s.
- `…/dmd/meta.ts` — exact chapter starts, integer frame boundaries, paper metadata.
- `…/dmd/components.tsx` — deterministic two-island point sets, Y path, score compass, regression anchors, probe, labels, wires.
- `…/dmd/scenes/Opening.tsx` — cold open and title.
- `…/dmd/scenes/ToyScenes.tsx` — toy collapse/restore and re-motivated copy-vs-match chapter.
- `…/dmd/scenes/Method.tsx` — score-difference derivation and the training loop.
- `…/dmd/scenes/Payoff.tsx` — evidence, synthesis, citation.
- `…/dmd/script.md` — shot-by-shot Chinese script and exact on-screen copy.

No files under `public/episodes/dmd/` are used. All visuals are pure SVG/CSS plus the shared paper textures and fonts.

### Chapter map

| # | Seconds | Frame | Scene | HUD |
|---|---|---:|---|---|
| 01 | 0 | 0 | Cold open: 50-step probe vs one jump | COLD OPEN |
| 02 | 10.124 | 304 | Title: DMD, thesis, the measurement question | TITLE |
| 03 | 23 | 690 | Toy: DM-only collapse, score compass, LPIPS anchor | TOY |
| 04 | 43 | 1290 | Re-motivate: copy a trajectory vs match a distribution | WHY |
| 05 | 60 | 1800 | Method I: approximate reverse KL, score difference, practical gradient | METHOD I |
| 06 | 87 | 2610 | Method II: frozen teacher, trainable student/fake, data, loop | METHOD II |
| 07 | 105.349 | 3161 | Evidence: 1 NFE, FID 2.62, COCO 11.49, 20 FPS, ablations | EVIDENCE |
| 08 | 128 | 3840 | Synthesis: distribution + anchor, next questions | SYNTHESIS |
| 09 | 145.2 | 4356 | Citation: exact paper, authors, venue, links, disclaimer | CITATION |

Frame boundaries are `ceil(seconds × 30)`, so the content and the HUD switch on the same frame. Durations sum to 4500.

### Toy flow

The same toy appears in every act that needs a visual anchor: two green target islands, gray prior cloud, orange one-step student, blue probe `P`, curved Y path, cleanliness ribbon.

1. Cold open: `P` walks 50 small steps along the Y branch to island A; a single orange jump from the origin misses both islands.
2. Toy: the orange cloud first collapses onto A under distribution matching alone; the blue/red score compass moves some mass toward B but B stays empty; paired teacher endpoints and the LPIPS anchor restore both islands.
3. Method I: the same collapsed cloud is re-used for the score compass, the noise halo, and the backprop-through-`Gθ` marker. The equation is never shown without the toy.
4. Method II: the fake-score role box carries a miniature of the same two-island toy (`p_fake` on A, B empty) so the online fake model is visibly tied to the distribution story.
5. Synthesis: both islands are populated, the probe takes the B branch, and the closing line is “方向 + 覆盖 = 一步的分布”.

All toy parameters are ours (`A=(-2,0)`, `B=(2,0)`, `σ=0.35`, prior `σ=1.1`); the paper’s Figure 3 is a different illustration and its mixture parameters are not stated. Every toy frame is labelled `SCHEMATIC`.

### Equations used on screen

1. `D_KL(p_fake || p_real) = E_{x~p_fake}[log p_fake(x)/p_real(x)]`.
2. `∇θ D_KL = E_{z~N(0,I), x=Gθ(z)}[ −(s_real(x) − s_fake(x)) ∂Gθ(z)/∂θ ]`, with the equivalent `(s_fake − s_real) · ∂G/∂θ` shown separately.
3. `x_t = α_t x + σ_t ε`, `x = Gθ(z)`, `ε ~ N(0,I)`.
4. `s_real(x_t,t) = −(x_t − α_t μ_base(x_t,t)) / σ_t²`; `s_fake(x_t,t) = −(x_t − α_t μ_fake^φ(x_t,t)) / σ_t²`.
5. `∇θ D_KL ≈ E_{z,t,x,x_t}[ w_t α_t (s_fake(x_t,t) − s_real(x_t,t)) ∂Gθ(z)/∂θ ]`.
6. `w_t = (σ_t²/α_t) · C S / || μ_base(x_t,t) − x ||_1`.
7. `L_denoise^φ = || μ_fake^φ(x_t,t) − x_0 ||_2²`, `x_0 = sg(Gθ(z))`.
8. `L_G = D_KL + 0.25 · E_{(z,y)~D}[ LPIPS(Gθ(z), y) ]`.

Symbols were checked against fact-sheet §4.5. All equations are rendered with `InkFormula` / `InkMath` (KaTeX). The two score evaluations are explicitly described as stop-grad; only the generator Jacobian carries the update.

### Evidence kept on screen

- ImageNet-64×64, class-conditional, 1 NFE: **FID-50K 2.62** vs EDM teacher **2.32 at 512 NFE** (“within 0.30”).
- MS COCO-30k, 512×512, zero-shot, SD1.5, guidance 3, 1 NFE: **FID 11.49** vs teacher **8.78**; the screen says the gap remains.
- 512×512, FP16: **20 FPS**, hardware not specified.
- Latency: **0.09 s vs 2.59 s**, about **30×** lower in Table 3.
- Ablation, 1 NFE, FID-50K: ImageNet-64 full **2.62**, w/o regression **5.61**, w/o distribution matching **9.21**; CIFAR-10 **2.66 / 5.58 / 3.82**.
- The `100×` claim is stamped **“100× = NFE, NOT LATENCY”**. The 512→1 ladder is labelled “evaluations, schematic / not latency”.

### Caveats enforced

- Regression is part of the reported recipe; the toy and ablation both show the second mode disappearing without it.
- The loop uses precomputed teacher ODE pairs (18 / 256 / 50 steps for CIFAR-10 / ImageNet / LAION). The copy says “no fresh real images in the loop”, not “data-free”.
- Two diffusion models are in memory; this is on screen as a cost note.
- The text-to-image models use a fixed guidance scale; one-step only; quality gap to finer discretizations is named in the synthesis.
- DMD, DMD2, and Decoupled DMD are not conflated; the synthesis footnote says DMD2 is a different follow-up paper.

### Render checks needed

- Register `DMD` in `Root.tsx` with `durationInFrames={4500}`, `fps={30}`, `width={1920}`, `height={1080}`.
- Verify all nine sequences have no gap: 0, 304, 690, 1290, 1800, 2610, 3161, 3840, 4356, 4500.
- Check HUD chapter index and local kicker index agree at each boundary (01–09).
- Check the title starts on the 10.124 s beat (frame 304) and the evidence scene begins on the second drop at 105.349 s (frame 3161).
- Check equation blocks at 1080p for overflow, especially the exact gradient and practical gradient; they are set at size 22–24 inside a 980 px column.
- Check the 5-second citation card is readable before the final fade; it has no motion except an 8-frame rise and a 14-frame rule draw.


## 成片

- 文件：`out/special-topics/distillation-to-few-step/dmd/dmd-1080p.mp4`
- 规格：1920×1080 / 30fps / 150.000s / 4500 帧 / H.264 / AAC 320kbps
- 响度：−14.0 LUFS integrated；True Peak −4.07 dBTP
- 视觉系统：Ink & Paper；共享 `InkShell`、双岛纸面 toy universe、KaTeX 公式
