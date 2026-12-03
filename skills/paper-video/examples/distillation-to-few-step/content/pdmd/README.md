# D-04: PDMD

## Metadata

- **Exact title:** PDMD: Projected Distribution Matching Distillation for Video Diffusion Models
- **Authors:** Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang, Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian
- **Affiliations:** ByteDance Inc.; University of California, San Diego
- **Venue/status:** arXiv preprint; ICLR 2027 submission, under review. **Not accepted.**
- **Date:** arXiv v1 2026-09-28
- **arXiv:** https://arxiv.org/abs/2609.35768
- **HTML:** https://arxiv.org/html/2609.35768
- **Project:** https://pdmd2026.github.io/
- **Code:** https://github.com/ZeamoxWang/pdmd
- **Weights:** https://huggingface.co/pdmd2026/pdmd_4NFE_full
- **OpenReview:** https://openreview.net/forum?id=qOH29wi5Iw
- **Source of numbers:** arXiv v1 HTML, Tables 1–2, Table B3, Appendix B–D.

**Terms used here:** NFE = network forward evaluations; endpoint = one-step denoised `x0` estimate at a noisy query; VBench = video-generation benchmark; TTUR = two-time-scale update rule; LoRA = low-rank adapter; DSM = denoising score matching. Audio columns: PQ/CE/CU are Audiobox production quality/content enjoyment/content usefulness; IS is Inception Score over PaSST tags; IB is ImageBind audio-video cosine; DeSync is lower-is-better audio-video offset.

## Thesis

PDMD starts from a practical failure of few-step video DMD: the online critic is imperfect, its error enters every student update, and the error accumulates into over-saturation, speckle, and degraded motion. The paper's observation is that DMD already computes a critic endpoint and a student endpoint at the same noisy query. Their difference, the student–critic endpoint residual, is an unbiased estimate of the critic's endpoint error at that query. PDMD projects the DMD update perpendicular to that residual: it removes the component parallel to the estimated error direction while keeping the perpendicular component. The change is one line in an existing DMD update, with no new loss, network, model pass, data, or training stage. On Wan2.1 and MiniMax-H3 video, it stabilizes training and improves automatic video/audio metrics; the human study still prefers the 50-step H3 teacher, and single-step quality remains limited.

## Toy example

Use the paper's two-mode lagging-critic test, simplified to the series' two-island cloud.

- Target: `0.5 N((+2,0), 0.2^2 I) + 0.5 N((-2,0), 0.2^2 I)`.
- Student: one-step generator.
- Critic: learning rate 20× smaller than the student's, so it lags.
- DMD: collapses to one mode in most seeds and stays locked.
- PDMD: also passes through an early single-mode state, then transports mass back and covers both modes.

Show, in order:

1. The red critic endpoint and orange student endpoint differ; draw `r = x0^critic - x0^student`.
2. Draw the DMD update `d`; split it into a component parallel to `r` and a component perpendicular to `r`.
3. Remove the parallel component; keep the perpendicular one. The red error direction is suppressed.
4. DMD remains locked on one island; PDMD recovers both.

Optional inset: the paper's ring of eight Gaussians, radius 2, `sigma = 0.12`, exact teacher score. It shows energy distance and on-mode fraction improving. Use it as a validation inset, not as a replacement for the persistent two-island toy.

## Three most important equations

**1. DMD update and critic endpoint.**

\[
x_t=\alpha_t x_0^s+\sigma_t\epsilon,
\qquad
d=s_{\mathrm{critic}}(x_t,t,c)-s_{\mathrm{teacher}}(x_t,t,c),
\]

\[
x_0^c
=
\frac{x_t+\sigma_t^2 s_{\mathrm{critic}}(x_t,t,c)}{\alpha_t}.
\]

`x_0^s = G_theta(z,c)` is the student endpoint; `d` is the DMD update signal (up to scalar timestep weights); `x_0^c` is the critic's one-step denoised endpoint from the same critic forward pass.

**2. Residual and projection.**

\[
r=x_0^c-x_0^s,
\qquad
P_r=\frac{rr^{\mathsf{T}}}{\|r\|^2},
\qquad
P_r^{\perp}=I-P_r,
\]

\[
d_\perp
=
P_r^{\perp}d
=
d-\frac{\langle d,r\rangle}{\|r\|^2}r.
\]

If `r = 0`, leave the update unchanged. Use `d_perp` in place of `d`. The residual is the observable; the projection removes its direction from the update.

