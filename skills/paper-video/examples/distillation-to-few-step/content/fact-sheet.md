# Fact Sheet: Distillation to Few-Step

**Research status:** `research-complete`  
**Verification date:** 2026-12-02  
**Scope:** six papers, full-paper extraction, official sources first.  
**Use:** source of truth for the six 150-second episodes. All diagrams and toy examples are explanatory schematics, not paper figures.

## 0. Read this before comparing numbers

1. **Paper-reported only.** No benchmark in this sheet was independently reproduced. FID, VBench, and user-study numbers are transcribed from the papers or official project pages.
2. **FID is not one metric.** FID (Fréchet Inception Distance, lower is better) changes with dataset, resolution, teacher, guidance, sampler, and evaluation code. Numbers in different rows are not automatically comparable.
3. **NFE is not latency.** NFE (number of network function evaluations) counts forward passes; “1 NFE” means one network evaluation. Wall-clock speed also depends on model size, hardware, batch size, and precision. The papers usually report NFE, not a controlled latency benchmark.
4. **Time conventions differ across papers.** This causes more production errors than any other ambiguity:
   - DMD: diffusion timestep increases with noise; its base model uses `T = 1000`.
   - Decoupled DMD: explicitly defines `t = 0` as pure noise and `t = 1` as clean data.
   - Phased DMD: uses `t = 1` for the noisy end and `t = 0` for clean data; `0 = t_N < ... < t_0 = 1`.
   - MeanFlow / Decoupled MeanFlow: `t = 1` is noise, `t = 0` is data.
   - PDMD: uses the paper's own `alpha_t`, `sigma_t` and noise-level sampler; do not reuse Decoupled DMD's arrow direction for PDMD without checking.
   For the videos, use a **series-level “cleanliness ribbon”** (left = noise, right = data) that is independent of each paper's symbol `t`, and print the paper's convention as a small mono label.
5. **“Distillation” is not one thing.** DMD, Decoupled DMD, Phased DMD, and PDMD train against a frozen teacher. MeanFlow does not. Decoupled MeanFlow starts from a pretrained flow model but uses no teacher or distillation loss; it is a flow-map conversion with flow-matching warm-up.

## 1. Metadata at a glance

