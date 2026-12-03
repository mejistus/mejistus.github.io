# D-06: Decoupled MeanFlow

## Metadata

- **Exact title:** Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling
- **Authors:** Kyungmin Lee, Sihyun Yu, Jinwoo Shin
- **Affiliation:** KAIST
- **Venue/status:** ICLR 2026 Poster
- **Date:** arXiv v1 2025-10-28
- **arXiv:** https://arxiv.org/abs/2510.24474
- **HTML:** https://arxiv.org/html/2510.24474
- **OpenReview:** https://openreview.net/forum?id=P4VsQexEPe
- **Code:** https://github.com/kyungmnlee/dmf
- **Weights:** https://huggingface.co/kyungmnlee/DMF
- **Source of numbers:** arXiv v1 HTML, Tables 1–5 and Appendix E/G.

**Terms used here:** NFE = network forward evaluations; FID = Fréchet Inception Distance; IS = Inception Score; FD-DINOv2 = Fréchet distance in DINOv2 feature space; FM = flow matching; MF = MeanFlow; MG = model guidance.

## Thesis

Decoupled MeanFlow turns a pretrained flow model into a flow map without changing its architecture. It splits the diffusion transformer into an encoder conditioned only on the current time `t` and a decoder conditioned only on the destination time `r`, reuses the existing timestep embedding and weights, and fine-tunes the result with the MeanFlow objective plus flow-matching warm-up. The encoder supplies a representation of the current noisy state; the decoder answers where the particle should land. The same converted model can be sampled at 1, 2, or 4 steps. On ImageNet-256 and 512, the strongest DMF-XL/2+ models reach 1-NFE FID 2.16 and 2.12, and 4-NFE FID 1.51 and 1.68, using a strong REPA-pretrained flow model and model guidance. The gains are real but conditional: the plain DMF-XL/2 at 240 epochs is 2.83, one-step samples still show artifacts, and the paper tests only ImageNet.

## Toy example

Reuse the two-island cloud and the curved probe path, but show the network as two gates.

- Encoder `f(x_t,t)`: sees the current noisy particle and time `t`; outputs a hidden “where am I?” representation.
- Decoder `g(h,r)`: receives that representation plus destination time `r`; outputs the average velocity.
- Change `r`: the same encoder representation produces different average arrows. The decoder is the part that needs the destination.
- A staircase shows 1, 2, and 4 steps with the same converted model. One step is slightly rough; four steps approach the original flow model.

Show, in order:

1. A pretrained flow model is a black box `(x_t,t) -> tangent`; it is not a flow map yet.
2. Split the box: encoder `f(x_t,t)`, decoder `g(h,r)`; the decoder gets the destination.
3. The same weights produce average velocities for different `r`. Reuse the timestep embedding; add no new network.
4. The 1/2/4-step staircase shows the trade-off. The model supports multiple NFE without training a separate model per step count.

This is a schematic. The paper's architecture is a DiT split at a chosen depth (best 18 of 24 encoder layers for L/2 in the ablation), not a two-gate cartoon. Label it accordingly.

## Three most important equations

**1. Flow map and MeanFlow loss.**

\[
x_r=x_t+(r-t)u_\theta(x_t,t,r),
\]

\[
\mathcal{L}_{\mathrm{MF}}(\theta)
=
\mathbb{E}_{x_t,r}
\left[
\left\|
u_\theta(x_t,t,r)
-
v(x_t,t)
-
(r-t)\frac{d}{dt}u_\theta(x_t,t,r)
\right\|_2^2
\right].
\]

`v` is the instantaneous velocity; `u_theta` is the flow map; `t` is the current time; `r` is the destination time. The convention is `t=1` noise, `r=0` data, so `r-t` is negative when moving toward data.

**2. Decoupled architecture.**

\[
u_\theta(x_t,t,r)
=
g_\theta\!\left(f_\theta(x_t,t),r\right).
\]

`f_theta` is the encoder: first `d` of `ell` transformer blocks, conditioned on `t` only. `g_theta` is the decoder: remaining blocks, conditioned on `r` only. The same timestep embedding is reused; no new parameters are introduced.

**3. Adaptive weighted Cauchy loss.**

