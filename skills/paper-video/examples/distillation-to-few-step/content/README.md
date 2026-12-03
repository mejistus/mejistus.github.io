# Distillation to Few-Step / 从蒸馏到少步

**Status:** `published`  
**Scope:** research and documentation only. No code, Root, package.json, existing videos, renders, or installs were touched.  
**Series format:** six Chinese episodes, 150 seconds each, 1920×1080, 30 fps (4500 frames).

**Reading note:** FID is the Fréchet Inception Distance (lower is better); NFE is the number of network forward evaluations. These numbers are paper-reported and not directly comparable across rows.

This folder is the research handoff for a six-episode series on few-step generative modeling. The series follows one conceptual line: distribution-matching distillation (DMD and its descendants), then the alternative flow-map line (MeanFlow and Decoupled MeanFlow). It is not a chronological survey and it does not treat every method as a variant of DMD.

## Episode catalog

| Episode | Slug | Paper | Family | Headline result (paper-reported) |
|---|---|---|---|---|
| D-01 | `dmd` | One-step Diffusion with Distribution Matching Distillation | DMD distillation | 1 NFE, FID 2.62 on ImageNet-64×64 |
| D-02 | `decoupled-dmd` | Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield | DMD analysis / practical distillation | 4 NFE SDXL, FID 17.80 on COCO-10k prompts |
| D-03 | `phased-dmd` | Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals | DMD + SNR-phase MoE | 4 NFE Wan2.2 video, FID-to-base 47.24, FVD-to-base 700.9 |
| D-04 | `pdmd` | PDMD: Projected Distribution Matching Distillation for Video Diffusion Models | DMD stability / video | 4 NFE Wan2.1, VBench total 83.73 |
| D-05 | `meanflow` | Mean Flows for One-step Generative Modeling | Flow-map from scratch | 1 NFE with CFG baked in, FID 3.43 on ImageNet-256×256 |
| D-06 | `decoupled-meanflow` | Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling | Flow-map conversion | 1 NFE with model guidance, FID 2.16 (256²) / 2.12 (512²) |

## Exact metadata

### D-01: DMD

- **Title:** One-step Diffusion with Distribution Matching Distillation
- **Authors:** Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman, Taesung Park
- **Venue/status:** CVPR 2024, pp. 6613–6623
- **Date:** arXiv v1 2023-11-30; v4 2024-10-04
- **arXiv:** https://arxiv.org/abs/2311.18828
- **HTML:** https://arxiv.org/html/2311.18828
- **Project:** https://tianweiy.github.io/dmd/
- **Official CVPR record:** https://openaccess.thecvf.com/content/CVPR2024/html/Yin_One-step_Diffusion_with_Distribution_Matching_Distillation_CVPR_2024_paper.html

### D-02: Decoupled DMD

- **Title:** Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield
- **Authors (arXiv v1 order):** Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin, Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi
- **Venue/status:** ICLR 2026 Poster (OpenReview venue record)
- **Date:** arXiv v1 2025-11-27
- **arXiv:** https://arxiv.org/abs/2511.22677
- **HTML:** https://arxiv.org/html/2511.22677
- **OpenReview:** https://openreview.net/forum?id=jBztvOiCKE
- **Official project/repo link from the paper:** https://github.com/Tongyi-MAI/Z-Image
- **Code caveat:** Z-Image is the released inference project that adopts the method; it does not contain a standalone Decoupled-DMD distillation training release.

### D-03: Phased DMD

- **Title:** Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals
- **Authors:** Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang
- **Venue/status:** CVPR 2026, pp. 41667–41676
- **Date:** arXiv v1 2025-10-31; v3 2026-03-25
- **arXiv:** https://arxiv.org/abs/2510.27684
- **HTML:** https://arxiv.org/html/2510.27684
- **Project:** https://x-niper.github.io/projects/Phased-DMD/
- **Official CVPR record:** https://openaccess.thecvf.com/content/CVPR2026/html/Fan_Phased_DMD_Few-step_Distribution_Matching_Distillation_via_Score_Matching_within_CVPR_2026_paper.html
- **Associated inference repo:** https://github.com/ModelTC/Wan2.2-Lightning
- **Code caveat:** that repo releases 4-step inference LoRAs and workflows, not a standalone Phased-DMD training implementation.

### D-04: PDMD

- **Title:** PDMD: Projected Distribution Matching Distillation for Video Diffusion Models
- **Authors:** Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang, Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian
- **Venue/status:** arXiv preprint; ICLR 2027 submission, under review. **Not accepted.**
- **Date:** arXiv v1 2026-09-28
- **arXiv:** https://arxiv.org/abs/2609.35768
- **HTML:** https://arxiv.org/html/2609.35768
- **Project:** https://pdmd2026.github.io/
- **Code:** https://github.com/ZeamoxWang/pdmd
- **Weights:** https://huggingface.co/pdmd2026/pdmd_4NFE_full
- **OpenReview:** https://openreview.net/forum?id=qOH29wi5Iw