| Short name | Exact title | Authors | Venue / status | Date | Links |
|---|---|---|---|---|---|
| DMD | One-step Diffusion with Distribution Matching Distillation | Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman, Taesung Park | CVPR 2024, pp. 6613–6623 | arXiv v1 2023-11-30; v4 2024-10-04 | [arXiv](https://arxiv.org/abs/2311.18828) · [HTML](https://arxiv.org/html/2311.18828) · [project](https://tianweiy.github.io/dmd/) · [CVPR](https://openaccess.thecvf.com/content/CVPR2024/html/Yin_One-step_Diffusion_with_Distribution_Matching_Distillation_CVPR_2024_paper.html) |
| Decoupled DMD | Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield | Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin, Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi (arXiv v1 order) | ICLR 2026 Poster | arXiv v1 2025-11-27 | [arXiv](https://arxiv.org/abs/2511.22677) · [HTML](https://arxiv.org/html/2511.22677) · [OpenReview](https://openreview.net/forum?id=jBztvOiCKE) · [Z-Image repo](https://github.com/Tongyi-MAI/Z-Image) |
| Phased DMD | Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals | Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang | CVPR 2026, pp. 41667–41676 | arXiv v1 2025-10-31; v3 2026-03-25 | [arXiv](https://arxiv.org/abs/2510.27684) · [HTML](https://arxiv.org/html/2510.27684) · [project](https://x-niper.github.io/projects/Phased-DMD/) · [CVPR](https://openaccess.thecvf.com/content/CVPR2026/html/Fan_Phased_DMD_Few-step_Distribution_Matching_Distillation_via_Score_Matching_within_CVPR_2026_paper.html) |
| PDMD | PDMD: Projected Distribution Matching Distillation for Video Diffusion Models | Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang, Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian | arXiv preprint; ICLR 2027 submission, under review. **Not accepted.** | arXiv v1 2026-09-28 | [arXiv](https://arxiv.org/abs/2609.35768) · [HTML](https://arxiv.org/html/2609.35768) · [project](https://pdmd2026.github.io/) · [code](https://github.com/ZeamoxWang/pdmd) |
| MeanFlow | Mean Flows for One-step Generative Modeling | Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He | NeurIPS 2025 oral | arXiv v1 2025-05-19 | [arXiv](https://arxiv.org/abs/2505.13447) · [HTML](https://arxiv.org/html/2505.13447) · [OpenReview](https://openreview.net/forum?id=uWj4s7rMnR) |
| Decoupled MeanFlow | Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling | Kyungmin Lee, Sihyun Yu, Jinwoo Shin | ICLR 2026 Poster | arXiv v1 2025-10-28 | [arXiv](https://arxiv.org/abs/2510.24474) · [HTML](https://arxiv.org/html/2510.24474) · [OpenReview](https://openreview.net/forum?id=P4VsQexEPe) · [code](https://github.com/kyungmnlee/dmf) |

Author-order note for Decoupled DMD: the arXiv v1 lists Hongsheng Li before Steven Hoi. The OpenReview camera-ready record lists Steven Hoi before Hongsheng Li. Use the arXiv order for a citation card labelled arXiv v1; do not mix the two orders.

## 2. Naming disambiguation

### 2.1 Decoupled DMD is not DMD2

DMD2 is a different paper:

- **Title:** Improved Distribution Matching Distillation for Fast Image Synthesis
- **Authors:** Tianwei Yin, Michaël Gharbi, Taesung Park, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman
- **arXiv:** [2405.14867](https://arxiv.org/abs/2405.14867), 23 May 2024
- **Venue:** NeurIPS 2024
- **Project:** https://tianweiy.github.io/dmd2/
- **What it changes:** removes DMD's regression loss, adds a two-time-scale update rule and a GAN loss, and modifies training for multi-step sampling.

Decoupled DMD is:

- By Dongyang Liu et al., Tongyi Lab / Alibaba and CUHK
- arXiv:2511.22677, ICLR 2026 Poster
- An analysis of the CFG term in practical DMD and a re-noising-schedule modification
- Evaluated on SDXL by **adopting DMD2's training configuration, including its GAN loss**, then changing only the re-noising schedule

Therefore:

- Do not call Decoupled DMD “DMD2.”
- Do not use DMD2's 1.28 ImageNet-64 FID or 8.35 COCO FID as a Decoupled DMD number.
- Do not say Decoupled DMD “improves DMD2” in general. It improves one schedule inside a DMD2-style 4-step SDXL recipe on the reported metrics.

### 2.2 Decoupled MeanFlow is not a DMD method

Decoupled MeanFlow is built on MeanFlow and a pretrained flow model. It uses no teacher score and no distribution-matching distillation. The word “decoupled” in both papers refers to different things:

- Decoupled DMD: decouples the CFG-Augmentation schedule from the Distribution-Matching schedule.
- Decoupled MeanFlow: decouples the encoder's timestep conditioning from the decoder's timestep conditioning.

### 2.3 Phased DMD is not progressive distillation

Progressive distillation halves the number of sampling steps in successive student models. Phased DMD partitions the **SNR range** into subintervals and trains an expert for each subinterval. Its phases are not “half the steps each time.”

## 3. Common notation used in this sheet

- `x_0` or `x`: clean data / generated endpoint. `z` or `epsilon`: Gaussian noise.
- `G_theta`: generator / student. `T` with a hat or subscript: frozen teacher score model. `F_phi` or critic: online model trained on student samples.
- `p_real`: target data or teacher distribution. `p_fake`: student distribution.
- `s(x) = nabla_x log p(x)`: score.
- `alpha_t`, `sigma_t`: diffusion signal/noise coefficients. The exact direction of `t` changes by paper; see Section 0, item 4.
- `NFE`: number of network function evaluations at inference. A CFG evaluation counts twice if conditional and unconditional passes are separate.

**Terms a production reader may not know.**

- **CFG:** classifier-free guidance. It combines conditional and unconditional model predictions, usually to strengthen prompt alignment.
- **Score:** the gradient of the log probability density, `nabla_x log p(x)`. It points toward higher-density regions.
- **Fake model / critic:** a model trained online on the student's own outputs to estimate the student's score. DMD calls it the fake model; PDMD calls it the critic.
- **LPIPS:** a perceptual distance between two images, used by DMD for its regression anchor.
- **SNR:** signal-to-noise ratio. In Phased DMD, high SNR means a cleaner, more detailed part of the trajectory; low SNR means a noisier, more structural part.
- **JVP:** Jacobian-vector product. It evaluates how a network's output changes when its inputs move along a given tangent, without materializing the full Jacobian.
- **DiT:** diffusion transformer, the image backbone used by MeanFlow and Decoupled MeanFlow.
- **VAE:** variational autoencoder. The ImageNet models run diffusion in a compressed VAE latent space, not raw pixels.
- **LoRA:** low-rank adaptation, a small set of trainable parameters attached to a frozen model.
- **MoE:** mixture of experts. Phased DMD trains a separate generator expert for each SNR subinterval.
- **SGTS:** stochastic gradient truncation strategy. It detaches earlier student steps and backpropagates only through the final one, which saves memory but can collapse training to one-step distillation.
- **FID / FVD:** Fréchet Inception Distance / Fréchet Video Distance. Lower is closer to the reference distribution. They are not comparable across different datasets, resolutions, or preprocessing.
- **VBench / DPG-Bench / HPS:** automatic video or image generation benchmarks. A total score is not a universal quality measure; always report the subset and setting.

## 4. DMD: One-step Diffusion with Distribution Matching Distillation

### 4.1 Identity

- **Title:** One-step Diffusion with Distribution Matching Distillation
- **Authors:** Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman, Taesung Park
- **Affiliations:** MIT; Adobe Research
- **Venue:** CVPR 2024, pp. 6613–6623
- **arXiv:** 2311.18828 (v1 2023-11-30; v4 2024-10-04)
- **Project:** https://tianweiy.github.io/dmd/
- **Official CVPR record:** https://openaccess.thecvf.com/content/CVPR2024/html/Yin_One-step_Diffusion_with_Distribution_Matching_Distillation_CVPR_2024_paper.html
- **Code:** no standalone DMD-v1 repository is linked from the project page. The later DMD2 repository exists, but it is a different paper. Do not call it the DMD-v1 code release without checking.

### 4.2 Motivating problem

A diffusion model needs dozens to hundreds of network calls to turn noise into an image; can we train a single network call whose outputs are statistically indistinguishable from the slow model's outputs, without forcing the one-step model to copy one particular denoising trajectory?

### 4.3 Core idea

Train a one-step generator by minimizing an approximate reverse KL divergence between its output distribution and the teacher's distribution, using the difference of two score models (a frozen real/teacher model and an online fake model), and add an LPIPS regression loss to a precomputed set of teacher noise–image pairs so that all modes are preserved.

### 4.4 Toy example for the episode

Use a 2-D two-mode Gaussian mixture on graph paper:

- Target: two green islands `A = (-2, 0)` and `B = (+2, 0)`, each with `sigma = 0.35`, equal mass.
- Prior: a gray Gaussian cloud at the origin.
- Student: orange particles produced by one jump from each gray particle.

Viewer sequence:

1. The gray prior cloud collapses onto island A only. The one-step generator has found one mode and ignored the other.
2. Add the distribution-matching compass: the blue teacher score pulls samples toward the green islands, while the vermilion fake score pushes them away from where the student is overproducing. The difference moves mass toward B, but the student still drops B.
3. Add the regression anchor: faint teacher-generated endpoint pairs appear on both islands. The orange particles follow the paired endpoints rather than collapsing to the nearest mode.
4. Final frame: both islands are populated. The score difference moves the distribution; regression keeps the modes.

This is an explanatory schematic. DMD's own Figure 3 uses a two-mode illustration, but the paper does not state the mixture parameters; do not present our `(-2, 0)`, `(+2, 0)`, `sigma = 0.35` values as the paper's exact toy.

### 4.5 Equations

**Approximate reverse KL.**

\[
D_{\mathrm{KL}}\!\left(p_{\mathrm{fake}}\,\|\,p_{\mathrm{real}}\right)
=
\mathbb{E}_{x\sim p_{\mathrm{fake}}}
\left[
\log \frac{p_{\mathrm{fake}}(x)}{p_{\mathrm{real}}(x)}
\right].
\tag{DMD-1}
\]

Symbols: `p_fake` is the distribution of `G_theta(z)`; `p_real` is the base model's data distribution.

**Exact score-difference gradient (before diffusion).**

\[
\nabla_\theta D_{\mathrm{KL}}
=
\mathbb{E}_{z\sim\mathcal{N}(0,I),\;x=G_\theta(z)}
\left[
-\left(s_{\mathrm{real}}(x)-s_{\mathrm{fake}}(x)\right)
\frac{\partial G_\theta(z)}{\partial\theta}
\right].
\tag{DMD-2}
\]

Symbols: `s_real(x) = nabla_x log p_real(x)`; `s_fake(x) = nabla_x log p_fake(x)`; `partial G / partial theta` is the generator Jacobian applied to the upstream gradient.

**Practical diffused gradient.**

\[
\nabla_\theta D_{\mathrm{KL}}
\simeq
\mathbb{E}_{z,t,x,x_t}
\left[
w_t\,\alpha_t\,
\left(s_{\mathrm{fake}}(x_t,t)-s_{\mathrm{real}}(x_t,t)\right)
\frac{\partial G_\theta(z)}{\partial\theta}
\right],
\tag{DMD-3}
\]

with

\[
x_t=\alpha_t x+\sigma_t\epsilon,\qquad
\epsilon\sim\mathcal{N}(0,I),\qquad
t\sim\mathcal{U}(T_{\min},T_{\max}),
\]

\[
s_{\mathrm{real}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{base}}(x_t,t)}{\sigma_t^2},
\qquad
s_{\mathrm{fake}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{fake}}^\phi(x_t,t)}{\sigma_t^2}.
\tag{DMD-4}
\]

Symbols:

- `mu_base`: frozen pretrained mean-prediction model. It models the real/teacher score.
- `mu_fake^phi`: online mean-prediction model, trained on the generator's current outputs. It models the fake score.
- `phi`: parameters of the fake model.
- `T_min = 0.02 T`, `T_max = 0.98 T`, `T = 1000` in the paper.
- `alpha_t, sigma_t`: diffusion schedule coefficients.

**Loss weighting used by DMD.**

\[
w_t
=
\frac{\sigma_t^2}{\alpha_t}
\frac{C\,S}{\left\|\mu_{\mathrm{base}}(x_t,t)-x\right\|_1}.
\tag{DMD-5}
\]

Symbols: `C` = channels, `S` = spatial locations. The denominator is an L1 denoising error. The paper says this normalization improved CIFAR FID by 0.9 over two common alternatives (Table 2, right).

**Fake-model denoising loss.**

\[
\mathcal{L}_{\mathrm{denoise}}^\phi
=
\left\|\mu_{\mathrm{fake}}^\phi(x_t,t)-x_0\right\|_2^2,
\tag{DMD-6}
\]

weighted by the same diffusion-timestep weighting used for the base model. `x_0` is the generated sample, stopped with respect to the generator. In the paper's Algorithm 1, the fake model is trained on `stopgrad(x)`.

**Regression loss and final generator objective.**

\[
\mathcal{L}_{\mathrm{reg}}
=
\mathbb{E}_{(z,y)\sim\mathcal{D}}
\left[
\ell(G_\theta(z),y)
\right],
\qquad
\ell=\mathrm{LPIPS},
\tag{DMD-7}
\]

\[
\mathcal{L}_G
=
D_{\mathrm{KL}}
+
\lambda_{\mathrm{reg}}\mathcal{L}_{\mathrm{reg}},
\qquad
\lambda_{\mathrm{reg}}=0.25.
\tag{DMD-8}
\]

Symbols: `D = {(z, y)}` is a precomputed paired dataset; `y` is the deterministic teacher ODE output for noise `z`; `lambda_reg` balances the two losses.

### 4.6 Training algorithm

1. **Precompute pairs.** Sample Gaussian noise `z`; run the frozen base diffusion model with a deterministic ODE solver to get `y`. DMD uses Heun with 18 steps for CIFAR-10, Heun with 256 steps for ImageNet, and PNDM with 50 steps for LAION. The paper says even a small pair set, under 1% of CIFAR training compute, is an effective regularizer.
2. **Initialize.** Copy the base model weights into the one-step generator `G_theta` and the fake model `mu_fake^phi`. Remove time conditioning from the generator; the paper initializes `G_theta(z) = mu_base(z, T-1)`. Freeze `mu_base`.
3. **Generate.** Sample a batch of noise `z` and a batch of paired `(z_ref, y_ref)`. Compute `x = G_theta(z)` and `x_ref = G_theta(z_ref)`.
4. **Update generator.** Build the distribution-matching gradient with Eq. DMD-3 using the fake and frozen real scores. Add `lambda_reg * LPIPS(x_ref, y_ref)`. Backpropagate into `G_theta` only.
5. **Update fake model.** Sample a diffusion timestep, diffuse the detached generated sample, and minimize Eq. DMD-6. This trains `mu_fake^phi` to track the current student.
6. **Repeat.** One generator update and one fake-model update per iteration. No multi-stage curriculum.
7. **Inference.** One generator call: `x = G_theta(z)`. The distilled generator has no time conditioning and no iterative sampler.

Frozen: `mu_base`. Trainable: `G_theta`, `mu_fake^phi`. Data used: Gaussian noise; text prompts for the text-to-image model; precomputed teacher outputs for regression. Real images are used to train the base model, not freshly during the DMD loop.

### 4.7 Evidence

All values paper-reported.

| Setting | Model | NFE | Metric | DMD | Comparator |
|---|---|---|---|---|---|
| ImageNet-64×64, class-conditional | EDM teacher | 1 vs 512 | FID-50K | **2.62** | teacher EDM† 2.32 at 512 NFE |
| CIFAR-10, class-conditional | EDM-style | 1 | FID-50K | **2.66** | no-DM 3.82; no-regression 5.58 |
| ImageNet-64×64, class-conditional | EDM teacher | 1 | FID-50K | **2.62** | no-DM 9.21; no-regression 5.61 |
| MS COCO-30k, 512×512, zero-shot | Stable Diffusion v1.5, guidance 3 | 1 | FID | **11.49** | teacher 8.78; ~30× lower latency (0.09 s vs 2.59 s) |
| MS COCO-30k, 512×512, zero-shot | Stable Diffusion v1.5, guidance 8 | 1 | FID / CLIP | **14.93 / 0.320** | teacher 13.45 / 0.322 |
| 512×512 text-to-image, FP16 | Stable Diffusion v1.5 student | 1 | throughput | **20 FPS** | hardware not specified |

Additional exact numbers:

- ImageNet-64: DMD is within 0.3 FID of the EDM teacher while reducing 512 evaluations to 1. The paper describes this as a 512-fold speed increase; it is an NFE reduction, not a controlled wall-clock benchmark.
- Text-to-image: the paper reports “100× reduction in neural network evaluations” in the abstract, but the measured table latency is about 30× faster than Stable Diffusion v1.5 (0.09 s vs 2.59 s). Do not use “100× faster” as a latency claim.
- Text training: about 36 hours on 72 A100 GPUs, LAION-Aesthetics-6.25+ for guidance 3; a second model on LAION-Aesthetics-6+ for guidance 8.
- Regression is not optional in the reported recipe. Removing it gives FID 5.61 on ImageNet-64 and 5.58 on CIFAR, versus 2.62 and 2.66. Removing distribution matching gives 9.21 and 3.82.
- Regression distance: LPIPS 2.66 vs L2 2.78 on CIFAR-10 (Appendix I). The method is not very sensitive to the distance, but LPIPS is the reported default.

### 4.8 Caveats and limitations

- **Two large models in memory.** The fake score model and the generator are both fine-tuned; the paper explicitly lists memory as a limitation.
- **Regression pairs are teacher outputs.** DMD is often described as “data-free,” but its reported recipe requires a precomputed noise–teacher-output dataset for LPIPS. It does not train on fresh real images during distillation, but it is not free of teacher computation.
- **Fixed guidance.** The text-to-image models are trained at a fixed CFG scale. They do not provide a free guidance knob at inference.
- **Quality gap remains.** The paper acknowledges a slight quality gap to finer diffusion discretizations (100 or 1000 NFE).
- **One-step only.** DMD itself is a one-step method. DMD2 later adds multi-step support; do not attribute that to DMD.
- **The 20 FPS claim is hardware-dependent.** The paper does not name the GPU in the main text. Treat it as an illustrative throughput number, not a reproducible benchmark.
- **FID at 64×64 is not modern high-resolution evidence.** The text-to-image COCO result is the stronger qualitative evidence, but it is zero-shot and uses a 2023-era SD1.5 teacher.

### 4.9 Relationship to the other five

- **Inherits:** diffusion distillation and score distillation; the idea that a one-step generator can be trained by distribution matching rather than trajectory regression.
- **Leaves open:** why CFG is necessary in practice (Decoupled DMD), one-step capacity and multi-step stability (Phased DMD), critic error and video artifacts (PDMD), and whether a teacher is needed at all (MeanFlow).
- **Does not connect directly to MeanFlow** except as the other family in the series. DMD is teacher-bound; MeanFlow is teacher-free.
- **DMD2 is a sibling/successor, not Decoupled DMD.** See Section 2.

### 4.10 Do not claim

- Do not call DMD “pure distribution matching.” The reported method needs the LPIPS regression term to preserve modes.
- Do not say DMD is “data-free.” It avoids fresh real images in the distillation loop but uses precomputed teacher outputs.
- Do not say “100× faster” without specifying NFE and the text model; measured latency is about 30× in Table 3.
- Do not say DMD reaches teacher quality. It is close on ImageNet-64 (2.62 vs 2.32) but still behind on COCO FID (11.49 vs 8.78 at guidance 3).
- Do not conflate DMD with DMD2 or Decoupled DMD.

### 4.11 Source map

- arXiv Sec. 3.1–3.4, Eqs. 1–9, Algorithm 1; Sec. 4.1–4.3, Tables 1–4; Sec. 5; Appendix B, F, I.
- Project page: https://tianweiy.github.io/dmd/
- CVPR record: pages 6613–6623.

## 5. Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield

### 5.1 Identity

- **Title:** Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield
- **Authors (arXiv v1):** Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin, Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi
- **Affiliations:** Tongyi Lab, Alibaba Group; The Chinese University of Hong Kong
- **Venue/status:** ICLR 2026 Poster
- **arXiv:** 2511.22677 (v1 2025-11-27)
- **OpenReview:** https://openreview.net/forum?id=jBztvOiCKE
- **Official project/repo link:** https://github.com/Tongyi-MAI/Z-Image
- **Code caveat:** Z-Image is the released 8-step inference project that says Decoupled-DMD is its core few-step distillation algorithm. The repository does not contain a standalone Decoupled-DMD training implementation as of 2026-12-02.

### 5.2 Motivating problem

Text-to-image DMD only works well when a guidance trick is applied to the teacher score; is that trick a minor implementation detail, or the main reason a many-step model can become a few-step generator?

### 5.3 Core idea

Algebraically split the practical DMD gradient into a CFG-Augmentation term and a Distribution-Matching term, show that CFG-Augmentation is the main few-step conversion engine while Distribution-Matching is a strong stabilizer, and then give the two terms separate re-noising schedules: CFG only on the unresolved, noisier part of the current step; Distribution Matching over the full noise range.

### 5.4 Toy example for the episode

Reuse the two-island cloud, but add a “quality” axis and two clocks.

- The CFG engine is a spear: it pulls each particle toward a crisp, high-quality teacher prototype. It can move particles to both islands quickly, but it also adds red speckle and oversaturation.
- The DM shield is a filter: it compares the student's own score with the teacher's score over the full noise range and removes the speckle without deciding the destination.
- Two clocks: the engine clock only runs on the unresolved part (`tau_CA > t`); the shield clock runs over the full range (`tau_DM` in `[0,1]`).

Viewer sequence:

1. CA only: particles reach both islands but the image is covered in red high-frequency noise; after longer training the cloud collapses.
2. DM only: training is stable but conversion is weak; particles move too slowly toward the crisp few-step target.
3. Combined: the spear supplies the jump, the shield cleans the artifacts. The two clocks show why the schedules must be decoupled.
4. Final: both islands, clean edges, stable training.

Do not draw DM as “useless.” The paper's claim is “CA is the engine, DM is a good regularizer,” not “DM does nothing.”

### 5.5 Equations

**Integral KL objective used to frame DMD.**

\[
\mathcal{L}_{\mathrm{IKL}}(p_{\mathrm{real}},p_{\mathrm{fake}})
=
\int_0^1
\mathrm{KL}\!\left(p_{\mathrm{real},\tau}\,\|\,p_{\mathrm{fake},\tau}\right)
\,d\tau.
\tag{DDMD-1}
\]

Symbols: `p_real,tau` and `p_fake,tau` are the real and fake distributions after re-noising to noise level `tau`. The paper's convention is `tau = 0` pure noise, `tau = 1` clean data.

**Theoretical DMD gradient.**

\[
\nabla_\theta\mathcal{L}_{\mathrm{DMD\text{-}theory}}
=
\mathbb{E}_{z_t,\tau,x_\tau}
\left[
-\left(s^{\mathrm{real}}_{\mathrm{cond}}(x_\tau)
-s^{\mathrm{fake}}_{\mathrm{cond}}(x_\tau)\right)
\frac{\partial G_\theta(z_t)}{\partial\theta}
\right].
\tag{DDMD-2}
\]

Symbols: `s^real_cond` is the conditional teacher score; `s^fake_cond` is the conditional fake-model score; `z_t` is the generator input at step `t`; `x_tau` is the re-noised generated sample.

**Practical DMD gradient with CFG.**

\[
\nabla_\theta\mathcal{L}_{\mathrm{DMD}}
=
\mathbb{E}_{z_t,\tau,x_\tau}
\left[
-\left(s^{\mathrm{real}}_{\mathrm{cfg}}(x_\tau)
-s^{\mathrm{fake}}_{\mathrm{cond}}(x_\tau)\right)
\frac{\partial G_\theta(z_t)}{\partial\theta}
\right],
\tag{DDMD-3}
\]

\[
s^{\mathrm{real}}_{\mathrm{cfg}}
=
s^{\mathrm{real}}_{\mathrm{uncond}}
+
\alpha\left(
s^{\mathrm{real}}_{\mathrm{cond}}
-
s^{\mathrm{real}}_{\mathrm{uncond}}
\right).
\tag{DDMD-4}
\]

Symbols: `alpha` is the CFG scale, typically `alpha > 1`; the fake model is not guided. This asymmetry is the paper's starting point.

**Decomposition into engine and shield.**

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
\tag{DDMD-5}
\]

**Decoupled schedules.**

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
\tag{DDMD-6}
\]

with

\[
\tau_{\mathrm{CA}}\sim\mathcal{U}(t,1),
\qquad
\tau_{\mathrm{DM}}\sim\mathcal{U}(0,1).
\tag{DDMD-7}
\]

Symbols: `tau_CA` is the noise level for CFG-Augmentation; `tau_DM` is the noise level for Distribution Matching; `t` is the current few-step generation step. The paper's recommended “Decoupled-Hybrid” is `tau_CA > t` and `tau_DM` in `[0,1]`.

**Proxy loss used in the code sketch.**

\[
\mathcal{L}_{\mathrm{proxy}}
=
\left\|
G_\theta(z_t)
-
\operatorname{sg}\!\left(
G_\theta(z_t)+\lambda\Delta_{\mathrm{total}}
\right)
\right\|_2^2.
\tag{DDMD-8}
\]

Symbols: `Delta_total = Delta_DM + Delta_CA`; `lambda` is a step-size/proxy weight; `sg` is stop-gradient. The update direction is the negative of the score difference; this loss is an implementation device for applying that direction.

### 5.6 Training algorithm

1. **Initialize.** Copy the teacher weights into the few-step generator `G_theta` and the fake score model `s_fake`. Keep the teacher `s_real` frozen.
2. **Pick a generation step.** For a 4-step generator, sample one of the four steps `t`. If `t` is later than the first step, build `z_t` by “backward simulation” through the earlier student steps.
3. **Generate.** `x_gen = G_theta(z_t)`.
4. **Two re-noising draws.** Sample `tau_CA ~ U(t,1)` and `tau_DM ~ U(0,1)`. Re-noise the same generated sample twice, producing `x_tauCA` and `x_tauDM`.
5. **Scores without gradients.** Evaluate the conditional teacher score at `tau_CA` and `tau_DM`; the unconditional teacher score at `tau_CA`; and the fake score at `tau_DM`.
6. **Two deltas.** `Delta_DM = s_real_cond(tau_DM) - s_fake_cond(tau_DM)`. `Delta_CA = (alpha-1)(s_real_cond(tau_CA)-s_real_uncond(tau_CA))`.
7. **Update generator.** Use `Delta_total` in the proxy loss Eq. DDMD-8 (or the equivalent gradient expression).
8. **Update fake model.** Detach the generated sample, re-noise at a fresh level, and minimize the standard denoising loss. The paper says this update can run multiple times per generator update.
9. **No extra stages.** The method is a single distillation loop. The only structural change is the two schedules.

Frozen: teacher `s_real`. Trainable: generator `G_theta`, fake model `s_fake`. Additional components in the SDXL comparison: DMD2's GAN discriminator and real-image adversarial loss, inherited from DMD2's recipe. Do not present those as part of the core Decoupled-DMD decomposition.

### 5.7 Evidence

**Schedule ablation on Lumina-Image-2.0, 4-step.** Values are paper-reported. “DPG overall” is the DPG-Bench overall score; HPS V2.1 and HPS V3 are overall scores.

| Configuration | DPG overall | HPS V2.1 | HPS V3 |
|---|---:|---:|---:|
| Original 50-step model | 87.20 | 30.20 | 9.62 |
| ① Coupled-Shared (DMD baseline) | 83.90 | 30.61 | 10.34 |
| ② Decoupled-Full | 83.77 | 30.69 | 10.32 |
| ③ Decoupled-Constrained (`tau_CA,tau_DM > t`) | 85.64 | 31.71 | 11.08 |
| ④ Decoupled-Hybrid (`tau_CA > t`, `tau_DM` full) | **85.85** | **32.29** | **11.59** |

Key reading: mere decoupling without changing the ranges (②) is essentially flat versus ①. The gain comes from constraining the engine and keeping the shield global (④). This table does not report FID.

**4-step SDXL comparison on 10k COCO2014-val prompts.** Decoupled DMD follows DMD2's training recipe, including the GAN loss, and changes only the re-noising schedule.

| Method | FID ↓ | CLIP-S ↑ | ImageReward ↑ | HPS V2.1 ↑ | HPS V3 ↑ |
|---|---:|---:|---:|---:|---:|
| LCM | 22.27 | 31.71 | 39.56 | 28.00 | 6.45 |
| Turbo | 27.27 | 32.16 | 46.09 | 29.83 | 9.09 |
| Lightning | 24.49 | 32.31 | 57.48 | 30.30 | 9.48 |
| Flash | 22.96 | 31.84 | 19.04 | 27.71 | 6.49 |
| PCM | 24.13 | 32.52 | 64.73 | 30.76 | 9.46 |
| DMD2 | 18.95 | 33.14 | 71.01 | **30.64** | 9.64 |
| Decoupled (Ours) | **17.80** | **33.62** | **78.61** | 30.34 | **9.79** |

The Decoupled result is better on FID, CLIP-S, ImageReward, and HPS V3, but slightly worse than DMD2 on HPS V2.1 (30.34 vs 30.64). Report that negative result if the episode shows the table.

**User study.** 15 annotators. The Decoupled-Hybrid model had a 100% model-level preference rate in the reported four-way comparison; in a three-way image-level ranking it was ranked first in 59.8% of cases, versus 33.8% for the next-best configuration. Small `n`; do not generalize to a population.

**Z-Image.** The paper says Decoupled-DMD was adopted by Z-Image to develop an 8-step image model, and the Z-Image repository describes it as the core few-step distillation algorithm. There is no controlled Decoupled-vs-DMD2 benchmark for Z-Image in the paper. Mark this as qualitative/adoption evidence, not a benchmark win.

### 5.8 Caveats and limitations

- **The decomposition is algebraic, not a new estimator.** It rearranges the practical DMD gradient; it does not prove that CA is the only possible engine.
- **CA alone is unstable.** The paper reports artifacts (over-saturation, high-frequency noise) and eventual collapse. DM is a strong regularizer, but not the only possible one: mean/variance KL and a GAN discriminator are tested and stabilize to different degrees.
- **Why CA works is unresolved.** The conclusion explicitly says a fundamental question remains: why does CA convert a multi-step model into a few-step generator? The appendix offers a high-level hypothesis, not a proof.
- **The SDXL comparison is not a clean schedule-only ablation of the whole method.** It follows DMD2's training configuration, including a GAN loss and real data. The schedule is the changed variable, but the pipeline is not “vanilla Decoupled DMD.”
- **The Lumina table has no FID.** It reports DPG-Bench and HPS scores. Do not invent an image FID for that experiment.
- **The method is demonstrated at 4 steps in the main quantitative tables.** Do not claim arbitrary-step or video results.
- **No standalone training code.** Z-Image is an inference release; the repo does not expose a Decoupled-DMD training script.

### 5.9 Relationship to the other five

- **Inherits:** DMD's generator + fake critic + teacher setup, and DMD2's practical training recipe for the SDXL experiment.
- **Fixes/explains:** the CFG asymmetry that DMD's theory leaves implicit. It turns “CFG as a heuristic” into “CFG as an engine plus DM as a shield.”
- **Leaves open:** multi-step capacity and memory (Phased DMD), critic error and video artifacts (PDMD), and the teacher-free question (MeanFlow).
- **Is not fixed by DMD2.** DMD2 is a different paper; Decoupled DMD uses its recipe but is not a correction to its name or its identity.

### 5.10 Do not claim

- Do not call Decoupled DMD “DMD2.”
- Do not say “distribution matching is useless.” The paper says it is a highly effective regularizer and that CA alone collapses.
- Do not say the SDXL gain comes only from the schedule; the comparison includes DMD2's GAN loss and real data.
- Do not claim Z-Image's 8-step quality is an independently verified benchmark result.
- Do not claim all metrics beat DMD2. HPS V2.1 is slightly lower.
- Do not present the 15-annotator study as a large-scale preference result.

### 5.11 Source map

- arXiv Sec. 3, Eqs. 1–6; Sec. 3.1.1; Sec. 4.1–4.3, Eq. 8, Tables 1–2; Sec. 5; Appendix B (Algorithm 1), Appendix C (user study).
- OpenReview: ICLR 2026 Poster.
- Z-Image: https://github.com/Tongyi-MAI/Z-Image

## 6. Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals

### 6.1 Identity

- **Title:** Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals
- **Authors:** Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang
- **Affiliations:** SenseTime Research; Beihang University
- **Venue:** CVPR 2026, pp. 41667–41676
- **arXiv:** 2510.27684 (v1 2025-10-31; v3 2026-03-25)
- **Project:** https://x-niper.github.io/projects/Phased-DMD/
- **Official CVPR record:** https://openaccess.thecvf.com/content/CVPR2026/html/Fan_Phased_DMD_Few-step_Distribution_Matching_Distillation_via_Score_Matching_within_CVPR_2026_paper.html
- **Associated release:** https://github.com/ModelTC/Wan2.2-Lightning (4-step inference LoRAs and workflows; not a full Phased-DMD training release)
- **Number source:** this sheet uses the arXiv v3 HTML. The CVPR camera-ready PDF was not line-by-line diffed; treat exact table values as v3 values.

### 6.2 Motivating problem

A single one-step student has to learn everything at once and loses detail or motion, while unrolling several steps makes training unstable or collapses it back to one; can we split the job into stages?

### 6.3 Core idea

Split the diffusion SNR range into phases, train one generator expert per phase to map one intermediate noisy distribution to the next, progressively moving toward cleaner data, and train the fake score model with a correctly derived score-matching objective inside each subinterval so that distribution matching remains valid even when clean data are unavailable.

### 6.4 Toy example for the episode

Reuse the two-island cloud and add a horizontal **time ribbon** below it, divided into four SNR bands.

- Band 1 (noisiest): only coarse structure exists; the cloud is a fuzzy blob. A small “expert 1” gate handles this band.
- Band 2: the blob splits into two lobes.
- Band 3: the lobes sharpen.
- Band 4 (cleanest): fine detail and motion.
- A single probe particle travels through the bands. Each expert only has to learn its own short segment, not the entire jump.

The paper also has a real 1-D toy that can be an inset:

- `x_0` takes four discrete values `{-1, 0, 1, 2}`.
- Train a 4-layer MLP, hidden size 512, on the full interval `(0,1]`; on the subinterval `(0.5,1]` with the correct subinterval loss; and on the same subinterval with the naive target `||psi(x_t,t) - (epsilon - x_s)||^2`.
- Sample 200 trajectories with a 100-step Euler solver.
- The correct subinterval loss overlaps the full-interval trajectories; the naive target bends them away. This is the paper's Figure 2.

Viewer sequence:

1. One expert tries to make the whole jump and fails or blurs the two islands.
2. Four small experts each own a band; the probe crosses them in sequence.
3. The fake score in band `k` is trained without clean `x_0`; the naive target produces a visibly wrong trajectory, while the subinterval target matches the full trajectory.
4. Final: four stamps on the ribbon, both islands and fine detail preserved. Do not show an image FID; the paper's image evidence is diversity, and its video FID/FVD are relative-to-base metrics.

### 6.5 Equations

**Forward diffusion and subinterval transition.**

\[
p(x_t\mid x_0)
=
\mathcal{N}\!\left(\alpha_t x_0,\sigma_t^2 I\right),
\qquad
\mathrm{SNR}(t)=\frac{\alpha_t^2}{\sigma_t^2},
\tag{PHD-1}
\]

\[
p(x_t\mid x_s)
=
\mathcal{N}\!\left(\alpha_{t\mid s}x_s,\sigma_{t\mid s}^2 I\right),
\qquad
\alpha_{t\mid s}=\frac{\alpha_t}{\alpha_s},
\qquad
\sigma_{t\mid s}^2=\sigma_t^2-\alpha_{t\mid s}^2\sigma_s^2.
\tag{PHD-2}
\]

Symbols: `t` runs over `[0,1]`; the paper's noisy end is `t=1` and clean end is `t=0`; `SNR(t)` decreases with time.

**Phase-wise generator objective.**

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
\tag{PHD-3}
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
\tag{PHD-4}
\]

Symbols:

- `k`: phase index, `1 <= k <= K`.
- `G_{phi_k}`: the generator expert trained in phase `k`.
- `F_{theta_k}`: the fake score model for phase `k`. The HTML alttext of Eq. 10 prints `F_{theta_i}`; the surrounding text and algorithm require the phase-`k` fake model. Treat the printed `i` as a typographical inconsistency, not a different model.
- `T_hattheta`: frozen teacher score.
- `x_{t_k}`: intermediate sample produced by running the earlier (frozen) experts.
- `pipeline_k(z)`: the `k`-step backward simulation.
- `t` is sampled from `(t_k,1)`, not the disjoint interval `(t_k,t_{k-1})`. This “reverse nested interval” is the paper's recommended choice.

**Subinterval score-matching loss (flow/epsilon prediction).**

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
\tag{PHD-5}
\]

with `t ~ T(s,1)` and `x_t = alpha_{t|s} x_s + sigma_{t|s} epsilon`. `s` is the phase boundary `t_k`; `psi` is the model's flow/epsilon prediction.

**x-prediction form.**

\[
\mathcal{L}_{\mathrm{sub,x}}
=
\mathbb{E}
\left[
\left\|
\mu(x_t,t)
-
\left(
\frac{1}{\alpha_s}x_s
-
\frac{\alpha_t\sigma_s^2}{\alpha_s^2\sigma_{t\mid s}}\epsilon
\right)
\right\|_2^2
\right].
\tag{PHD-6}
\]

`mu` is the x-prediction network.

**Numerically clamped form.**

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
\tag{PHD-7}
\]