\[
\mathcal{L}_{\mathrm{DMF}}(\theta)
=
\mathbb{E}_{x_t,r}
\left[
\log\!\left(
e^{-\phi(t,r)}
\left\|
u_\theta(x_t,t,r)
-
v^{\mathrm{tgt}}(x_t,t)
-
(r-t)\frac{d}{dt}u_\theta
\right\|_2^2
+
1
\right)
+
\frac{\phi(t,r)}{2}
\right].
\]

`phi(t,r)` is a learned log-variance-like weighting function; `v^tgt` is the model-guidance target. The same Cauchy form is used for the flow-matching loss.

## Key numbers

**Ablation, L/2 fine-tuned from SiT-L/2 (400K iterations), 1-step / 2-step.** DMF depth is encoder layers out of 24; MG = model guidance; REPA = representation alignment during flow-model pretraining.

| Model | Depth | MG | REPA | 1-step FID ↓ | 2-step FID ↓ |
|---|---:|---|---|---:|---:|
| MF-L/2 | – | yes | no | 5.27 | 4.09 |
| DMF-L/2 | 18 | yes | no | **4.53** | **3.58** |
| MF-L/2 | – | yes | yes | 3.65 | 2.63 |
| DMF-L/2 | 18 | yes | yes | **3.10** | **2.51** |

The best depth is 18 encoder layers (6 decoder blocks); 16 and 20 are comparable.

**ImageNet-256×256, final models.**

| Model | Epochs | NFE | Params | FID ↓ |
|---|---:|---:|---:|---:|
| DMF-XL/2 | 200 | 1 | 675M | 3.02 |
| DMF-XL/2 | 240 | 1 | 675M | 2.83 |
| DMF-XL/2 | 240 | 2 | 675M | 2.56 |
| DMF-XL/2+ | – | 1 | 675M | **2.16** |
| DMF-XL/2+ | – | 2 | 675M | **1.64** |
| DMF-XL/2+ | – | 4 | 675M | **1.51** |
| MeanFlow-XL/2+ | 240 | 2 | 676M | 2.20 |
| SiT-XL/2+REPA | 400K iters | 434 | 675M | 1.37 |

Note on a prose/table inconsistency: the text says “DMF-XL/2 achieves 1-step FID=3.10,” but Table 2 reports 2.83 for DMF-XL/2 at 240 epochs. Use 2.83 from the table, or omit the number. The 2.16 result is DMF-XL/2+, not the base DMF-XL/2.

**ImageNet-512×512.**

| Model | NFE | FID ↓ |
|---|---:|---:|
| sCD-XXL | 1 | 2.28 |
| sCD-XXL | 2 | 1.88 |
| AYF-S | 4 | 1.70 |
| DMF-XL/2+ | 1 | **2.12** |
| DMF-XL/2+ | 2 | **1.75** |
| DMF-XL/2+ | 4 | **1.68** |
| SiT-XL/2+REPA | 460 | 1.37 |

- **1-NFE 2.16 / 2.12** requires a strong REPA-pretrained SiT, model guidance, and a long fine-tune. It is not a from-scratch 1-NFE result.
- **4-NFE 1.51** is close to, but worse than, SiT-XL/2+REPA's 1.37 at 434 NFE. The paper claims over 100× fewer NFE; 434/4 ≈ 108.5. This is an NFE reduction, not a measured wall-clock speedup.
- **512×512** uses QK normalization with RMSNorm to stabilize fine-tuning; it is a separate model, not the 256×256 checkpoint at a different resolution.
- **Time proposal:** changing `(mu_1,mu_2)` from `(-0.4,-0.4)` to `(0.4,-1.2)` improves 1-step FID from 20.3 to 19.3 in the ablation (Table 5).
- **Sampler trade-off:** Euler has better FID; restart has better IS and FD-DINOv2. Report the sampler with the number.

## Caveats

- **Visual artifacts at 1 step.** The paper explicitly reports frequent artifacts in 1-step samples, attributed partly to the VAE latent space and ImageNet.
- **Only ImageNet.** No text-to-image or video validation.
- **The 2.16/2.12 headlines are not vanilla DMF.** They use REPA initialization, model guidance, long training, and for 512×512 QK normalization. The plain DMF-XL/2 at 240 epochs is 2.83.
- **The 100× claim is NFE, not latency.** Do not say “100× faster on the same GPU” without a measured benchmark.
- **The prose/table discrepancy at 3.10 vs 2.83.** Use the table or avoid the number.
- **The 512 model is separate.** Do not transfer 256 training settings to 512 without the QK-normalization caveat.
- **Restart sampler is stochastic.** It improves diversity metrics but can worsen FID.
- **The model is still a flow map, not a one-step generator with no trade-offs.** One step is rougher than four.