**3. Error-estimate property and bound.**

At a fixed query `q = (x_t,t,c)`, let `c* = E[S|Q=q]` be the population-optimal critic endpoint and `e = x_0^c - c*` the critic error. The residual is `R = x_0^c - S = e - xi`, with `E[xi|q]=0`, so `E[R|q]=e`. The fraction of critic-error energy removed along `R` satisfies

\[
\gamma_e(R)
=
\frac{(e^{\mathsf{T}}R)^2}{\|e\|^2\|R\|^2},
\qquad
\mathbb{E}[\gamma_e(R)\mid q]
\ge
\frac{\|e\|^2}{\|e\|^2+\operatorname{tr}\Sigma(q)},
\]

where `Sigma(q)=Cov(S|Q=q)`. The guarantee is assumption-based: high-dimensional concentration and weak alignment. It is not a universal “error is gone” claim.

## Key numbers

**Wan2.1-T2V-1.3B, 4 NFE, 944 AnyFlow-augmented VBench prompts, 480p, five seeds per prompt.** VBench percentages.

| Method | NFE | Total | Quality | Dynamic | Semantic |
|---|---:|---:|---:|---:|---:|
| Wan2.1 teacher (50×2) | 100 | 83.06 | 85.02 | 68.61 | 75.23 |
| DMD† | 4 | 82.70 | 85.06 | 86.39 | 73.24 |
| DMD2† | 4 | 83.44 | 85.84 | 76.67 | 73.84 |
| PDMD | 4 | **83.73** | **85.89** | **89.72** | 75.09 |

**MiniMax-H3-33B joint video–audio, 4 NFE, 387 VideoGen-Eval prompts, 544p, mixed aspect ratios, seed 42.** Audio metrics: PQ, CE, CU, IS, IB, DeSync (lower better for DeSync).

| Method | NFE | Video total | Video quality | Video dynamic | Video semantic | PQ | CE | CU | IS | IB | DeSync ↓ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| MiniMax-H3 teacher | 50 | 82.41 | 82.22 | 66.67 | 83.20 | 6.567 | 4.188 | 6.213 | 5.15 | 0.229 | 0.797 |
| DMD† | 4 | 82.76 | 82.68 | 61.76 | 83.05 | 6.381 | 3.801 | 5.931 | 4.79 | 0.176 | 0.905 |
| DMD2† | 4 | 82.27 | 82.51 | 59.95 | 81.34 | 6.305 | 3.434 | 5.871 | 4.06 | 0.153 | 0.921 |
| PDMD | 4 | **83.17** | **83.25** | **71.83** | 82.86 | **6.530** | **4.062** | **6.180** | **4.98** | **0.195** | **0.802** |

The automatic video total beats the 50-step teacher (83.17 vs 82.41), but the human study does not: the 50-step teacher is still preferred by 37.0 percentage points overall and 35.4 points on visual quality. Show both.

**2-D evidence.** Ring of eight Gaussians, radius 2, `sigma_mode=0.12`, exact teacher score, 3-layer MLP width 128, batch 1024, 4000 iterations.

| Metric | PDMD | DMD |
|---|---:|---:|
| Energy distance ↓ | **0.0080** | 0.0273 |
| On-mode fraction ↑ | **0.903** | 0.838 |

Two-mode lagging critic: at student lr `2e-3`, DMD collapses in **14/20** seeds, PDMD in **3/20**; at `1e-3`, DMD **19/20**, PDMD **12/20**. PDMD often starts collapsed but recovers; DMD stays locked. The projection reduces mean squared error to the ideal update by 28% in the `sigma in [0.15,1.1]` band, versus 16% for a random direction.

**Ablation:** PDMD removes a median 12% of the update norm and stays stable; the random projection removes almost none and behaves like DMD; the residual-parallel variant keeps only 11% and degrades fastest. A 1.25× larger student step remains stable through 5,000 iterations and ends at 83.18 total. With one critic update per student update, PDMD scores 82.90 vs DMD 82.37.

## Caveats