with `clamp(1/sigma_{t|s}^2)` restricted to `[0,10]` to prevent overflow as `t -> s`.

**Why the naive target is wrong.** The paper compares Eq. PHD-7 with `||psi(x_t,t) - (epsilon - x_s)||^2` on the same subinterval. The latter ignores the conditional transition and biases the score; Figure 2 shows the resulting trajectories diverging from the full-interval model.

### 6.6 Training algorithm

1. **Choose phases.** For the main video result, use 4 sampling steps and 2 phases, aligned with Wan2.2's two-expert architecture; SGTS is used to keep one gradient-recorded step per phase. The paper also reports a 4-step, 4-phase variant with one expert per step and no SGTS.
2. **Set boundaries.** In the paper's convention, `0 = t_N < ... < t_0 = 1`. Phase `k` maps the distribution at `t_{k-1}` to the distribution at `t_k`, moving toward cleaner data.
3. **Phase k generator.** Initialize the expert `G_{phi_k}` from the teacher (LoRA in the reported large-model runs). Freeze the earlier generator experts. Generate the intermediate `x_{t_k}` by running the frozen earlier generator experts on noise, then sample a re-noising level `t` in `(t_k,1)` and update `G_{phi_k}` with Eq. PHD-3.
4. **Phase k fake model(s).** Initialize `F_{theta_k}` from the pretrained teacher, not from the previous phase's fake model. Train the phase-k fake model on the subinterval `(t_k,1]` with the clamped subinterval loss Eq. PHD-7. In the paper's general N-phase description, phase `k` has `k` trainable fake models; in the Wan2.2 phase-2 recipe, both the high-noise and low-noise fake models are trainable. The paper uses 5 fake updates per generator update.
5. **Data.** No real images or videos are used in the distillation objective. The teacher supplies scores; text prompts supply conditioning. The paper calls this data-free distillation.
6. **Inference.** Compose the trained experts sequentially. For the 4-step 2-phase model, the two experts cover the four steps with SGTS-trained behavior. For the 4-phase model, each expert covers one step.