## Do not claim

- Do not call DMF “distillation.” It uses a pretrained flow model as initialization and flow-matching warm-up, not a teacher score.
- Do not quote 2.16/2.12 as from-scratch results.
- Do not quote 1.51 as a wall-clock 100× speedup; it is 4 NFE versus 434 NFE.
- Do not quote 3.10 without noting the table says 2.83.
- Do not say it works on text-to-image or video; it does not test those.
- Do not hide the 1-step visual artifacts.

## Relationship

Decoupled MeanFlow inherits MeanFlow's average-velocity objective, the SiT/DiT backbone, and REPA's representation-alignment pretraining. It fixes the architecture incompatibility of flow maps with pretrained flow models, without removing the MeanFlow objective. It leaves text-to-image/video scaling, 1-step artifacts, and post-training/inference-time scaling open. Unlike DMD, it needs no teacher; unlike MeanFlow from scratch, it starts from a strong pretrained flow model.

## Production (D-06)

**Status:** the episode source and documentation are complete. The composition has not been rendered; this pass produced source only. The series root still needs to register the composition.

**Terms in this section:** DMF means Decoupled MeanFlow, not DMD. NFE means network forward evaluations. REPA is the representation-alignment pretraining used by the strongest base SiT models in the paper.

### File map

- Episode: `src/episodes/special-topics/distillation-to-few-step/decoupled-meanflow/index.tsx`
- Scenes: `src/episodes/special-topics/distillation-to-few-step/decoupled-meanflow/scenes.tsx`
- Reusable local visuals: `src/episodes/special-topics/distillation-to-few-step/decoupled-meanflow/visuals.tsx`
- Script: `special-topics/distillation-to-few-step/decoupled-meanflow/script.md`
- Public assets: none added; the episode reuses the existing paper/font/sfx assets through `InkShell`.

`episodeMeta` exports `id: decoupled-meanflow`, `number: D-06`, `code: DECOUPLED MEANFLOW`, `title: DECOUPLED MEANFLOW`, `titleCn: 流模型本来就是流映射`, `duration: 150`, accent `INK.green`, and the nine exact chapter timestamps.

### Chapter map

The requested seconds are kept exactly in `episodeMeta`. `Sequence` boundaries use the first displayable 30 fps frame at or after each timestamp, so HUD and local scenes share the same threshold.

| # | Start | Frame | Sequence | Beat |
|---|---:|---:|---|---|
| 01 | 0.000 | 0 | ColdOpen | A flow model only gives a tangent; one Euler jump misses the island. |
| 02 | 10.124 | 304 | TitleCard | Title, thesis, and the open question. |
| 03 | 23.000 | 690 | ToyChapter | Two gates on the same two-island paper; one `h`, different target times `r`; 1/2/4-step ladder. |
| 04 | 43.000 | 1290 | Motivation | MeanFlow needs both times in every block; DMF cuts and re-routes the existing DiT. |
| 05 | 60.000 | 1800 | MethodOne | Flow map, MeanFlow objective, decoupled architecture, adaptive weighting. |
| 06 | 87.000 | 2610 | MethodTwo | Convert / warm-up / split / FM+MF fine-tune / deploy; frozen vs trained; data; guidance and time proposal. |
| 07 | 105.349 | 3161 | Evidence | Exact ImageNet FID numbers and their conditions; NFE is not latency. |
| 08 | 128.000 | 3840 | Synthesis | Distribution distillation meets direct flow-map conversion; series close. |
| 09 | 145.200 | 4356 | EndCard | Exact paper, authors, venue, arXiv, official code/weights, scope, schematic disclaimer. |

Durations: `304 + 386 + 600 + 510 + 810 + 551 + 679 + 516 + 144 = 4500` frames. No gaps or overlaps; the nine sequences cover `[0, 4500]`.

### Visual layer

The shared two-island universe is preserved: green target islands at `A(-2,0)` and `B(+2,0)`, gray prior at the origin, blue graph paper, and probe `P` on the same curved Y path. The one new layer is the **encoder/decoder split**:

