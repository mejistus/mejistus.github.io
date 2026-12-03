# D-05: MeanFlow

## Metadata

- **Exact title:** Mean Flows for One-step Generative Modeling
- **Authors:** Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He
- **Affiliations:** CMU; MIT
- **Venue/status:** NeurIPS 2025 oral (OpenReview venue record); the arXiv comments field still says “Tech report.”
- **Date:** arXiv v1 2025-05-19
- **arXiv:** https://arxiv.org/abs/2505.13447
- **HTML:** https://arxiv.org/html/2505.13447
- **OpenReview:** https://openreview.net/forum?id=uWj4s7rMnR
- **Code note:** no official implementation is linked from the paper or OpenReview record. Third-party repositories are unofficial.
- **Source of numbers:** arXiv v1 HTML, Tables 1–3 and Appendix A.

**Terms used here:** NFE = network forward evaluations; JVP = Jacobian-vector product; CFG = classifier-free guidance; FID = Fréchet Inception Distance; FD-DINOv2 = Fréchet distance in DINOv2 feature space.

## Thesis

MeanFlow replaces flow matching's instantaneous velocity with an average velocity over a time interval. It defines the average as displacement divided by elapsed time, derives an exact identity between the average velocity and the instantaneous velocity plus its time derivative, and trains a network to satisfy that identity using a Jacobian-vector product. The target needs only the ordinary flow-matching velocity; no teacher, fake critic, precomputed pair set, or discretization curriculum is required. At inference, the integral is replaced by one average-velocity evaluation, so a single network call can take a large step along a curved marginal path. On ImageNet-256, MeanFlow reaches 1-NFE FID 3.43 with CFG folded into the field, and 2-NFE FID 2.20 with a longer-trained XL/2+ model. It narrows, but does not close, the gap to multi-step flow models.

## Toy example

Reuse the two-island cloud and the probe particle, but make the path visibly curved.

- Many blue tangent arrows trace a curved route from a gray prior particle to island A.
- The long chord from start to end is the average velocity.
- A one-step Euler move using only the first tangent lands short; one average-velocity step lands on the island.
- Change the destination time `r`: the same start needs a different chord. Show a fan of chords to A, B, and an intermediate target. The field therefore depends on both `(r,t)` and the destination.

Show, in order:

1. The curved path is drawn tangent by tangent; a coarse step follows the first tangent and misses.
2. The chord closes the gap in one jump: average velocity is displacement over time.
3. The fan shows the chord depends on where you want to stop.
4. Overlay the identity: average = instantaneous − interval × change of average. The network is trained to satisfy this, not to copy a teacher.

This is an explanatory schematic. The paper has velocity-field figures and conceptual discussion, but no quantitative two-mode benchmark with these parameters. Label the parameters as ours.

## Three most important equations

**1. Average velocity.**

\[
u(z_t,r,t)
=
\frac{1}{t-r}\int_r^t v(z_\tau,\tau)\,d\tau.
\]

`z_t` is the noisy state; `r` is the earlier/cleaner time; `v` is the instantaneous marginal velocity; `u` is the average velocity over `[r,t]`. The paper's convention is `t=1` noise, `t=0` data.

**2. MeanFlow identity.**

\[
u(z_t,r,t)
=
v(z_t,t)
-
(t-r)\frac{d}{dt}u(z_t,r,t),
\]

with

\[
\frac{d}{dt}u(z_t,r,t)
=
v(z_t,t)\partial_z u+\partial_t u.
\]

The total derivative uses `dz_t/dt = v` and treats `r` as independent of `t`; the JVP tangent is `(v,0,1)` for `(z,r,t)`.

**3. Training objective.**

\[
\mathcal{L}(\theta)
=
\mathbb{E}
\left\|
u_\theta(z_t,r,t)
-
\operatorname{sg}(u_{\mathrm{tgt}})
\right\|_2^2,
\]

\[
u_{\mathrm{tgt}}
=
v_t
-
(t-r)
\left(
v_t\partial_z u_\theta+\partial_t u_\theta
\right).
\]

`v_t = epsilon - x` for the default path; `sg` is stop-gradient. The target uses the network's own derivatives but does not backpropagate through them. A zero-loss network satisfies the identity and the integral definition.

## Key numbers

**ImageNet-256×256, class-conditional, latent DiT, FID-50K, CFG applied where applicable.**

| Model | Params | NFE | FID ↓ |
|---|---:|---:|---:|
| MeanFlow-B/2 | 131M | 1 | 6.17 |
| MeanFlow-M/2 | 308M | 1 | 5.01 |
| MeanFlow-L/2 | 459M | 1 | 3.84 |
| MeanFlow-XL/2 | 676M | 1 | **3.43** |
| MeanFlow-XL/2 | 676M | 2 | 2.93 |
| MeanFlow-XL/2+ | 676M | 2 | **2.20** |
| SiT-XL/2 (reference) | 675M | 250×2 | 2.06 |
| DiT-XL/2 (reference) | 675M | 250×2 | 2.27 |