- **Not accepted at ICLR 2027.** It is a submission under review. Never label it “ICLR 2027 paper.”
- **Single-step remains weak.** The paper explicitly shows 1-NFE quality is limited; the released checkpoints are 4-NFE and 2-NFE. The 2-NFE model still has painterly texture, over-saturation, and degraded audio.
- **Does not beat the 50-step H3 teacher in human preference.** The automatic total is higher, but the teacher is preferred by 37 points. Do not claim “better than the teacher” without that split.
- **Theory is assumption-based.** High-dimensional concentration and weak alignment are required. In 2-D, a rank-one projection removes 42% of the update norm; some signal loss is unavoidable.
- **The residual can be dominated by student variation.** The paper's controls support its choice, but the projection is not guaranteed to help every critic/student configuration.
- **Wan2.1 code is not in the released repo.** The repo targets MiniMax-H3; no Wan2.1 code or checkpoint is listed as of 2026-12-02. The paper says it will release the Wan2.1 student weights; that is a future claim.
- **Baselines are partly reimplemented.** `†` rows are the authors' best reimplemented checkpoints, not necessarily the original papers' official numbers.
- **4 NFE, not 1.** Do not present PDMD as one-step.

## Do not claim

- Do not say PDMD is accepted at ICLR 2027.
- Do not say it beats the 50-step H3 teacher; the human study says the opposite.
- Do not say the projection removes only error; it also removes a median 12% of the update norm, and 42% in the 2-D experiment.
- Do not generalize the 2-D collapse counts to video or to all seeds.
- Do not claim one-step PDMD quality.
- Do not say the Wan2.1 result is reproducible from the released repo.

## Relationship

PDMD inherits DMD's score-difference update and DMD2's practical critic training. It fixes critic-error accumulation in few-step video DMD and is orthogonal to Phased DMD's SNR-phase capacity: Phased adds experts; PDMD cleans the update at a given capacity. It leaves single-step quality, text-to-video data scaling, and broader-domain validation open. Unlike MeanFlow, it still requires a teacher and a critic.

---

## Production

**Status:** episode implemented; awaiting registration in the project Root and a render. The episode code touches only the files listed below; it does not edit Root, the shared kit or shell, packages, or sibling episodes. No render was run.

**Composition target:** 1920×1080, 30 fps, 4500 frames, 150.000 s. Light Ink & Paper system, `INK.red` accent, Instrument Serif for Latin display. The paper is labelled **ICLR 2027 submission, under review, not accepted** on the title, evidence and citation screens.

### Owned files

- `src/episodes/special-topics/distillation-to-few-step/pdmd/index.tsx`
  - exports `episodeMeta` and `Episode`;
  - nine `Sequence`s cover frames 0–4500 with no gaps;
  - meta id `pdmd`, number `D-04`, code `PDMD`, duration 150, accent `INK.red`.
- `src/episodes/special-topics/distillation-to-few-step/pdmd/scenes.tsx`
  - the nine chapters, all local components.
- `src/episodes/special-topics/distillation-to-few-step/pdmd/visuals.tsx`
  - schematic video checkpoints, two-island mode maps, score compass, endpoint-residual geometry.
- `special-topics/distillation-to-few-step/pdmd/script.md`
  - beat-by-beat Chinese narration, screen copy, number list and source caveats.
- No `public/episodes/pdmd/` assets are needed; every visual is drawn locally with SVG/CSS.

### Chapter timing

The title scene starts on the series music's first drop at 10.124 s; the evidence scene starts on its second drop at 105.349 s. Metadata starts are exact seconds. Scene boundaries are the first whole frame at or after each cut; the HUD uses the exact metadata seconds.

| Chapter | Start (s) | Frame | Sequence end | Must show |
|---|---:|---:|---:|---|
| 01 Cold open | 0 | 0 | 304 | schematic video drift, critic lag, no paper title |
| 02 Title | 10.124 | 304 | 690 | `PDMD`, thesis, under-review stamp |
| 03 Toy | 23 | 690 | 1290 | same two islands, endpoint residual, split update, stable frames, both modes |
| 04 Why | 43 | 1290 | 1800 | critic error in DMD update, video accumulation, prior vs this paper |
| 05 Method I | 60 | 1800 | 2610 | endpoint, residual estimate, perpendicular projection |
| 06 Method II | 87 | 2610 | 3161 | one-line pseudocode, frozen/trainable, no new object, 4-NFE inference |
| 07 Evidence | 105.349 | 3161 | 3840 | Wan/H3 numbers, six audio metrics, human-preference caveat |
| 08 Synthesis | 128 | 3840 | 4356 | update not sampler, both modes restored, D-05 handoff |
| 09 Citation | 145.2 | 4356 | 4500 | exact citation, links, disclaimer |