- encoder `fθ(x_t,t)` sees the current noisy particle and current time only;
- decoder `gθ(h,r)` sees the same hidden representation and the **subsequent target time** only;
- the timestep embedding is shared, and the drawing is explicitly labelled as a split of one DiT, not two networks;
- the 1/2/4-step comparison reuses one common start and one common endpoint. It is a step-count schematic, not a claim that every trajectory follows the same points.

All diagrams are labelled `SCHEMATIC`; no paper figures or model outputs are used.

### Equations shown and spoken

Flow model, flow map, MeanFlow target, and the decoupled architecture use the fact-sheet forms:

```tex
\frac{d}{dt}x_t=v_\theta(x_t,t),\qquad
x_r=x_t+\int_t^r v_\theta(x_\tau,\tau)\,d\tau
```

```tex
x_r=x_t+(r-t)\,u_\theta(x_t,t,r)
```

```tex
\mathcal{L}_{\mathrm{MF}}(\theta)
=\mathbb{E}_{x_t,r}\left[
\left\|u_\theta(x_t,t,r)-v(x_t,t)
-(r-t)\frac{d}{dt}u_\theta(x_t,t,r)\right\|_2^2\right]
```

```tex
u_\theta(x_t,t,r)=g_\theta\!\left(f_\theta(x_t,t),r\right)
```

The adaptation uses the adaptive weighted Cauchy form with learned `φ(t,r)` and `e = uθ − v − (r−t)duθ/dt`; the on-screen formula is a secondary note, not the main derivation. `d/dt` is obtained by JVP, and the target is stop-gradient.

### Evidence and conditions

All numbers are paper-reported, ImageNet FID-50K, DMF-XL/2+ unless noted:

- 1 NFE: **2.16** at 256², **2.12** at 512².
- 2 NFE: 1.64 at 256², 1.75 at 512².
- 4 NFE: **1.51** at 256², **1.68** at 512².
- Plain DMF-XL/2, 240 epochs, 1 NFE, 256²: **2.83**.
- SiT-XL/2+REPA reference: **1.37** at 434 NFE (256²) / 460 NFE (512²).
- The paper's **>100×** claim is fewer NFE (434 / 4 ≈ 108.5), not a measured wall-clock speedup.
- The 256² and 512² checkpoints are separate; 512² uses QK normalization with RMSNorm.

The evidence scene puts the conditions next to the headline: strong REPA-pretrained SiT initialization, model guidance, long fine-tuning, and fine-tuning compute. It does not call 2.16 a from-scratch result. It also states the negative result that 4-NFE 1.51 is still above the 1.37 reference and that one-step samples have reported visual artifacts.

### Teaching and caveat checks

- Cold open has no paper title or abstract language.
- Toy appears before the first equation and returns in Method I and Evidence.
- Motivation distinguishes MeanFlow's both-times-every-block design from DMF's split.
- Implementation shows stages, reused weights, trained modules, data, separate FM/MF sampling, class dropout, model guidance, time proposal, and the decoder-only ablation.
- One limitation and negative result are explicit.
- Visible naming note: `DECOUPLED MEANFLOW ≠ DMD / NO ONLINE CRITIC`.
- Closing line: distribution distillation vs direct flow-map conversion. DMF inherits the base model's strengths and weaknesses; text-to-image/video, one-step artifacts, and post-training are left open.
- End card repeats the exact title, all three authors, ICLR 2026 Poster, arXiv ID, official code and weights, `ImageNet only`, and the NFE-not-latency caveat.

### Static render checks completed

- `npx tsc --noEmit` filtered to this episode: clean.
- Chapter frames recomputed and durations sum to 4500.
- All nine scene components are mounted through contiguous `Sequence`s; no intentional blank frame at a boundary.
- HUD uses the same chapter array as the sequences.
- No audio import, no shared kit/root edit, no render, no install, no inference.

Next steps: register the composition in `Root.tsx`, render stills for visual QA, then render serially with the series command.


## 成片

- 文件：`out/special-topics/distillation-to-few-step/decoupled-meanflow/decoupled-meanflow-1080p.mp4`
- 规格：1920×1080 / 30fps / 150.000s / 4500 帧 / H.264 / AAC 320kbps
- 响度：−14.0 LUFS integrated；True Peak −4.07 dBTP
- 视觉系统：Ink & Paper；共享 `InkShell`、双岛纸面 toy universe、KaTeX 公式