- **3.43 uses CFG baked into the field.** It is one network evaluation, not a 2-NFE guided sample. Do not drop the qualifier.
- **CIFAR-10:** unconditional, 1 NFE, FID 2.92, ~55M U-Net, no EDM preconditioner. Competitive with sCT 2.97, iCT 2.83, IMM 3.20.
- **Training:** 240 epochs for main models; 80 epochs for the B/4 ablation; XL/2+ uses 1000 epochs and a longer-training configuration.
- **Ablation, B/4, 80 epochs:** 0% `r != t` gives 1-NFE FID 328.91; 25% gives 61.06; 50% gives 63.14; 100% gives 67.32. The two-time target is doing the work.
- **JVP ablation:** correct tangent `(v,0,1)` gives 61.06; incorrect tangents give 268.06, 329.22, or 137.96.
- **CFG ablation, B/4:** no CFG `omega=1.0` gives 61.06; `omega=3.0` gives 15.53. This is an ablation model, not the final XL/2 result.
- **JVP cost:** the paper reports less than 20% training-time overhead in its JAX implementation. This is training cost, not inference cost.

## Caveats

- **Not distillation.** No teacher, fake critic, precomputed pairs, or curriculum. Do not put it in the same teacher–student diagram as DMD without a clear separation.
- **3.43 is with CFG.** The no-CFG ablation is much worse.
- **Still behind multi-step flow models.** 3.43 at 1 NFE vs SiT 2.06 at 250×2. The 2-NFE 2.20 is close; “closes the gap” is the authors' framing, not equality.
- **JVP memory and compute.** Training needs a JVP and careful attention-kernel support; the overhead is real even if under 20% in the authors' JAX setup.
- **No official code.** Do not cite a third-party reimplementation as the authors' code.
- **ImageNet/CIFAR only.** No text-to-image or video experiments.
- **Venue metadata conflict.** arXiv comments say “Tech report”; OpenReview says “NeurIPS 2025 oral.” Use the latter for the citation card and footnote the arXiv comment if needed.

## Do not claim

- Do not call MeanFlow “distillation.”
- Do not say “3.43 FID at 1 NFE without CFG.”
- Do not say it beats multi-step SiT or DiT.
- Do not say official code is released.
- Do not generalize ImageNet results to text-to-image or video.
- Do not present the B/4 ablation FIDs (61.06, 15.53) as final model results.

## Relationship

MeanFlow inherits flow matching's probability path and marginal velocity and the few-step goal of consistency/flow-map work. It rejects the teacher and the fake critic, making it the clean break from the DMD-family episodes. It leaves open architecture compatibility and efficient fine-tuning of pretrained flow models, which Decoupled MeanFlow addresses. It is not a variant of DMD and does not use distribution matching.

---

## Production

**Status:** episode coded and typechecked. Root registration and render are owned by the main agent; this folder does not edit `Root.tsx`, `package.json`, or shared assets.

**Files**

- Episode: `src/episodes/special-topics/distillation-to-few-step/meanflow/index.tsx`
- Scenes: `src/episodes/special-topics/distillation-to-few-step/meanflow/scenes.tsx`
- Local figures: `src/episodes/special-topics/distillation-to-few-step/meanflow/figures.tsx`
- Shot list and subtitle draft: `special-topics/distillation-to-few-step/meanflow/script.md`
- Public assets: none; uses shared paper textures, fonts, BGM, and Ink kit only.

**Meta**

- `id: meanflow`
- `number: D-05`
- `code: MEANFLOW`
- `title: MEANFLOW`
- `titleCn: 不用老师的一步生成`
- `durationInSeconds: 150`
- `accent: INK.blue`
- Venue string: `NeurIPS 2025 oral`
- Paper: `Mean Flows for One-step Generative Modeling`
- Authors: Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He
- arXiv: `2505.13447`

**Chapters and frames**

| Chapter | Start (s) | Frame | Sequence duration |
|---|---:|---:|---:|
| 01 OPEN | 0 | 0 | 304 |
| 02 TITLE | 10.124 | 304 | 386 |
| 03 TOY | 23 | 690 | 600 |
| 04 WHY | 43 | 1290 | 510 |
| 05 METHOD I | 60 | 1800 | 810 |
| 06 METHOD II | 87 | 2610 | 551 |
| 07 EVIDENCE | 105.349 | 3161 | 679 |
| 08 SYNTHESIS | 128 | 3840 | 516 |
| 09 CITATION | 145.2 | 4356 | 144 |

The last frame is 4499; the sequences sum to 4500. Evidence starts at frame 3161 (`ceil(105.349 × 30)`) so the picture and HUD chapter label switch on the same frame. The title drop remains at `round(10.124 × 30) = 304`, following the series convention.

**Toy flow**

Same two-island universe as D-01–D-04: islands A `(-2,0)`, B `(+2,0)`, sigma `0.35`; prior at the origin; probe P at the origin. The curved marginal path is a cubic Bezier to A; a faint mirrored path goes to B. The episode adds one main layer: the chord.