Frozen: teacher `T`; earlier generator experts. Trainable in phase `k`: `G_{phi_k}` and the phase-k fake model(s); the paper's general setup has `k` trainable fake models in phase `k`. Optimizer: AdamW; fake learning rate `4e-7` full-parameter, generator `5e-5` LoRA rank 64, alpha 8; batch 64; 64 GPUs with FSDP and context parallelism. These are the paper's settings, not a requirement for the toy.

### 6.7 Evidence

**Main video comparison.** Wan2.2-T2V-A14B and Wan2.2-I2V-A14B, 4 NFE, 220 prompts, base model 40 steps with CFG 4, distilled models 4 steps with CFG 1. FID and FVD are computed between the distilled model and the base model outputs, not against a real-video test set in the usual FID sense. Lower is better for FID/FVD; higher is better for OF and DD. OF is mean optical-flow magnitude (motion intensity); DD is VBench dynamic degree.


| Task | Method | OF ↑ | DD ↑ | FID ↓ | FVD ↓ |
|---|---|---:|---:|---:|---:|
| T2V | Base | 10.26 | 79.55% | 0.0 | 0.0 |
| T2V | DMD2 | 3.23 | 65.45% | 55.70 | 763.1 |
| T2V | Phased DMD (4-step, 2-phase) | 9.30 | 82.27% | 47.24 | 700.9 |
| I2V | Base | 9.32 | 82.27% | 0.0 | 0.0 |
| I2V | DMD2 | 7.87 | 80.00% | 18.45 | 370.0 |
| I2V | Phased DMD (4-step, 2-phase) | 9.84 | 83.64% | 17.47 | 334.7 |

The base row's FID/FVD are zero by construction because the comparison is to itself. Do not put “FID 0” on screen as a quality claim.

**4-phase ablation on Wan2.2 T2V.**

| Method | OF ↑ | DD ↑ | FID ↓ | FVD ↓ |
|---|---:|---:|---:|---:|
| DMD2 | 3.23 | 65.45% | 55.70 | 763.1 |
| Phased DMD 4-step, 2-phase | 9.30 | 82.27% | 47.24 | 700.9 |
| Phased DMD 4-step, 4-phase | **9.43** | **83.18%** | **45.40** | **578.2** |

The 4-phase version is better but more complex; the main table uses the 2-phase version to align with the base model's two experts.

**Image diversity.** 21 prompts, 8 seeds per prompt, 4 steps, CFG 1. DINOv3 cosine similarity (lower is more diverse) and LPIPS distance (higher is more diverse).

| Base model | Metric | Base | DMD2 | Phased DMD |
|---|---|---:|---:|---:|
| Wan2.1-T2V-14B | DINOv3 ↓ / LPIPS ↑ | 0.708 / 0.607 | 0.826 / 0.521 | **0.782 / 0.544** |
| Wan2.2-T2V-A14B | DINOv3 ↓ / LPIPS ↑ | 0.732 / 0.531 | 0.828 / 0.447 | **0.768 / 0.481** |
| Qwen-Image-20B | DINOv3 ↓ / LPIPS ↑ | 0.907 / 0.483 | **0.941 / 0.309** | 0.958 / **0.322** |

Important: on Qwen-Image, Phased DMD's DINOv3 similarity is worse than DMD2's (0.958 vs 0.941), even though its LPIPS is slightly better. The paper calls the Qwen-Image diversity improvement marginal. Do not say Phased DMD improves every metric on every model.

**What is not reported.** The paper does not provide a standard image FID table for Qwen-Image or the Wan text-to-image task. Its video FID/FVD are relative to the base model. Do not borrow FID numbers from other papers or insert a “Phased DMD FID” that does not exist. The paper's own VBench discussion says several automatic metrics rank the base model lowest while human assessment favors it; treat those metrics cautiously.