`105.349 × 30 = 3160.47`; frame 3161 is the first whole frame at or after the second drop, so the meta time is exact and the HUD/chapter boundary stay aligned. Title uses frame 304 (`10.133 s`) for the same reason; the metadata keeps `10.124`.

### Toy flow

1. Shared universe: warm paper, two green islands, orange student cloud, grey prior, probe `P` at the origin, dashed Y path, noise→data ribbon.
2. New layer: a selected query has orange student endpoint `S` and red critic endpoint `C`; `r = C − S` is drawn red. The DMD update `d` is split into a parallel red component (removed) and a perpendicular green component (kept).
3. Schematic checkpoint strip: oversaturation and speckle accumulate with DMD; after the projected update the same checkpoints are stable.
4. Mode maps: DMD locks to one island; PDMD starts collapsed and transports half the mass back. Counts `14/20 → 3/20` are the paper's 2-D lagging-critic test at student lr `2e-3`, not video seeds.
5. Synthesis returns to the full two-island view with both modes occupied and a shorter residual arrow. The D-05 handoff teases removing teacher and critic.

### Equations on screen

- `x_t = \alpha_t x_0^s + \sigma_t \epsilon`
- `x_0^s = G_\theta(z,c)`
- `d = s_{\mathrm{critic}}(x_t,t,c) - s_{\mathrm{teacher}}(x_t,t,c)`
- `x_0^c = (x_t + \sigma_t^2 s_{\mathrm{critic}})/\alpha_t`
- `r = x_0^c - x_0^s`
- `d_\perp = P_r^\perp d = d - \frac{\langle d,r\rangle}{\|r\|^2} r`
- `P_r^\perp = I - rr^{\mathsf T}/\|r\|^2` (mono label)
- `c^*(q) = \mathbb E[S\mid q]`, `e = x_0^c - c^*`, `R = x_0^c - S = e - \xi`, `\mathbb E[\xi\mid q]=0`, `\mathbb E[R\mid q]=e`
- `r=0` leaves `d` unchanged.

Caveat on screen: the residual estimates the critic error; it is not an exact error measurement. Projection removes a median **12%** of the video update norm and **42%** in the paper's 2-D setting; it can remove useful signal when student variance dominates.

### Evidence on screen

- Wan2.1-T2V-1.3B, 4 NFE, 944 AnyFlow-augmented VBench prompts, 480p, five seeds: **83.73** VBench total, +1.03 over matched DMD† 82.70; 50×2-step teacher 83.06 (100 NFE).
- MiniMax-H3-33B, 4 NFE, 387 VideoGen-Eval prompts, 544p, seed 42: **83.17** video total, +0.41 over matched DMD† 82.76; 50-step teacher 82.41.
- Audio: PQ 6.530, CE 4.062, CU 6.180, IS 4.98, IB 0.195, DeSync 0.802 ↓. The “6/6 best” claim is explicitly limited to 4-NFE methods; the 50-step teacher is a different sampling budget.
- Human study: the 50-step H3 teacher is still preferred by **37.0 pp** overall and **35.4 pp** on visual quality. The episode says “not a clean win”; automatic total and human preference are both shown.
- 2-D lagging critic: collapse **14/20 → 3/20** at 20 seeds and student lr `2e-3`.
- Separate 2-D ring-of-eight validation (`sigma_mode=0.12`, exact teacher score): energy **0.0273 → 0.0080**, on-mode **0.838 → 0.903**. These are not the same experiment as the collapse counts; the episode labels them separately.
- Limitations: 4 NFE, not 1. 1-NFE quality remains limited; 2-NFE still shows painterly texture, over-saturation and degraded audio. Wan2.1 code is not in the released repo as of 2026-12-02. DMD† rows are author-reimplemented baselines.

### Production checks

- `npx tsc --noEmit` passes for the project as of this episode's completion.
- Every chapter has a visible headline or object at its first frame; no intentional empty frames.
- All schematics carry `SCHEMATIC` or a caption; the citation screen carries `schematic diagrams; not paper figures`.
- No audio files are imported by this episode; the shared `InkShell` supplies the series music and ink SFX.


## 成片

- 文件：`out/special-topics/distillation-to-few-step/pdmd/pdmd-1080p.mp4`
- 规格：1920×1080 / 30fps / 150.000s / 4500 帧 / H.264 / AAC 320kbps
- 响度：−14.0 LUFS integrated；True Peak −4.07 dBTP
- 视觉系统：Ink & Paper；共享 `InkShell`、双岛纸面 toy universe、KaTeX 公式