### D-05: MeanFlow

- **Title:** Mean Flows for One-step Generative Modeling
- **Authors:** Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He
- **Venue/status:** NeurIPS 2025 oral (OpenReview venue record); arXiv comments still label it “Tech report”
- **Date:** arXiv v1 2025-05-19
- **arXiv:** https://arxiv.org/abs/2505.13447
- **HTML:** https://arxiv.org/html/2505.13447
- **OpenReview:** https://openreview.net/forum?id=uWj4s7rMnR
- **Code caveat:** the paper and OpenReview record do not link an official implementation. Repositories found by search are unofficial. Do not label any third-party repo “official.”

### D-06: Decoupled MeanFlow

- **Title:** Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling
- **Authors:** Kyungmin Lee, Sihyun Yu, Jinwoo Shin
- **Venue/status:** ICLR 2026 Poster (OpenReview venue record)
- **Date:** arXiv v1 2025-10-28
- **arXiv:** https://arxiv.org/abs/2510.24474
- **HTML:** https://arxiv.org/html/2510.24474
- **OpenReview:** https://openreview.net/forum?id=P4VsQexEPe
- **Official code:** https://github.com/kyungmnlee/dmf
- **Weights:** https://huggingface.co/kyungmnlee/DMF

## Naming disambiguation: Decoupled DMD is not DMD2

This must appear in the D-02 episode and its citation card.

- **DMD2** is *Improved Distribution Matching Distillation for Fast Image Synthesis* by Tianwei Yin, Michaël Gharbi, Taesung Park, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman. arXiv:2405.14867 (23 May 2024), NeurIPS 2024. It removes DMD's regression loss, adds a two-time-scale update rule and a GAN loss, and supports multi-step sampling.
- **Decoupled DMD** is by Dongyang Liu et al., arXiv:2511.22677, ICLR 2026. It decomposes the practical DMD gradient into CFG Augmentation and Distribution Matching and proposes separate re-noising schedules. It is a different paper by a different group.
- Decoupled DMD's SDXL 4-step comparison deliberately follows DMD2's training recipe (including its GAN loss) and changes only the re-noising schedule. Its gains are therefore not attributable to Decoupled DMD alone.
- Do not call Decoupled DMD “DMD2,” “DMD 2,” or “the second DMD.” Do not use DMD2's 1.28 ImageNet-64 FID or 8.35 COCO FID as a Decoupled DMD result.

A second ambiguity: **Decoupled MeanFlow** is not a DMD method. It is a flow-map method built on MeanFlow, and it starts from a pretrained flow model rather than a distillation teacher.

## Folder map

- `fact-sheet.md`: all six papers: identity, equations, algorithms, evidence, caveats, relationships, source map.
- `series-bible.md`: six-episode narrative arc, persistent toy universe, viewer-state handoff, nine-beat outlines with 150-second timing.
- `<slug>/README.md`: per-paper production note: exact metadata, thesis, toy, three equations, numbers, caveats.

## Verification policy used here

- Metadata and equations were checked against official arXiv HTML (and PDF where the HTML was ambiguous), CVPR open-access records, OpenReview venue records, project pages, and official repositories on 2026-12-02.
- All benchmark numbers in this pack are **paper-reported**. They were not independently reproduced. Cross-paper FID comparisons are especially unsafe because datasets, resolutions, teacher models, guidance, and evaluation code differ.
- “Not verified” means the source did not provide the value, or the available HTML could not support it. Such values are not used in a cut.
- Phased DMD and PDMD do not have the kind of broad image-benchmark table that DMD or MeanFlow have. Their notes mark what is qualitative or metric-specific.

## 成片

六集均已完成：1920×1080 / 30fps / 150.000s / 4500 帧 / AAC 320kbps / −14.0 LUFS。

| No. | 文件 |
| --- | --- |
| D-01 | `out/special-topics/distillation-to-few-step/dmd/dmd-1080p.mp4` |
| D-02 | `out/special-topics/distillation-to-few-step/decoupled-dmd/decoupled-dmd-1080p.mp4` |
| D-03 | `out/special-topics/distillation-to-few-step/phased-dmd/phased-dmd-1080p.mp4` |
| D-04 | `out/special-topics/distillation-to-few-step/pdmd/pdmd-1080p.mp4` |
| D-05 | `out/special-topics/distillation-to-few-step/meanflow/meanflow-1080p.mp4` |
| D-06 | `out/special-topics/distillation-to-few-step/decoupled-meanflow/decoupled-meanflow-1080p.mp4` |

系列封面：`out/special-topics/distillation-to-few-step/series-cover.png`。