### 6.8 Caveats and limitations

- **Relative FID/FVD.** The video FID/FVD measure distance from the base model's outputs; they are not the usual FID against a held-out real dataset. Label them “FID to base” on screen.
- **Different NFE and guidance.** Base 40 steps, CFG 4; student 4 steps, CFG 1. This is the intended efficiency comparison, but it is not an apples-to-apples sampling-budget comparison.
- **2-phase uses SGTS.** The paper says the 4-phase variant avoids SGTS and is better, but it is more complex. Do not describe the main result as “no gradient truncation.”
- **No GAN or regression loss.** The method is presented as data-free; it relies on the teacher score and subinterval score matching. This is a strength for memory, but it also means the score model must be accurate.
- **Very large models, very large compute.** 64 GPUs, FSDP, context parallelism, LoRA rank 64. Do not imply this runs on a single consumer GPU.
- **No public training code.** The ModelTC release is inference LoRAs/workflows. Do not say “code is available” without that qualification.
- **CVPR vs arXiv v3.** The metadata is CVPR 2026; the numbers here are from arXiv v3. If the camera-ready table differs, use the CVPR PDF for the final cut.

### 6.9 Relationship to the other five

- **Inherits:** DMD's distribution-matching objective and DMD2's multi-step/SGTS machinery. It also borrows the MoE idea of specializing experts by SNR.
- **Fixes:** the one-step capacity bottleneck and the “SGTS degenerates to one-step” problem. It does not fix critic estimation error; that is PDMD's target.
- **Leaves open:** how to make the critic accurate under aggressive few-step training (PDMD), and whether the phase decomposition generalizes beyond DMD-style objectives (the paper suggests Fisher/SiD as future work).
- **Contrast with Decoupled DMD:** Decoupled DMD separates two terms inside one DMD step; Phased DMD separates the noise range into multiple experts and phases. They are complementary axes, not the same fix.
- **Contrast with MeanFlow:** Phased DMD still needs a teacher and a fake score. MeanFlow removes both.

### 6.10 Do not claim

- Do not claim a standard image FID for Phased DMD.
- Do not compare its relative FID/FVD directly to DMD's COCO FID or MeanFlow's ImageNet FID.
- Do not say it beats the 40-step base on every metric; the paper's own automatic VBench discussion is mixed.
- Do not say the 4-phase variant is the main result; the main table is 2-phase.
- Do not say training code is released; only inference resources are.
- Do not say “first” or “largest” without attributing it to the authors and marking it unverified.

### 6.11 Source map

- arXiv Sec. 2.1–2.2, Eqs. 1–13; Sec. 3, Tables 1–3; Sec. 3.1–3.3; Sec. 5; Appendix 6–8, Tables 6–7.
- CVPR record: pages 41667–41676.
- Project: https://x-niper.github.io/projects/Phased-DMD/

## 7. PDMD: Projected Distribution Matching Distillation for Video Diffusion Models

### 7.1 Identity

- **Title:** PDMD: Projected Distribution Matching Distillation for Video Diffusion Models
- **Authors:** Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang, Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian
- **Affiliations:** ByteDance Inc.; University of California, San Diego
- **Venue/status:** arXiv preprint; ICLR 2027 submission, under review. Not accepted.
- **arXiv:** 2609.35768 (v1 2026-09-28)
- **Project:** https://pdmd2026.github.io/
- **Code:** https://github.com/ZeamoxWang/pdmd
- **Weights:** https://huggingface.co/pdmd2026/pdmd_4NFE_full
- **OpenReview:** https://openreview.net/forum?id=qOH29wi5Iw

### 7.2 Motivating problem

The online critic that guides DMD is imperfect, and its errors build up until video samples become oversaturated and speckled, so can we remove the error direction using what DMD already computes, without adding a network, loss, data, or training stage?

### 7.3 Core idea

At each noisy query, the critic's one-step denoised endpoint and the student's endpoint differ by a residual that is an unbiased estimate of the critic's endpoint error; project the DMD update perpendicular to that residual, removing part of the critic error while keeping most of the useful distribution-matching signal.

### 7.4 Toy example for the episode

Use the paper's own two-mode lagging-critic test, simplified to the series' two-island cloud.

- Target: two modes at `(+2,0)` and `(-2,0)`, each with `sigma = 0.2`.
- Student: one-step generator.
- Critic: trained with a learning rate 20× smaller than the student's, so it lags.
- DMD: collapses to one mode in most seeds. The collapsed run stays locked there.
- PDMD: also passes through an early single-mode state, then transports mass back and covers both modes.

Viewer sequence:

1. The red critic endpoint and the orange student endpoint sit at different points. Draw `r = x0^critic - x0^student`.
2. Draw the DMD update `d` as a black arrow. Split it into a component parallel to `r` and a component perpendicular to `r`.
3. Remove the parallel component; keep the perpendicular one. The red error direction is suppressed.
4. The two-mode cloud recovers both islands instead of locking onto one. The visual is “project out the direction the critic is wrong in.”

An optional inset from the paper's second 2-D experiment: a ring of eight Gaussians, radius 2, `sigma = 0.12`, with an exact teacher score. It shows the same projection improving energy distance and on-mode fraction. Do not let the ring replace the persistent two-island toy; use it as a small validation inset only.

### 7.5 Equations

**DMD re-noising and update.**

\[
x_t=\alpha_t x_0^s+\sigma_t\epsilon,
\qquad
\epsilon\sim\mathcal{N}(0,I),
\qquad
x_0^s=G_\theta(z,c).
\tag{PDMD-1}
\]

\[
d(x_t,t,c)
=
s_{\mathrm{critic}}(x_t,t,c)
-
s_{\mathrm{teacher}}(x_t,t,c).
\tag{PDMD-2}
\]

Symbols: `x_0^s` is the student endpoint; `c` is the condition; `s_critic` is the online critic score; `s_teacher` is the frozen teacher score; `d` is the DMD update signal (up to scalar timestep weights). In the paper, `d` is used as an endpoint-space descent signal.

**Critic endpoint and residual.**

\[
x_0^c
=
\frac{x_t+\sigma_t^2 s_{\mathrm{critic}}(x_t,t,c)}{\alpha_t},
\qquad
r=x_0^c-x_0^s.
\tag{PDMD-3}
\]

`x_0^c` is the critic's one-step denoised endpoint, obtained from the same critic forward pass; `r` is the student–critic endpoint residual.

**Projection.**

\[
P_r=\frac{rr^{\mathsf{T}}}{\|r\|^2},
\qquad
P_r^{\perp}=I-P_r,
\tag{PDMD-4}
\]

\[
d_\perp
=
P_r^{\perp}d
=
d-\frac{\langle d,r\rangle}{\|r\|^2}r.
\tag{PDMD-5}
\]

If `r = 0`, leave the update unchanged. Use `d_perp` wherever DMD would use `d`.

**Why the residual estimates critic error.** At a fixed query `q = (x_t,t,c)`, let the population-optimal critic endpoint be the conditional mean of the student endpoint:

\[
c^\star(q)=\mathbb{E}[S\mid Q=q],
\qquad
\xi=S-c^\star(q),
\qquad
\mathbb{E}[\xi\mid Q=q]=0.
\tag{PDMD-6}
\]

The learned critic endpoint is `x_0^c`; its error is `e=x_0^c-c^\star(q)`. The residual is

\[
R=x_0^c-S=e-\xi,
\qquad
\mathbb{E}[R\mid Q=q]=e.
\tag{PDMD-7}
\]

So the observed residual is an unbiased estimate of the critic error direction at that query.

**Error-removal bound.**

\[
\gamma_e(R)
=
\frac{\|P_R e\|^2}{\|e\|^2}
=
\frac{(e^{\mathsf{T}}R)^2}{\|e\|^2\|R\|^2},
\qquad
\mathbb{E}[\gamma_e(R)\mid Q=q]
\ge
\frac{\|e\|^2}{\|e\|^2+\operatorname{tr}\Sigma(q)},
\tag{PDMD-8}
\]

where `Sigma(q) = Cov(S|Q=q)`. Under high-dimensional concentration and weak alignment, the projection removes a constant fraction of critic-error energy while removing a vanishing fraction of the ideal signal. This is an assumption-based guarantee, not a universal one.

### 7.6 Training algorithm

1. **Use the existing DMD loop.** Student `G_theta`, online critic `C`, frozen teacher `T`. No new network, loss, data, or stage.
2. **Student forward.** Sample noise and condition, produce `x_0^s = G_theta(z,c)`.
3. **Re-noise.** Sample `t`, form `x_t`.
4. **Two scores, one pass each.** Evaluate the teacher score and the critic score at `x_t`. Convert the critic score to its endpoint `x_0^c` using Eq. PDMD-3. This conversion costs no extra network pass.
5. **Residual.** Compute `r = x_0^c - x_0^s`.
6. **Project.** Compute `d = s_critic - s_teacher`, then `d_perp = d - (<d,r>/||r||^2) r`. If `r = 0`, keep `d`.
7. **Student update.** Feed `d_perp` into the existing DMD loss/update in place of `d`.
8. **Critic update.** Unchanged: standard denoising score matching on detached student samples.
9. **Inference.** Standard DMD student sampling at 4 NFE (or 2 NFE for the separately released LoRA). No projection at inference; the projection is a training-time update filter.

Frozen: teacher. Trainable: student, critic. The Wan2.1 run trains all student weights; the MiniMax-H3 run uses rank-128 LoRA on attention projections and feed-forward layers for both student and critic. The projection is training-only.

### 7.7 Evidence

**Wan2.1-T2V-1.3B, 4 NFE, 944 AnyFlow-augmented VBench prompts, 480p, five seeds per prompt.** All methods follow the AnyFlow protocol; `†` marks reimplemented baselines. VBench scores are percentages.

| Method | NFE | Total | Quality | Dynamic | Semantic |
|---|---:|---:|---:|---:|---:|
| Wan2.1 teacher (50×2) | 100 | 83.06 | 85.02 | 68.61 | 75.23 |
| Wan2.1 teacher (4×2) | 8 | 68.54 | 73.60 | 18.61 | 48.30 |
| rCM | 4 | 83.13 | 85.14 | 78.06 | 75.10 |
| ADV | 4 | 81.47 | 83.61 | 63.89 | 72.91 |
| AnyFlow | 4 | 83.54 | 85.28 | 59.44 | 76.57 |
| DMD† | 4 | 82.70 | 85.06 | 86.39 | 73.24 |
| DMD2† | 4 | 83.44 | 85.84 | 76.67 | 73.84 |
| PDMD | 4 | **83.73** | **85.89** | **89.72** | 75.09 |

The paper says DMD† peaks at 1,500 iterations and degrades to 63.04 at 5,000 and 56.09 at 7,500; PDMD is 83.44 at 5,000 and stays above 83.5 through 10,000.

**MiniMax-H3-33B joint video–audio, 4 NFE, 387 VideoGen-Eval prompts, 544p, mixed aspect ratios, fixed seed 42.** The 50-NFE teacher is included for context but is a different sampling budget. Audio columns: PQ = production quality, CE = content enjoyment, CU = content usefulness, all from Audiobox Aesthetics; IS = Inception Score over PaSST audio tags; IB = ImageBind audio-video cosine; DeSync = predicted audio-video offset in seconds (lower is better).