1. Cold open: teacher and fake-critic cards are struck out; the curved path is drawn; a big first-tangent step misses; the orange chord appears.
2. Toy: many blue tangents versus one orange chord; probe lands on A in one chord step; a fan of chords to A, B, and an earlier stop shows dependence on `r`.
3. Method I: interval `[r,t]`; chord `u`; vector triangle `v`, `u`, `(t−r)du/dt`; loss.
4. Method II: the chord becomes `u_θ(z_t,r,t)`; `r=t` is the Flow Matching anchor; one-step sampling uses the chord.
5. Evidence and synthesis: one-step landing with a `1 NFE` stamp; teacher removed; next episode splits the network into encoder/decoder.

All toy parameters are illustrative and labelled `SCHEMATIC / TOY PARAMETERS OURS`.

**Exact equations used on screen**

```tex
u(z_t,r,t)=\frac{1}{t-r}\int_r^t v(z_\tau,\tau)\,d\tau
```

```tex
u(z_t,r,t)=v(z_t,t)-(t-r)\frac{d}{dt}u(z_t,r,t)
```

```tex
\frac{d}{dt}u(z_t,r,t)=v(z_t,t)\,\partial_z u+\partial_t u
```

JVP tangent: `(v, 0, 1)` for `(z, r, t)`; `r` is held fixed.

```tex
\mathcal{L}(\theta)=\mathbb{E}\left\|u_\theta(z_t,r,t)-\operatorname{sg}(u_{\mathrm{tgt}})\right\|_2^2
```

```tex
u_{\mathrm{tgt}}=v_t-(t-r)\left(v_t\,\partial_z u_\theta+\partial_t u_\theta\right)
```

`v_t = ε − x`; `sg` is stop-gradient.

```tex
z_0=z_1-u_\theta(z_1,0,1)
```

General recursion: `z_r = z_t − (t−r) u_θ(z_t,r,t)`.

**Evidence shown**

- `3.43` FID-50K, 1 NFE, ImageNet-256, class-conditional, MeanFlow-XL/2 676M, 240 epochs, from scratch. CFG is folded into the field; this is not an unguided result.
- `2.93` at 2 NFE (XL/2); `2.20` at 2 NFE (XL/2+, 1000 epochs).
- References: SiT-XL/2 `2.06` at 250×2; DiT-XL/2 `2.27` at 250×2.
- Negative result: `0% r≠t → 328.91` (B/4, 80 epochs, 1 NFE, off the chart).
- CFG ablation: `ω=1.0 → 61.06`, `ω=3.0 → 15.53` (B/4, 80 epochs; not final models).
- CIFAR-10: 1 NFE, FID `2.92`, ~55M pixel U-Net, no EDM preconditioner.
- JVP overhead: 0.045 → 0.052 s/iter on B/4, about 16% wall-clock (JAX/TPU); under 20% overall. Training cost, not inference.

**Caveats on screen**

- Not distillation; teacher, fake critic, precomputed pairs, and curriculum are marked unused.
- `3.43` uses CFG; the no-CFG ablation is much worse.
- Still behind strong multi-step systems (3.43 vs SiT 2.06 at 250×2); 2 NFE 2.20 narrows but does not close the gap.
- JVP costs training time; no official code is linked by the paper or OpenReview; scope is ImageNet/CIFAR only.
- Venue metadata conflict: arXiv comments say “Tech report”; OpenReview says “NeurIPS 2025 oral.” The citation card uses the latter.

**Implementation notes**

- Uses `InkShell`, `kit`, `toy`, and `InkMath`; no local audio imports. `InkShell` supplies the shared BGM/SFX.
- All nine chapters are separate `Sequence`s with absolute frames; each scene uses local frame time.
- No `public/episodes/meanflow/` assets are needed.
- Local SVG markers use sanitized React `useId()` values.
- Typecheck: `npx tsc --noEmit` filtered to `meanflow` is clean. No render, studio, install, or inference was run in this authoring pass.

**Render checks for the main agent**

- 1920×1080, 30 fps, 4500 frames, 150.000 s.
- Title at 10.124 s; evidence at 105.349 s; citation readable for at least 4.5 s.
- Local chapter index matches HUD chapter index; evidence switch at frame 3161.
- No blank frames at chapter boundaries; each scene has a visible base layer at local frame 0.
- `3.43` always appears with the CFG qualifier; `328.91` is labelled B/4, 80 epochs, off the chart.
- Citation card: exact title, all five authors, NeurIPS 2025 oral, arXiv:2505.13447, no official code, schematic disclaimer.
- No dark/orange-black style leaks; all diagrams labelled schematic.


## 成片

- 文件：`out/special-topics/distillation-to-few-step/meanflow/meanflow-1080p.mp4`
- 规格：1920×1080 / 30fps / 150.000s / 4500 帧 / H.264 / AAC 320kbps
- 响度：−14.0 LUFS integrated；True Peak −4.07 dBTP
- 视觉系统：Ink & Paper；共享 `InkShell`、双岛纸面 toy universe、KaTeX 公式