| Method | NFE | Video total | Video quality | Video dynamic | Video semantic | Audio PQ | Audio CE | Audio CU | Audio IS | Audio IB | DeSync ↓ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| MiniMax-H3 teacher | 50 | 82.41 | 82.22 | 66.67 | 83.20 | 6.567 | 4.188 | 6.213 | 5.15 | 0.229 | 0.797 |
| MiniMax-H3 4-NFE | 4 | 79.48 | 79.54 | 44.44 | 79.23 | 6.056 | 3.167 | 5.580 | 3.35 | 0.129 | 0.932 |
| H3 Turbo LoRA | 4 | 81.57 | 81.29 | 54.78 | 82.69 | 6.406 | 3.917 | 6.015 | 4.52 | 0.183 | 0.839 |
| rCM† | 4 | 81.18 | 80.98 | 58.40 | 81.95 | 6.063 | 3.711 | 5.446 | 3.69 | 0.194 | 0.916 |
| AnyFlow† | 4 | 81.97 | 81.82 | 64.60 | 82.60 | 6.092 | 3.544 | 5.591 | 4.35 | 0.161 | 0.905 |
| DMD† | 4 | 82.76 | 82.68 | 61.76 | 83.05 | 6.381 | 3.801 | 5.931 | 4.79 | 0.176 | 0.905 |
| DMD2† | 4 | 82.27 | 82.51 | 59.95 | 81.34 | 6.305 | 3.434 | 5.871 | 4.06 | 0.153 | 0.921 |
| PDMD | 4 | **83.17** | **83.25** | **71.83** | 82.86 | **6.530** | **4.062** | **6.180** | **4.98** | **0.195** | **0.802** |

PDMD's video total beats the 50-step teacher (83.17 vs 82.41) on this automatic metric, but the user study does not: the 50-step H3 teacher is still preferred by 37.0 percentage points overall and 35.4 points on visual quality. Report both; the human result contradicts the automatic total.

**2-D evidence.** Ring of eight Gaussians, radius 2, `sigma_mode=0.12`, exact teacher score, 3-layer MLPs of width 128, batch 1024, 4000 iterations. PDMD vs DMD:

| Metric | PDMD | DMD |
|---|---:|---:|
| Energy distance ↓ | **0.0080** | 0.0273 |
| On-mode fraction ↑ | **0.903** | 0.838 |

Two-mode lagging-critic test: target `0.5 N((2,0),0.2^2 I) + 0.5 N((-2,0),0.2^2 I)`; critic learning rate 20× smaller than student's. At student lr `2e-3`, DMD collapses to one mode in **14/20** seeds; PDMD in **3/20**. At student lr `1e-3`, DMD **19/20**; PDMD **12/20**. PDMD also starts collapsed in some runs but recovers; DMD remains locked. The projection reduces mean squared error to the ideal update by **28%** in the `sigma in [0.15,1.1]` band, versus 16% for a random direction.

**Ablation.** PDMD removes a median 12% of the update norm and stays stable; the random projection removes almost none and behaves like DMD; the residual-parallel variant keeps only 11% and degrades fastest. Raising the student learning rate by 1.25× preserves stability through 5,000 iterations, ending at 83.18 total. With one critic update per student update, PDMD scores 82.90 versus DMD 82.37.

### 7.8 Caveats and limitations

- **Not accepted at ICLR 2027.** It is a submission under review. Never label it “ICLR 2027 paper” or “accepted.”
- **Single-step remains weak.** The paper explicitly shows 1-NFE quality is limited and may need a discriminator or another objective. The released checkpoints are 4-NFE and 2-NFE; the 2-NFE model still has painterly texture, oversaturation, and degraded audio.
- **Does not beat the 50-step teacher overall on H3.** The automatic total is higher, but human preference favors the teacher by 37 points. Do not claim “better than the teacher” without that split.
- **Theory is assumption-based.** The guarantee uses high-dimensional concentration and weak alignment. In 2-D, a rank-one projection removes 42% of the update norm; some signal removal is unavoidable.
- **The projection is not free of risk.** If the residual is dominated by student variation rather than critic error, the projection can remove useful signal. The paper's controls (random direction, teacher residual, critic score) support its choice, but do not overstate universality.
- **Wan2.1 code is not in the released repo.** The repo targets MiniMax-H3; no Wan2.1 code or checkpoint is listed as of 2026-12-02. The paper says it will release the Wan2.1 student weights; that is a future claim, not a current artifact.
- **Baselines are partly reimplemented.** `†` rows are the authors' best reimplemented checkpoints, not necessarily the original papers' official numbers.
- **4 NFE, not 1.** Do not present PDMD as a one-step method.

### 7.9 Relationship to the other five

- **Inherits:** DMD's score-difference update and DMD2's practical critic training (TTUR, optional GAN). It uses the same teacher–student–critic triangle.
- **Fixes:** the critic-error accumulation that produces oversaturation and artifacts in few-step video DMD. It is orthogonal to Phased DMD: Phased adds capacity across SNR; PDMD cleans the update at a given capacity.
- **Leaves open:** single-step quality, text-to-video data scaling, and whether projection helps beyond video. The paper suggests combining critic-error filtering with other distillation methods as future work.
- **Contrast with Decoupled DMD:** Decoupled DMD studies what drives conversion in text-to-image; PDMD studies what corrupts the update in video. Both are analyses of DMD's practical gradient, but they target different terms.
- **Contrast with MeanFlow:** PDMD still needs a teacher and a critic; MeanFlow has neither.

### 7.10 Do not claim

- Do not say PDMD is accepted at ICLR 2027.
- Do not say it beats the 50-step H3 teacher; the human study says the opposite.
- Do not say the projection removes only error. It also removes a median 12% of the update norm; in 2-D, 42%.
- Do not generalize the 2-D collapse counts to video or to all seeds.
- Do not claim one-step PDMD quality; the paper says it is limited.
- Do not say the Wan2.1 result is reproducible from the released repo; only the H3 code/weights are listed.

### 7.11 Source map

- arXiv Sec. 3, Eqs. 1–4; Sec. 4.1, Eqs. 5–11; Sec. 4.2; Sec. 5, Tables 1–2; Sec. 6; Sec. 7; Appendix B (2-D), Appendix C (training), Appendix D (ablations), Appendix F (limitations).
- Project: https://pdmd2026.github.io/
- Code: https://github.com/ZeamoxWang/pdmd

## 8. MeanFlow: Mean Flows for One-step Generative Modeling

### 8.1 Identity

- **Title:** Mean Flows for One-step Generative Modeling
- **Authors:** Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He
- **Affiliations:** CMU; MIT
- **Venue/status:** NeurIPS 2025 oral (OpenReview venue record); the arXiv comments field still says “Tech report.” Use “NeurIPS 2025 oral” for the episode, with the arXiv version as the source.
- **arXiv:** 2505.13447 (v1 2025-05-19)
- **OpenReview:** https://openreview.net/forum?id=uWj4s7rMnR
- **Code:** no official implementation is linked from the paper or OpenReview record. Do not call third-party repositories official.

### 8.2 Motivating problem

A flow model needs many small steps because the path from noise to data is curved, and a coarse sampler cuts the corner and lands in the wrong place, so can we learn the average velocity over an interval and take one large step without a teacher or a curriculum?

### 8.3 Core idea

Define the average velocity as displacement over a time interval, derive an exact identity linking it to the instantaneous velocity and its time derivative, and train a network to satisfy that identity using a Jacobian-vector product; at inference, replace the integral with one average-velocity evaluation.

### 8.4 Toy example for the episode

Reuse the two-island cloud and the probe particle, but make the path visibly curved.

- Many small blue tangent arrows trace a curved route from a gray prior particle to island A.
- A long chord from the start to the end is the average velocity.
- A one-step Euler move using the first tangent lands short and off the island; a one-step average-velocity move lands on the island.
- Change the destination time `r`: the same starting point needs a different average arrow. Show a small fan of chords. The field therefore depends on two times, `(r,t)`.

Viewer sequence:

1. The curved path is drawn tangent by tangent. A coarse step follows the first tangent and misses.
2. The chord closes the gap in one jump. “Average velocity is displacement divided by time.”
3. The fan shows that the chord depends on both the current point and the destination.
4. Overlay the identity: average = instantaneous minus interval times the change of average. The network is trained to satisfy this identity, not to copy a teacher.

This is an illustrative toy. MeanFlow's paper has a velocity-field figure and a 1-D/2-D conceptual discussion, but no quantitative two-mode benchmark with these parameters. Label the parameters as ours.

### 8.5 Equations

**Flow matching path and instantaneous velocity.**

\[
z_t=a_t x+b_t\epsilon,
\qquad
v_t=z_t'=a_t'x+b_t'\epsilon.
\tag{MF-1}
\]

For the default schedule `a_t = 1-t`, `b_t = t`, `v_t = epsilon - x`. The marginal velocity is

\[
v(z_t,t)=\mathbb{E}_{p_t(v_t\mid z_t)}[v_t].
\tag{MF-2}
\]

**Probability-flow ODE and integral form.**

\[
\frac{d}{dt}z_t=v(z_t,t),
\qquad
z_r=z_t-\int_r^t v(z_\tau,\tau)\,d\tau.
\tag{MF-3}
\]

**Average velocity.**

\[
u(z_t,r,t)
=
\frac{1}{t-r}\int_r^t v(z_\tau,\tau)\,d\tau.
\tag{MF-4}
\]

Symbols: `z_t` is the noisy state at time `t`; `r` is the earlier/cleaner time; `v` is the instantaneous marginal velocity; `u` is the average velocity over `[r,t]`. The convention is `t=1` noise, `t=0` data.

**MeanFlow identity.**

\[
u(z_t,r,t)
=
v(z_t,t)
-
(t-r)\frac{d}{dt}u(z_t,r,t).
\tag{MF-5}
\]

The total derivative expands as

\[
\frac{d}{dt}u(z_t,r,t)
=
v(z_t,t)\partial_z u+\partial_t u.
\tag{MF-6}
\]

The `partial_r u` term is absent because `r` is treated as independent of `t` in the total derivative. The paper's JVP tangent is `(v,0,1)` for `(z,r,t)`.

**Training objective.**

\[
\mathcal{L}(\theta)
=
\mathbb{E}
\left\|
u_\theta(z_t,r,t)
-
\operatorname{sg}(u_{\mathrm{tgt}})
\right\|_2^2,
\tag{MF-7}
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
\tag{MF-8}
\]

Symbols: `u_theta` is the average-velocity network; `v_t` is the conditional velocity `epsilon - x`; `sg` is stop-gradient; the target uses the network's own derivatives but does not backpropagate through them. The paper says zero loss implies the MeanFlow identity, and the identity is equivalent to the integral definition.

**Sampling.**

\[
z_r=z_t-(t-r)u_\theta(z_t,r,t).
\tag{MF-9}
\]

One-step sampling:

\[
z_0=z_1-u_\theta(z_1,0,1),
\qquad
z_1=\epsilon\sim p_{\mathrm{prior}}.
\tag{MF-10}
\]

**CFG as a field property.**

\[
v^{\mathrm{cfg}}(z_t,t\mid c)
=
\omega\,v(z_t,t\mid c)
+
(1-\omega)\,v(z_t,t),
\tag{MF-11}
\]

\[
u^{\mathrm{cfg}}(z_t,r,t\mid c)
=
v^{\mathrm{cfg}}(z_t,t\mid c)
-
(t-r)\frac{d}{dt}u^{\mathrm{cfg}}(z_t,r,t\mid c).
\tag{MF-12}
\]

The training target uses

\[
\tilde v_t
=
\omega v_t
+
(1-\omega)u^{\mathrm{cfg}}_\theta(z_t,t,t),
\tag{MF-13}
\]

and `u_tgt = tilde v_t - (t-r)(tilde v_t partial_z u + partial_t u)`. Symbols: `omega` is the guidance weight, `c` is the class condition. Sampling remains one network call; CFG is baked into the field, not applied as a second pass.

### 8.6 Training algorithm

1. **One network.** Parameterize `u_theta(z,r,t)`. No teacher, fake model, or discriminator.
2. **Sample data and noise.** Draw `x ~ p_data`, `epsilon ~ N(0,I)`. Sample two times, assign the larger to `t` and the smaller to `r`; a fraction of pairs has `r=t`.
3. **Build the path.** `z_t=(1-t)x+t epsilon` and `v_t=epsilon-x`.
4. **JVP.** Evaluate `u_theta(z_t,r,t)` and its total derivative along the tangent `(v_t,0,1)` using `torch.func.jvp` or `jax.jvp`.
5. **Target.** `u_tgt = v_t - (t-r)(v_t partial_z u_theta + partial_t u_theta)`; stop-gradient.
6. **Loss.** Squared L2, optionally adaptively weighted. The paper's best ablation uses an adaptive weight with power `p=1`; the default final models use the same framework.
7. **Update.** Backpropagate into `u_theta`. No second network, no alternating update, no curriculum.
8. **Guidance.** Drop the class condition with 10% probability; train the CFG field with Eq. MF-13; sample with one NFE.
9. **Inference.** One call, Eq. MF-10. Few-step sampling is the same recursion with intermediate `r`.

Frozen: none. Trainable: `u_theta`. Data: real images and Gaussian noise; no teacher outputs. This is from-scratch generative modeling, not distillation.

### 8.7 Evidence

All values paper-reported. ImageNet-256×256, class-conditional, latent DiT, FID-50K, CFG applied where applicable.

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

- **1-NFE 3.43** uses CFG baked into the field. It is one network evaluation, not a 2-NFE guided sample. Do not drop the “with CFG” qualifier.
- **CIFAR-10:** unconditional, 1 NFE, FID 2.92, ~55M U-Net, no EDM preconditioner. This is competitive with, not better than, sCT 2.97, iCT 2.83, IMM 3.20.
- **Training:** 240 epochs for the main models; 80 epochs for the B/4 ablation. XL/2+ is trained for 1000 epochs with a longer-training configuration.
- **Ablation, B/4, 80 epochs:** 0% `r != t` (standard flow matching) gives 1-NFE FID 328.91; 25% gives 61.06; 50% gives 63.14; 100% gives 67.32. The two-time target is doing the work: the 0% model fails completely.
- **JVP ablation:** using the correct tangent `(v,0,1)` gives 61.06; incorrect tangents give 268.06, 329.22, or 137.96. The identity is not a cosmetic rewrite.
- **CFG ablation, B/4:** no CFG `omega=1.0` gives 61.06; `omega=3.0` gives 15.53. This is an ablation model, not the final XL/2 result.
- **JVP cost:** the paper reports less than 20% training-time overhead in its JAX implementation. This is a training cost, not an inference cost.

### 8.8 Caveats and limitations

- **Not distillation.** There is no teacher, no fake critic, no precomputed pairs, and no curriculum. Do not put it in the same “teacher–student” diagram as DMD without a clear separation.
- **One NFE is with CFG folded in.** If the viewer expects a no-guidance number, 3.43 is not it. The paper's no-CFG ablation is much worse.
- **Still behind multi-step flow models.** 3.43 at 1 NFE vs SiT 2.06 at 250×2. The 2-NFE 2.20 is close, but “closes the gap” is the authors' framing, not equality.
- **JVP memory and compute.** Training needs a Jacobian-vector product and careful attention-kernel support. The paper reports an overhead but does not claim it is free.
- **No official code.** The paper and OpenReview record do not link one. Do not cite a third-party reimplementation as the authors' code.
- **ImageNet/CIFAR only.** No text-to-image or video experiments. Do not imply generality to those domains from this paper alone.
- **Venue metadata conflict.** arXiv comments say “Tech report”; OpenReview says “NeurIPS 2025 oral.” Use the latter for the citation card and footnote the arXiv comment if needed.

### 8.9 Relationship to the other five

- **Inherits:** flow matching's probability path and marginal velocity; consistency/flow-map work's goal of few-step generation.
- **Rejects:** the need for a teacher, distillation, or a discretization curriculum. It breaks from the DMD-family episodes by removing the teacher entirely.
- **Leaves open:** architecture compatibility with pretrained flow models and efficient fine-tuning. Decoupled MeanFlow addresses that.
- **Contrast with DMD:** DMD matches a teacher's output distribution; MeanFlow learns a field from data. DMD's one-step generator is trained by score differences; MeanFlow's network is trained by an identity involving its own derivatives.
- **Contrast with Phased DMD:** both address coarse time steps, but Phased DMD keeps a teacher and splits the SNR range; MeanFlow removes the teacher and learns the average over an interval.

### 8.10 Do not claim

- Do not call MeanFlow “distillation.”
- Do not say “3.43 FID at 1 NFE without CFG.” It uses CFG.
- Do not say it beats multi-step SiT or DiT. It narrows the gap.
- Do not say official code is released.
- Do not generalize ImageNet results to text-to-image or video.
- Do not present the B/4 ablation FIDs (61.06, 15.53) as final model results.

### 8.11 Source map

- arXiv Sec. 3, Eqs. 1–2; Sec. 4.1, Eqs. 3–12; Sec. 4.2, Eqs. 13–19; Sec. 4.3; Sec. 5, Tables 1–3; Appendix A, Table 4.
- OpenReview: NeurIPS 2025 oral.

## 9. Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling

### 9.1 Identity

- **Title:** Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling
- **Authors:** Kyungmin Lee, Sihyun Yu, Jinwoo Shin
- **Affiliation:** KAIST
- **Venue/status:** ICLR 2026 Poster
- **arXiv:** 2510.24474 (v1 2025-10-28)
- **OpenReview:** https://openreview.net/forum?id=P4VsQexEPe
- **Code:** https://github.com/kyungmnlee/dmf
- **Weights:** https://huggingface.co/kyungmnlee/DMF

### 9.2 Motivating problem

Flow maps can take big, accurate steps, but their architecture changes make it hard to reuse a pretrained flow model, so can we convert one without changing its architecture?

### 9.3 Core idea

Split the diffusion transformer into an encoder that sees only the current time `t` and a decoder that sees only the destination time `r`; reuse the existing timestep embedding and weights, then fine-tune the resulting flow map with the MeanFlow objective. The encoder supplies the representation of where the particle is; the decoder answers where it should land.

### 9.4 Toy example for the episode

Reuse the two-island cloud and the curved probe path, but show the network as two gates.

- The encoder gate sees only the current noisy particle and its time `t`. It produces a hidden “where am I?” representation.
- The decoder gate receives that representation plus the destination time `r` (or the interval `t-r`). It outputs the average velocity for the jump.
- Change `r`: the same encoder representation produces different average arrows. The decoder is the part that needs the destination.
- A staircase shows 1, 2, and 4 steps using the same converted model. One step is slightly rough; four steps are close to the original flow model.

Viewer sequence:

1. A pretrained flow model is a black box that takes `(x_t,t)` and outputs a tangent. It is not a flow map yet.
2. Split the box: encoder `f(x_t,t)`, decoder `g(h,r)`. The decoder gets the destination.
3. The same weights now produce average velocities for different `r`. No new architecture, no new parameters beyond reusing the timestep embedding.
4. The 1/2/4-step staircase shows the trade-off. The model can be used at multiple NFE without retraining a separate model per step count.

This is an explanatory schematic. The paper's actual architecture is a DiT split at a chosen depth (best depth 18 of 24 for L/2 in the ablation), not a two-gate cartoon. Label the cartoon accordingly.

### 9.5 Equations

**Flow model and flow map.**

\[
\frac{d}{dt}x_t=v_\theta(x_t,t),
\qquad
x_r=x_t+\int_t^r v_\theta(x_\tau,\tau)\,d\tau.
\tag{DMF-1}
\]

A flow map `u_theta(x_t,t,r)` replaces the integral with one average-velocity evaluation:

\[
x_r=x_t+(r-t)u_\theta(x_t,t,r).
\tag{DMF-2}
\]

**MeanFlow loss.**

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
\tag{DMF-3}
\]

The total derivative is

\[
\frac{d}{dt}u_\theta(x_t,t,r)
=
v(x_t,t)\frac{\partial u_\theta}{\partial x_t}
+
\frac{\partial u_\theta}{\partial t}.
\tag{DMF-4}
\]

In practice, stop the gradient on the target:

\[
u_{\mathrm{tgt}}
=
v(x_t,t)
+
(r-t)\frac{d}{dt}u_\theta(x_t,t,r),
\qquad
\mathcal{L}_{\mathrm{MF}}
=
\mathbb{E}\left[\|u_\theta-\operatorname{sg}(u_{\mathrm{tgt}})\|_2^2\right].
\tag{DMF-5}
\]

Symbols: `v` is the instantaneous velocity (from flow matching or a pretrained model); `u_theta` is the flow map; `t` is the current time; `r` is the destination time; `r-t` is negative when moving toward clean data in this convention (`t=1` noise, `r=0` data).

**Decoupled architecture.**

\[
u_\theta(x_t,t,r)
=
g_\theta\!\left(f_\theta(x_t,t),r\right).
\tag{DMF-6}
\]

`f_theta` is the encoder: first `d` of `ell` transformer blocks, conditioned on `t` only. `g_theta` is the decoder: remaining blocks, conditioned on `r` only. The same timestep embedding layer is reused for `t` and `r`; no new parameters are introduced.

**Adaptive weighted Cauchy loss.**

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
\tag{DMF-7}
\]

Symbols: `phi(t,r)` is a learned log-variance-like weighting function; `v^tgt` is the model-guidance target. The same Cauchy form is used for the flow-matching loss.

**Model guidance target.**

\[
v^{\mathrm{tgt}}(x_t,t)
=
v(x_t,t)
+
\omega\left(
v_\theta(x_t,t,y)-v_\theta(x_t,t)
\right),
\tag{DMF-8}
\]

with stop-gradient on the target. `y` is the class condition; `omega` is the model-guidance scale. At inference, the guidance is baked into the flow map; no separate CFG pass is needed.

**Restart sampler.**

\[
\hat x_0=x_t-t\,u_\theta(x_t,t,0),
\qquad
x_r=\alpha_r\hat x_0+\sigma_r\epsilon',
\qquad
\epsilon'\sim\mathcal{N}(0,I).
\tag{DMF-9}
\]

The Euler sampler is Eq. DMF-2. The paper finds a trade-off: Euler gives better FID, restart gives better IS and DINOv2 Fréchet distance.

### 9.6 Training algorithm

1. **Stage 1: flow-matching warm-up.** Train a standard flow model with `L_FM`, or start from an existing pretrained flow model. This is an initialization stage, not a teacher-distillation stage.
2. **Split the model.** Partition the DiT into `d` encoder blocks and `ell-d` decoder blocks. The encoder is conditioned on `t`; the decoder is conditioned on `r`. Reuse the timestep embedding; do not add a new network.
3. **Stage 2: flow-map fine-tuning.** Add the MeanFlow loss Eq. DMF-3/5 to the flow-matching loss. Sample separate noise and timesteps for the FM and MF branches; sharing them destabilizes training. Use the adaptive weighted Cauchy form.
4. **Guidance.** Train with class dropout and the model-guidance target Eq. DMF-8. The final DMF-XL/2+ uses stronger guidance than the base flow model.
5. **Time proposal.** Sample `t` and `r` from two logit-normal distributions, assign max to `t` and min to `r`; choose the proposal so `r` is often close to zero for good 1-step behavior. The default is `(mu_1,mu_2)=(0.4,-1.2)`.
6. **Optional decoder-only warm-up.** Freeze the encoder and fine-tune only the decoder for a quick conversion; this improves 8-step sampling but leaves 1-step quality limited. Full fine-tuning unlocks the best 1-step result.
7. **Inference.** Euler or restart sampler. The same converted model supports 1, 2, 4, or more steps.

Frozen: none in the final full fine-tune; the encoder is frozen only in the decoder-only ablation. Trainable: encoder/decoder weights, timestep embedding, and the learned weighting `phi`. Data: ImageNet training set; no teacher outputs, no fake critic. The pretrained flow model is an initialization, not a distillation target.

### 9.7 Evidence

All values paper-reported. ImageNet, FID-50K.

**Ablation, L/2 fine-tuned from SiT-L/2 (400K iterations), 1-step / 2-step.** DMF depth is the number of encoder layers out of 24; MG = model guidance; REPA = representation alignment used during flow-model pretraining.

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

Note on a prose/table inconsistency: the text in Sec. 4.2 says “DMF-XL/2 achieves 1-step FID=3.10,” but Table 2 reports 2.83 for DMF-XL/2 at 240 epochs. Use 2.83 from the table, or avoid the number. The 2.16 result is DMF-XL/2+, not the base DMF-XL/2.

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

- **1-NFE 2.16 / 2.12** is the headline. It requires a strong REPA-pretrained SiT, model guidance, and a long fine-tune. It is not a from-scratch 1-NFE result.
- **4-NFE 1.51** is close to, but worse than, SiT-XL/2+REPA's 1.37 at 434 NFE. The paper claims over 100× fewer NFE; 434/4 ≈ 108.5. This is an NFE reduction, not a measured wall-clock speedup.
- **512×512** uses QK normalization with RMSNorm to stabilize fine-tuning; it is a separate model, not the 256×256 checkpoint at a different resolution.
- **Time proposal:** changing `(mu_1,mu_2)` from `(-0.4,-0.4)` to `(0.4,-1.2)` improves 1-step FID from 20.3 to 19.3 in the ablation (Table 5), supporting the "r near zero" design.
- **Sampler trade-off:** Euler has better FID; restart has better IS and FD-DINOv2. Do not quote one sampler's number as the other's.

### 9.8 Caveats and limitations

- **Visual artifacts at 1 step.** The paper explicitly reports frequent visual artifacts in 1-step samples, attributed partly to the VAE latent space and ImageNet. Do not show a cherry-picked 1-step sample as representative without the caveat.
- **Only ImageNet.** No text-to-image or video validation. The authors list that as future work.
- **The 2.16/2.12 headlines are not vanilla DMF.** They use REPA initialization, model guidance, long training, and for 512×512 QK normalization. The plain DMF-XL/2 at 240 epochs is 2.83.
- **The 100× claim is NFE, not latency.** Do not turn it into “100× faster on the same GPU” without a measured benchmark.
- **The prose/table discrepancy at 3.10 vs 2.83.** Use the table or avoid the number.
- **The 512 model is separate.** Do not transfer 256 training settings to 512 without the QK-normalization caveat.
- **Restart sampler is stochastic.** It improves diversity metrics but can worsen FID; report the sampler with the number.
- **The model is still a flow map, not a one-step generator with no trade-offs.** One step is rougher than four; the staircase is the honest visual.

### 9.9 Relationship to the other five

- **Inherits:** MeanFlow's average-velocity objective, the SiT/DiT backbone, and REPA's representation-alignment pretraining. It treats the flow model as an encoder–decoder and reuses it.
- **Fixes:** the architecture incompatibility of flow maps with pretrained flow models. It does not remove the MeanFlow training objective; it makes it easier to apply to strong pretrained models.
- **Leaves open:** text-to-image/video scaling, 1-step artifacts, and post-training/inference-time scaling. The authors list these as future work.
- **Contrast with DMD:** DMD needs a teacher; DMF needs a pretrained flow model but no teacher. DMD's 1-NFE result is a distilled student; DMF's 1-NFE result is a converted flow map.
- **Contrast with MeanFlow:** MeanFlow trains from scratch; DMF starts from a flow model and changes the architecture's time conditioning. DMF gains partly from initialization and representation, not solely from the decoupled design.

### 9.10 Do not claim

- Do not call DMF “distillation.” It uses a pretrained flow model as initialization and flow-matching warm-up, not a teacher score.
- Do not quote 2.16/2.12 as from-scratch results.
- Do not quote 1.51 as a wall-clock 100× speedup; it is 4 NFE versus 434 NFE.
- Do not quote 3.10 without noting the table says 2.83.
- Do not say it works on text-to-image or video; it does not test those.
- Do not hide the 1-step visual artifacts.

### 9.11 Source map

- arXiv Sec. 2, Eqs. 1–4; Sec. 3.1–3.2, Eqs. 5–7; Sec. 4, Tables 1–5; Appendix A (Algorithm 1), Appendix B, Appendix E, Appendix G (limitations).
- Code: https://github.com/kyungmnlee/dmf
- OpenReview: ICLR 2026 Poster.

## 10. Cross-paper comparison

| Property | DMD | Decoupled DMD | Phased DMD | PDMD | MeanFlow | Decoupled MeanFlow |
|---|---|---|---|---|---|---|
| Family | Teacher distillation | Teacher distillation + analysis | Teacher distillation + SNR phases | Teacher distillation + update projection | Flow-map from scratch | Flow-map conversion |
| Frozen teacher? | Yes | Yes | Yes | Yes | No | No |
| Online fake/critic? | Yes | Yes | Yes, one per phase | Yes | No | No |
| Trainable networks | Generator + fake | Generator + fake (+ optional GAN) | K generator experts + K fake models | Generator + critic | One average-velocity net | Encoder + decoder (one net) |
| Real data in training | No fresh real images; precomputed teacher pairs for regression | Prompts; DMD2 recipe adds real images for GAN | No real videos; teacher scores + prompts | No real videos; prompts | Real images | Real images |
| Stages | 1 | 1 | 2 or 4 phases | 1 | 1 | 2 (FM warm-up + MF fine-tune) |
| Headline NFE | 1 | 4 | 4 | 4 | 1 | 1 / 2 / 4 |
| Headline result | FID 2.62 ImageNet-64 | FID 17.80 SDXL 4-step COCO-10k | FID-to-base 47.24 / FVD 700.9 Wan2.2 T2V | VBench 83.73 Wan2.1 4-NFE | FID 3.43 ImageNet-256 1-NFE | FID 2.16 / 2.12 ImageNet 1-NFE |

## 11. Series toy hooks

The detailed continuity map is in `series-bible.md`. The short version:

- Persistent object: the **two-island cloud** plus one **probe particle** on a curved path.
- Persistent props: graph paper, two green islands, gray prior, orange student, blue teacher, vermilion critic/error, a “cleanliness ribbon” from noise to data.
- Episode 1 adds the distribution-matching compass and the regression anchor.
- Episode 2 adds the CFG spear and DM shield, plus two clocks.
- Episode 3 adds the four-band time ribbon and the 1-D four-point inset.
- Episode 4 adds the red residual arrow and the perpendicular projection.
- Episode 5 removes the teacher and adds tangent-vs-chord.
- Episode 6 splits the network into encoder/decoder and adds the 1/2/4-step staircase.

## 12. Verification gaps and production warnings

1. **Phased DMD image numbers.** The paper does not report a standard image FID. Do not fill the gap with a borrowed number. The image evidence is diversity (DINOv3/LPIPS), and even there Qwen-Image's DINOv3 is worse than DMD2.
2. **Phased DMD video FID/FVD.** These are relative to the base model. Label them “FID/FVD to base,” not “FID/FVD.”
3. **PDMD venue.** ICLR 2027 submission, under review. Not accepted.
4. **PDMD teacher comparison.** Automatic VBench total favors PDMD; human preference favors the 50-step teacher on H3 by 37 points. Show both.
5. **DMD2 vs Decoupled DMD.** Different papers. DMD2 is NeurIPS 2024, arXiv:2405.14867. Decoupled DMD is ICLR 2026, arXiv:2511.22677.
6. **MeanFlow venue.** OpenReview says NeurIPS 2025 oral; arXiv comments say “Tech report.” Use the OpenReview venue and footnote the arXiv metadata if necessary.
7. **MeanFlow code.** No official repo. Do not label a third-party implementation official.
8. **Decoupled DMD code.** Z-Image is an inference/adoption release, not a standalone training release.
9. **Phased DMD code.** ModelTC/Wan2.2-Lightning is inference LoRAs/workflows, not training code.
10. **PDMD code.** Released repo targets MiniMax-H3; Wan2.1 code/weights are not in the repo as of 2026-12-02.
11. **DMF prose/table mismatch.** The text says DMF-XL/2 1-step 3.10; Table 2 says 2.83. Use 2.83 or omit.
12. **DMD FPS.** 20 FPS is FP16 and hardware-unspecified. Do not turn it into a universal latency claim.
13. **DMD “100×.”** The abstract says 100× fewer evaluations; the measured COCO latency is about 30×. Use NFE with the number.
14. **Time conventions.** Decoupled DMD's `t=0` is noise; MeanFlow's `t=0` is data. Never animate a generic `t` arrow across episodes without a label.
15. **CVPR v3 vs camera-ready.** Phased DMD metadata is CVPR 2026; numbers are arXiv v3. If the final video uses a CVPR number, verify it against the CVPR PDF first.

## 13. Source list

Official sources checked on 2026-12-02:

- DMD: https://arxiv.org/abs/2311.18828 · https://arxiv.org/html/2311.18828 · https://tianweiy.github.io/dmd/ · https://openaccess.thecvf.com/content/CVPR2024/html/Yin_One-step_Diffusion_with_Distribution_Matching_Distillation_CVPR_2024_paper.html
- Decoupled DMD: https://arxiv.org/abs/2511.22677 · https://arxiv.org/html/2511.22677 · https://openreview.net/forum?id=jBztvOiCKE · https://github.com/Tongyi-MAI/Z-Image
- Phased DMD: https://arxiv.org/abs/2510.27684 · https://arxiv.org/html/2510.27684 · https://x-niper.github.io/projects/Phased-DMD/ · https://openaccess.thecvf.com/content/CVPR2026/html/Fan_Phased_DMD_Few-step_Distribution_Matching_Distillation_via_Score_Matching_within_CVPR_2026_paper.html · https://github.com/ModelTC/Wan2.2-Lightning
- PDMD: https://arxiv.org/abs/2609.35768 · https://arxiv.org/html/2609.35768 · https://pdmd2026.github.io/ · https://github.com/ZeamoxWang/pdmd · https://huggingface.co/pdmd2026/pdmd_4NFE_full · https://openreview.net/forum?id=qOH29wi5Iw
- MeanFlow: https://arxiv.org/abs/2505.13447 · https://arxiv.org/html/2505.13447 · https://openreview.net/forum?id=uWj4s7rMnR
- Decoupled MeanFlow: https://arxiv.org/abs/2510.24474 · https://arxiv.org/html/2510.24474 · https://openreview.net/forum?id=P4VsQexEPe · https://github.com/kyungmnlee/dmf · https://huggingface.co/kyungmnlee/DMF
- DMD2 (disambiguation only): https://arxiv.org/abs/2405.14867 · https://tianweiy.github.io/dmd2/
